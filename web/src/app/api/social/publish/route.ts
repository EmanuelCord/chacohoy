import { NextRequest, NextResponse } from "next/server";
import {
  addLog,
  getMetaConfig,
  getNoticiaBySlugOrId,
  saveNoticia,
} from "@/lib/db";
import { generateSocialCopyWithAI } from "@/lib/editorial-skills";

/**
 * Publica una noticia en redes sociales mediante:
 * 1) Webhook automático (Make.com / Zapier / n8n) -> sin tokens ni App de Meta Developers
 * 2) Meta Graph API v21 (si tiene token con permisos de escritura)
 * Además devuelve la URL de la placa PNG, el caption listo (ig-chacohoy-skill) y link directo de Facebook Share.
 */
export async function POST(req: NextRequest) {
  const {
    noticiaId,
    platforms = ["facebook", "instagram"],
    customCaption,
  } = await req.json();
  const noticia = await getNoticiaBySlugOrId(noticiaId);

  if (!noticia) {
    return NextResponse.json(
      { error: "Noticia no encontrada" },
      { status: 404 }
    );
  }

  const metaConfig = await getMetaConfig();
  const pageId = metaConfig.page_id || process.env.META_PAGE_ID;
  const igUserId = metaConfig.ig_user_id || process.env.META_IG_USER_ID;
  const accessToken = metaConfig.access_token || process.env.META_ACCESS_TOKEN;
  const webhookUrl = metaConfig.webhook_url || process.env.SOCIAL_WEBHOOK_URL;

  const siteUrl = (
    metaConfig.site_url ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://chacohoy.vercel.app"
  ).replace(/\/$/, "");

  const placaPngUrl = `${siteUrl}/api/og/instagram-png?id=${noticia.id}`;
  const articleUrl =
    noticia.categoria_slug === "gremial"
      ? `${siteUrl}/gremial/${noticia.slug}`
      : `${siteUrl}/noticia/${noticia.slug}`;

  const caption =
    typeof customCaption === "string" && customCaption.trim().length > 0
      ? customCaption.trim()
      : (await generateSocialCopyWithAI(noticia)).caption;

  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    articleUrl
  )}&quote=${encodeURIComponent(noticia.titulo)}`;

  const results: Record<string, unknown> = {};
  let webhookSent = false;
  let fbPublished = false;
  let igPublished = false;
  const errors: string[] = [];

  // 1. Vía Webhook (Make.com / Zapier / n8n — Método fácil sin tokens de Meta)
  if (webhookUrl && webhookUrl.startsWith("http")) {
    try {
      const whRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: noticia.id,
          title: noticia.titulo,
          volanta: noticia.volanta,
          bajada: noticia.bajada,
          caption,
          article_url: articleUrl,
          image_png_url: placaPngUrl,
          raw_image_url: noticia.imagen_url,
          category: noticia.categoria_slug,
          locality: noticia.localidad,
          platforms,
        }),
      });
      if (whRes.ok) {
        webhookSent = true;
        fbPublished = true;
        igPublished = true;
      } else {
        errors.push(`Webhook respondió HTTP ${whRes.status}`);
      }
    } catch (e) {
      errors.push(`Error Webhook: ${String(e)}`);
    }
  }

  // 2. Vía Meta Graph API (si no se publicó ya por Webhook y hay token con permisos)
  if (!webhookSent && accessToken && pageId && platforms.includes("facebook")) {
    try {
      const fbRes = await fetch(
        `https://graph.facebook.com/v21.0/${pageId}/feed`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: caption,
            link: articleUrl,
            access_token: accessToken,
          }),
        }
      );
      const fbJson = await fbRes.json();
      results.facebook = fbJson;
      if (fbJson.id) {
        fbPublished = true;
      } else if (fbJson.error?.message) {
        errors.push(`Facebook API: ${fbJson.error.message}`);
      }
    } catch (e) {
      errors.push(`Facebook error: ${String(e)}`);
    }
  }

  if (!webhookSent && accessToken && igUserId && platforms.includes("instagram")) {
    try {
      const mediaRes = await fetch(
        `https://graph.facebook.com/v21.0/${igUserId}/media`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_url: placaPngUrl,
            caption,
            access_token: accessToken,
          }),
        }
      );
      const mediaData = await mediaRes.json();

      if (mediaData.id) {
        const pubRes = await fetch(
          `https://graph.facebook.com/v21.0/${igUserId}/media_publish`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              creation_id: mediaData.id,
              access_token: accessToken,
            }),
          }
        );
        const pubJson = await pubRes.json();
        results.instagram = pubJson;
        if (pubJson.id) {
          igPublished = true;
        } else if (pubJson.error?.message) {
          errors.push(`Instagram API: ${pubJson.error.message}`);
        }
      } else if (mediaData.error?.message) {
        errors.push(`Instagram API: ${mediaData.error.message}`);
      }
    } catch (e) {
      errors.push(`Instagram error: ${String(e)}`);
    }
  }

  if (fbPublished || igPublished) {
    await saveNoticia({
      ...noticia,
      publicado_fb: fbPublished || noticia.publicado_fb,
      publicado_ig: igPublished || noticia.publicado_ig,
    });
  }

  let message = "";
  if (webhookSent) {
    message = "¡Enviado automáticamente a tu Webhook (Make / Zapier / n8n)!";
  } else if (fbPublished || igPublished) {
    message = `Publicado correctamente en ${
      [fbPublished ? "Facebook" : "", igPublished ? "Instagram" : ""]
        .filter(Boolean)
        .join(" e ")
    }.`;
  } else if (errors.length > 0) {
    message = `No se pudo publicar por API (${errors[0]}). Usa el botón de Descargar Placa PNG + Copiar Texto o conecta un Webhook sin tokens.`;
  } else {
    message =
      "Placa PNG y texto listos. Descarga la placa o conecta Make.com / Metricool sin tokens.";
  }

  await addLog({
    tipo: "social_ig",
    estado: errors.length > 0 && !webhookSent ? "advertencia" : "exito",
    mensaje: message,
  });

  return NextResponse.json({
    ok: webhookSent || fbPublished || igPublished,
    placaUrl: placaPngUrl,
    articleUrl,
    fbShareUrl,
    caption,
    errors,
    results,
    message,
  });
}
