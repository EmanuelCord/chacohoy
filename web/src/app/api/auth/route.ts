import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  createSignedSessionToken,
  getAuthenticatedUser,
  registerAdminUser,
  verifyUserCredentials,
} from "@/lib/auth";

// Rate-Limiter en memoria contra ataques de fuerza bruta (máx 5 intentos fallidos por IP cada 15 min)
const failedAttempts = new Map<
  string,
  { count: number; lockedUntil: number }
>();

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutos

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local-ip"
  );
}

export async function GET() {
  const user = await getAuthenticatedUser();
  return NextResponse.json(
    { authenticated: Boolean(user), user },
    {
      headers: {
        "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noai",
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const body = await req.json();

  if (body.action === "logout") {
    const res = NextResponse.json({
      ok: true,
      authenticated: false,
      user: null,
    });
    res.cookies.delete(AUTH_COOKIE_NAME);
    return res;
  }

  // 1. Verificar si la IP está bloqueada por intentos de fuerza bruta
  const record = failedAttempts.get(ip);
  if (record && record.lockedUntil > Date.now()) {
    const remainingMin = Math.ceil((record.lockedUntil - Date.now()) / 60000);
    return NextResponse.json(
      {
        ok: false,
        message: `Acceso bloqueado temporalmente por seguridad anti-fuerza bruta. Intenta nuevamente en ${remainingMin} min.`,
      },
      { status: 429 }
    );
  }

  // 2. Trampa Honeypot anti-bots y agentes de IA de escaneo
  if (body.website_trap || body.honeypot) {
    failedAttempts.set(ip, {
      count: MAX_ATTEMPTS,
      lockedUntil: Date.now() + LOCKOUT_MS,
    });
    return NextResponse.json(
      { ok: false, message: "Acceso denegado." },
      { status: 403 }
    );
  }

  if (body.action === "register") {
    if (!body.acceptTerms) {
      return NextResponse.json(
        {
          ok: false,
          message: "Debes aceptar los términos y condiciones para continuar.",
        },
        { status: 400 }
      );
    }

    const created = registerAdminUser({
      email: String(body.email || ""),
      username: String(body.username || ""),
      password: String(body.password || ""),
    });

    if (!created.ok || !created.user) {
      return NextResponse.json(
        { ok: false, message: created.message || "No se pudo crear la cuenta." },
        { status: 400 }
      );
    }

    failedAttempts.delete(ip);
    const token = createSignedSessionToken(created.user.username);
    const res = NextResponse.json({
      ok: true,
      authenticated: true,
      user: created.user,
    });

    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return res;
  }

  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  const remember = Boolean(body.remember);

  // 3. Pequeña pausa aleatoria (150-300ms) para mitigar enumeración automatizada
  await new Promise((r) => setTimeout(r, 150 + Math.random() * 150));

  const result = verifyUserCredentials(username, password);

  if (!result.valid || !result.user) {
    const currentCount = (record?.count || 0) + 1;
    const lockedUntil =
      currentCount >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
    failedAttempts.set(ip, { count: currentCount, lockedUntil });

    const left = Math.max(0, MAX_ATTEMPTS - currentCount);
    return NextResponse.json(
      {
        ok: false,
        message:
          left > 0
            ? `Credenciales inválidas. Intentos restantes antes del bloqueo: ${left}.`
            : "Demasiados intentos fallidos. IP bloqueada por 15 minutos.",
      },
      { status: 401 }
    );
  }

  // Login exitoso: limpiar contador de intentos y emitir Cookie HttpOnly firmada con HMAC-SHA256
  failedAttempts.delete(ip);
  const ttlSeconds = remember ? 60 * 60 * 24 * 7 : 60 * 60 * 12;
  const token = createSignedSessionToken(result.user.username, ttlSeconds * 1000);

  const res = NextResponse.json({
    ok: true,
    authenticated: true,
    user: result.user,
  });

  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttlSeconds,
  });

  return res;
}
