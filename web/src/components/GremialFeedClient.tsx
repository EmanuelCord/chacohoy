"use client";

import { useState } from "react";
import Link from "next/link";
import { Noticia, SubcategoriaGremial } from "@/lib/types";
import { formatRelativeTime } from "@/components/NewsCard";
import { Clock, MapPin, Tag } from "lucide-react";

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
    { id: "CHACO", label: "Chaco (UPCP / ATE / ATECH / UTRE)" },
    { id: "CGT", label: "CGT" },
    { id: "CTA", label: "CTA" },
    { id: "PARITARIAS", label: "Paritarias" },
  ];

  return (
    <div className="space-y-6">
      {/* Barra de Filtros Interactivos */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubFilter(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                subFilter === tab.id
                  ? "bg-brand-700 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs shrink-0">
          <span className="text-slate-500 font-semibold mr-1">Ámbito:</span>
          {(["TODOS", "LOCALES", "NACIONALES"] as AmbitoFilter[]).map((amb) => (
            <button
              key={amb}
              onClick={() => setAmbitoFilter(amb)}
              className={`px-2.5 py-1.5 rounded font-semibold transition ${
                ambitoFilter === amb
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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

      {/* Grilla de Noticias Gremiales */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((n) => (
            <article
              key={n.id}
              className="group bg-white rounded-xl overflow-hidden border border-slate-200 hover:border-brand-200 shadow-xs hover:shadow-md transition flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <Link href={`/gremial/${n.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={n.imagen_url}
                    alt={n.titulo}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </Link>
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="bg-brand-700 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded">
                    {n.subcategoria_gremial || "GREMIAL"}
                  </span>
                  {n.localidad && (
                    <span className="bg-white/95 text-slate-800 text-[11px] font-semibold px-2 py-0.5 rounded inline-flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5 text-brand-700" />
                      {n.localidad}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-1.5">
                    {n.volanta}
                  </div>
                  <Link href={`/gremial/${n.slug}`}>
                    <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-brand-700 leading-snug transition mb-2.5">
                      {n.titulo}
                    </h3>
                  </Link>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {n.bajada}
                  </p>

                  {n.tags && n.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {n.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded"
                        >
                          <Tag className="w-2.5 h-2.5" />
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{n.autor}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatRelativeTime(n.published_at)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
          <p className="text-base font-semibold text-slate-700">
            No hay noticias gremiales para el filtro seleccionado.
          </p>
          <button
            onClick={() => {
              setSubFilter("TODAS");
              setAmbitoFilter("TODOS");
            }}
            className="mt-4 bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-lg"
          >
            Ver todas las noticias gremiales
          </button>
        </div>
      )}
    </div>
  );
}
