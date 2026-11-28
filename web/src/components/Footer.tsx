"use client";

import { useState } from "react";
import Link from "next/link";
import { Noticia } from "@/lib/types";
import { Facebook, Instagram, Mail, Twitter } from "lucide-react";

export default function Footer({
  populares = [],
  internacionales = [],
}: {
  populares?: Noticia[];
  internacionales?: Noticia[];
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#1e1e1e] text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Columna 1: Categorías y Páginas Legales (3 subcolumnas como el mockup) */}
        <div className="md:col-span-5">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-4">
            Categorías
          </h3>
          <div className="grid grid-cols-3 gap-4 text-xs">
            <ul className="space-y-2.5 text-slate-300">
              <li>
                <Link href="/categoria/locales" className="hover:text-white transition">
                  Locales
                </Link>
              </li>
              <li>
                <Link href="/categoria/interior" className="hover:text-white transition">
                  Interior
                </Link>
              </li>
              <li>
                <Link href="/categoria/nacionales" className="hover:text-white transition">
                  Nacionales
                </Link>
              </li>
              <li>
                <Link href="/categoria/internacionales" className="hover:text-white transition">
                  Internacionales
                </Link>
              </li>
              <li>
                <Link href="/categoria/politica" className="hover:text-white transition">
                  Política
                </Link>
              </li>
            </ul>

            <ul className="space-y-2.5 text-slate-300">
              <li>
                <Link href="/gremial" className="hover:text-white transition">
                  Gremial
                </Link>
              </li>
              <li>
                <Link href="/gremial?sub=CGT" className="hover:text-white transition">
                  Sindicatos
                </Link>
              </li>
              <li>
                <Link href="/categoria/economia" className="hover:text-white transition">
                  Economía
                </Link>
              </li>
              <li>
                <Link href="/categoria/tecnologia" className="hover:text-white transition">
                  Tecnología
                </Link>
              </li>
              <li>
                <Link href="/" className="hover:text-white transition">
                  Portada
                </Link>
              </li>
            </ul>

            <ul className="space-y-2.5 text-slate-300">
              <li>
                <Link
                  href="/politica-de-privacidad"
                  className="hover:text-white transition"
                >
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/condiciones-del-servicio"
                  className="hover:text-white transition"
                >
                  Condiciones del Servicio
                </Link>
              </li>
              <li>
                <Link
                  href="/eliminacion-de-datos"
                  className="hover:text-white transition"
                >
                  Eliminación de Datos
                </Link>
              </li>
              <li>
                <a
                  href="mailto:contacto@chacohoy.com.ar"
                  className="hover:text-white transition"
                >
                  Contacto
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Columna 2: Mosaico Internacionales */}
        <div className="md:col-span-3">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-4">
            Internacionales
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {internacionales.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                href={`/noticia/${item.slug}`}
                className="block aspect-[4/3] bg-slate-800 overflow-hidden rounded-xs hover:opacity-80 transition"
                title={item.titulo}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imagen_url}
                  alt={item.titulo}
                  className="w-full h-full object-cover"
                />
              </Link>
            ))}
          </div>
        </div>

        {/* Columna 3: Populares */}
        <div className="md:col-span-2">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-4">
            Populares
          </h3>
          <ul className="space-y-3 text-xs">
            {populares.slice(0, 3).map((item) => (
              <li key={item.id}>
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">
                  {item.categoria_slug}
                </span>
                <Link
                  href={
                    item.categoria_slug === "gremial"
                      ? `/gremial/${item.slug}`
                      : `/noticia/${item.slug}`
                  }
                  className="text-white font-semibold hover:text-sky-300 transition line-clamp-2"
                >
                  {item.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Columna 4: Redes Sociales */}
        <div className="md:col-span-2">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-4">
            Seguinos
          </h3>
          <div className="flex items-center gap-3 text-white">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook Chaco Hoy"
              className="p-2 rounded bg-white/10 hover:bg-brand-700 transition"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter Chaco Hoy"
              className="p-2 rounded bg-white/10 hover:bg-brand-700 transition"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://www.instagram.com/chacohoy.ar"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram Chaco Hoy"
              className="p-2 rounded bg-white/10 hover:bg-magenta-500 transition"
            >
              <Instagram className="w-4 h-4" />
            </a>
          </div>
          <div className="mt-5 flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-app.png"
              alt="Chaco Hoy App"
              className="w-10 h-10 rounded-lg"
            />
            <div className="text-[11px] text-slate-400 leading-tight">
              <strong className="text-white block">Chaco Hoy</strong>
              Resistencia, Chaco
            </div>
          </div>
        </div>
      </div>

      {/* Barra inferior de Newsletter y Copyright */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            Suscribite al resumen diario para recibir las últimas noticias del Chaco y el país.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full md:w-auto max-w-md"
          >
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ingresa tu email"
                className="w-full md:w-64 bg-white/5 border border-white/15 rounded-l px-9 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
              />
            </div>
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider px-5 py-2 rounded-r transition"
            >
              {subscribed ? "¡Listo!" : "Suscribirse"}
            </button>
          </form>
        </div>

        <div className="max-w-7xl mx-auto px-4 pb-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            Copyright © {new Date().getFullYear()} Chaco Hoy Noticias • Resistencia, Chaco, Argentina
          </span>
          <div className="flex items-center gap-4">
            <Link href="/politica-de-privacidad" className="hover:text-slate-300">
              Privacidad
            </Link>
            <Link href="/condiciones-del-servicio" className="hover:text-slate-300">
              Términos
            </Link>
            <Link href="/eliminacion-de-datos" className="hover:text-slate-300">
              Eliminación de Datos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
