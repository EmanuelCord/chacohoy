import { NextResponse } from "next/server";
import { getNoticias } from "@/lib/db";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Feed RSS 2.0 Oficial de Chaco Hoy (/api/rss)
 * Listo para conectar gratis sin tokens de Meta en Make.com, Metricool o Buffer
 * e incluye la placa 4:5 en PNG (/api/og/instagram-png?id=...) en cada noticia.
 */
export async function GET() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://chacohoy.vercel.app"
  ).replace(/\/$/, "");
  const noticias = (await getNoticias({ soloPublicadas: true })).slice(0, 20);

  const itemsXml = noticias
    .map((n) => {
      const articleUrl =
        n.categoria_slug === "gremial"
          ? `${siteUrl}/gremial/${n.slug}`
          : `${siteUrl}/noticia/${n.slug}`;
      const placaPngUrl = `${siteUrl}/api/og/instagram-png?id=${encodeURIComponent(
        n.id
      )}`;
      const caption = `${n.volanta ? `[${n.volanta}] ` : ""}${n.titulo}\n\n${
        n.bajada
      }\n\n📍 ${n.localidad}, Chaco\n🔗 ${articleUrl}\n\n#Chaco #ChacoHoy #Resistencia #Noticias`;
      const pubDate = new Date(n.published_at).toUTCString();

      return `
    <item>
      <title>${escapeXml(n.titulo)}</title>
      <link>${escapeXml(articleUrl)}</link>
      <guid isPermaLink="false">${escapeXml(n.id)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(n.categoria_slug.toUpperCase())}</category>
      <description>${escapeXml(caption)}</description>
      <enclosure url="${escapeXml(placaPngUrl)}" type="image/png" length="0" />
      <media:content url="${escapeXml(
        placaPngUrl
      )}" medium="image" type="image/png" width="1080" height="1350" />
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Chaco Hoy Noticias</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Feed oficial de noticias publicadas de Chaco Hoy para autopublicación en redes sociales (Facebook e Instagram).</description>
    <language>es-AR</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
