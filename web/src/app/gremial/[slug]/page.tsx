import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNoticiaBySlugOrId, getNoticias } from "@/lib/db";
import ExtraArticleView from "@/components/extra/ExtraArticleView";
import { buildCategoryCounts } from "@/components/extra/helpers";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const noticia = await getNoticiaBySlugOrId(slug);
  if (!noticia) return { title: "Noticia gremial no encontrada" };

  return {
    title: noticia.titulo,
    description: noticia.bajada,
    openGraph: {
      title: noticia.titulo,
      description: noticia.bajada,
      type: "article",
      publishedTime: noticia.published_at,
      authors: [noticia.autor],
      images: noticia.imagen_url ? [{ url: noticia.imagen_url }] : undefined,
    },
  };
}

export default async function GremialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const noticia = await getNoticiaBySlugOrId(slug);
  if (!noticia) notFound();

  const [gremialAll, allPublished] = await Promise.all([
    getNoticias({ soloPublicadas: true, categoria: "gremial" }),
    getNoticias({ soloPublicadas: true }),
  ]);

  const currentIdx = gremialAll.findIndex((n) => n.id === noticia.id);
  const prevNoticia = currentIdx > 0 ? gremialAll[currentIdx - 1] : undefined;
  const nextNoticia =
    currentIdx >= 0 && currentIdx < gremialAll.length - 1
      ? gremialAll[currentIdx + 1]
      : undefined;

  const relacionadas = gremialAll
    .filter((n) => n.id !== noticia.id)
    .slice(0, 3);

  return (
    <ExtraArticleView
      noticia={noticia}
      prevNoticia={prevNoticia}
      nextNoticia={nextNoticia}
      relacionadas={relacionadas}
      recientes={allPublished.slice(0, 5)}
      gremialSidebar={gremialAll.slice(0, 3)}
      categoryCounts={buildCategoryCounts(allPublished)}
      backHref="/gremial"
      backLabel="Volver a Gremial & Trabajo"
    />
  );
}
