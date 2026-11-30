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
  if (!noticia) return { title: "Noticia no encontrada" };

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

export default async function NoticiaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const noticia = await getNoticiaBySlugOrId(slug);
  if (!noticia) {
    notFound();
  }

  const allPublished = await getNoticias({ soloPublicadas: true });
  const currentIdx = allPublished.findIndex((n) => n.id === noticia.id);
  const prevNoticia = currentIdx > 0 ? allPublished[currentIdx - 1] : undefined;
  const nextNoticia =
    currentIdx >= 0 && currentIdx < allPublished.length - 1
      ? allPublished[currentIdx + 1]
      : undefined;

  const sameCat = allPublished.filter(
    (n) => n.id !== noticia.id && n.categoria_slug === noticia.categoria_slug
  );
  const relacionadas = (
    sameCat.length >= 3
      ? sameCat
      : [
          ...sameCat,
          ...allPublished.filter(
            (n) =>
              n.id !== noticia.id && n.categoria_slug !== noticia.categoria_slug
          ),
        ]
  ).slice(0, 3);

  const gremialSidebar = allPublished
    .filter((n) => n.categoria_slug === "gremial")
    .slice(0, 3);

  return (
    <ExtraArticleView
      noticia={noticia}
      prevNoticia={prevNoticia}
      nextNoticia={nextNoticia}
      relacionadas={relacionadas}
      recientes={allPublished.slice(0, 5)}
      gremialSidebar={gremialSidebar}
      categoryCounts={buildCategoryCounts(allPublished)}
      backHref="/"
      backLabel="Volver a la portada de Chaco Hoy"
    />
  );
}
