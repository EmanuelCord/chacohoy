import Link from "next/link";
import { Noticia } from "@/lib/types";
import {
  formatShortDate,
  getArticleHref,
  getCategoryMeta,
} from "@/components/extra/helpers";
import { Clock, MapPin } from "lucide-react";

export function formatRelativeTime(isoDate: string): string {
  const diffMinutes = Math.max(
    1,
    Math.round((Date.now() - new Date(isoDate).getTime()) / 60000)
  );
  if (diffMinutes < 60) return `Hace ${diffMinutes} min`;
  const hours = Math.round(diffMinutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
  }).format(new Date(isoDate));
}

export default function NewsCard({
  noticia,
  featured = false,
}: {
  noticia: Noticia;
  featured?: boolean;
}) {
  const categoria = getCategoryMeta(noticia.categoria_slug);
  const href = getArticleHref(noticia);

  if (featured) {
    return (
      <article
        className="group extra-card overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        style={{ borderTop: `5px solid ${categoria.color}` }}
      >
        <div className="lg:col-span-7 relative overflow-hidden bg-black/10 min-h-[260px] sm:min-h-[340px]">
          <Link href={href} className="block w-full h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={noticia.imagen_url}
              alt={noticia.titulo}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
          </Link>
          <span
            className="absolute bottom-0 left-0 text-white text-[11px] font-bold uppercase tracking-[0.8px] px-3 py-1 rounded-tr-[3px]"
            style={{ backgroundColor: categoria.color }}
          >
            {categoria.nombre}
          </span>
        </div>

        <div className="lg:col-span-5 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.8px] text-black/45 mb-2">
              <span>{noticia.volanta || categoria.nombre}</span>
              {noticia.localidad && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {noticia.localidad}
                  </span>
                </>
              )}
            </div>
            <Link href={href}>
              <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-[0.4px] text-black/80 group-hover:text-[#00A8FF] leading-snug transition mb-3">
                {noticia.titulo}
              </h2>
            </Link>
            <p className="text-black/60 text-[13.5px] leading-[1.7] line-clamp-4">
              {noticia.bajada}
            </p>
          </div>

          <div className="pt-4 mt-5 border-t border-black/10 flex items-center justify-between text-[11.5px] text-black/45">
            <span className="font-semibold text-black/65">{noticia.autor}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatShortDate(noticia.published_at)}
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="group extra-card overflow-hidden flex flex-col hover:shadow-md transition"
      style={{ borderTop: `4px solid ${categoria.color}` }}
    >
      <div className="relative h-48 overflow-hidden bg-black/5">
        <Link href={href} className="block w-full h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={noticia.imagen_url}
            alt={noticia.titulo}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        </Link>
        <div className="absolute bottom-0 left-0 flex items-center">
          <span
            className="text-white text-[10px] font-bold uppercase tracking-[0.8px] px-2.5 py-1 rounded-tr-[3px]"
            style={{ backgroundColor: categoria.color }}
          >
            {noticia.subcategoria_gremial || categoria.nombre}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-black/45 mb-1.5">
            <span>{noticia.volanta || categoria.nombre}</span>
            {noticia.localidad && (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-0.5 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {noticia.localidad}
                </span>
              </>
            )}
          </div>
          <Link href={href}>
            <h3 className="text-[15px] font-bold uppercase tracking-[0.3px] text-black/80 group-hover:text-[#00A8FF] leading-snug transition mb-2 line-clamp-2">
              {noticia.titulo}
            </h3>
          </Link>
          <p className="text-[13px] text-black/55 line-clamp-3 leading-[1.65]">
            {noticia.bajada}
          </p>
        </div>

        <div className="pt-3.5 mt-4 border-t border-black/10 flex items-center justify-between text-[11.5px] text-black/45">
          <span className="truncate max-w-[150px]">{noticia.autor}</span>
          <span>{formatShortDate(noticia.published_at)}</span>
        </div>
      </div>
    </article>
  );
}
