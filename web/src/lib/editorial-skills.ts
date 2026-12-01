import {
  buildSocialCopyFallback,
  ensureIgChacoHoyFormat,
  SocialCopyInput,
} from "./social-copy";

/**
 * Regla 1 (periodismo-skill):
 * Redacción periodística profesional, verificación de fuentes, pirámide invertida
 * y prevención estricta de plagio o parafraseo mecánico.
 */
export const PERIODISMO_SKILL_RULES = `REGLAS EDITORIALES OBLIGATORIAS (periodismo-skill):
1. PROPÓSITO Y RIGOR: Actúa como un periodista profesional de Chaco Hoy enfocado en contenidos rigurosos, formales y con 100% de originalidad, garantizando la correcta atribución de fuentes y evitando cualquier tipo de plagio o parafraseo mecánico.
2. TONO: Formal, objetivo, analítico y respetuoso, adaptado a medios de comunicación profesionales.
3. ESTRUCTURA INFORMATIVA: Aplica la técnica de la pirámide invertida (lo más importante primero: qué, quién, cuándo, dónde, por qué y cómo).
4. CLARIDAD Y CONCISIÓN: Evita redundancias, muletillas y lenguaje publicitario o sensacionalista innecesario.
5. ATRIBUCIÓN EXPLÍCITA: Toda afirmación basada en datos externos, declaraciones o informes debe ser explícitamente atribuida a su fuente original (ej.: "según el informe publicado por...", "de acuerdo con declaraciones difundidas por...").
6. CITAS TEXTUALES Y ENTRECOMILLADO: Las palabras exactas de personas o documentos oficiales deben ir rigurosamente entrecomilladas y acreditadas.
7. SÍNTESIS Y REELABORACIÓN ANALÍTICA: Al procesar información de referencia, NO recurras al reemplazo mecánico de sinónimos ni al copiado literal; sintetiza los conceptos clave y aporta contexto analítico propio para garantizar una redacción 100% original.
8. TRANSPARENCIA EN DATOS: Verifica cifras, estadísticas o fechas incluidas en el material y cita a la entidad responsable de su medición o difusión.
9. ENTREGA LIMPIA: No incluyas sugerencias, comentarios meta ni aclaraciones editoriales; entrega únicamente el texto periodístico final listo para publicar.`;

/**
 * Regla 2 (ig-chacohoy-skill):
 * Copywriter para redes sociales de Chaco Hoy (extractos < 2000 caracteres).
 */
export const IG_CHACOHOY_SKILL_RULES = `REGLAS DE COPY PARA REDES SOCIALES (ig-chacohoy-skill):
Eres copywriter de Chaco Hoy. Crea un texto de extracto periodístico de MENOS DE 2000 CARACTERES con esta estructura exacta:
1) Título con emojis (una sola línea atractiva e informativa).
2) Exactamente dos párrafos informativos claros, rigurosos y con entre 3 y 4 emojis en total distribuidos entre ambos párrafos.
3) Añade exactamente 5 hashtags relevantes al final de los párrafos.
4) Cierre obligatorio al final del texto con exactamente estas 3 líneas:
💻📱 Ver nota completa
🌐 chacohoy.vercel.app
➡️ Link en la Bio.
5) Entrega ÚNICAMENTE el texto final limpio listo para copiar, sin saludos, sin explicaciones, sin comillas externas y sin bloques markdown.`;

function htmlToPlainText(html: string): string {
  return (html || "")
    .replace(/<\/(?:p|h[1-6]|li|div)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export async function generateSocialCopyWithAI(
  noticia: SocialCopyInput
): Promise<{ caption: string; source: "gemini" | "fallback" }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      caption: buildSocialCopyFallback(noticia),
      source: "fallback",
    };
  }

  const bodyPlain = htmlToPlainText(noticia.contenido_html || "").slice(0, 2400);
  const prompt = `${IG_CHACOHOY_SKILL_RULES}

Genera el copy para Instagram y Facebook basado en esta noticia de Chaco Hoy:
- Titular: ${noticia.titulo}
- Volanta: ${noticia.volanta || "ACTUALIDAD"}
- Categoría: ${noticia.categoria_slug}
- Localidad: ${noticia.localidad || "Chaco"}
- Bajada: ${noticia.bajada || ""}
- Cuerpo: ${bodyPlain}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (res.ok) {
      const data = await res.json();
      const rawOut = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (rawOut.trim().length > 80) {
        return {
          caption: ensureIgChacoHoyFormat(rawOut, noticia),
          source: "gemini",
        };
      }
    }
  } catch (e) {
    console.warn("ig-chacohoy-skill fallback:", e);
  } finally {
    clearTimeout(timeout);
  }

  return {
    caption: buildSocialCopyFallback(noticia),
    source: "fallback",
  };
}
