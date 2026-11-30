"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIAS_OFICIALES, Noticia } from "@/lib/types";
import {
  formatShortDate,
  getArticleHref,
  getCategoryHref,
  getCategoryMeta,
} from "@/components/extra/helpers";
import { ChevronUp, Facebook, Instagram, Mail, Rss } from "lucide-react";

export default function Footer({
  populares = [],
  recientes = [],
}: {
  populares?: Noticia[];
  recientes?: Noticia[];
}) {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#232323] text-white/60 mt-12">
      {/* 3-Column Widget Area */}
      <div className="w-[92%] max-w-[1280px] mx-auto py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Columna 1: Secciones, Legales & Newsletter */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[1.2px] text-white/60 mb-5">
            Secciones
          </h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px] mb-6">
            {CATEGORIAS_OFICIALES.map((cat) => (
              <Link
                key={cat.slug}
                href={getCategoryHref(cat.slug)}
                className="text-white/80 hover:text-white transition inline-flex items-center gap-2"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.nombre}
              </Link>
            ))}
          </div>

          <div className="pt-5 border-t border-white/10 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[1.2px] text-white/50">
              Boletín Diario
            </h4>
            <form onSubmit={handleSubscribe} className="flex">
              <div className="relative flex-1">
                <Mail className="w-3.5 h-3.5 text-white/40 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu email..."
                  className="w-full bg-white/10 rounded-l-[3px] pl-8 pr-3 py-2 text-xs text-white placeholder-white/45 focus:outline-none focus:bg-white/15"
                />
              </div>
              <button
                type="submit"
                className="bg-[#00A8FF] hover:bg-[#54D0E2] text-white text-[11px] font-bold uppercase tracking-wider px-4 py-2 rounded-r-[3px] transition shrink-0"
              >
                {subscribed ? "¡Listo!" : "Suscribir"}
              </button>
            </form>
          </div>
        </div>

        {/* Columna 2: Más Leídas */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[1.2px] text-white/60 mb-5">
            Más Leídas
          </h3>
          <ul className="divide-y divide-white/10">
            {populares.slice(0, 4).map((item) => {
              const cat = getCategoryMeta(item.categoria_slug);
              return (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={getArticleHref(item)}
                    className="group flex items-start gap-3.5"
                  >
                    <div className="w-14 h-14 shrink-0 rounded-[2px] overflow-hidden bg-white/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imagen_url}
                        alt={item.titulo}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[13px] font-semibold text-white group-hover:text-[#54D0E2] transition leading-snug line-clamp-2">
                        {item.titulo}
                      </h4>
                      <span className="block text-[11px] text-white/50 mt-1">
                        {formatShortDate(item.published_at)} | {cat.nombre}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Columna 3: Últimas Noticias */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[1.2px] text-white/60 mb-5">
            Últimas Noticias
          </h3>
          <ul className="divide-y divide-white/10">
            {recientes.slice(0, 4).map((item) => {
              const cat = getCategoryMeta(item.categoria_slug);
              return (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={getArticleHref(item)}
                    className="group flex items-start gap-3.5"
                  >
                    <div className="w-14 h-14 shrink-0 rounded-[2px] overflow-hidden bg-white/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imagen_url}
                        alt={item.titulo}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[13px] font-semibold text-white group-hover:text-[#54D0E2] transition leading-snug line-clamp-2">
                        {item.titulo}
                      </h4>
                      <span className="block text-[11px] text-white/50 mt-1">
                        {formatShortDate(item.published_at)} | {cat.nombre}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Bar (rgba(0,0,0,0.3)) */}
      <div className="bg-black/30 py-4 text-xs">
        <div className="w-[92%] max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-white/50 text-center sm:text-left">
            © {new Date().getFullYear()}{" "}
            <strong className="text-white font-semibold">
              Chaco Hoy Noticias
            </strong>{" "}
            • Resistencia, Chaco, Argentina
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-white/60">
            <Link
              href="/politica-de-privacidad"
              className="hover:text-white transition"
            >
              Privacidad
            </Link>
            <Link
              href="/condiciones-del-servicio"
              className="hover:text-white transition"
            >
              Términos
            </Link>
            <Link
              href="/eliminacion-de-datos"
              className="hover:text-white transition"
            >
              Eliminación de Datos
            </Link>
            <a href="/api/rss" className="hover:text-white transition">
              RSS
            </a>

            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              <a
                href="https://www.facebook.com/chacohoy.ar"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="text-white/60 hover:text-white transition"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.instagram.com/chacohoy.ar"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="text-white/60 hover:text-white transition"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="/api/rss"
                aria-label="Feed RSS"
                className="text-white/60 hover:text-white transition"
              >
                <Rss className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Volver arriba"
                className="ml-1 w-6 h-6 rounded-[2px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
