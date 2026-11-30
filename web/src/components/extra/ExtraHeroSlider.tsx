"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Noticia } from "@/lib/types";
import {
  formatShortDate,
  getArticleHref,
  getCategoryMeta,
} from "@/components/extra/helpers";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ExtraHeroSlider({ slides }: { slides: Noticia[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0) return null;

  const current = slides[index % slides.length];
  const cat = getCategoryMeta(current.categoria_slug);

  return (
    <section
      className="extra-card relative h-[360px] sm:h-[460px] overflow-hidden group bg-[#2B3843]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Link href={getArticleHref(current)} className="block w-full h-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.imagen_url}
          alt={current.titulo}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      </Link>

      {/* Top-right pill slide indicators (Extra signature) */}
      {slides.length > 1 && (
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
          {slides.map((s, idx) => {
            const active = idx === index % slides.length;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Ir a noticia destacada ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  active
                    ? "w-6 bg-white shadow-sm"
                    : "w-2 bg-white/50 hover:bg-white/80"
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Hover prev/next arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setIndex((prev) => (prev - 1 + slides.length) % slides.length)
            }
            aria-label="Slide anterior"
            className="opacity-0 group-hover:opacity-100 absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Slide siguiente"
            className="opacity-0 group-hover:opacity-100 absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Bottom dark overlay caption */}
      <div className="absolute inset-x-0 bottom-0 bg-black/65 backdrop-blur-[1px] px-6 sm:px-8 py-5 sm:py-6">
        <div className="flex items-center gap-2 mb-2">
          <span
            className="inline-block text-[10px] font-bold uppercase tracking-[1px] text-white px-2.5 py-0.5 rounded-[2px]"
            style={{ backgroundColor: cat.color }}
          >
            {cat.nombre}
          </span>
          {current.localidad && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
              {current.localidad}
            </span>
          )}
        </div>

        <Link href={getArticleHref(current)}>
          <h1 className="text-lg sm:text-[25px] font-bold uppercase tracking-[0.5px] leading-[1.3] text-white hover:text-[#54D0E2] transition line-clamp-2">
            {current.titulo}
          </h1>
        </Link>

        <div className="mt-2 text-[12px] text-white/75 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>Por {current.autor}</span>
          <span>|</span>
          <span>{formatShortDate(current.published_at)}</span>
          <span>|</span>
          <span>{cat.nombre}</span>
          {current.localidad && (
            <>
              <span>|</span>
              <span>{current.localidad}</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
