import { NextRequest, NextResponse } from "next/server";
import {
  addLog,
  deleteFuente,
  deleteNoticia,
  getFuentes,
  getLogs,
  getNoticias,
  saveNoticia,
} from "@/lib/db";
import {
  detectGremialSubcategory,
  extractGremialTags,
  shouldExcludeArticle,
} from "@/lib/editorial-filters";
import {
  buildComprehensiveArticle,
  clasificarGeografiaChaco,
  findNewsImageByHeadline,
  ListedNewsCard,
  scrapeArticlePage,
  scrapeGoogleNewsTopicListing,
  scrapeLetraPListing,
  scrapeRssFeedListing,
  toProxiedImageUrl,
  toSentenceCaseHeadline,
} from "@/lib/news-extractor";
import { runGremialIngestor } from "@/services/gremial-ingestor";

export async function GET() {
  const logs = await getLogs();
  return NextResponse.json({ logs });
}

export async function POST(req: NextRequest) {
  const body = await req.json();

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

    const built = await buildComprehensiveArticle({
      titulo: titleBase,
      categoria: geo.categoria,
      localidad: geo.localidad,
      existingParagraphs,
    });

    await addLog({
      tipo: "ia_gemini",
      estado: "exito",
      mensaje: `Noticia redactada en formato extenso y clasificada en '${geo.categoria}' (${geo.localidad}).`,
    });

    return NextResponse.json({
      resultado: {
        titulo_reescrito: titleBase,
        volanta: built.volanta,
        bajada: built.bajada,
        desarrollo_html: built.contenido_html,
        categoria: geo.categoria,
        localidad: geo.localidad,
        imagen_url: toProxiedImageUrl(scraped.imageUrl),
      },
    });
  }

  // 1. Limpiar fuente chaco.gob.ar si existía y purgar noticias que mencionen términos excluidos (Zdero) o vengan de chaco.gob.ar
  const allFuentes = await getFuentes();
  for (const f of allFuentes) {
    if (f.url.includes("chaco.gob.ar")) {
      await deleteFuente(f.id);
    }
  }

  const prevNoticias = await getNoticias();
  for (const prev of prevNoticias) {
    if (
      shouldExcludeArticle(`${prev.titulo} ${prev.bajada} ${prev.contenido_html}`) ||
      (prev.fuente_url && prev.fuente_url.includes("chaco.gob.ar"))
    ) {
      await deleteNoticia(prev.id);
    }
  }

  const fuentes = (await getFuentes()).filter(
    (f) => f.activa && f.categoria_defecto !== "gremial"
  );
  const existentes = await getNoticias();
  let nuevas = 0;

  for (const fuente of fuentes) {
    const urlsList =
      fuente.urls && fuente.urls.length > 0 ? fuente.urls : [fuente.url];

    for (const sourceUrl of urlsList) {
      let cards: ListedNewsCard[] = [];
      const maxPerUrl = 3;

      if (sourceUrl.includes("letrap.com.ar")) {
        cards = await scrapeLetraPListing(sourceUrl);
      } else if (sourceUrl.includes("news.google.com/topics/")) {
        cards = await scrapeGoogleNewsTopicListing(sourceUrl);
      } else {
        cards = await scrapeRssFeedListing(sourceUrl, 6);
      }

      let addedFromThisUrl = 0;
      for (const card of cards) {
        if (addedFromThisUrl >= maxPerUrl) break;

        if (shouldExcludeArticle(`${card.title} ${card.bajada || ""}`)) {
          continue;
        }

        const yaExiste = existentes.some(
          (e) =>
            e.fuente_url === card.link ||
            e.titulo.toLowerCase() === card.title.toLowerCase()
        );
        if (yaExiste) continue;

        let tituloFinal = toSentenceCaseHeadline(card.title);
        let existingParagraphs: string[] = card.bajada ? [card.bajada] : [];
        let imgFinal = card.imageUrl;

        if (
          sourceUrl.includes("letrap.com.ar") ||
          !imgFinal ||
          existingParagraphs.length === 0
        ) {
          const detail = await scrapeArticlePage(card.link);
          if (detail.title) tituloFinal = toSentenceCaseHeadline(detail.title);
          if (detail.paragraphs && detail.paragraphs.length > 0) {
            existingParagraphs = detail.paragraphs;
          }
          if (!imgFinal && detail.imageUrl) imgFinal = detail.imageUrl;
        }

        if (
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

        const geo = clasificarGeografiaChaco(
          `${tituloFinal} ${existingParagraphs.join(" ")}`,
          fuente.categoria_defecto,
          fuente.ambito_destino || "auto"
        );

        const built = await buildComprehensiveArticle({
          titulo: tituloFinal,
          categoria: geo.categoria,
          localidad: geo.localidad,
          existingParagraphs,
        });

        const guardada = await saveNoticia({
          titulo: tituloFinal,
          volanta: built.volanta,
          bajada: built.bajada,
          contenido_html: built.contenido_html,
          categoria_slug: geo.categoria,
          localidad: geo.localidad,
          categorias_extra: geo.categorias_extra,
          subcategoria_gremial:
            geo.categoria === "gremial"
              ? detectGremialSubcategory(`${tituloFinal} ${built.bajada}`)
              : undefined,
          tags:
            geo.categoria === "gremial"
              ? extractGremialTags(`${tituloFinal} ${built.bajada}`)
              : undefined,
          imagen_url: toProxiedImageUrl(imgFinal),
          imagen_caption: `${built.volanta} — ChacoHoy`,
          autor: "Redacción ChacoHoy",
          estado:
            fuente.autopublicar_web || addedFromThisUrl < 2
              ? "publicado"
              : "borrador",
          destacada: addedFromThisUrl === 0 && nuevas < 3,
          es_ia: true,
          fuente_url: card.link,
        });

        existentes.unshift(guardada);
        nuevas++;
        addedFromThisUrl++;
      }
    }
  }

  // Ejecutar ingesta gremial (CGT, CTA, Chaco) en la misma pasada
  const gremialSummary = await runGremialIngestor(6);
  nuevas += gremialSummary.processed;

  await addLog({
    tipo: "scraper",
    estado: "exito",
    mensaje: `Recopilador actualizó ${nuevas} noticias (foco Kicillof/Peronismo/Socialismo/Patria Soberana y Gremial; filtro anti-Zdero activo).`,
  });

  return NextResponse.json({
    ok: true,
    nuevas,
    gremial: gremialSummary,
    message: `¡Recopilación completada! Se sumaron ${nuevas} noticias (incluyendo ${gremialSummary.processed} de Gremial) sin contenido excluido.`,
  });
}
