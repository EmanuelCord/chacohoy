"use client";

import { useState } from "react";
import Link from "next/link";
import { Noticia } from "@/lib/types";
import {
  formatShortDate,
  getArticleHref,
  getCategoryMeta,
} from "@/components/extra/helpers";

export interface ExtraTabItem {
  id: string;
  label: string;
  color: string;
  items: Noticia[];
}

export default function ExtraTabbedModule({ tabs }: { tabs: ExtraTabItem[] }) {
  const validTabs = tabs.filter((t) => t.items.length > 0);
  const [activeId, setActiveId] = useState(validTabs[0]?.id || "");

  if (validTabs.length === 0) return null;

  const activeTab = validTabs.find((t) => t.id === activeId) || validTabs[0];
  const lead = activeTab.items[0];
  const sideList = activeTab.items.slice(1, 5);
  const leadCat = getCategoryMeta(lead.categoria_slug);

  return (
    <section
      className="extra-card overflow-hidden transition-colors"
      style={{ borderTop: `6px solid ${activeTab.color}` }}
    >
      {/* Tab Strip (#F6F9FD inactive, #FFFFFF active) */}
      <div className="bg-[#F6F9FD] border-b border-black/10 flex items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {validTabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={`px-3.5 sm:px-4 py-3 text-[12px] font-bold uppercase tracking-[0.8px] whitespace-nowrap border-r border-black/10 transition shrink-0 ${
                isActive
                  ? "bg-white text-black/85"
                  : "bg-transparent text-black/50 hover:text-black/75 hover:bg-white/50"
              }`}
              style={isActive ? { color: tab.color } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 50% / 50% Split Content */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* Left: Featured Post */}
        <div className="p-5 md:border-r border-black/10">
          <Link
            href={getArticleHref(lead)}
            className="group relative block aspect-[16/10] bg-black/5 overflow-hidden rounded-[2px] mb-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lead.imagen_url}
              alt={lead.titulo}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            <span
              className="absolute bottom-0 left-0 text-white text-[10px] font-bold uppercase tracking-[0.8px] px-2.5 py-1 rounded-tr-[3px]"
              style={{ backgroundColor: leadCat.color }}
            >
              {leadCat.nombre}
            </span>
          </Link>

          <Link href={getArticleHref(lead)}>
            <h3 className="text-[16px] sm:text-[18px] font-bold uppercase tracking-[0.4px] leading-[1.35] text-black/80 hover:text-[#00A8FF] transition line-clamp-2">
              {lead.titulo}
            </h3>
          </Link>

          <div className="mt-1.5 text-[12px] text-black/45">
            Por {lead.autor} | {formatShortDate(lead.published_at)} |{" "}
            {leadCat.nombre}
          </div>

          <p className="mt-3 text-[13.5px] leading-[1.7] text-black/60 line-clamp-3">
            {lead.bajada}
          </p>
        </div>

        {/* Right: Stacked Compact List */}
        <ul className="divide-y divide-black/10">
          {sideList.map((item) => {
            const cat = getCategoryMeta(item.categoria_slug);
            return (
              <li key={item.id} className="p-4 sm:px-5">
                <Link
                  href={getArticleHref(item)}
                  className="group flex items-start gap-3.5"
                >
                  <div className="w-[68px] h-[68px] shrink-0 rounded-[2px] overflow-hidden bg-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imagen_url}
                      alt={item.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[13.5px] font-semibold text-black/80 group-hover:text-[#00A8FF] transition leading-snug line-clamp-2">
                      {item.titulo}
                    </h4>
                    <span className="block text-[11.5px] text-black/45 mt-1">
                      {formatShortDate(item.published_at)} | {cat.nombre}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
