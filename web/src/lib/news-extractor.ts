import Parser from "rss-parser";
import {
  AmbitoDestino,
  CategoriaSlug,
  LOCALIDADES_GRAN_RESISTENCIA,
  LOCALIDADES_INTERIOR_CHACO,
} from "./types";
import { isPriorityPoliticalTopic, shouldExcludeArticle } from "./editorial-filters";

export const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const rssParser = new Parser({
  timeout: 8000,
  headers: {
    "User-Agent": BROWSER_UA,
    Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
  },
  customFields: {
    item: [
      ["media:content", "mediaContent", { keepArray: true }],
      ["media:thumbnail", "mediaThumbnail", { keepArray: true }],
      ["content:encoded", "contentEncoded"],
    ],
  },
});

export function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&ndash;|&mdash;/gi, "—");
}

export function toProxiedImageUrl(rawUrl?: string): string {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("/api/image?url=") || rawUrl.startsWith("data:")) {
    return rawUrl;
  }
  return `/api/image?url=${encodeURIComponent(rawUrl)}`;
}

export function isIgnoredImage(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes("isologotipo") ||
    lower.includes("logo") ||
    lower.includes("favicon") ||
    lower.includes("gob-ico") ||
    lower.includes("ico-radiogob") ||
    lower.includes("icon-social") ||
    lower.includes("avatar") ||
    lower.includes("/autores/") ||
    lower.endsWith(".svg") ||
    lower.includes("googleusercontent.com/j6_cofbogxhri9im864nl")
  );
}

export function stripExternalMediaNames(text: string): string {
  return decodeHtmlEntities(text)
    .replace(/Ver m[aá]s t[ií]tulos y perspectivas[\s\S]*$/gi, "")
    .replace(/chevron_right/gi, "")
    .replace(/\bEn di[aá]logo con Letra P\b/gi, "En declaraciones periodísticas")
    .replace(/\bseg[uú]n supo Letra P\b/gi, "según pudo saber este medio")
    .replace(/\bpudo reconstruir Letra P\b/gi, "se pudo reconstruir")
    .replace(/\bLetra P\b/gi, "este medio")
    .replace(/\bChaco D[ií]a por D[ií]a\b/gi, "fuentes locales")
    .replace(/\bInfoGremiales\b/gi, "fuentes sindicales")
    .replace(/\b24\s*chaco(?:\.com)?\b/gi, "Chaco Hoy")
    .replace(
      /\s+-\s+(?:Infobae|Clar[ií]n(?:\.com)?|La Naci[oó]n|Ámbito|Ambito(?:\.com)?|P[aá]gina\s*\/?\s*12|P[aá]gina\|12|Letra P|Perfil|TN|Todo Noticias|El Cronista|Cronista|DW(?:\.com)?|3DJuegos|La Pol[ií]tica Online|Rosario3|La Voz|MDZ Online|BAE Negocios|El Destape|Agencia EFE|Reuters|Chaco D[ií]a por D[ií]a|InfoGremiales|Gremiar|Gremial Online|24\s*Chaco)\b.*$/gi,
      ""
    )
    .replace(
      /\b(?:según|a través de|fuente original:|publicó|informó)\s+(?:Infobae|Clar[ií]n|Clarin\.com|La Naci[oó]n|Ámbito|Ambito|P[aá]gina\/12|P[aá]gina\|12|Letra P|Google News|DW\.com|3DJuegos|InfoGremiales|Chaco D[ií]a por D[ií]a|24\s*Chaco)[^.]*\./gi,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();
}

export function getEditorialVolanta(
  categoria: CategoriaSlug,
  titulo: string
): string {
  const lower = titulo.toLowerCase();
  if (categoria === "gremial") {
    if (lower.includes("paritaria") || lower.includes("salario"))
      return "PARITARIAS Y SALARIOS";
    if (lower.includes("cta")) return "AGENDA CTA";
    if (lower.includes("cgt")) return "CENTRAL OBRERA CGT";
    if (
      lower.includes("upcp") ||
      lower.includes("atech") ||
      lower.includes("utre") ||
      lower.includes("chaco")
    ) {
      return "GREMIOS DEL CHACO";
    }
    return "SINDICATOS Y TRABAJO";
  }
  if (categoria === "locales") {
    if (lower.includes("obra") || lower.includes("pavimento") || lower.includes("acceso"))
      return "INFRAESTRUCTURA URBANA";
    if (lower.includes("salud") || lower.includes("hospital") || lower.includes("medicamento"))
      return "SALUD PÚBLICA";
    if (lower.includes("escuela") || lower.includes("educación") || lower.includes("docente"))
      return "EDUCACIÓN PROVINCIAL";
    return "GRAN RESISTENCIA";
  }
  if (categoria === "interior") {
    if (lower.includes("agua") || lower.includes("acueducto") || lower.includes("cloaca"))
      return "OBRAS EN EL INTERIOR";
    if (lower.includes("campo") || lower.includes("forestal") || lower.includes("producción"))
      return "PRODUCCIÓN CHAQUEÑA";
    return "INTERIOR PROVINCIAL";
  }
  if (categoria === "economia") {
    if (lower.includes("dólar") || lower.includes("mercado") || lower.includes("riesgo"))
      return "FINANZAS Y MERCADOS";
    if (lower.includes("inflación") || lower.includes("consumo") || lower.includes("oferta"))
      return "CONSUMO Y PRECIOS";
    return "PANORAMA ECONÓMICO";
  }
  if (categoria === "tecnologia") {
    if (lower.includes("nasa") || lower.includes("marte") || lower.includes("espacio") || lower.includes("ciencia"))
      return "CIENCIA Y ESPACIO";
    if (lower.includes("ia") || lower.includes("chatgpt") || lower.includes("inteligencia"))
      return "INTELIGENCIA ARTIFICIAL";
    return "INNOVACIÓN Y TECNOLOGÍA";
  }
  if (categoria === "internacionales") {
    return "AGENDA INTERNACIONAL";
  }
  if (categoria === "politica") {
    if (lower.includes("kicillof")) return "AXEL KICILLOF";
    if (lower.includes("patria soberana")) return "PATRIA SOBERANA";
    if (lower.includes("socialis")) return "SOCIALISMO Y PROGRESISMO";
    if (lower.includes("peronis") || lower.includes("justicialis"))
      return "PERONISMO Y MOVIMIENTO";
    if (lower.includes("congreso") || lower.includes("diputado") || lower.includes("senado"))
      return "DEBATE PARLAMENTARIO";
    return "ESCENARIO POLÍTICO";
  }
  return "PANORAMA NACIONAL";
}

export function toSentenceCaseHeadline(title: string): string {
  if (title === title.toUpperCase() && title.length > 15) {
    const words = title.toLowerCase().split(" ");
    const properNouns: Record<string, string> = {
      chaco: "Chaco",
      kicillof: "Kicillof",
      axel: "Axel",
      peronismo: "Peronismo",
      socialismo: "Socialismo",
      resistencia: "Resistencia",
      "sáenz": "Sáenz",
      peña: "Peña",
      barranqueras: "Barranqueras",
      fontana: "Fontana",
      vilelas: "Vilelas",
      cgt: "CGT",
      cta: "CTA",
      upcp: "UPCP",
      ate: "ATE",
      atech: "ATECH",
      utre: "UTRE",
      argentina: "Argentina",
    };
    return words
      .map((w, i) => {
        const clean = w.replace(/[.,:;!?]/g, "");
        if (properNouns[clean]) {
          return w.replace(clean, properNouns[clean]);
        }
        if (i === 0) {
          return w.charAt(0).toUpperCase() + w.slice(1);
        }
        return w;
      })
      .join(" ");
  }
  return title;
}

export interface ListedNewsCard {
  title: string;
  link: string;
  imageUrl: string;
  bajada?: string;
  paragraphs?: string[];
  categories?: string[];
  pubDate?: string;
}

export async function scrapeArticlePage(articleUrl: string): Promise<{
  title?: string;
  description?: string;
  paragraphs?: string[];
  imageUrl?: string;
}> {
  if (!articleUrl || !articleUrl.startsWith("http")) return {};

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(articleUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": BROWSER_UA,
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
    clearTimeout(timeout);

    if (!res.ok) return {};
    const html = await res.text();
    const finalUrl = res.url || articleUrl;

    let imageUrl: string | undefined;
    const ogImgMatch =
      html.match(
        /<meta[^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["'][^>]+content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["']/i
      );
    if (ogImgMatch?.[1] && !isIgnoredImage(ogImgMatch[1])) {
      imageUrl = ogImgMatch[1].trim();
    }

    if (!imageUrl) {
      const imgRegex =
        /<img[^>]+(?:src|data-src|data-lazy-src)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/gi;
      let m: RegExpExecArray | null;
      while ((m = imgRegex.exec(html)) !== null) {
        const candidate = m[1].trim();
        if (!isIgnoredImage(candidate)) {
          imageUrl = candidate;
          break;
        }
      }
    }

    if (imageUrl && !imageUrl.startsWith("http")) {
      try {
        imageUrl = new URL(imageUrl, finalUrl).toString();
      } catch {
        imageUrl = undefined;
      }
    }

    const ogTitleMatch =
      html.match(
        /<meta[^>]+(?:property|name)=["']og:title["'][^>]+content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']og:title["']/i
      ) ||
      html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);

    const title = ogTitleMatch?.[1]
      ? stripExternalMediaNames(
          decodeHtmlEntities(ogTitleMatch[1].replace(/<[^>]+>/g, " "))
        )
      : undefined;

    const ogDescMatch =
      html.match(
        /<meta[^>]+(?:property|name)=["'](?:og:description|description)["'][^>]+content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:description|description)["']/i
      );
    const ogDescription = ogDescMatch?.[1]
      ? stripExternalMediaNames(decodeHtmlEntities(ogDescMatch[1]))
      : undefined;

    const cleanedHtml = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
      .replace(/<aside[\s\S]*?<\/aside>/gi, " ");

    const paragraphs: string[] = [];
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pMatch: RegExpExecArray | null;
    while (
      (pMatch = pRegex.exec(cleanedHtml)) !== null &&
      paragraphs.length < 18
    ) {
      const cleanP = stripExternalMediaNames(
        decodeHtmlEntities(pMatch[1].replace(/<[^>]+>/g, " "))
      );
      const lowerP = cleanP.toLowerCase();
      if (
        cleanP.length > 55 &&
        !lowerP.includes("outdated browser") &&
        !lowerP.includes("upgrade your browser") &&
        !lowerP.includes("queryselector") &&
        !lowerP.includes("window._") &&
        !lowerP.includes("function(") &&
        !lowerP.includes("const ") &&
        !lowerP.includes("temas del día") &&
        !lowerP.includes("norte grande centro patagonia") &&
        !lowerP.includes("podés elegir") &&
        !lowerP.includes("agregar este medio") &&
        !lowerP.includes("cookies") &&
        !lowerP.includes("todos los derechos reservados") &&
        !lowerP.includes("suscribite")
      ) {
        paragraphs.push(cleanP);
      }
    }

    return {
      title,
      description: ogDescription || paragraphs[0],
      paragraphs,
      imageUrl,
    };
  } catch {
    return {};
  }
}

export async function findNewsImageByHeadline(
  headline: string
): Promise<string | undefined> {
  try {
    const query = encodeURIComponent(headline.slice(0, 75));
    const url = `https://www.bing.com/news/search?q=${query}&format=rss&setlang=es-AR`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": BROWSER_UA },
    });
    clearTimeout(timeout);
    if (!res.ok) return undefined;
    const xml = await res.text();
    const imgMatch =
      xml.match(/<News:Image>([^<]+)<\/News:Image>/i) ||
      xml.match(/<media:content[^>]+url=["']([^"']+)["']/i) ||
      xml.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
    const found = imgMatch?.[1]?.replace(/&amp;/g, "&").trim();
    return found && !isIgnoredImage(found) ? found : undefined;
  } catch {
    return undefined;
  }
}

export async function scrapeRssFeedListing(
  feedUrl: string,
  maxItems = 8
): Promise<ListedNewsCard[]> {
  const results: ListedNewsCard[] = [];
  try {
    const feed = await rssParser.parseURL(feedUrl);
    for (const item of (feed.items || []).slice(0, maxItems * 2)) {
      if (results.length >= maxItems) break;
      const rawTitle = stripExternalMediaNames(item.title || "");
      const link = (item.link || "").trim();
      if (!rawTitle || !link) continue;

      const rawSummary =
        (item as { contentEncoded?: string }).contentEncoded ||
        item.content ||
        item.contentSnippet ||
        "";

      if (shouldExcludeArticle(`${rawTitle} ${rawSummary}`)) {
        continue;
      }

      // Buscar imagen en enclosure, media:content, o dentro del HTML del item
      let imageUrl = "";
      if (item.enclosure?.url && !isIgnoredImage(item.enclosure.url)) {
        imageUrl = item.enclosure.url;
      }
      const mediaContent = (
        item as { mediaContent?: Array<{ $?: { url?: string } }> }
      ).mediaContent;
      if (!imageUrl && mediaContent?.[0]?.$?.url) {
        imageUrl = mediaContent[0].$.url;
      }
      const mediaThumb = (
        item as { mediaThumbnail?: Array<{ $?: { url?: string } }> }
      ).mediaThumbnail;
      if (!imageUrl && mediaThumb?.[0]?.$?.url) {
        imageUrl = mediaThumb[0].$.url;
      }
      if (!imageUrl && rawSummary) {
        const imgTag = rawSummary.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (imgTag?.[1] && !isIgnoredImage(imgTag[1])) {
          imageUrl = imgTag[1];
        }
      }

      const cleanDesc = stripExternalMediaNames(
        decodeHtmlEntities(rawSummary.replace(/<[^>]+>/g, " "))
      );

      const rawCategories = Array.isArray(item.categories)
        ? item.categories
            .map((c: unknown) => {
              if (typeof c === "string") return c.trim();
              if (c && typeof c === "object" && "_" in c) {
                return String((c as { _?: string })._ || "").trim();
              }
              return "";
            })
            .filter(Boolean)
        : [];

      const extractedParagraphs: string[] = [];
      if (rawSummary && rawSummary.includes("<p")) {
        const pMatches = rawSummary.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
        for (const pm of pMatches) {
          const cleanP = stripExternalMediaNames(
            decodeHtmlEntities(pm[1].replace(/<[^>]+>/g, " "))
          );
          if (cleanP.length > 45 && !shouldExcludeArticle(cleanP)) {
            extractedParagraphs.push(cleanP);
          }
        }
      }

      results.push({
        title: toSentenceCaseHeadline(rawTitle),
        link,
        imageUrl,
        bajada: (extractedParagraphs[0] || cleanDesc).slice(0, 260),
        paragraphs:
          extractedParagraphs.length > 0 ? extractedParagraphs : undefined,
        categories: rawCategories.length > 0 ? rawCategories : undefined,
        pubDate: item.isoDate || item.pubDate || undefined,
      });
    }
  } catch (e) {
    console.warn("Error leyendo RSS:", feedUrl, e);
  }
  return results;
}

/**
 * Extractor oficial para https://24chaco.com/feed/
 * Combina las etiquetas <category> y cuerpo del RSS con la API WP-JSON (_embed)
 * para obtener la foto destacada real sin raspar menús laterales del tema TagDiv.
 */
export async function scrape24ChacoFeedListing(
  feedUrl: string,
  maxItems = 20
): Promise<ListedNewsCard[]> {
  const rssCards = await scrapeRssFeedListing(feedUrl, maxItems);

  const wpMediaByUrl = new Map<string, string>();
  const wpMediaBySlug = new Map<string, string>();
  const wpExtraCards: ListedNewsCard[] = [];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const wpRes = await fetch(
      "https://24chaco.com/wp-json/wp/v2/posts?per_page=25&_embed",
      {
        signal: controller.signal,
        headers: { "User-Agent": BROWSER_UA },
      }
    );
    clearTimeout(timeout);

    if (wpRes.ok) {
      const posts = (await wpRes.json()) as Array<{
        link?: string;
        slug?: string;
        date?: string;
        title?: { rendered?: string };
        excerpt?: { rendered?: string };
        content?: { rendered?: string };
        _embedded?: {
          "wp:featuredmedia"?: Array<{ source_url?: string }>;
          "wp:term"?: Array<Array<{ taxonomy?: string; name?: string }>>;
        };
      }>;

      for (const p of posts) {
        const cleanLink = (p.link || "").replace(/\/$/, "").trim();
        const mediaUrl =
          p._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "";
        if (mediaUrl && !isIgnoredImage(mediaUrl)) {
          if (cleanLink) wpMediaByUrl.set(cleanLink, mediaUrl);
          if (p.slug) wpMediaBySlug.set(p.slug, mediaUrl);
        }

        const rawTitle = stripExternalMediaNames(
          decodeHtmlEntities((p.title?.rendered || "").replace(/<[^>]+>/g, " "))
        );
        const contentHtml = p.content?.rendered || "";
        const paragraphs: string[] = [];
        for (const pm of contentHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
          const cleanP = stripExternalMediaNames(
            decodeHtmlEntities(pm[1].replace(/<[^>]+>/g, " "))
          );
          if (cleanP.length > 45 && !shouldExcludeArticle(cleanP)) {
            paragraphs.push(cleanP);
          }
        }
        const cats = (p._embedded?.["wp:term"]?.[0] || [])
          .filter((t) => t.taxonomy === "category" && t.name)
          .map((t) => t.name as string);

        if (
          rawTitle &&
          p.link &&
          !shouldExcludeArticle(`${rawTitle} ${paragraphs.join(" ")}`)
        ) {
          wpExtraCards.push({
            title: toSentenceCaseHeadline(rawTitle),
            link: p.link,
            imageUrl: mediaUrl,
            bajada: (paragraphs[0] || rawTitle).slice(0, 260),
            paragraphs: paragraphs.length > 0 ? paragraphs : undefined,
            categories: cats.length > 0 ? cats : undefined,
            pubDate: p.date,
          });
        }
      }
    }
  } catch (e) {
    console.warn("WP-JSON 24chaco fallback:", e);
  }

  const enriched = rssCards.map((card) => {
    const cleanLink = card.link.replace(/\/$/, "").trim();
    const slugPart = cleanLink.split("/").pop() || "";
    const matchedMedia =
      card.imageUrl ||
      wpMediaByUrl.get(cleanLink) ||
      wpMediaBySlug.get(slugPart) ||
      "";
    return {
      ...card,
      imageUrl: matchedMedia,
    };
  });

  for (const extra of wpExtraCards) {
    if (enriched.length >= maxItems) break;
    const cleanExtraLink = extra.link.replace(/\/$/, "").trim();
    if (
      !enriched.some(
        (c) => c.link.replace(/\/$/, "").trim() === cleanExtraLink
      )
    ) {
      enriched.push(extra);
    }
  }

  return enriched.slice(0, maxItems);
}

export async function scrapeLetraPListing(
  portalUrl: string
): Promise<ListedNewsCard[]> {
  const results: ListedNewsCard[] = [];
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(portalUrl, {
      signal: controller.signal,
      headers: { "User-Agent": BROWSER_UA },
    });
    clearTimeout(timeout);
    if (!res.ok) return results;

    const html = await res.text();
    const blockRegex =
      /<a[^>]+href=["'](https:\/\/www\.letrap\.com\.ar\/[^"']+-n\d+)["'][^>]*>\s*<article[^>]*>([\s\S]*?)<\/article>\s*<\/a>/gi;
    let match: RegExpExecArray | null;

    while ((match = blockRegex.exec(html)) !== null && results.length < 8) {
      const link = match[1].trim();
      const articleHtml = match[2];

      const imgMatch = articleHtml.match(
        /<img[^>]+src=["'](https:\/\/media\.letrap\.com\.ar\/[^"']+)["'][^>]*>/i
      );
      const altMatch = articleHtml.match(
        /<img[^>]+alt=["']([^"']+)["'][^>]*>/i
      );
      const titleMatch = articleHtml.match(
        /<h[1234][^>]+class=["'][^"']*news-article__title[^"']*["'][^>]*>([\s\S]*?)<\/h[1234]>/i
      );

      const imageUrl = imgMatch?.[1]?.trim() || "";
      const title = titleMatch?.[1]
        ? stripExternalMediaNames(
            decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, " "))
          )
        : "";
      const bajada = altMatch?.[1]
        ? stripExternalMediaNames(decodeHtmlEntities(altMatch[1]))
        : undefined;

      if (
        title &&
        imageUrl &&
        !isIgnoredImage(imageUrl) &&
        !shouldExcludeArticle(`${title} ${bajada || ""}`) &&
        !results.some((r) => r.link === link)
      ) {
        results.push({ title, link, imageUrl, bajada });
      }
    }

    // Priorizar notas que mencionen Kicillof / Peronismo / Socialismo / Patria Soberana
    results.sort((a, b) => {
      const aPrio = isPriorityPoliticalTopic(`${a.title} ${a.bajada || ""}`)
        ? 1
        : 0;
      const bPrio = isPriorityPoliticalTopic(`${b.title} ${b.bajada || ""}`)
        ? 1
        : 0;
      return bPrio - aPrio;
    });
  } catch (e) {
    console.warn("Error raspando Letra P:", e);
  }
  return results;
}

export async function scrapeGoogleNewsTopicListing(
  topicUrl: string
): Promise<ListedNewsCard[]> {
  const results: ListedNewsCard[] = [];
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(topicUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": BROWSER_UA,
        "Accept-Language": "es-419,es;q=0.9",
      },
    });
    clearTimeout(timeout);
    if (!res.ok) return results;

    const html = await res.text();
    const cardRegex =
      /<figure[^>]+class=["'][^"']*K0q4G[^"']*["'][^>]*>\s*<img[^>]+src=["'](\/api\/attachments\/[^"']+)["'][^>]*>\s*<\/figure>[\s\S]{1,3800}?<a[^>]+class=["']gPFEn["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;

    let match: RegExpExecArray | null;
    while ((match = cardRegex.exec(html)) !== null && results.length < 6) {
      const rawImgPath = match[1]
        .replace(/-w\d+-h\d+-p-df/i, "-w560-h336-p-df")
        .trim();
      const imageUrl = new URL(
        rawImgPath,
        "https://news.google.com"
      ).toString();
      const rawHref = decodeHtmlEntities(match[2]).replace(/^\.\//, "/");
      const link = new URL(rawHref, "https://news.google.com").toString();
      const title = stripExternalMediaNames(
        decodeHtmlEntities(match[3].replace(/<[^>]+>/g, " "))
          .replace(
            /\s+Hace\s+\d+\s+(?:hora|horas|minuto|minutos|d[ií]a|d[ií]as)[\s\S]*$/i,
            ""
          )
          .trim()
      );

      if (
        title &&
        title.length > 20 &&
        imageUrl &&
        !shouldExcludeArticle(title) &&
        !results.some((r) => r.title === title)
      ) {
        results.push({ title, link, imageUrl });
      }
    }
  } catch (e) {
    console.warn("Error raspando Google News Topic:", e);
  }
  return results;
}

export function clasificarGeografiaChaco(
  texto: string,
  categoriaDefecto: CategoriaSlug = "locales",
  ambitoDestino: AmbitoDestino = "auto"
): {
  categoria: CategoriaSlug;
  localidad: string;
  categorias_extra: CategoriaSlug[];
} {
  const lower = texto.toLowerCase();
  const categoriasExtra: CategoriaSlug[] = [];

  const interiorExtra = [
    ...LOCALIDADES_INTERIOR_CHACO,
    "Puerto Las Palmas",
    "La Leonesa",
    "Las Palmas",
    "El Impenetrable",
    "Fuerte Esperanza",
    "Pampa del Indio",
    "Makallé",
    "Basail",
  ];

  let categoriaFinal: CategoriaSlug = categoriaDefecto;
  let localidadFinal = "Chaco";

  if (categoriaDefecto === "gremial") {
    const mentionsGranResistencia = LOCALIDADES_GRAN_RESISTENCIA.some((loc) =>
      lower.includes(loc.toLowerCase())
    );
    const mentionsInterior = interiorExtra.some((loc) =>
      lower.includes(loc.toLowerCase())
    );
    const isChacoLocal =
      mentionsGranResistencia ||
      lower.includes("upcp") ||
      lower.includes("atech") ||
      lower.includes("utre") ||
      lower.includes("ate chaco") ||
      lower.includes("cgt chaco") ||
      lower.includes("chaco");

    if (mentionsGranResistencia) {
      const matchedCity =
        LOCALIDADES_GRAN_RESISTENCIA.find((loc) =>
          lower.includes(loc.toLowerCase())
        ) || "Resistencia";
      localidadFinal = matchedCity;
      categoriasExtra.push("locales");
    } else if (mentionsInterior) {
      const matchedTown =
        interiorExtra.find((loc) => lower.includes(loc.toLowerCase())) ||
        "Interior del Chaco";
      localidadFinal = matchedTown;
      categoriasExtra.push("interior");
    } else if (isChacoLocal) {
      localidadFinal = "Resistencia, Chaco";
      if (ambitoDestino === "locales" || ambitoDestino === "ambas") {
        categoriasExtra.push("locales");
      }
    } else {
      localidadFinal = "Argentina";
      if (ambitoDestino === "nacionales" || ambitoDestino === "ambas" || ambitoDestino === "auto") {
        categoriasExtra.push("nacionales");
      }
    }

    return {
      categoria: "gremial",
      localidad: localidadFinal,
      categorias_extra: categoriasExtra,
    };
  }

  const isAmbiguousOutsideChaco =
    !lower.includes("chaco") &&
    (lower.includes("bonaerense") ||
      lower.includes("buenos aires") ||
      lower.includes("kicillof") ||
      lower.includes("conurbano") ||
      lower.includes("jujuy") ||
      lower.includes("mendoza") ||
      lower.includes("tucumán") ||
      lower.includes("salta"));

  for (const loc of interiorExtra) {
    if (
      (loc === "San Martín" || loc === "General José de San Martín") &&
      (isAmbiguousOutsideChaco || (!lower.includes("chaco") && loc === "San Martín"))
    ) {
      continue;
    }
    if (new RegExp(`\\b${loc.toLowerCase()}\\b`, "i").test(lower)) {
      categoriaFinal =
        categoriaDefecto === "politica" ? "politica" : "interior";
      localidadFinal = loc;
      if (ambitoDestino === "locales" || ambitoDestino === "ambas") {
        categoriasExtra.push("locales");
      }
      if (categoriaFinal !== "interior") categoriasExtra.push("interior");
      return {
        categoria: categoriaFinal,
        localidad: localidadFinal,
        categorias_extra: categoriasExtra,
      };
    }
  }

  for (const loc of LOCALIDADES_GRAN_RESISTENCIA) {
    if (new RegExp(`\\b${loc.toLowerCase()}\\b`, "i").test(lower)) {
      categoriaFinal =
        categoriaDefecto === "politica" ? "politica" : "locales";
      localidadFinal = loc;
      if (categoriaFinal !== "locales") categoriasExtra.push("locales");
      if (ambitoDestino === "nacionales" || ambitoDestino === "ambas") {
        categoriasExtra.push("nacionales");
      }
      return {
        categoria: categoriaFinal,
        localidad: localidadFinal,
        categorias_extra: categoriasExtra,
      };
    }
  }

  const locMap: Record<CategoriaSlug, string> = {
    locales: "Resistencia",
    interior: "Interior del Chaco",
    politica: "Argentina",
    gremial: "Argentina",
    economia: "Argentina",
    nacionales: "Argentina",
    internacionales: "Internacional",
    tecnologia: "Tecnología",
  };
  localidadFinal = locMap[categoriaDefecto] || "Argentina";

  if (ambitoDestino === "locales" && categoriaFinal !== "locales") {
    categoriasExtra.push("locales");
    localidadFinal = "Chaco";
  } else if (ambitoDestino === "nacionales" && categoriaFinal !== "nacionales") {
    categoriasExtra.push("nacionales");
  } else if (ambitoDestino === "ambas") {
    if (categoriaFinal !== "locales") categoriasExtra.push("locales");
    if (categoriaFinal !== "nacionales") categoriasExtra.push("nacionales");
  }

  return {
    categoria: categoriaFinal,
    localidad: localidadFinal,
    categorias_extra: categoriasExtra,
  };
}

function normalizeTextSimple(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function isResistenciaOrLocalChacoText(text: string): boolean {
  const norm = normalizeTextSimple(text);
  const markers = [
    "resistencia",
    "barranqueras",
    "fontana",
    "puerto vilelas",
    "gran resistencia",
    "chaco for ever",
    "chacra 213",
    "central norte",
    "sameep",
    "secheep",
    "educacion del chaco",
    "hacienda del chaco",
    "gobierno del chaco",
    "chaco",
  ];
  return markers.some((m) => norm.includes(m));
}

function mapRssCategoryName(rawCategory: string): CategoriaSlug | null {
  const norm = normalizeTextSimple(rawCategory);
  if (!norm) return null;

  if (
    norm === "locales" ||
    norm === "local" ||
    norm.includes("gran resistencia") ||
    norm === "resistencia" ||
    norm === "ciudad" ||
    norm === "sociedad" ||
    norm === "deportes" ||
    norm === "policiales"
  ) {
    return "locales";
  }
  if (norm === "interior" || norm === "provinciales") {
    return "interior";
  }
  if (norm === "politica" || norm === "legislatura") {
    return "politica";
  }
  if (
    norm === "gremial" ||
    norm === "gremiales" ||
    norm.includes("sindicat") ||
    norm === "trabajo" ||
    norm === "paritarias"
  ) {
    return "gremial";
  }
  if (
    norm === "economia" ||
    norm === "produccion" ||
    norm === "agro" ||
    norm === "campo" ||
    norm === "comercio" ||
    norm === "finanzas"
  ) {
    return "economia";
  }
  if (norm === "nacionales" || norm === "nacional" || norm === "pais" || norm === "argentina") {
    return "nacionales";
  }
  if (
    norm === "internacionales" ||
    norm === "internacional" ||
    norm === "mundo" ||
    norm === "exterior" ||
    norm === "mercosur"
  ) {
    return "internacionales";
  }
  if (norm === "tecnologia" || norm === "ciencia" || norm === "innovacion") {
    return "tecnologia";
  }
  return null;
}

/**
 * Regla oficial para el feed https://24chaco.com/feed/
 * Mapea sus <category> a las 8 categorías oficiales de ChacoHoy y refina localidad (Resistencia vs Interior).
 */
export function classifyFrom24ChacoFeed(params: {
  title: string;
  text: string;
  rssCategories?: string[];
}): {
  categoria: CategoriaSlug;
  localidad: string;
  categorias_extra: CategoriaSlug[];
} {
  const fullText = `${params.title} ${params.text}`;
  const normText = normalizeTextSimple(fullText);

  const mappedList: CategoriaSlug[] = [];
  for (const rawCat of params.rssCategories || []) {
    const mapped = mapRssCategoryName(rawCat);
    if (mapped && !mappedList.includes(mapped)) {
      mappedList.push(mapped);
    }
  }

  const interiorTowns = [
    ...LOCALIDADES_INTERIOR_CHACO,
    "Tres Isletas",
    "Pampa del Infierno",
    "El Impenetrable",
    "Fuerte Esperanza",
    "Pampa del Indio",
    "Makallé",
    "Basail",
    "Las Palmas",
    "La Leonesa",
    "Puerto Las Palmas",
  ];

  const matchedInterior = interiorTowns.find((town) =>
    normText.includes(normalizeTextSimple(town))
  );
  const matchedGranResistencia = LOCALIDADES_GRAN_RESISTENCIA.find((city) =>
    normText.includes(normalizeTextSimple(city))
  );

  // Prioridad de categoría principal:
  // Si el feed trae categorías específicas (interior, politica, gremial, economia, internacionales, tecnologia, nacionales),
  // o si trae ["Locales", "Tecnología"] / ["Locales", "Nacionales"], se respeta el orden del feed y se guardan extras.
  const normTitle = normalizeTextSimple(params.title);
  const titleMentionsResistencia = LOCALIDADES_GRAN_RESISTENCIA.some((city) =>
    normTitle.includes(normalizeTextSimple(city))
  );

  let primary: CategoriaSlug = mappedList[0] || "locales";

  if (
    matchedInterior &&
    !titleMentionsResistencia &&
    !mappedList.includes("nacionales") &&
    !mappedList.includes("internacionales")
  ) {
    if (
      mappedList.length === 0 ||
      mappedList.includes("interior") ||
      (primary === "locales" && !matchedGranResistencia)
    ) {
      primary = "interior";
    }
  }

  // Determinar localidad precisa
  let localidad = "Resistencia";
  if (primary === "interior") {
    localidad = matchedInterior || "Interior del Chaco";
  } else if (primary === "locales") {
    localidad = matchedGranResistencia || "Resistencia";
  } else if (primary === "internacionales") {
    localidad = matchedGranResistencia || (normText.includes("chaco") ? "Chaco" : "Internacional");
  } else if (primary === "nacionales") {
    localidad = matchedInterior || matchedGranResistencia || "Argentina";
  } else {
    localidad =
      matchedGranResistencia ||
      matchedInterior ||
      (normText.includes("chaco") ? "Resistencia" : "Argentina");
  }

  const extras: CategoriaSlug[] = mappedList.filter((c) => c !== primary);
  if (matchedInterior && primary !== "interior" && !extras.includes("interior")) {
    extras.push("interior");
  }
  if (
    (matchedGranResistencia || isResistenciaOrLocalChacoText(fullText)) &&
    primary !== "locales" &&
    primary !== "interior" &&
    !extras.includes("locales") &&
    mappedList.includes("locales")
  ) {
    extras.push("locales");
  }

  return {
    categoria: primary,
    localidad,
    categorias_extra: extras,
  };
}

async function fetchExtendedTopicContext(headline: string): Promise<string[]> {
  const snippets: string[] = [];
  try {
    const cleanQuery = headline
      .replace(/[^\w\sáéíóúñÁÉÍÓÚÑ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 7)
      .join(" ");
    const url = `https://www.bing.com/news/search?q=${encodeURIComponent(
      cleanQuery
    )}&format=rss&setlang=es-AR`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": BROWSER_UA },
    });
    clearTimeout(timeout);
    if (!res.ok) return snippets;

    const xml = await res.text();
    const descRegex =
      /<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>|<description>([\s\S]*?)<\/description>/gi;
    let m: RegExpExecArray | null;
    while ((m = descRegex.exec(xml)) !== null && snippets.length < 4) {
      const raw = stripExternalMediaNames(
        decodeHtmlEntities((m[1] || m[2] || "").replace(/<[^>]+>/g, " "))
      );
      if (
        raw.length > 60 &&
        !raw.toLowerCase().includes("bing news") &&
        !shouldExcludeArticle(raw) &&
        !snippets.some((s) => s.slice(0, 40) === raw.slice(0, 40))
      ) {
        snippets.push(raw);
      }
    }
  } catch {
    // Continuar sin snippets externos
  }
  return snippets;
}

export async function buildComprehensiveArticle(params: {
  titulo: string;
  categoria: CategoriaSlug;
  localidad: string;
  existingParagraphs?: string[];
}): Promise<{
  volanta: string;
  bajada: string;
  contenido_html: string;
}> {
  const { titulo, categoria, localidad, existingParagraphs = [] } = params;
  const volanta = getEditorialVolanta(categoria, titulo);

  const validExisting = existingParagraphs
    .map((p) => stripExternalMediaNames(p))
    .filter((p) => p.length > 45 && !shouldExcludeArticle(p));

  if (validExisting.length >= 4) {
    const bajada = validExisting[0].slice(0, 260);
    const htmlParts: string[] = [];
    validExisting.forEach((p, idx) => {
      if (p === p.toUpperCase() && p.length < 95) {
        htmlParts.push(`<h3>${toSentenceCaseHeadline(p)}</h3>`);
      } else {
        if (idx === 2 && !htmlParts.some((h) => h.startsWith("<h3>"))) {
          htmlParts.push(`<h3>Claves y alcance del tema</h3>`);
        }
        htmlParts.push(`<p>${p}</p>`);
      }
    });
    return { volanta, bajada, contenido_html: htmlParts.join("") };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const extraSnippets = await fetchExtendedTopicContext(titulo);
  const contextMaterial = [...validExisting, ...extraSnippets]
    .filter(Boolean)
    .join("\n");

  if (apiKey) {
    try {
      const prompt = `Eres la redacción periodística de Chaco Hoy. Redacta una noticia extensa, completa, seria e informativa (mínimo 4 párrafos largos y un subtítulo <h3>) sobre el siguiente hecho.
REGLAS ESTRICTAS:
1. PROHIBIDO mencionar a otros medios o fuentes externas (nunca menciones Infobae, Clarín, La Nación, Ámbito, Google News, Letra P, InfoGremiales, Chaco Día por Día).
2. Enfoque editorial: prioriza análisis de derechos laborales, paritarias, gremios, economía real, federalismo, Axel Kicillof, Peronismo, Socialismo y Patria Soberana cuando corresponda.
3. Devuelve ÚNICAMENTE un JSON válido:
{
  "volanta": "${volanta}",
  "bajada": "Copete periodístico informativo de 2 oraciones",
  "contenido_html": "<p>Párrafo 1...</p><p>Párrafo 2...</p><h3>Subtítulo</h3><p>Párrafo 3...</p><p>Párrafo 4...</p>"
}

Titular: ${titulo}
Sección: ${categoria} (${localidad})
Datos:
${contextMaterial}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const textOut = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const parsed = JSON.parse(textOut);
        if (parsed.contenido_html && parsed.contenido_html.length > 300) {
          return {
            volanta: parsed.volanta || volanta,
            bajada: stripExternalMediaNames(parsed.bajada || titulo),
            contenido_html: stripExternalMediaNames(parsed.contenido_html),
          };
        }
      }
    } catch {
      // Fallback editorial estructurado
    }
  }

  const cleanTitle = titulo.replace(/\.$/, "").trim();
  const leadSnippet =
    extraSnippets[0] ||
    validExisting[0] ||
    `${cleanTitle}, en una jornada marcada por definiciones relevantes para el sector y el seguimiento de la agenda pública.`;

  const bajada =
    leadSnippet.length > 75
      ? leadSnippet.slice(0, 260)
      : `${cleanTitle}. Informe completo con el contexto actualizado, los puntos centrales y las repercusiones del tema.`;

  const paragraphs: string[] = [];
  paragraphs.push(
    `<p>${cleanTitle}. ${
      extraSnippets[0] && extraSnippets[0] !== cleanTitle
        ? extraSnippets[0]
        : "El tema ganó centralidad en la agenda informativa tras conocerse los últimos detalles y evaluaciones del sector."
    }</p>`
  );

  if (extraSnippets[1]) {
    paragraphs.push(`<p>${extraSnippets[1]}</p>`);
  } else {
    paragraphs.push(
      `<p>Los datos relevados marcan una etapa clave de definiciones, con seguimiento permanente sobre su impacto concreto en la comunidad, los trabajadores y la economía regional.</p>`
    );
  }

  const subtituloPorSeccion: Record<CategoriaSlug, string> = {
    locales: "Impacto y seguimiento en el área metropolitana",
    interior: "Alcance en las localidades del interior chaqueño",
    politica: "Claves del escenario político y federal",
    gremial: "Agenda sindical, paritarias y reclamos del sector",
    economia: "Análisis de los indicadores y perspectivas",
    nacionales: "Los puntos centrales y el impacto federal",
    internacionales: "Repercusiones y contexto global",
    tecnologia: "Detalles técnicos y avances del desarrollo",
  };
  paragraphs.push(`<h3>${subtituloPorSeccion[categoria]}</h3>`);

  if (extraSnippets[2]) {
    paragraphs.push(`<p>${extraSnippets[2]}</p>`);
  } else {
    const contexto: Record<CategoriaSlug, string> = {
      locales:
        "En Resistencia y el área metropolitana, organizaciones sociales, vecinales y sectores productivos siguen de cerca la evolución de la medida y su alcance cotidiano.",
      interior:
        "En las localidades del interior del Chaco, la noticia adquiere relevancia estratégica por su impacto directo en el desarrollo productivo y la integración territorial.",
      politica:
        "Desde los distintos espacios del campo nacional y popular, con eje en la agenda federal y el fortalecimiento de la soberanía, se remarcaron las prioridades para defender el trabajo, la producción y el rol del Estado.",
      gremial:
        "Las organizaciones sindicales y las centrales obreras mantienen el estado de alerta y diálogo permanente en defensa del poder adquisitivo, las paritarias libres y las condiciones laborales en todo el país y en el Chaco.",
      economia:
        "Especialistas señalan que la evolución de los precios, el salario real y las condiciones financieras serán determinantes para el nivel de actividad en los próximos meses.",
      nacionales:
        "A nivel nacional, gobernadores, intendentes y referentes sectoriales evalúan el alcance federal de las decisiones y su impacto en las economías provinciales.",
      internacionales:
        "En el plano internacional, analistas siguen de cerca las consecuencias diplomáticas, comerciales y geopolíticas de los acontecimientos recientes.",
      tecnologia:
        "Referentes del ecosistema tecnológico destacaron los alcances de la innovación y su adopción progresiva por parte de usuarios e instituciones.",
    };
    paragraphs.push(`<p>${contexto[categoria]}</p>`);
  }

  paragraphs.push(
    `<p>Se aguardan nuevas definiciones y ampliaciones informativas en las próximas horas para completar el cuadro de situación.</p>`
  );

  return {
    volanta,
    bajada: stripExternalMediaNames(bajada),
    contenido_html: paragraphs.join(""),
  };
}
