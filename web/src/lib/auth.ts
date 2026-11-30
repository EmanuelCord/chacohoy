import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";

export const AUTH_COOKIE_NAME = "chacohoy_vault_session";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_USERS_FILE = path.join(process.cwd(), "data", "admin-users.json");
const TMP_USERS_FILE = path.join("/tmp", "chacohoy-admin-users.json");

export interface AdminUserRecord {
  id: string;
  email: string;
  username: string;
  role: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicAdminUser {
  username: string;
  email?: string;
  role: string;
}

function getUsersFilePath(): string {
  if (IS_SERVERLESS) {
    if (!fs.existsSync(TMP_USERS_FILE) && fs.existsSync(DATA_USERS_FILE)) {
      try {
        fs.copyFileSync(DATA_USERS_FILE, TMP_USERS_FILE);
      } catch {
        // Ignore copy error
      }
    }
    return TMP_USERS_FILE;
  }
  return DATA_USERS_FILE;
}

function readRegisteredUsers(): AdminUserRecord[] {
  try {
    const file = getUsersFilePath();
    if (!fs.existsSync(file)) return [];
    const raw = fs.readFileSync(file, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.users) ? parsed.users : [];
  } catch {
    return [];
  }
}

function writeRegisteredUsers(users: AdminUserRecord[]) {
  const file = getUsersFilePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ users }, null, 2), "utf-8");
}

// Credenciales blindadas por defecto (pueden sobreescribirse en .env.local)
export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USER || "director.chacohoy",
    password: process.env.ADMIN_PASSWORD || "Ch4c0H0y!2026#R3d4cc10n$99",
    secret:
      process.env.AUTH_SECRET ||
      "chacohoy-hmac-sha256-vault-secret-key-2026-resistencia-chaco",
  };
}

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

export function verifyPasswordHash(
  password: string,
  salt: string,
  storedHash: string
): boolean {
  try {
    const derived = hashPassword(password, salt);
    return crypto.timingSafeEqual(
      Buffer.from(derived, "hex"),
      Buffer.from(storedHash, "hex")
    );
  } catch {
    return false;
  }
}

/**
 * Comparación en tiempo constante (Constant-Time Comparison) usando SHA-256 + timingSafeEqual.
 * Impide ataques de medición de tiempo (Timing Attacks) por hackers o bots de IA.
 */
export function verifyCredentialsTimingSafe(
  inputUser: string,
  inputPass: string
): boolean {
  const { username, password } = getAdminCredentials();

  const userHashA = crypto.createHash("sha256").update(inputUser).digest();
  const userHashB = crypto.createHash("sha256").update(username).digest();

  const passHashA = crypto.createHash("sha256").update(inputPass).digest();
  const passHashB = crypto.createHash("sha256").update(password).digest();

  const userMatch = crypto.timingSafeEqual(userHashA, userHashB);
  const passMatch = crypto.timingSafeEqual(passHashA, passHashB);

  return userMatch && passMatch;
}

export function registerAdminUser({
  email,
  username,
  password,
}: {
  email: string;
  username: string;
  password: string;
}): { ok: boolean; user?: PublicAdminUser; message?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanUser = username.trim();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, message: "Ingresa un e-mail válido." };
  }
  if (!cleanUser || cleanUser.length < 3 || cleanUser.includes("|")) {
    return {
      ok: false,
      message: "El usuario debe tener al menos 3 caracteres y no contener '|'.",
    };
  }
  if (!password || password.length < 6) {
    return {
      ok: false,
      message: "La contraseña debe tener al menos 6 caracteres.",
    };
  }

  const { username: defaultAdmin } = getAdminCredentials();
  const users = readRegisteredUsers();

  if (
    cleanUser.toLowerCase() === defaultAdmin.toLowerCase() ||
    users.some((u) => u.username.toLowerCase() === cleanUser.toLowerCase())
  ) {
    return { ok: false, message: "Ese nombre de usuario ya está registrado." };
  }

  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, message: "Ese e-mail ya tiene una cuenta asociada." };
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, salt);

  const newRecord: AdminUserRecord = {
    id: `usr-${Date.now()}`,
    email: cleanEmail,
    username: cleanUser,
    role: "Editor",
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeRegisteredUsers([...users, newRecord]);

  return {
    ok: true,
    user: {
      username: newRecord.username,
      email: newRecord.email,
      role: newRecord.role,
    },
  };
}

export function verifyUserCredentials(
  identifier: string,
  password: string
): { valid: boolean; user?: PublicAdminUser } {
  const cleanId = identifier.trim();
  if (!cleanId || !password) return { valid: false };

  if (verifyCredentialsTimingSafe(cleanId, password)) {
    const { username } = getAdminCredentials();
    return {
      valid: true,
      user: { username, role: "Admin" },
    };
  }

  const users = readRegisteredUsers();
  const found = users.find(
    (u) =>
      u.username.toLowerCase() === cleanId.toLowerCase() ||
      u.email.toLowerCase() === cleanId.toLowerCase()
  );
  if (!found) return { valid: false };

  if (verifyPasswordHash(password, found.salt, found.passwordHash)) {
    return {
      valid: true,
      user: {
        username: found.username,
        email: found.email,
        role: found.role || "Editor",
      },
    };
  }

  return { valid: false };
}

/**
 * Genera un token de sesión firmado criptográficamente con HMAC-SHA256.
 * Usa "|" como delimitador para permitir puntos dentro del nombre de usuario (ej. director.chacohoy).
 */
export function createSignedSessionToken(
  username: string,
  ttlMs = 1000 * 60 * 60 * 12
): string {
  const { secret } = getAdminCredentials();
  const expiresAt = Date.now() + ttlMs;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${username}|${expiresAt}|${nonce}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}|${signature}`;
}

function resolveUserFromToken(token?: string): PublicAdminUser | null {
  if (!token) return null;

  const { secret, username: expectedUser } = getAdminCredentials();
  const isKnownUsername = (name: string): PublicAdminUser | null => {
    if (name === expectedUser) {
      return { username: expectedUser, role: "Admin" };
    }
    const found = readRegisteredUsers().find((u) => u.username === name);
    if (found) {
      return {
        username: found.username,
        email: found.email,
        role: found.role || "Editor",
      };
    }
    return null;
  };

  if (token.includes("|")) {
    const parts = token.split("|");
    if (parts.length !== 4) return null;
    const [username, expiresAtStr, nonce, signature] = parts;
    const expiresAt = Number(expiresAtStr);
    if (!expiresAt || Date.now() > expiresAt) return null;

    const resolved = isKnownUsername(username);
    if (!resolved) return null;

    const payload = `${username}|${expiresAtStr}|${nonce}`;
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    try {
      const ok = crypto.timingSafeEqual(
        Buffer.from(signature, "hex"),
        Buffer.from(expectedSig, "hex")
      );
      return ok ? resolved : null;
    } catch {
      return null;
    }
  }

  // Fallback para cookie antigua con "."
  const dotParts = token.split(".");
  if (dotParts.length >= 4) {
    const signature = dotParts[dotParts.length - 1];
    const nonce = dotParts[dotParts.length - 2];
    const expiresAtStr = dotParts[dotParts.length - 3];
    const username = dotParts.slice(0, dotParts.length - 3).join(".");
    const expiresAt = Number(expiresAtStr);
    if (!expiresAt || Date.now() > expiresAt) return null;

    const resolved = isKnownUsername(username);
    if (!resolved) return null;

    const payload = `${username}.${expiresAtStr}.${nonce}`;
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    try {
      const ok = crypto.timingSafeEqual(
        Buffer.from(signature, "hex"),
        Buffer.from(expectedSig, "hex")
      );
      return ok ? resolved : null;
    } catch {
      return null;
    }
  }

  return null;
}

export function verifySignedSessionToken(token?: string): boolean {
  return Boolean(resolveUserFromToken(token));
}

export async function getAuthenticatedUser(): Promise<PublicAdminUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    return resolveUserFromToken(token);
  } catch {
    return null;
  }
}

export async function isAuthenticatedRequest(): Promise<boolean> {
  return Boolean(await getAuthenticatedUser());
}
