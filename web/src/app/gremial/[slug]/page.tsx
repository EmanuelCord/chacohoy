import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNoticiaBySlugOrId, getNoticias } from "@/lib/db";
import { ArrowLeft, Calendar, MapPin, Share2, Tag, User } from "lucide-react";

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

  const relacionadas = (
    await getNoticias({ soloPublicadas: true, categoria: "gremial" })
  )
    .filter((n) => n.id !== noticia.id)
    .slice(0, 3);

  const fechaFormateada = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(noticia.published_at));

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <Link
          href="/gremial"
          className="bg-brand-700 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded"
        >
          Gremial {noticia.subcategoria_gremial ? `• ${noticia.subcategoria_gremial}` : ""}
        </Link>
        {noticia.localidad && (
          <span className="bg-brand-50 text-brand-800 text-xs font-semibold px-3 py-1 rounded inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {noticia.localidad}
          </span>
        )}
      </div>

      <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs">
        <div className="text-xs font-bold uppercase tracking-widest text-brand-700 mb-2">
          {noticia.volanta}
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-950 leading-tight mb-5">
          {noticia.titulo}
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed mb-6">
          {noticia.bajada}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-200 text-xs text-slate-500 mb-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <User className="w-4 h-4 text-brand-700" />
              {noticia.autor}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              {fechaFormateada} hs
            </span>
          </div>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(noticia.titulo)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-md font-semibold transition"
          >
            <Share2 className="w-3.5 h-3.5" /> Compartir
          </a>
        </div>

        {noticia.imagen_url && (
          <figure className="mb-8">
            <div className="rounded-xl overflow-hidden bg-slate-100 max-h-[520px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={noticia.imagen_url}
                alt={noticia.titulo}
                className="w-full h-full object-cover"
              />
            </div>
          </figure>
        )}

        <div
          className="article-content"
          dangerouslySetInnerHTML={{ __html: noticia.contenido_html }}
        />

        {noticia.tags && noticia.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-slate-100">
            {noticia.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-full"
              >
                <Tag className="w-3 h-3 text-brand-700" />
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-200">
          <Link
            href="/gremial"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Volver a Gremial &amp; Trabajo
          </Link>
        </div>
      </article>

      {relacionadas.length > 0 && (
        <section className="mt-12 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-slate-900">
            Más noticias gremiales
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relacionadas.map((rel) => (
              <Link
                key={rel.id}
                href={`/gremial/${rel.slug}`}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={rel.imagen_url}
                  alt={rel.titulo}
                  className="w-full h-40 object-cover"
                />
                <div className="p-4">
                  <span className="text-[10px] font-bold uppercase text-brand-700">
                    {rel.subcategoria_gremial || "GREMIAL"}
                  </span>
                  <h3 className="font-serif text-base font-bold text-slate-900 group-hover:text-brand-700 mt-1 line-clamp-2">
                    {rel.titulo}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
