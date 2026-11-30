"use client";

import { useState } from "react";
import Link from "next/link";
import { Noticia, SubcategoriaGremial } from "@/lib/types";
import { formatShortDate } from "@/components/extra/helpers";
import { MapPin, Tag } from "lucide-react";

type FilterOption = "TODAS" | SubcategoriaGremial;
type AmbitoFilter = "TODOS" | "LOCALES" | "NACIONALES";

export default function GremialFeedClient({
  noticias,
  initialSub = "TODAS",
}: {
  noticias: Noticia[];
  initialSub?: string;
}) {
  const validSubs: FilterOption[] = ["TODAS", "CHACO", "CGT", "CTA", "PARITARIAS"];
  const normalizedInitial = validSubs.includes(
    initialSub.toUpperCase() as FilterOption
  )
    ? (initialSub.toUpperCase() as FilterOption)
    : "TODAS";

  const [subFilter, setSubFilter] = useState<FilterOption>(normalizedInitial);
  const [ambitoFilter, setAmbitoFilter] = useState<AmbitoFilter>("TODOS");

  const filtered = noticias.filter((n) => {
    const subMatch =
      subFilter === "TODAS" ||
      (n.subcategoria_gremial || "CGT") === subFilter ||
      (subFilter === "CHACO" &&
        n.localidad.toLowerCase().includes("chaco"));

    const esLocal =
      n.categorias_extra?.includes("locales") ||
      n.subcategoria_gremial === "CHACO" ||
      n.localidad.toLowerCase().includes("chaco") ||
      n.localidad.toLowerCase().includes("resistencia");

    const ambitoMatch =
      ambitoFilter === "TODOS" ||
      (ambitoFilter === "LOCALES" && esLocal) ||
      (ambitoFilter === "NACIONALES" &&
        (n.categorias_extra?.includes("nacionales") || !esLocal));

    return subMatch && ambitoMatch;
  });

  const tabs: Array<{ id: FilterOption; label: string }> = [
    { id: "TODAS", label: "Todas" },
    { id: "CHACO", label: "Chaco (UPCP / ATE / ATECH)" },
    { id: "CGT", label: "CGT" },
    { id: "CTA", label: "CTA" },
    { id: "PARITARIAS", label: "Paritarias" },
  ];

  return (
    <div className="space-y-6">
      {/* Barra de Filtros Estilo Pestañas Extra */}
      <div className="extra-card overflow-hidden">
        <div className="bg-[#F6F9FD] border-b border-black/10 flex flex-wrap items-center">
          {tabs.map((tab) => {
            const active = subFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubFilter(tab.id)}
                className={`px-4 py-3 text-[12px] font-bold uppercase tracking-[0.8px] border-r border-black/10 transition ${
                  active
                    ? "bg-white text-[#54D0E2]"
                    : "text-black/55 hover:text-black/80 hover:bg-white/60"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white">
          <span className="text-[11.5px] text-black/50">
            Mostrando <strong className="text-black/80">{filtered.length}</strong>{" "}
            noticias gremiales
          </span>

          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-black/45 font-semibold uppercase tracking-wider mr-1">
              Ámbito:
            </span>
            {(["TODOS", "LOCALES", "NACIONALES"] as AmbitoFilter[]).map((amb) => (
              <button
                key={amb}
                type="button"
                onClick={() => setAmbitoFilter(amb)}
                className={`px-2.5 py-1 rounded-[3px] font-bold uppercase tracking-wider transition ${
                  ambitoFilter === amb
                    ? "bg-[#3E5062] text-white"
                    : "bg-black/[0.06] text-black/60 hover:bg-black/10"
                }`}
              >
                {amb === "TODOS"
                  ? "Todos"
                  : amb === "LOCALES"
                  ? "Chaco / Locales"
                  : "Nacionales"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grilla de Noticias Gremiales (2 columnas Extra) */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((n) => (
            <article
              key={n.id}
              className="group extra-card overflow-hidden flex flex-col hover:shadow-md transition"
              style={{ borderTop: "4px solid #54D0E2" }}
            >
              <div className="relative h-48 overflow-hidden bg-black/5">
                <Link href={`/gremial/${n.slug}`} className="block w-full h-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={n.imagen_url}
                    alt={n.titulo}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </Link>
                <span className="absolute bottom-0 left-0 bg-[#54D0E2] text-white text-[10px] font-bold uppercase tracking-[0.8px] px-2.5 py-1 rounded-tr-[3px]">
                  {n.subcategoria_gremial || "GREMIAL"}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-black/45 mb-1.5">
                    <span>{n.volanta || "GREMIAL"}</span>
                    {n.localidad && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-0.5 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {n.localidad}
                        </span>
                      </>
                    )}
                  </div>
                  <Link href={`/gremial/${n.slug}`}>
                    <h3 className="text-[15px] font-bold uppercase tracking-[0.3px] text-black/80 group-hover:text-[#00A8FF] leading-snug transition mb-2 line-clamp-2">
                      {n.titulo}
                    </h3>
                  </Link>
                  <p className="text-[13px] text-black/55 line-clamp-3 leading-[1.65]">
                    {n.bajada}
                  </p>

                  {n.tags && n.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {n.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold bg-[#F6F9FD] border border-black/10 text-black/60 px-2 py-0.5 rounded-[2px]"
                        >
                          <Tag className="w-2.5 h-2.5" />
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3.5 mt-4 border-t border-black/10 flex items-center justify-between text-[11.5px] text-black/45">
                  <span>{n.autor}</span>
                  <span>{formatShortDate(n.published_at)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="extra-card p-12 text-center space-y-4">
          <p className="text-sm font-semibold text-black/70">
            No hay noticias gremiales para el filtro seleccionado.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubFilter("TODAS");
              setAmbitoFilter("TODOS");
            }}
            className="bg-[#3E5062] hover:bg-[#00A8FF] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-[3px] transition"
          >
            Ver todas las noticias gremiales
          </button>
        </div>
      )}
    </div>
  );
}
