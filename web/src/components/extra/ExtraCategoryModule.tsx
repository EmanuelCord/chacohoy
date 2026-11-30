import Link from "next/link";
import { Noticia } from "@/lib/types";
import { formatShortDate, getArticleHref } from "@/components/extra/helpers";
import { ArrowRight, Quote } from "lucide-react";

export interface ExtraQuoteHighlight {
  quote: string;
  attribution: string;
}

export default function ExtraCategoryModule({
  title,
  accentColor,
  href,
  items,
  compact = false,
  quoteBlock,
}: {
  title: string;
  accentColor: string;
  href: string;
  items: Noticia[];
  compact?: boolean;
  quoteBlock?: ExtraQuoteHighlight;
}) {
  if (items.length === 0) return null;

  const lead = items[0];
  const listItems = items.slice(1, 4);

  return (
    <section
      className="extra-card overflow-hidden flex flex-col"
      style={{ borderTop: `6px solid ${accentColor}` }}
    >
      {/* Module Header */}
      <div className="extra-module-head flex items-center justify-between gap-2">
        <Link href={href} className="group flex items-baseline gap-2 min-w-0">
          <h2
            className={`font-bold uppercase leading-none ${
              compact
                ? "text-[13.5px] xl:text-[14.5px] tracking-[0.8px]"
                : "text-[15px] sm:text-[16px] tracking-[1.2px]"
            }`}
            style={{ color: accentColor }}
          >
            {title}
          </h2>
          {!compact && (
            <span className="text-[13px] font-light text-black/45 normal-case tracking-normal shrink-0">
              Últimas
            </span>
          )}
        </Link>

        <Link
          href={href}
          className="text-[10.5px] font-semibold uppercase tracking-wider text-black/45 hover:text-[#00A8FF] transition inline-flex items-center gap-1 shrink-0"
        >
          {compact ? "Más" : "Ver más"} <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Lead Article or Quote-Highlight Top */}
      {quoteBlock ? (
        <div
          className="p-5 sm:p-6 text-white"
          style={{ backgroundColor: accentColor }}
        >
          <p className="text-[15px] sm:text-[16px] font-bold uppercase tracking-[0.4px] leading-[1.4]">
            &ldquo;{quoteBlock.quote}&rdquo;
          </p>
          <div className="mt-4 flex items-center gap-2.5 text-xs font-medium text-white/95">
            <span className="w-7 h-7 rounded-full bg-white text-black/70 flex items-center justify-center shrink-0">
              <Quote className="w-3.5 h-3.5 fill-current" />
            </span>
            <span>{quoteBlock.attribution}</span>
          </div>
        </div>
      ) : (
        <div className="px-5 pt-5">
          <Link
            href={getArticleHref(lead)}
            className="group relative block aspect-[16/10] bg-black/5 overflow-hidden rounded-[2px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lead.imagen_url}
              alt={lead.titulo}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            {(lead.subcategoria_gremial || lead.localidad) && (
              <span
                className="absolute bottom-0 left-0 text-white text-[10px] font-bold uppercase tracking-[0.8px] px-2.5 py-1 rounded-tr-[3px]"
                style={{ backgroundColor: accentColor }}
              >
                {lead.subcategoria_gremial || lead.localidad}
              </span>
            )}
          </Link>
        </div>
      )}

      {/* Lead Copy */}
      <div className="p-5 border-b border-black/10">
        <Link href={getArticleHref(lead)}>
          <h3
            className="text-[15px] sm:text-[16px] font-bold uppercase tracking-[0.4px] leading-[1.35] hover:opacity-80 transition line-clamp-2"
            style={{ color: compact ? accentColor : "rgba(0,0,0,0.78)" }}
          >
            {lead.titulo}
          </h3>
        </Link>
        <div className="mt-1.5 text-[11.5px] text-black/45">
          {formatShortDate(lead.published_at)}
          {lead.localidad ? ` | ${lead.localidad}` : ""}
        </div>
        <p className="mt-2.5 text-[13.5px] leading-[1.65] text-black/55 line-clamp-3">
          {lead.bajada}
        </p>
      </div>

      {/* Stacked Compact Rows */}
      {listItems.length > 0 && (
        <ul className="divide-y divide-black/10 flex-1">
          {listItems.map((item) => (
            <li key={item.id} className="p-4 sm:px-5">
              <Link
                href={getArticleHref(item)}
                className="group flex items-start gap-3.5"
              >
                <div className="w-16 h-16 shrink-0 rounded-[2px] overflow-hidden bg-black/5">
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
                    {formatShortDate(item.published_at)}
                    {item.localidad ? ` | ${item.localidad}` : ""}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
