import Link from "next/link";
import { Noticia } from "@/lib/types";
import {
  formatShortDate,
  getArticleHref,
  getCategoryMeta,
} from "@/components/extra/helpers";
import {
  Facebook,
  Instagram,
  Rss,
  Search,
  Settings,
} from "lucide-react";

export interface CategoryCountItem {
  slug: string;
  nombre: string;
  color: string;
  count: number;
  href: string;
}

export default function ExtraSidebar({
  recientes,
  gremial = [],
  categoryCounts,
}: {
  recientes: Noticia[];
  gremial?: Noticia[];
  categoryCounts: CategoryCountItem[];
}) {
  const maxCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  return (
    <aside className="space-y-6">
      {/* 1. Buscador */}
      <div className="extra-card p-3">
        <form action="/" method="GET" className="relative">
          <input
            type="search"
            name="q"
            placeholder="Buscar en Chaco Hoy..."
            aria-label="Buscar noticias"
            className="w-full bg-black/[0.04] focus:bg-black/[0.08] rounded-[3px] pl-3.5 pr-9 py-2.5 text-[13px] text-black/80 placeholder-black/45 focus:outline-none transition"
          />
          <button
            type="submit"
            aria-label="Buscar"
            className="absolute right-2.5 top-2.5 text-black/40 hover:text-[#00A8FF] transition"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* 2. Últimas Noticias */}
      {recientes.length > 0 && (
        <div className="extra-card overflow-hidden">
          <h3 className="extra-widget-title">Últimas Noticias</h3>
          <ul className="divide-y divide-black/10">
            {recientes.slice(0, 5).map((item) => {
              const cat = getCategoryMeta(item.categoria_slug);
              return (
                <li key={item.id} className="p-4">
                  <Link
                    href={getArticleHref(item)}
                    className="group flex items-start gap-3"
                  >
                    <div className="w-14 h-14 shrink-0 rounded-[2px] overflow-hidden bg-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imagen_url}
                        alt={item.titulo}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[13px] font-semibold text-black/80 group-hover:text-[#00A8FF] transition leading-snug line-clamp-2">
                        {item.titulo}
                      </h4>
                      <span className="block text-[11px] text-black/45 mt-1">
                        {formatShortDate(item.published_at)} | {cat.nombre}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* 3. Seguinos */}
      <div className="extra-card overflow-hidden">
        <h3 className="extra-widget-title">Seguinos</h3>
        <div className="p-3.5 grid grid-cols-1 gap-2">
          <a
            href="https://www.instagram.com/chacohoy.ar"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 p-1.5 rounded-[3px] hover:bg-[#F6F9FD] transition group"
          >
            <span className="w-8 h-8 rounded-full bg-[#DC51A0] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Instagram className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="block text-[12px] font-bold text-black/80 group-hover:text-[#DC51A0] truncate">
                Instagram
              </span>
              <span className="block text-[10.5px] text-black/45 truncate">
                @chacohoy.ar
              </span>
            </div>
          </a>

          <a
            href="https://www.facebook.com/chacohoy.ar"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 p-1.5 rounded-[3px] hover:bg-[#F6F9FD] transition group"
          >
            <span className="w-8 h-8 rounded-full bg-[#3B5998] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Facebook className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="block text-[12px] font-bold text-black/80 group-hover:text-[#3B5998] truncate">
                Facebook
              </span>
              <span className="block text-[10.5px] text-black/45 truncate">
                Chaco Hoy
              </span>
            </div>
          </a>

          <a
            href="/api/rss"
            className="flex items-center gap-3 p-1.5 rounded-[3px] hover:bg-[#F6F9FD] transition group"
          >
            <span className="w-8 h-8 rounded-full bg-[#E6543D] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Rss className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="block text-[12px] font-bold text-black/80 group-hover:text-[#E6543D] truncate">
                Feed RSS
              </span>
              <span className="block text-[10.5px] text-black/45 truncate">
                Suscripción
              </span>
            </div>
          </a>
        </div>
      </div>

      {/* 4. Secciones (Inspirado en Extra Review Progress Bars) */}
      <div className="extra-card overflow-hidden">
        <h3 className="extra-widget-title">Secciones</h3>
        <div className="p-4 space-y-3">
          {categoryCounts.map((cat) => {
            const pct = Math.max(18, Math.round((cat.count / maxCount) * 100));
            return (
              <Link key={cat.slug} href={cat.href} className="block group">
                <div className="flex items-center justify-between text-[12px] font-semibold text-black/75 group-hover:text-[#00A8FF] mb-1 transition">
                  <span className="uppercase tracking-[0.5px]">
                    {cat.nombre}
                  </span>
                  <span className="text-black/45 text-[11px]">
                    {cat.count} notas
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-[2px] bg-black/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-[2px] transition-all duration-300 group-hover:opacity-85"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 5. Panorama Gremial */}
      {gremial.length > 0 && (
        <div className="extra-card overflow-hidden">
          <h3 className="extra-widget-title">Panorama Gremial</h3>
          <ul className="divide-y divide-black/10">
            {gremial.slice(0, 3).map((item) => (
              <li key={item.id} className="p-4">
                <Link href={`/gremial/${item.slug}`} className="group block">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.7px] text-[#0284c7] mb-1">
                    {item.subcategoria_gremial || "GREMIAL"} • {item.localidad}
                  </span>
                  <h4 className="text-[13px] font-semibold text-black/80 group-hover:text-[#00A8FF] leading-snug line-clamp-2 transition">
                    {item.titulo}
                  </h4>
                </Link>
              </li>
            ))}
          </ul>
          <div className="px-4 py-3 bg-[#F6F9FD] border-t border-black/10 text-center">
            <Link
              href="/gremial"
              className="text-[11px] font-bold uppercase tracking-[0.8px] text-[#3E5062] hover:text-[#00A8FF] transition"
            >
              Ver toda la cobertura gremial →
            </Link>
          </div>
        </div>
      )}

      {/* 6. Redacción / Panel Editorial */}
      <div className="extra-card p-4 flex items-center justify-between gap-3">
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-[0.8px] text-black/70">
            Redacción Chaco Hoy
          </span>
          <span className="block text-[11px] text-black/45">
            Gestión editorial y prensa
          </span>
        </div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] bg-black/[0.08] hover:bg-[#3E5062] text-black/70 hover:text-white text-[11px] font-bold uppercase tracking-wider transition"
        >
          <Settings className="w-3.5 h-3.5" />
          Panel
        </Link>
      </div>
    </aside>
  );
}
