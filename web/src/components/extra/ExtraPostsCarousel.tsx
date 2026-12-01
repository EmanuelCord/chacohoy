"use client";

import { useState } from "react";
import Link from "next/link";
import { Noticia } from "@/lib/types";
import {
  formatShortDate,
  getArticleHref,
  getCategoryMeta,
} from "@/components/extra/helpers";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ExtraPostsCarousel({
  items,
  title = "Actualidad",
  subtitle = "Últimas",
  accentColor = "#54D0E2",
  href,
}: {
  items: Noticia[];
  title?: string;
  subtitle?: string;
  accentColor?: string;
  href?: string;
}) {
  const [page, setPage] = useState(0);
  const perPage = 4;
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));

  if (items.length === 0) return null;

  const visible = items.slice(page * perPage, page * perPage + perPage);

  return (
    <section
      className="extra-card overflow-hidden"
      style={{ borderTop: `6px solid ${accentColor}` }}
    >
      <div className="extra-module-head flex items-center justify-between gap-3">
        {href ? (
          <Link href={href} className="flex items-baseline gap-2 group">
            <h2
              className="text-[15px] sm:text-[16px] font-bold uppercase tracking-[1.2px] leading-none group-hover:opacity-80 transition"
              style={{ color: accentColor }}
            >
              {title}
            </h2>
            <span className="text-[13px] font-light text-black/45">
              {subtitle}
            </span>
          </Link>
        ) : (
          <div className="flex items-baseline gap-2">
            <h2
              className="text-[15px] sm:text-[16px] font-bold uppercase tracking-[1.2px] leading-none"
              style={{ color: accentColor }}
            >
              {title}
            </h2>
            <span className="text-[13px] font-light text-black/45">
              {subtitle}
            </span>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
              aria-label="Anterior"
              className="w-7 h-7 rounded-[2px] border border-black/10 text-black/50 hover:text-black/80 hover:bg-[#F6F9FD] flex items-center justify-center transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => (p + 1) % totalPages)}
              aria-label="Siguiente"
              className="w-7 h-7 rounded-[2px] border border-black/10 text-black/50 hover:text-black/80 hover:bg-[#F6F9FD] flex items-center justify-center transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
        {visible.map((item) => {
          const cat = getCategoryMeta(item.categoria_slug);
          return (
            <Link
              key={item.id}
              href={getArticleHref(item)}
              className="group block space-y-2.5"
            >
              <div className="relative aspect-[16/10] bg-black/5 rounded-[2px] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imagen_url}
                  alt={item.titulo}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span
                  className="absolute bottom-0 left-0 text-white text-[9.5px] font-bold uppercase tracking-[0.7px] px-2 py-0.5 rounded-tr-[3px]"
                  style={{ backgroundColor: cat.color }}
                >
                  {cat.nombre}
                </span>
              </div>

              <h3 className="text-[13.5px] font-semibold text-black/80 group-hover:text-[#00A8FF] transition leading-snug line-clamp-2">
                {item.titulo}
              </h3>

              <span className="block text-[11.5px] text-black/45">
                {formatShortDate(item.published_at)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
