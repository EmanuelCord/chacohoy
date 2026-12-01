import { CategoriaSlug, Noticia } from "./types";

export const IG_CHACOHOY_CLOSING =
  "💻📱 Ver nota completa\n🌐 chacohoy.vercel.app\n➡️ Link en la Bio.";

export type SocialCopyInput = Pick<
  Noticia,
  "titulo" | "bajada" | "contenido_html" | "categoria_slug" | "localidad" | "volanta" | "tags"
>;

const CATEGORY_TITLE_EMOJIS: Record<CategoriaSlug, string> = {
  locales: "📍🗞️",
  interior: "🌾📢",
  politica: "🏛️⚖️",
  gremial: "✊📢",
  economia: "📊💰",
  nacionales: "🇦🇷📰",
  internacionales: "🌍🗞️",
  tecnologia: "🤖💡",
};

const CATEGORY_HASHTAG: Record<CategoriaSlug, string> = {
  locales: "#Resistencia",
  interior: "#InteriorChaco",
  politica: "#Politica",
  gremial: "#Gremial",
  economia: "#Economia",
  nacionales: "#Argentina",
  internacionales: "#Internacionales",
  tecnologia: "#Tecnologia",
};

const CATEGORY_CONTEXT_LABEL: Record<CategoriaSlug, string> = {
  locales: "en el Gran Resistencia",
  interior: "en el interior provincial",
  politica: "en la agenda institucional",
  gremial: "en el ámbito laboral y sindical",
  economia: "en la actividad económica y comercial",
  nacionales: "en el escenario nacional",
  internacionales: "en la agenda internacional",
  tecnologia: "en innovación y tecnología",
};

function decodeBasicEntities(str: string): string {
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

function stripTagsAndClean(htmlOrText: string): string {
  return decodeBasicEntities((htmlOrText || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function extractParagraphsFromHtml(html: string): string[] {
  const paragraphs: string[] = [];
  const matches = (html || "").matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  for (const m of matches) {
    const clean = stripTagsAndClean(m[1]);
    if (clean.length > 35) {
      paragraphs.push(clean);
    }
  }
  if (paragraphs.length === 0) {
    const plain = stripTagsAndClean(html);
    if (plain.length > 35) {
      paragraphs.push(plain);
    }
  }
  return paragraphs;
}

function toCamelHashtag(raw: string): string {
  const cleaned = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim();
  if (!cleaned) return "";
  const pascal = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
  return pascal.length >= 3 ? `#${pascal}` : "";
}

function buildFiveHashtags(noticia: SocialCopyInput): string[] {
  const result: string[] = [];
  const seenLower = new Set<string>();

  const pushUnique = (tag: string) => {
    if (!tag || result.length >= 5) return;
    const normalized = tag.startsWith("#") ? tag : `#${tag}`;
    const lower = normalized.toLowerCase();
    if (!seenLower.has(lower) && normalized.length > 2) {
      seenLower.add(lower);
      result.push(normalized);
    }
  };

  pushUnique("#ChacoHoy");
  pushUnique("#Chaco");
  pushUnique(CATEGORY_HASHTAG[noticia.categoria_slug] || "#Actualidad");

  if (noticia.localidad) {
    pushUnique(toCamelHashtag(noticia.localidad));
  }

  for (const t of noticia.tags || []) {
    pushUnique(toCamelHashtag(t));
  }

  const defaults = [
    "#NoticiasChaco",
    "#Actualidad",
    "#Periodismo",
    "#Informacion",
    "#Argentina",
  ];
  for (const d of defaults) {
    pushUnique(d);
  }

  return result.slice(0, 5);
}

function trimAtWordBoundary(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, Math.max(0, maxLen - 1)).trim();
  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace > maxLen * 0.5) {
    return `${sliced.slice(0, lastSpace)}…`;
  }
  return `${sliced}…`;
}

function countEmojiLike(text: string): number {
  const matches = text.match(/\p{Extended_Pictographic}/gu);
  return matches ? matches.length : 0;
}

export function buildSocialCopyFallback(noticia: SocialCopyInput): string {
  const titleEmojis = CATEGORY_TITLE_EMOJIS[noticia.categoria_slug] || "📰📍";
  const cleanTitulo = stripTagsAndClean(noticia.titulo);
  const titleLine = `${titleEmojis} ${cleanTitulo}`;

  const cleanBajada = stripTagsAndClean(noticia.bajada || "");
  const htmlParagraphs = extractParagraphsFromHtml(noticia.contenido_html || "");

  const dedupedBody = htmlParagraphs.filter((p) => {
    if (!cleanBajada) return true;
    const bajadaHead = cleanBajada.slice(0, 45).toLowerCase();
    return !p.toLowerCase().startsWith(bajadaHead);
  });

  let p1Base = cleanBajada || htmlParagraphs[0] || cleanTitulo;
  let p2Base = dedupedBody[0] || "";

  if (!p2Base) {
    const sentences = p1Base
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20);
    if (sentences.length >= 2) {
      const mid = Math.ceil(sentences.length / 2);
      p1Base = sentences.slice(0, mid).join(" ");
      p2Base = sentences.slice(mid).join(" ");
    } else {
      const locText = noticia.localidad || "Chaco";
      const catCtx =
        CATEGORY_CONTEXT_LABEL[noticia.categoria_slug] || "en la provincia";
      p2Base = `El seguimiento informativo cobra relevancia en ${locText} ${catCtx}, con todos los detalles, datos oficiales y repercusiones disponibles en el portal.`;
    }
  }

  // Exactamente 4 emojis distribuidos entre ambos párrafos (dentro de "3 o 4 emojis")
  const p1 = `📌 ${p1Base} 🗞️`;
  let p2 = `🔎 ${p2Base} 📍`;

  const hashtagsLine = buildFiveHashtags(noticia).join(" ");
  const fixedTail = `\n\n${hashtagsLine}\n\n${IG_CHACOHOY_CLOSING}`;
  const headerAndP1 = `${titleLine}\n\n${p1}\n\n`;

  const maxTotal = 1990;
  const availableForP2 = maxTotal - headerAndP1.length - fixedTail.length;
  if (availableForP2 > 40 && p2.length > availableForP2) {
    p2 = trimAtWordBoundary(p2, availableForP2);
  }

  let output = `${headerAndP1}${p2}${fixedTail}`;
  if (output.length >= 2000) {
    const allowedP1 = Math.max(80, 1980 - titleLine.length - 4 - fixedTail.length);
    const trimmedP1 = trimAtWordBoundary(p1, allowedP1);
    output = `${titleLine}\n\n${trimmedP1}${fixedTail}`;
  }

  return output;
}

export function ensureIgChacoHoyFormat(
  rawText: string,
  fallbackNoticia: SocialCopyInput
): string {
  let cleaned = (rawText || "")
    .replace(/^```[\w]*\s*/i, "")
    .replace(/\s*```$/i, "")
    .replace(
      /^(?:aqu[ií]\s+tienes|este\s+es|copia\s+lista|copy\s+para\s+redes)[^:\n]*:\s*/i,
      ""
    )
    .trim();

  if (!cleaned || cleaned.length < 80) {
    return buildSocialCopyFallback(fallbackNoticia);
  }

  // Normalizar dominio si apareció con espacio ("Chaco hoy.vercel.app" -> "chacohoy.vercel.app")
  cleaned = cleaned.replace(/chaco\s+hoy\.vercel\.app/gi, "chacohoy.vercel.app");

  // Quitar cualquier bloque de cierre parcial al final para re-adjuntar el cierre canónico exacto
  cleaned = cleaned
    .replace(
      /\n*(?:💻\s*📱|💻|📱)?\s*ver\s+nota\s+completa[\s\S]*$/i,
      ""
    )
    .trim();

  // Verificar que tenga al menos 3 emojis en el cuerpo/título y hashtags
  const hashtagMatches = cleaned.match(/#[A-Za-zÁÉÍÓÚÑáéíóúñ0-9_]+/g) || [];
  let hashtagsLine = "";
  if (hashtagMatches.length === 5) {
    // Usar el cuerpo tal cual si ya cerró con 5 hashtags o normalizar su ubicación al final
    hashtagsLine = "";
  } else {
    // Limpiar hashtags existentes si no eran 5 y colocar exactamente 5 al final del cuerpo
    cleaned = cleaned
      .replace(/(?:\s+#[A-Za-zÁÉÍÓÚÑáéíóúñ0-9_]+)+\s*$/g, "")
      .trim();
    hashtagsLine = buildFiveHashtags(fallbackNoticia).join(" ");
  }

  const tail = `${hashtagsLine ? `\n\n${hashtagsLine}` : ""}\n\n${IG_CHACOHOY_CLOSING}`;

  if (countEmojiLike(cleaned) < 3) {
    return buildSocialCopyFallback(fallbackNoticia);
  }

  const maxBodyLen = 1990 - tail.length;
  if (cleaned.length > maxBodyLen) {
    cleaned = trimAtWordBoundary(cleaned, maxBodyLen);
  }

  return `${cleaned}${tail}`;
}
