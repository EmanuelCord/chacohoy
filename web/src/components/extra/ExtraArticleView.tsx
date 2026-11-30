import Link from "next/link";
import { Noticia } from "@/lib/types";
import ExtraSidebar, {
  CategoryCountItem,
} from "@/components/extra/ExtraSidebar";
import ExtraShareBar from "@/components/extra/ExtraShareBar";
import {
  formatShortDate,
  getArticleHref,
  getCategoryHref,
  getCategoryMeta,
} from "@/components/extra/helpers";
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin, Tag, User } from "lucide-react";

export default function ExtraArticleView({
  noticia,
  prevNoticia,
  nextNoticia,
  relacionadas,
  recientes,
  gremialSidebar,
  categoryCounts,
  backHref,
  backLabel,
}: {
  noticia: Noticia;
  prevNoticia?: Noticia;
  nextNoticia?: Noticia;
  relacionadas: Noticia[];
  recientes: Noticia[];
  gremialSidebar: Noticia[];
  categoryCounts: CategoryCountItem[];
  backHref: string;
  backLabel: string;
}) {
  const cat = getCategoryMeta(noticia.categoria_slug);
  const fechaFormateada = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(noticia.published_at));

  return (
    <main className="w-[92%] max-w-[1280px] mx-auto py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Principal (~75%) */}
        <div className="lg:col-span-9 space-y-6">
          {/* Tarjeta Principal del Artículo */}
          <article
            className="extra-card overflow-hidden"
            style={{ borderTop: `6px solid ${cat.color}` }}
          >
            {/* Cabecera Centrada Estilo Extra */}
            <header className="px-6 sm:px-12 pt-8 sm:pt-10 pb-6 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                <Link
                  href={getCategoryHref(cat.slug)}
                  className="text-white text-[10.5px] font-bold uppercase tracking-[1px] px-3 py-1 rounded-[2px]"
                  style={{ backgroundColor: cat.color }}
                >
                  {cat.nombre}
                  {noticia.subcategoria_gremial
                    ? ` • ${noticia.subcategoria_gremial}`
                    : ""}
                </Link>
                {noticia.volanta && (
                  <span className="text-[11px] font-bold uppercase tracking-[1px] text-black/45">
                    {noticia.volanta}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-[32px] font-semibold uppercase tracking-[0.4px] leading-[1.25] text-black/85">
                {noticia.titulo}
              </h1>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[12px] text-black/50">
                <span>
                  Por <strong className="text-black/75">{noticia.autor}</strong>
                </span>
                <span>|</span>
                <span>{fechaFormateada} hs</span>
                <span>|</span>
                <Link
                  href={getCategoryHref(cat.slug)}
                  className="hover:text-[#00A8FF] transition"
                >
                  {cat.nombre}
                </Link>
                {noticia.localidad && (
                  <>
                    <span>|</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {noticia.localidad}
                    </span>
                  </>
                )}
              </div>

              {noticia.bajada && (
                <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.65] text-black/60 max-w-2xl mx-auto">
                  {noticia.bajada}
                </p>
              )}
            </header>

            {/* Imagen Destacada Full-Bleed */}
            {noticia.imagen_url && (
              <figure>
                <div className="relative bg-black/5 max-h-[500px] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={noticia.imagen_url}
                    alt={noticia.titulo}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className="absolute bottom-0 left-0 text-white text-[10.5px] font-bold uppercase tracking-[0.8px] px-3 py-1 rounded-tr-[3px]"
                    style={{ backgroundColor: cat.color }}
                  >
                    {noticia.localidad || cat.nombre}
                  </span>
                </div>
                {noticia.imagen_caption && (
                  <figcaption className="px-6 sm:px-12 py-2.5 bg-[#F6F9FD] border-b border-black/10 text-[11.5px] text-black/50 italic">
                    {noticia.imagen_caption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Cuerpo de la Nota (con Dropcap Orgánico) */}
            <div className="px-6 sm:px-12 py-8">
              <div
                className="article-content"
                dangerouslySetInnerHTML={{ __html: noticia.contenido_html }}
              />

              {noticia.tags && noticia.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-8 pt-5 border-t border-black/10">
                  {noticia.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#F6F9FD] border border-black/10 text-black/65 px-2.5 py-1 rounded-[3px]"
                    >
                      <Tag className="w-3 h-3 text-[#3E5062]" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Barra de Compartir + Volver */}
            <div className="px-6 sm:px-12">
              <ExtraShareBar
                title={noticia.titulo}
                path={getArticleHref(noticia)}
              />
              <div className="border-t border-black/10 py-4 flex items-center justify-between text-xs">
                <Link
                  href={backHref}
                  className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#3E5062] hover:text-[#00A8FF] transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> {backLabel}
                </Link>
              </div>
            </div>
          </article>

          {/* Navegación Anterior / Siguiente */}
          {(prevNoticia || nextNoticia) && (
            <nav className="extra-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                {prevNoticia && (
                  <Link
                    href={getArticleHref(prevNoticia)}
                    className="group block space-y-1.5"
                  >
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.8px] bg-black/[0.08] group-hover:bg-[#3E5062] text-black/60 group-hover:text-white px-2.5 py-1 rounded-[2px] transition">
                      <ChevronLeft className="w-3 h-3" /> Anterior
                    </span>
                    <span className="block text-[13.5px] font-semibold text-black/80 group-hover:text-[#00A8FF] line-clamp-2 transition">
                      {prevNoticia.titulo}
                    </span>
                  </Link>
                )}
              </div>

              <div className="sm:text-right">
                {nextNoticia && (
                  <Link
                    href={getArticleHref(nextNoticia)}
                    className="group inline-block space-y-1.5"
                  >
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.8px] bg-black/[0.08] group-hover:bg-[#3E5062] text-black/60 group-hover:text-white px-2.5 py-1 rounded-[2px] transition">
                      Siguiente <ChevronRight className="w-3 h-3" />
                    </span>
                    <span className="block text-[13.5px] font-semibold text-black/80 group-hover:text-[#00A8FF] line-clamp-2 transition">
                      {nextNoticia.titulo}
                    </span>
                  </Link>
                )}
              </div>
            </nav>
          )}

          {/* Caja Sobre la Redacción */}
          <section className="extra-card overflow-hidden">
            <div className="extra-module-head">
              <h2 className="text-[14px] font-bold uppercase tracking-[1.2px] text-black/75">
                Sobre la Redacción
              </h2>
            </div>
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-20 h-20 rounded-[3px] bg-[#3E5062] text-white flex items-center justify-center shrink-0">
                <User className="w-9 h-9 text-[#54D0E2]" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold uppercase tracking-[0.6px] text-black/80">
                  {noticia.autor}
                </h3>
                <p className="text-[13px] leading-[1.65] text-black/55">
                  Cobertura periodística de Chaco Hoy desde Resistencia para toda
                  la provincia del Chaco, la región NEA y el país.
                </p>
              </div>
            </div>
          </section>

          {/* Noticias Relacionadas */}
          {relacionadas.length > 0 && (
            <section className="extra-card overflow-hidden">
              <div className="extra-module-head">
                <h2 className="text-[14px] font-bold uppercase tracking-[1.2px] text-black/75">
                  Noticias Relacionadas
                </h2>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {relacionadas.map((rel) => {
                  const relCat = getCategoryMeta(rel.categoria_slug);
                  return (
                    <Link
                      key={rel.id}
                      href={getArticleHref(rel)}
                      className="group block space-y-2"
                    >
                      <div className="relative aspect-[16/10] bg-black/5 rounded-[2px] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={rel.imagen_url}
                          alt={rel.titulo}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span
                          className="absolute bottom-0 left-0 text-white text-[9.5px] font-bold uppercase tracking-[0.7px] px-2 py-0.5 rounded-tr-[3px]"
                          style={{ backgroundColor: relCat.color }}
                        >
                          {relCat.nombre}
                        </span>
                      </div>
                      <h3 className="text-[13px] font-semibold text-black/80 group-hover:text-[#00A8FF] leading-snug line-clamp-2 transition">
                        {rel.titulo}
                      </h3>
                      <span className="block text-[11px] text-black/45">
                        {formatShortDate(rel.published_at)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Derecha (~25%) */}
        <div className="lg:col-span-3">
          <ExtraSidebar
            recientes={recientes}
            gremial={gremialSidebar}
            categoryCounts={categoryCounts}
          />
        </div>
      </div>
    </main>
  );
}
