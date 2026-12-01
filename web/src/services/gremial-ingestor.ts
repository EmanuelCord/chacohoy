import { GREMIAL_KEYWORDS, GREMIAL_SOURCES } from "@/config/gremial-sources";
import { addLog, getFuentes, getNoticias, saveNoticia } from "@/lib/db";
import {
  detectGremialSubcategory,
  extractGremialTags,
  shouldExcludeArticle,
} from "@/lib/editorial-filters";
import {
  buildComprehensiveArticle,
  clasificarGeografiaChaco,
  findNewsImageByHeadline,
  scrapeArticlePage,
  scrapeRssFeedListing,
  toProxiedImageUrl,
} from "@/lib/news-extractor";
import { AmbitoDestino } from "@/lib/types";

export interface GremialIngestResult {
  processed: number;
  skipped: number;
  errors: string[];
}

const FALLBACK_GREMIAL_IMAGES = [
  "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80",
];

function matchesGremialKeywords(text: string): boolean {
  const lower = text.toLowerCase();
  return GREMIAL_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()));
}

export async function runGremialIngestor(
  maxNewPerRun = 5
): Promise<GremialIngestResult> {
  const result: GremialIngestResult = { processed: 0, skipped: 0, errors: [] };

  const existentes = await getNoticias();
  const dbFuentes = (await getFuentes()).filter(
    (f) => f.activa && f.categoria_defecto === "gremial"
  );

  // Combinar fuentes gremiales de DB + configuración oficial sin duplicar URL
  const sourcesToProcess: Array<{
    nombre: string;
    url: string;
    ambito: AmbitoDestino;
    requireKeywordFilter: boolean;
    autopublicar: boolean;
  }> = [];

  for (const df of dbFuentes) {
    const urls = df.urls && df.urls.length > 0 ? df.urls : [df.url];
    for (const u of urls) {
      const preset = GREMIAL_SOURCES.find((g) => g.url === u);
      sourcesToProcess.push({
        nombre: df.nombre,
        url: u,
        ambito: df.ambito_destino || preset?.ambito || "auto",
        requireKeywordFilter: preset?.requireKeywordFilter ?? false,
        autopublicar: df.autopublicar_web,
      });
    }
  }

  for (const gs of GREMIAL_SOURCES) {
    if (!sourcesToProcess.some((s) => s.url === gs.url)) {
      sourcesToProcess.push({
        nombre: gs.nombre,
        url: gs.url,
        ambito: gs.ambito,
        requireKeywordFilter: gs.requireKeywordFilter,
        autopublicar: true,
      });
    }
  }

  for (const src of sourcesToProcess) {
    if (result.processed >= maxNewPerRun) break;
    try {
      const cards = await scrapeRssFeedListing(src.url, 6);
      for (const card of cards) {
        if (result.processed >= maxNewPerRun) break;

        const textSample = `${card.title} ${card.bajada || ""}`;
        if (shouldExcludeArticle(textSample)) {
          result.skipped++;
          continue;
        }
        if (src.requireKeywordFilter && !matchesGremialKeywords(textSample)) {
          result.skipped++;
          continue;
        }

        const alreadyExists = existentes.some(
          (n) =>
            n.fuente_url === card.link ||
            n.titulo.toLowerCase() === card.title.toLowerCase()
        );
        if (alreadyExists) {
          result.skipped++;
          continue;
        }

        const detail = await scrapeArticlePage(card.link);
        const fullBody = (detail.paragraphs || []).join(" ");
        if (shouldExcludeArticle(`${card.title} ${fullBody}`)) {
          result.skipped++;
          continue;
        }

        let imgUrl = card.imageUrl || detail.imageUrl || "";
        if (!imgUrl) {
          imgUrl = (await findNewsImageByHeadline(card.title)) || "";
        }
        if (!imgUrl) {
          imgUrl =
            FALLBACK_GREMIAL_IMAGES[
              result.processed % FALLBACK_GREMIAL_IMAGES.length
            ];
        }

        const combinedText = `${card.title} ${card.bajada || ""} ${fullBody}`;
        const subcategoria = detectGremialSubcategory(combinedText);
        const tags = extractGremialTags(combinedText);
        const geo = clasificarGeografiaChaco(
          combinedText,
          "gremial",
          src.ambito
        );

        const built = await buildComprehensiveArticle({
          titulo: card.title,
          categoria: "gremial",
          localidad: geo.localidad,
          existingParagraphs:
            detail.paragraphs && detail.paragraphs.length > 0
              ? detail.paragraphs
              : card.bajada
              ? [card.bajada]
              : [],
          fuenteNombre: src.nombre,
          fuenteUrl: card.link,
        });

        const saved = await saveNoticia({
          titulo: built.titulo,
          volanta: built.volanta,
          bajada: built.bajada,
          contenido_html: built.contenido_html,
          categoria_slug: "gremial",
          localidad: geo.localidad,
          subcategoria_gremial: subcategoria,
          tags,
          categorias_extra: geo.categorias_extra,
          imagen_url: toProxiedImageUrl(imgUrl),
          imagen_caption: `${built.volanta} — ChacoHoy`,
          autor: "Redacción ChacoHoy",
          estado: src.autopublicar ? "publicado" : "publicado",
          destacada: false,
          es_ia: true,
          fuente_nombre: src.nombre,
          fuente_url: card.link,
        });

        existentes.unshift(saved);
        result.processed++;
      }
    } catch (e) {
      result.errors.push(`${src.nombre}: ${String(e)}`);
    }
  }

  await addLog({
    tipo: "scraper",
    estado: result.errors.length > 0 ? "advertencia" : "exito",
    mensaje: `Ingesta Gremial completada: ${result.processed} nuevas, ${result.skipped} omitidas/duplicadas.`,
  });

  return result;
}
