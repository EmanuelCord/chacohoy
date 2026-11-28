"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIAS_OFICIALES } from "@/lib/types";
import { Download, Menu, Search, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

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

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Izquierda: Menú móvil + Logo CHACO HOY estilo mockup */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-brand-700 hover:bg-slate-100"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/favicon.png"
              alt="Chaco Hoy"
              className="w-8 h-8 rounded object-cover shadow-xs"
            />
            <span className="font-sans text-2xl font-black tracking-tighter uppercase text-brand-700 group-hover:text-brand-800 transition">
              CHACO HOY
            </span>
          </Link>
        </div>

        {/* Centro: Navegación horizontal limpia */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 overflow-x-auto">
          {CATEGORIAS_OFICIALES.map((cat) => {
            const href =
              cat.slug === "gremial" ? "/gremial" : `/categoria/${cat.slug}`;
            const active =
              pathname === href ||
              (cat.slug === "gremial" && pathname?.startsWith("/gremial"));
            return (
              <Link
                key={cat.slug}
                href={href}
                className={`px-2.5 py-1.5 rounded text-xs xl:text-[13px] font-semibold transition whitespace-nowrap ${
                  active
                    ? "bg-brand-700 text-white"
                    : "text-slate-600 hover:text-brand-700 hover:bg-brand-50"
                }`}
              >
                {cat.nombre}
              </Link>
            );
          })}
        </nav>

        {/* Derecha: Buscar + Instalar App + Badge Magenta @chacohoy.ar */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/?q=Chaco"
            className="p-2 rounded-lg text-slate-500 hover:text-brand-700 hover:bg-slate-100 transition"
            title="Buscar noticias"
          >
            <Search className="w-4 h-4" />
          </Link>

          {!installed && (
            <button
              onClick={handleInstallPwa}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1.5 rounded transition"
              title="Instalar App PWA"
            >
              <Download className="w-3.5 h-3.5" />
              <span>App</span>
            </button>
          )}

          <a
            href="https://www.instagram.com/chacohoy.ar"
            target="_blank"
            rel="noreferrer"
            className="bg-magenta-500 hover:bg-magenta-600 text-white text-xs font-bold px-3.5 py-2 rounded transition shadow-xs"
          >
            @chacohoy.ar
          </a>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg bg-brand-700 text-white font-semibold text-sm text-center"
            >
              Portada
            </Link>
            {CATEGORIAS_OFICIALES.map((cat) => {
              const href =
                cat.slug === "gremial" ? "/gremial" : `/categoria/${cat.slug}`;
              return (
                <Link
                  key={cat.slug}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg bg-slate-100 text-slate-800 font-semibold text-sm hover:bg-brand-700 hover:text-white transition"
                >
                  {cat.nombre}
                </Link>
              );
            })}
          </div>
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={handleInstallPwa}
              className="text-xs bg-brand-700 text-white px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Instalar App
            </button>
            <a
              href="https://www.instagram.com/chacohoy.ar"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-magenta-500"
            >
              @chacohoy.ar
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
