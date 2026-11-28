import { NextRequest, NextResponse } from "next/server";
import { addLog, getMetaConfig, getNoticias, saveMetaConfig } from "@/lib/db";
import { isAuthenticatedRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json(
      { error: "No autorizado" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  const config = await getMetaConfig();
  return NextResponse.json({ config }, { headers: NO_STORE_HEADERS });
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json(
      { error: "No autorizado" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  const body = await req.json();

  // Acción 0A: Guardar solo Webhook URL (sin pisar credenciales Meta)
  if (body.action === "save_webhook") {
    const cleanedUrl = typeof body.webhook_url === "string" ? body.webhook_url.trim() : "";
    if (cleanedUrl && !/^https?:\/\//i.test(cleanedUrl)) {
      return NextResponse.json(
        { ok: false, message: "La URL del Webhook debe comenzar con https://" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = await saveMetaConfig({
      webhook_url: cleanedUrl,
      ...(body.site_url ? { site_url: String(body.site_url).trim() } : {}),
    });

    await addLog({
      tipo: "social_ig",
      estado: "exito",
      mensaje: cleanedUrl
        ? "Webhook de autopublicación guardado correctamente."
        : "Webhook de autopublicación desactivado.",
    });

    return NextResponse.json(
      {
        ok: true,
        config: saved,
        message: cleanedUrl
          ? "¡Webhook guardado permanentemente! Ya puedes probarlo o publicar cualquier noticia."
          : "Webhook eliminado.",
      },
      { headers: NO_STORE_HEADERS }
    );
  }

  // Acción 0B: Probar Webhook enviando la última noticia al escenario Make.com / Zapier / n8n
  if (body.action === "test_webhook") {
    const providedUrl = typeof body.webhook_url === "string" ? body.webhook_url.trim() : "";
    if (providedUrl && !/^https?:\/\//i.test(providedUrl)) {
      return NextResponse.json(
        { ok: false, message: "La URL del Webhook debe comenzar con https://" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = providedUrl
      ? await saveMetaConfig({
          webhook_url: providedUrl,
          ...(body.site_url ? { site_url: String(body.site_url).trim() } : {}),
        })
      : await getMetaConfig();

    const targetUrl = providedUrl || saved.webhook_url;
    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Primero pega y guarda la URL de tu Webhook de Make.com.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let lista = await getNoticias({ soloPublicadas: true });
    if (lista.length === 0) {
      lista = await getNoticias();
    }
    const sample = lista[0];
    const siteUrl = (
      saved.site_url ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://chacohoy.vercel.app"
    ).replace(/\/$/, "");

    const payload = sample
      ? {
          id: sample.id,
          title: sample.titulo,
          volanta: sample.volanta,
          bajada: sample.bajada,
          caption: `${sample.volanta ? `[${sample.volanta}] ` : ""}${sample.titulo}\n\n${sample.bajada}\n\n📍 ${sample.localidad}\n📰 Leé la nota completa en: ${siteUrl}/${sample.categoria_slug === "gremial" ? "gremial" : "noticia"}/${sample.slug}\n\n#Chaco #ChacoHoy #Noticias #Resistencia`,
          article_url: `${siteUrl}/${sample.categoria_slug === "gremial" ? "gremial" : "noticia"}/${sample.slug}`,
          image_png_url: `${siteUrl}/api/og/instagram-png?id=${sample.id}`,
          raw_image_url: sample.imagen_url,
          category: sample.categoria_slug,
          locality: sample.localidad,
          platforms: ["facebook", "instagram"],
          test: true,
        }
      : {
          id: "test-chacohoy",
          title: "Prueba de conexión ChacoHoy -> Make.com",
          volanta: "PRUEBA DE SISTEMA",
          bajada: "Mensaje de verificación para mapear los campos en Make.com",
          caption: "Prueba de autopublicación desde ChacoHoy #ChacoHoy",
          article_url: siteUrl,
          image_png_url: `${siteUrl}/logo-app.png`,
          raw_image_url: `${siteUrl}/logo-app.png`,
          category: "locales",
          locality: "Resistencia",
          platforms: ["facebook", "instagram"],
          test: true,
        };

    try {
      const whRes = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      await addLog({
        tipo: "social_ig",
        estado: whRes.ok ? "exito" : "advertencia",
        mensaje: whRes.ok
          ? "Prueba de Webhook enviada correctamente a Make.com."
          : `Prueba de Webhook respondió HTTP ${whRes.status}.`,
      });

      return NextResponse.json(
        {
          ok: whRes.ok,
          status: whRes.status,
          config: saved,
          message: whRes.ok
            ? "¡Prueba enviada con éxito a Make.com! Revisa tu escenario en Make para ver los campos recibidos."
            : `Make.com respondió HTTP ${whRes.status}`,
        },
        { headers: NO_STORE_HEADERS }
      );
    } catch (e) {
      return NextResponse.json(
        {
          ok: false,
          config: saved,
          message: `Error al conectar con el Webhook: ${String(e)}`,
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }
  }

  // Acción 1: Autodetectar Fanpage de Facebook e Instagram Profesional a partir del Token de Meta Business
  if (body.action === "detect_from_token") {
    const token = (body.access_token || "").trim();
    if (!token) {
      return NextResponse.json(
        { ok: false, message: "Pega primero tu Token de Acceso de Meta." },
        { status: 400 }
      );
    }

    try {
      // 1. Probar si es un Page Access Token directo (/me?fields=id,name,instagram_business_account{id,username})
      const meRes = await fetch(
        `https://graph.facebook.com/v21.0/me?fields=id,name,instagram_business_account{id,username}&access_token=${encodeURIComponent(
          token
        )}`
      );
      const meData = await meRes.json();

      if (meData.error) {
        return NextResponse.json({
          ok: false,
          message: `Meta API respondió: ${meData.error.message}`,
        });
      }

      let pageId = meData.id || "";
      let pageName = meData.name || "";
      let igId = meData.instagram_business_account?.id || "";
      let igUser = meData.instagram_business_account?.username || "";
      let finalToken = token;

      // 2. Si el token es de Usuario (Meta Business) y no de Página directa, buscar en /me/accounts las Fanpages administradas
      if (!igId) {
        const accRes = await fetch(
          `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&access_token=${encodeURIComponent(
            token
          )}`
        );
        const accData = await accRes.json();
        if (accData.data && accData.data.length > 0) {
          const bestPage =
            accData.data.find(
              (p: { instagram_business_account?: { id: string } }) =>
                p.instagram_business_account?.id
            ) || accData.data[0];

          pageId = bestPage.id || pageId;
          pageName = bestPage.name || pageName;
          finalToken = bestPage.access_token || token;
          igId = bestPage.instagram_business_account?.id || "";
          igUser = bestPage.instagram_business_account?.username || "";
        }
      }

      const saved = await saveMetaConfig({
        page_id: pageId,
        page_name: pageName,
        ig_user_id: igId,
        ig_username: igUser,
        access_token: finalToken,
        site_url: body.site_url || "https://chacohoy.vercel.app",
      });

      await addLog({
        tipo: "social_fb",
        estado: "exito",
        mensaje: `Conexión Meta Business verificada: Fanpage "${pageName || pageId}" ${
          igUser ? `+ Instagram @${igUser}` : ""
        }.`,
      });

      return NextResponse.json({
        ok: true,
        config: saved,
        message: `¡Conexión exitosa con Meta! Fanpage detectada: "${
          pageName || pageId
        }"${
          igId
            ? ` e Instagram Profesional: @${igUser || igId}`
            : " (Aún no se detectó cuenta de Instagram vinculada a esta Fanpage)"
        }.`,
      });
    } catch (e) {
      return NextResponse.json({
        ok: false,
        message: `Error al conectar con Meta Graph API: ${String(e)}`,
      });
    }
  }

  // Acción 2: Guardar configuración manualmente (incluye Webhook sin tokens)
  const saved = await saveMetaConfig({
    page_id: body.page_id ?? "",
    page_name: body.page_name ?? "",
    ig_user_id: body.ig_user_id ?? "",
    ig_username: body.ig_username ?? "",
    access_token: body.access_token ?? "",
    site_url: body.site_url || "https://chacohoy.vercel.app",
    webhook_url: body.webhook_url ?? "",
  });

  await addLog({
    tipo: "social_fb",
    estado: "exito",
    mensaje: `Credenciales de Meta Business (Facebook + Instagram) actualizadas desde /admin.`,
  });

  return NextResponse.json(
    {
      ok: true,
      config: saved,
      message: "Credenciales de Facebook e Instagram guardadas correctamente.",
    },
    { headers: NO_STORE_HEADERS }
  );
}
