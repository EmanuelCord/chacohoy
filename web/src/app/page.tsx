import Link from "next/link";
import { getNoticias } from "@/lib/db";
import { CATEGORIAS_OFICIALES, Noticia } from "@/lib/types";
import { ArrowRight, Briefcase, ChevronRight, Play } from "lucide-react";

export const dynamic = "force-dynamic";

function formatEditorialDate(isoDate: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(isoDate));
}

function getArticleHref(n: Noticia): string {
  return n.categoria_slug === "gremial"
    ? `/gremial/${n.slug}`
    : `/noticia/${n.slug}`;
}

function getCategoryLabel(slug: string): string {
  return (
    CATEGORIAS_OFICIALES.find((c) => c.slug === slug)?.nombre ||
    slug.toUpperCase()
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q || "";
  const noticias = await getNoticias({
    soloPublicadas: true,
    busqueda: query || undefined,
  });

  const hero = noticias[0];
  const breakingBox = noticias.slice(1, 3);
  const topLeft = noticias[3] || noticias[1];
  const topRightStack = noticias.slice(4, 6);
  const latestColumn = noticias.slice(6, 9);
  const centerFeature = noticias[9] || noticias[2] || hero;
  const trendingColumn = noticias.slice(10, 14);
  const gremialList = noticias
    .filter((n) => n.categoria_slug === "gremial")
    .sort((a, b) =>
      a.subcategoria_gremial === "CHACO" && b.subcategoria_gremial !== "CHACO"
        ? -1
        : 1
    )
    .slice(0, 4);
  const spotlight =
    noticias.find(
      (n) =>
        n.categoria_slug === "politica" &&
        n.id !== hero?.id &&
        n.id !== topLeft?.id
    ) ||
    noticias[14] ||
    hero;
  const bottomGrid4 = noticias.slice(15, 19);
  const bottomMicro4 = noticias.slice(19, 23);

  const todayFormatted = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  if (query) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-brand-50 border border-brand-200 rounded-xl p-4 flex items-center justify-between">
          <p className="text-sm text-brand-900">
            Resultados para: <strong>&ldquo;{query}&rdquo;</strong> (
            {noticias.length} noticias)
          </p>
          <Link
            href="/"
            className="text-xs font-bold text-brand-700 hover:underline"
          >
            Volver a portada
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {noticias.map((n) => (
            <Link
              key={n.id}
              href={getArticleHref(n)}
              className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={n.imagen_url}
                alt={n.titulo}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <span className="bg-brand-700 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                  {getCategoryLabel(n.categoria_slug)}
                </span>
                <h3 className="font-bold text-slate-900 group-hover:text-brand-700 mt-2 line-clamp-2">
                  {n.titulo}
                </h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {n.bajada}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="bg-white">
      {/* 1. HERO FULL-WIDTH CON CAJA AZUL FLOTANTE ÚLTIMO MOMENTO (Fiel a Mockup) */}
      {hero && (
        <section className="relative w-full min-h-[460px] sm:min-h-[540px] bg-slate-900 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hero.imagen_url}
            alt={hero.titulo}
            className="absolute inset-0 w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />

          <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-14 min-h-[460px] sm:min-h-[540px] flex flex-col justify-between">
            <div className="text-xs font-semibold text-white/80 tracking-wide">
              Información verificada del Chaco, Argentina y el mundo
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mt-12">
              <div className="lg:col-span-7 space-y-4">
                <div className="text-xs text-slate-200 font-medium">
                  {formatEditorialDate(hero.published_at)} &nbsp;|&nbsp;{" "}
                  <span className="uppercase font-bold text-sky-300">
                    {getCategoryLabel(hero.categoria_slug)}
                  </span>
                </div>

                <Link href={getArticleHref(hero)}>
                  <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight hover:text-sky-200 transition">
                    {hero.titulo}
                  </h1>
                </Link>

                <p className="text-sm sm:text-base text-slate-200 max-w-2xl line-clamp-3">
                  {hero.bajada}
                </p>

                <div className="pt-2">
                  <Link
                    href={getArticleHref(hero)}
                    className="inline-block bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded transition shadow"
                  >
                    {getCategoryLabel(hero.categoria_slug)}
                  </Link>
                </div>
              </div>

              {/* Caja flotante azul cobalto BREAKING NEWS / ÚLTIMO MOMENTO */}
              {breakingBox.length > 0 && (
                <div className="lg:col-span-5 lg:pl-8">
                  <div className="bg-brand-700/95 backdrop-blur text-white p-6 rounded-sm shadow-xl border border-white/10 space-y-4">
                    <div className="text-[11px] font-bold uppercase tracking-widest text-sky-200">
                      Último Momento
                    </div>
                    <div className="space-y-4 divide-y divide-white/15">
                      {breakingBox.map((item, idx) => (
                        <Link
                          key={item.id}
                          href={getArticleHref(item)}
                          className={`block group ${idx > 0 ? "pt-3" : ""}`}
                        >
                          <h2 className="text-sm sm:text-base font-bold leading-snug group-hover:text-sky-200 transition">
                            {item.titulo}
                          </h2>
                          <span className="text-[11px] text-sky-200/90 mt-1 block">
                            {getCategoryLabel(item.categoria_slug)} •{" "}
                            {item.localidad}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. SUB-BARRA DE FECHA Y CATEGORÍAS */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="font-bold text-slate-800 capitalize">
            {todayFormatted}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-slate-500 font-medium">
            {CATEGORIAS_OFICIALES.map((cat) => (
              <Link
                key={cat.slug}
                href={
                  cat.slug === "gremial"
                    ? "/gremial"
                    : `/categoria/${cat.slug}`
                }
                className="hover:text-brand-700 transition"
              >
                {cat.nombre}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 3. GRILLA ASIMÉTRICA SUPERIOR (1 Grande Izquierda + 2 Apiladas Derecha) */}
      <section className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-slate-200">
        {topLeft && (
          <article className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <Link
              href={getArticleHref(topLeft)}
              className="sm:col-span-6 block overflow-hidden rounded-sm bg-slate-100 aspect-[4/3]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={topLeft.imagen_url}
                alt={topLeft.titulo}
                className="w-full h-full object-cover hover:scale-105 transition duration-500"
              />
            </Link>
            <div className="sm:col-span-6 space-y-2.5">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="bg-brand-700 text-white font-bold px-2 py-0.5 rounded-xs">
                  {getCategoryLabel(topLeft.categoria_slug)}
                </span>
                <span className="text-slate-400">
                  {formatEditorialDate(topLeft.published_at)}
                </span>
              </div>
              <Link href={getArticleHref(topLeft)}>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 hover:text-brand-700 leading-snug transition">
                  {topLeft.titulo}
                </h2>
              </Link>
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-4 leading-relaxed">
                {topLeft.bajada}
              </p>
            </div>
          </article>
        )}

        <div className="lg:col-span-5 space-y-6">
          {topRightStack.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-12 gap-4 items-start"
            >
              <Link
                href={getArticleHref(item)}
                className="col-span-5 block overflow-hidden rounded-sm bg-slate-100 aspect-[4/3]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imagen_url}
                  alt={item.titulo}
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </Link>
              <div className="col-span-7 space-y-1.5">
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="bg-brand-700 text-white font-bold px-2 py-0.5 rounded-xs">
                    {getCategoryLabel(item.categoria_slug)}
                  </span>
                  <span className="text-slate-400">
                    {formatEditorialDate(item.published_at)}
                  </span>
                </div>
                <Link href={getArticleHref(item)}>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 hover:text-brand-700 leading-snug line-clamp-2 transition">
                    {item.titulo}
                  </h3>
                </Link>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {item.bajada}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. SECCIÓN 3 COLUMNAS: ÚLTIMAS NOTICIAS | TARJETA VISUAL CENTRAL | TENDENCIAS */}
      <section className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Columna Izquierda: Últimas Noticias */}
        <div className="lg:col-span-3 space-y-5">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
            Últimas Noticias
          </h2>
          <div className="space-y-5 divide-y divide-slate-100">
            {latestColumn.map((item, idx) => (
              <article key={item.id} className={idx > 0 ? "pt-4" : ""}>
                <div className="flex items-center gap-2 text-[10px] mb-1.5">
                  <span className="bg-brand-700 text-white font-bold px-2 py-0.5 rounded-xs">
                    {getCategoryLabel(item.categoria_slug)}
                  </span>
                  <span className="text-slate-400">
                    {formatEditorialDate(item.published_at)}
                  </span>
                </div>
                <Link href={getArticleHref(item)}>
                  <h3 className="text-sm font-bold text-slate-900 hover:text-brand-700 leading-snug transition">
                    {item.titulo}
                  </h3>
                </Link>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-3">
                  {item.bajada}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Columna Central: Tarjeta Grande Full-Bleed */}
        {centerFeature && (
          <div className="lg:col-span-6">
            <Link
              href={getArticleHref(centerFeature)}
              className="group relative block h-full min-h-[380px] rounded-sm overflow-hidden bg-slate-900"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={centerFeature.imagen_url}
                alt={centerFeature.titulo}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
              <div className="relative h-full p-6 sm:p-8 flex flex-col justify-end text-white">
                <div className="flex items-center gap-2 text-xs mb-3">
                  <span className="bg-brand-700 text-white font-bold px-2.5 py-0.5 rounded-xs">
                    {getCategoryLabel(centerFeature.categoria_slug)}
                  </span>
                  <span className="text-slate-200">
                    {formatEditorialDate(centerFeature.published_at)}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold leading-tight group-hover:text-sky-200 transition">
                  {centerFeature.titulo}
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 mt-2 line-clamp-3">
                  {centerFeature.bajada}
                </p>
              </div>
            </Link>
          </div>
        )}

        {/* Columna Derecha: Tendencias */}
        <div className="lg:col-span-3 space-y-5">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
            Tendencias
          </h2>
          <div className="space-y-4 divide-y divide-slate-100">
            {trendingColumn.map((item, idx) => (
              <article key={item.id} className={idx > 0 ? "pt-3.5" : ""}>
                <div className="flex items-center gap-2 text-[10px] mb-1">
                  <span className="bg-brand-700 text-white font-bold px-2 py-0.5 rounded-xs">
                    {getCategoryLabel(item.categoria_slug)}
                  </span>
                  <span className="text-slate-400">
                    {formatEditorialDate(item.published_at)}
                  </span>
                </div>
                <Link href={getArticleHref(item)}>
                  <h3 className="text-sm font-bold text-slate-900 hover:text-brand-700 leading-snug transition">
                    {item.titulo}
                  </h3>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CITA EDITORIAL DESTACADA (Fiel al bloque de cita en Mockup) */}
      <section className="max-w-7xl mx-auto px-4 py-10 border-t border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 flex items-start gap-4">
            <span className="font-serif text-7xl text-slate-200 leading-none select-none">
              &ldquo;
            </span>
            <div>
              <p className="text-xl sm:text-3xl font-normal text-slate-800 leading-snug">
                La defensa del trabajo, la producción nacional y el federalismo
                son el camino para construir una provincia con derechos y futuro.
              </p>
              <span className="block text-sm font-semibold text-brand-700 mt-3">
                — Editorial Chaco Hoy • Cobertura Política &amp; Gremial
              </span>
            </div>
          </div>
          {spotlight && (
            <div className="md:col-span-4">
              <Link
                href={getArticleHref(spotlight)}
                className="block aspect-[16/9] rounded-sm overflow-hidden bg-slate-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spotlight.imagen_url}
                  alt={spotlight.titulo}
                  className="w-full h-full object-cover"
                />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 6. PANORAMA GREMIAL & SINDICATOS (CGT, CTA, Chaco) */}
      <section className="bg-slate-50 border-y border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded bg-brand-700 text-white">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Panorama Gremial &amp; Sindicatos
                </h2>
                <p className="text-xs text-slate-500">
                  UPCP, ATE, ATECH, UTRE, CGT, CTA y paritarias en Chaco y el país
                </p>
              </div>
            </div>
            <Link
              href="/gremial"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
            >
              Ver todas las noticias gremiales{" "}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(gremialList.length > 0 ? gremialList : noticias.slice(0, 4)).map(
              (item) => (
                <Link
                  key={item.id}
                  href={getArticleHref(item)}
                  className="group bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-md transition flex flex-col"
                >
                  <div className="h-36 bg-slate-100 overflow-hidden relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imagen_url}
                      alt={item.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-2 left-2 bg-brand-700 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs">
                      {item.subcategoria_gremial || "GREMIAL"}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-700 line-clamp-2 leading-snug">
                      {item.titulo}
                    </h3>
                    <span className="text-[11px] text-slate-400 mt-2 block">
                      {item.localidad} • {formatEditorialDate(item.published_at)}
                    </span>
                  </div>
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      {/* 7. BANNER SPOTLIGHT ANCHO (Estilo Entrevista / Informe Especial del Mockup) */}
      {spotlight && (
        <section className="max-w-7xl mx-auto px-4 pt-12">
          <Link
            href={getArticleHref(spotlight)}
            className="group relative block min-h-[340px] sm:min-h-[400px] rounded-sm overflow-hidden bg-slate-900"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={spotlight.imagen_url}
              alt={spotlight.titulo}
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
            <div className="relative min-h-[340px] sm:min-h-[400px] p-6 sm:p-10 flex flex-col justify-end">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
                <div className="md:col-span-5">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-sky-300 block mb-2">
                    Enfoque Político • {spotlight.volanta}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight group-hover:text-sky-200 transition">
                    {spotlight.titulo}
                  </h2>
                </div>
                <div className="md:col-span-5 text-xs sm:text-sm text-slate-200 line-clamp-3">
                  {spotlight.bajada}
                </div>
                <div className="md:col-span-2 flex md:justify-end">
                  <span className="w-14 h-14 rounded-full bg-brand-700 group-hover:bg-brand-600 text-white flex items-center justify-center shadow-lg transition">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* 8. GRILLA INFERIOR DE 4 COLUMNAS + MICRO-TARJETAS */}
      <section className="max-w-7xl mx-auto px-4 py-10 space-y-8">
        {bottomGrid4.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bottomGrid4.map((item) => (
              <Link
                key={item.id}
                href={getArticleHref(item)}
                className="group space-y-2.5"
              >
                <div className="aspect-[16/10] bg-slate-100 rounded-sm overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imagen_url}
                    alt={item.titulo}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-700 leading-snug line-clamp-2">
                  {item.titulo}
                </h3>
                <div className="text-[11px] text-slate-400">
                  <span className="text-brand-700 font-semibold">
                    {getCategoryLabel(item.categoria_slug)}
                  </span>{" "}
                  • {formatEditorialDate(item.published_at)}
                </div>
              </Link>
            ))}
          </div>
        )}

        {bottomMicro4.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-slate-200">
            {bottomMicro4.map((item) => (
              <Link
                key={item.id}
                href={getArticleHref(item)}
                className="group flex gap-3 items-start"
              >
                <div className="w-16 h-16 shrink-0 bg-slate-100 rounded-sm overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imagen_url}
                    alt={item.titulo}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-brand-700 uppercase inline-flex items-center gap-0.5">
                    {getCategoryLabel(item.categoria_slug)}{" "}
                    <ChevronRight className="w-3 h-3" />
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-700 line-clamp-2 leading-snug">
                    {item.titulo}
                  </h4>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
