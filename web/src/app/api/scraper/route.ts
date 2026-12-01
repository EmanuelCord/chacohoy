import { NextRequest, NextResponse } from "next/server";
import {
  addLog,
  deleteFuente,
  deleteNoticia,
  getFuentes,
  getLogs,
  getNoticias,
  saveFuente,
  saveNoticia,
} from "@/lib/db";
import {
  detectGremialSubcategory,
  extractGremialTags,
  shouldExcludeArticle,
} from "@/lib/editorial-filters";
import {
  buildComprehensiveArticle,
  classifyFrom24ChacoFeed,
  clasificarGeografiaChaco,
  findNewsImageByHeadline,
  ListedNewsCard,
  scrape24ChacoFeedListing,
  scrapeArticlePage,
  scrapeGoogleNewsTopicListing,
  scrapeLetraPListing,
  scrapeRssFeedListing,
  toProxiedImageUrl,
  toSentenceCaseHeadline,
} from "@/lib/news-extractor";
import { runGremialIngestor } from "@/services/gremial-ingestor";
import { CategoriaSlug } from "@/lib/types";

const CHACO_24_FEED_URLS = ["https://24chaco.com/feed/"];

export async function GET() {
  const logs = await getLogs();
  return NextResponse.json({ logs });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  if (body.action === "rewrite_text") {
    const articleUrl: string = body.articleUrl || "";
    const rawText: string = body.rawText || "";

    const scraped = articleUrl ? await scrapeArticlePage(articleUrl) : {};
    const titleBase = toSentenceCaseHeadline(
      scraped.title || rawText.split(".")[0] || "Noticia de Chaco Hoy"
    );
    const existingParagraphs =
      scraped.paragraphs && scraped.paragraphs.length > 0
        ? scraped.paragraphs
        : rawText.split(/\n+/).filter(Boolean);

    if (shouldExcludeArticle(`${titleBase} ${existingParagraphs.join(" ")}`)) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Artículo bloqueado por la línea editorial (filtro de exclusión activo).",
        },
        { status: 400 }
      );
    }

    const geo = clasificarGeografiaChaco(
      `${titleBase} ${existingParagraphs.join(" ")}`,
      "locales"
    );

    let extractedSourceName: string | undefined;
    if (articleUrl) {
      try {
        extractedSourceName = new URL(articleUrl).hostname.replace(/^www\./i, "");
      } catch {
        extractedSourceName = undefined;
      }
    }

    const built = await buildComprehensiveArticle({
      titulo: titleBase,
      categoria: geo.categoria,
      localidad: geo.localidad,
      existingParagraphs,
      fuenteNombre: extractedSourceName,
      fuenteUrl: articleUrl || undefined,
      timeoutMs: 20000,
    });

    await addLog({
      tipo: "ia_gemini",
      estado: "exito",
      mensaje: `Noticia redactada con periodismo-skill y clasificada en '${geo.categoria}' (${geo.localidad}).`,
    });

    return NextResponse.json({
      resultado: {
        titulo_reescrito: built.titulo,
        volanta: built.volanta,
        bajada: built.bajada,
        desarrollo_html: built.contenido_html,
        categoria: geo.categoria,
        localidad: geo.localidad,
        imagen_url: toProxiedImageUrl(scraped.imageUrl),
      },
    });
  }

  const targetCategoria = (body.categoria || undefined) as
    | CategoriaSlug
    | undefined;

  if (targetCategoria === "gremial") {
    const gremialSummary = await runGremialIngestor(8);
    await addLog({
      tipo: "scraper",
      estado: "exito",
      mensaje: `Extracción exclusiva para 'Gremial': ${gremialSummary.processed} noticias nuevas.`,
    });
    return NextResponse.json({
      ok: true,
      categoria: "gremial",
      nuevas: gremialSummary.processed,
      gremial: gremialSummary,
      message: `Extracción de Gremial completada: ${gremialSummary.processed} noticias nuevas.`,
    });
  }

  // 1. Limpiar fuentes heredadas (chaco.gob.ar / chacodiapordia feed general) y asegurar regla oficial 24chaco.com/feed/
  const allFuentes = await getFuentes();
  for (const f of allFuentes) {
    if (
      f.url.includes("chaco.gob.ar") ||
      f.url === "https://chacodiapordia.com/feed/"
    ) {
      await deleteFuente(f.id);
    }
  }

  const has24Chaco = (await getFuentes()).some((f) =>
    f.url.includes("24chaco.com/feed")
  );
  if (!has24Chaco) {
    await saveFuente({
      id: "f-24chaco-oficial",
      nombre: "24Chaco - Feed Oficial (Regla por Categorías)",
      url: "https://24chaco.com/feed/",
      urls: CHACO_24_FEED_URLS,
      tipo: "rss",
      categoria_defecto: "locales",
      ambito_destino: "auto",
      activa: true,
      autopublicar_web: true,
      autopublicar_redes: false,
    });
  }

  // 2. Purgar noticias excluidas, de chaco.gob.ar, placeholders "Google Noticias",
  // limpiar etiqueta errónea "locales" en notas nacionales/no-Chaco y falsos positivos de San Martín (Buenos Aires).
  const prevNoticias = await getNoticias();
  for (const prev of prevNoticias) {
    const titleLower = (prev.titulo || "").trim().toLowerCase();
    if (
      shouldExcludeArticle(`${prev.titulo} ${prev.bajada} ${prev.contenido_html}`) ||
      (prev.fuente_url && prev.fuente_url.includes("chaco.gob.ar")) ||
      titleLower === "google noticias"
    ) {
      await deleteNoticia(prev.id);
      continue;
    }

    const textLower = `${prev.titulo} ${prev.bajada}`.toLowerCase();
    const mentionsChacoLocal =
      /\bresistencia\b/i.test(textLower) ||
      textLower.includes("barranqueras") ||
      textLower.includes("fontana") ||
      textLower.includes("puerto vilelas") ||
      textLower.includes("chaco") ||
      textLower.includes("chaqueñ") ||
      textLower.includes("upcp") ||
      textLower.includes("atech") ||
      textLower.includes("utre");

    let changed = false;
    let nextCat = prev.categoria_slug;
    let nextLoc = prev.localidad;
    let nextExtras = Array.isArray(prev.categorias_extra)
      ? [...prev.categorias_extra]
      : [];

    // Corregir falso positivo de San Martín fuera del Chaco (Buenos Aires, Jujuy, etc.)
    if (prev.localidad === "San Martín" && !textLower.includes("chaco")) {
      nextLoc = "Argentina";
      nextExtras = nextExtras.filter((c) => c !== "interior");
      if (nextCat === "interior") nextCat = "politica";
      changed = true;
    }

    // Quitar de Locales notas nacionales que no mencionan Resistencia/Chaco
    if (!prev.fuente_url?.includes("24chaco.com") && !mentionsChacoLocal) {
      if (nextExtras.includes("locales")) {
        nextExtras = nextExtras.filter((c) => c !== "locales");
        changed = true;
      }
      if (nextCat === "locales") {
        nextCat =
          textLower.includes("dólar") || textLower.includes("deuda")
            ? "economia"
            : "nacionales";
        nextLoc = "Argentina";
        changed = true;
      } else if (nextLoc === "Chaco" || nextLoc === "Resistencia") {
        nextLoc = "Argentina";
        changed = true;
      }
    }

    if (changed) {
      await saveNoticia({
        ...prev,
        categoria_slug: nextCat,
        localidad: nextLoc,
        categorias_extra: nextExtras,
      });
    }
  }

  const fuentes = (await getFuentes()).filter((f) => {
    if (!f.activa || f.categoria_defecto === "gremial") return false;
    if (!targetCategoria) return true;
    if (f.categoria_defecto === targetCategoria) return true;
    if (
      (targetCategoria === "interior" || targetCategoria === "locales") &&
      f.url.includes("24chaco.com/feed")
    ) {
      return true;
    }
    return false;
  });
  // Priorizar 24chaco.com primero para que encabece Locales e Interior
  fuentes.sort((a, b) => {
    const a24 = a.url.includes("24chaco.com") ? 1 : 0;
    const b24 = b.url.includes("24chaco.com") ? 1 : 0;
    return b24 - a24;
  });

  const existentes = await getNoticias();
  let nuevas = 0;

  for (const fuente of fuentes) {
    const urlsList =
      fuente.urls && fuente.urls.length > 0 ? fuente.urls : [fuente.url];

    for (const sourceUrl of urlsList) {
      const is24Chaco = sourceUrl.includes("24chaco.com/feed");
      let cards: ListedNewsCard[] = [];
      const maxPerUrl = is24Chaco
        ? process.env.GEMINI_API_KEY
          ? 6
          : 20
        : 3;

      if (is24Chaco) {
        cards = await scrape24ChacoFeedListing(sourceUrl, 20);
      } else if (sourceUrl.includes("letrap.com.ar")) {
        cards = await scrapeLetraPListing(sourceUrl);
      } else if (sourceUrl.includes("news.google.com/topics/")) {
        cards = await scrapeGoogleNewsTopicListing(sourceUrl);
      } else {
        cards = await scrapeRssFeedListing(sourceUrl, 6);
      }

      let addedFromThisUrl = 0;
      for (const card of cards) {
        if (addedFromThisUrl >= maxPerUrl) break;

        if (
          !card.title ||
          card.title.trim().toLowerCase() === "google noticias" ||
          shouldExcludeArticle(`${card.title} ${card.bajada || ""}`)
        ) {
          continue;
        }

        const yaExiste = existentes.some(
          (e) =>
            e.fuente_url === card.link ||
            e.titulo.toLowerCase() === card.title.toLowerCase()
        );
        if (yaExiste) continue;

        let tituloFinal = toSentenceCaseHeadline(card.title);
        let existingParagraphs: string[] =
          card.paragraphs && card.paragraphs.length > 0
            ? card.paragraphs
            : card.bajada
            ? [card.bajada]
            : [];
        let imgFinal = card.imageUrl;

        if (
          !is24Chaco &&
          (sourceUrl.includes("letrap.com.ar") ||
            !imgFinal ||
            existingParagraphs.length < 2)
        ) {
          const detail = await scrapeArticlePage(card.link);
          if (detail.title) {
            tituloFinal = toSentenceCaseHeadline(detail.title);
          }
          if (detail.paragraphs && detail.paragraphs.length > existingParagraphs.length) {
            existingParagraphs = detail.paragraphs;
          }
          if (!imgFinal && detail.imageUrl) imgFinal = detail.imageUrl;
        }

        if (
          !tituloFinal ||
          tituloFinal.trim().toLowerCase() === "google noticias" ||
          shouldExcludeArticle(`${tituloFinal} ${existingParagraphs.join(" ")}`)
        ) {
          continue;
        }

        if (!imgFinal) {
          imgFinal = (await findNewsImageByHeadline(tituloFinal)) || "";
        }
        if (!imgFinal) {
          imgFinal =
            "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80";
        }

        const geo: {
          categoria: CategoriaSlug;
          localidad: string;
          categorias_extra: CategoriaSlug[];
        } = is24Chaco
          ? classifyFrom24ChacoFeed({
              title: tituloFinal,
              text: existingParagraphs.join(" "),
              rssCategories: card.categories,
            })
          : clasificarGeografiaChaco(
              `${tituloFinal} ${existingParagraphs.join(" ")}`,
              targetCategoria || fuente.categoria_defecto,
              fuente.ambito_destino || "auto"
            );

        if (targetCategoria) {
          const matchesTarget =
            geo.categoria === targetCategoria ||
            geo.categorias_extra.includes(targetCategoria);
          if (is24Chaco && !matchesTarget) {
            continue;
          }
          if (!is24Chaco && geo.categoria !== targetCategoria) {
            geo.categoria = targetCategoria;
          }
        }

        const built = await buildComprehensiveArticle({
          titulo: tituloFinal,
          categoria: geo.categoria,
          localidad: geo.localidad,
          existingParagraphs,
          fuenteNombre: fuente.nombre,
          fuenteUrl: card.link,
        });

        const parsedPubDate =
          card.pubDate && !Number.isNaN(Date.parse(card.pubDate))
            ? new Date(card.pubDate).toISOString()
            : undefined;

        const guardada = await saveNoticia({
          titulo: built.titulo,
          volanta: built.volanta,
          bajada: built.bajada,
          contenido_html: built.contenido_html,
          categoria_slug: geo.categoria,
          localidad: geo.localidad,
          categorias_extra: geo.categorias_extra,
          subcategoria_gremial:
            geo.categoria === "gremial"
              ? detectGremialSubcategory(`${built.titulo} ${built.bajada}`)
              : undefined,
          tags:
            geo.categoria === "gremial"
              ? extractGremialTags(`${built.titulo} ${built.bajada}`)
              : undefined,
          imagen_url: toProxiedImageUrl(imgFinal),
          imagen_caption: `${built.volanta} — ChacoHoy`,
          autor: "Redacción ChacoHoy",
          estado:
            is24Chaco || fuente.autopublicar_web || addedFromThisUrl < 2
              ? "publicado"
              : "borrador",
          destacada: addedFromThisUrl === 0 && nuevas < 3,
          es_ia: true,
          fuente_nombre: fuente.nombre,
          fuente_url: card.link,
          published_at: parsedPubDate,
        });

        existentes.unshift(guardada);
        nuevas++;
        addedFromThisUrl++;
      }
    }
  }

  // Ejecutar ingesta gremial (CGT, CTA, Chaco) solo en pasada global
  const gremialSummary = targetCategoria
    ? { processed: 0, skipped: 0, errors: [] }
    : await runGremialIngestor(6);
  nuevas += gremialSummary.processed;

  await addLog({
    tipo: "scraper",
    estado: "exito",
    mensaje: targetCategoria
      ? `Extracción exclusiva para '${targetCategoria}': ${nuevas} noticias nuevas.`
      : `Recopilador actualizó ${nuevas} noticias con regla oficial 24Chaco (Locales/Interior/Tecnología/Nacionales/Internacionales) y Gremial.`,
  });

  return NextResponse.json({
    ok: true,
    categoria: targetCategoria || "todas",
    nuevas,
    gremial: gremialSummary,
    message: targetCategoria
      ? `¡Extracción para ${targetCategoria.toUpperCase()} completada! Se sumaron ${nuevas} noticias.`
      : `¡Recopilación completada! Se sumaron ${nuevas} noticias ordenadas por categoría (regla 24chaco.com/feed/ activa).`,
  });
}
