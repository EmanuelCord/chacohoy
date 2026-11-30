"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIAS_OFICIALES, Noticia } from "@/lib/types";
import { getArticleHref, getCategoryHref } from "@/components/extra/helpers";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Facebook,
  Instagram,
  Menu,
  Search,
  X,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function Header({ trending = [] }: { trending?: Noticia[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
    }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (trending.length <= 1) return;
    const timer = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % trending.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [trending.length]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert(
        "Para instalar Chaco Hoy como App:\n• En Android/Chrome: toca el menú (⋮) y elige 'Instalar aplicación'.\n• En iPhone/Safari: toca Compartir y elige 'Agregar a inicio'."
      );
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push("/");
    } else {
      router.push(`/?q=${encodeURIComponent(q)}`);
    }
    setMobileOpen(false);
  };

  const activeTrending =
    trending.length > 0 ? trending[tickerIdx % trending.length] : null;

  return (
    <>
      {/* Top Utility Bar (#2B3843) */}
      <div className="bg-[#2B3843] text-white/60 text-xs">
        <div className="w-[92%] max-w-[1280px] mx-auto py-2.5 flex items-center justify-between gap-4">
          {/* Izquierda: Ticker de Tendencias */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 text-white font-semibold uppercase tracking-[0.8px] text-[11px] shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#54D0E2] animate-pulse" />
              Tendencias:
            </span>
            {activeTrending ? (
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Link
                  href={getArticleHref(activeTrending)}
                  className="text-white/80 hover:text-white transition truncate text-[13px]"
                >
                  {activeTrending.titulo}
                </Link>
                {trending.length > 1 && (
                  <div className="hidden sm:flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setTickerIdx(
                          (prev) => (prev - 1 + trending.length) % trending.length
                        )
                      }
                      aria-label="Noticia anterior"
                      className="p-0.5 rounded-[2px] hover:bg-white/10 text-white/60 hover:text-white transition"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTickerIdx((prev) => (prev + 1) % trending.length)
                      }
                      aria-label="Siguiente noticia"
                      className="p-0.5 rounded-[2px] hover:bg-white/10 text-white/60 hover:text-white transition"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <span className="truncate text-white/60">
                Información verificada del Chaco y la Argentina
              </span>
            )}
          </div>

          {/* Derecha: Redes + Buscador inline + App PWA */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5">
              <a
                href="https://www.facebook.com/chacohoy.ar"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook Chaco Hoy"
                className="w-7 h-7 rounded-[3px] bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.instagram.com/chacohoy.ar"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram Chaco Hoy"
                className="w-7 h-7 rounded-[3px] bg-white/10 hover:bg-[#DC51A0] text-white/80 hover:text-white flex items-center justify-center transition"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center bg-white/10 focus-within:bg-white/20 rounded-[3px] px-2.5 h-7 transition"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="BUSCAR"
                aria-label="Buscar noticias"
                className="bg-transparent text-white placeholder-white/60 text-[11px] font-semibold tracking-wider w-28 focus:w-40 transition-all focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Ejecutar búsqueda"
                className="text-white/70 hover:text-white ml-1"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            {!installed && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-[3px] bg-white/10 hover:bg-[#00A8FF] text-white text-[11px] font-semibold uppercase tracking-wider transition"
                title="Instalar App PWA"
              >
                <Download className="w-3 h-3" />
                <span>App</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Header (#3E5062) */}
      <header
        className={`sticky top-0 z-40 bg-[#3E5062] shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-all duration-200 ${
          scrolled ? "py-3" : "py-5"
        }`}
      >
        <div className="w-[92%] max-w-[1280px] mx-auto flex items-center justify-between gap-4">
          {/* Izquierda: Menú móvil + Brand Mark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-1.5 rounded-[3px] bg-white/10 text-white hover:bg-white/20 transition"
              aria-label="Abrir menú"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link href="/" className="flex items-center group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logositio.png"
                alt="Chaco Hoy"
                className={`w-auto object-contain block transition-all duration-200 group-hover:opacity-90 ${
                  scrolled ? "h-7" : "h-9 sm:h-10"
                }`}
              />
            </Link>
          </div>

          {/* Derecha: Navegación Principal Extra */}
          <nav className="hidden lg:flex items-center gap-2.5 xl:gap-4">
            <Link
              href="/"
              className={`text-[11px] xl:text-[12.5px] font-semibold uppercase tracking-[0.4px] xl:tracking-[0.7px] pb-1 border-b-2 transition whitespace-nowrap ${
                pathname === "/"
                  ? "text-white border-white"
                  : "text-white/70 border-transparent hover:text-white"
              }`}
            >
              Portada
            </Link>

            {CATEGORIAS_OFICIALES.map((cat) => {
              const href = getCategoryHref(cat.slug);
              const active =
                pathname === href ||
                (cat.slug === "gremial" && pathname?.startsWith("/gremial"));
              return (
                <Link
                  key={cat.slug}
                  href={href}
                  className={`text-[11px] xl:text-[12.5px] font-semibold uppercase tracking-[0.4px] xl:tracking-[0.7px] pb-1 border-b-2 transition whitespace-nowrap ${
                    active
                      ? "text-white border-white"
                      : "text-white/70 border-transparent hover:text-white"
                  }`}
                >
                  {cat.nombre}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Menú Móvil Desplegable (#2B3843) */}
        {mobileOpen && (
          <div className="lg:hidden mt-3 bg-[#2B3843] border-t border-white/10 px-4 py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar noticias en Chaco Hoy..."
                className="flex-1 bg-white/10 text-white placeholder-white/50 text-xs px-3 py-2 rounded-[3px] focus:outline-none focus:bg-white/20"
              />
              <button
                type="submit"
                className="bg-[#00A8FF] text-white text-xs font-bold uppercase px-3.5 py-2 rounded-[3px]"
              >
                Buscar
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-[3px] bg-white/10 text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-white" />
                Portada
              </Link>
              {CATEGORIAS_OFICIALES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={getCategoryHref(cat.slug)}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-[3px] bg-white/5 hover:bg-white/15 text-white/85 font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.nombre}
                </Link>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={handleInstallPwa}
                className="text-white bg-[#00A8FF] px-3 py-1.5 rounded-[3px] font-semibold inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Instalar App
              </button>
              <a
                href="https://www.instagram.com/chacohoy.ar"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#54D0E2]"
              >
                @chacohoy.ar
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
