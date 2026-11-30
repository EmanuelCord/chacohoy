import Link from "next/link";
import { getNoticias } from "@/lib/db";
import { CATEGORIAS_OFICIALES, CategoriaSlug, Noticia } from "@/lib/types";
import NewsCard from "@/components/NewsCard";
import ExtraHeroSlider from "@/components/extra/ExtraHeroSlider";
import ExtraCategoryModule from "@/components/extra/ExtraCategoryModule";
import ExtraPostsCarousel from "@/components/extra/ExtraPostsCarousel";
import ExtraTabbedModule, {
  ExtraTabItem,
} from "@/components/extra/ExtraTabbedModule";
import ExtraSidebar from "@/components/extra/ExtraSidebar";
import { buildCategoryCounts } from "@/components/extra/helpers";
import { ArrowLeft, Search } from "lucide-react";

export const dynamic = "force-dynamic";

function byCategory(
  noticias: Noticia[],
  slug: CategoriaSlug,
  fallbackStart = 0
): Noticia[] {
  const cleanPool = noticias.filter(
    (n) => (n.titulo || "").trim().toLowerCase() !== "google noticias"
  );

  if (slug === "locales") {
    const strictLocales = cleanPool.filter((n) => {
      const loc = (n.localidad || "").toLowerCase();
      const isNonChaco =
        loc === "argentina" || loc === "global" || loc === "internacional";
      if (n.categoria_slug === "locales") return !isNonChaco;
      if (n.categorias_extra?.includes("locales")) {
        return (
          loc.includes("resistencia") ||
          loc.includes("barranqueras") ||
          loc.includes("fontana") ||
          loc.includes("vilelas") ||
          (loc.includes("chaco") && !isNonChaco)
        );
      }
      return false;
    });
    // Priorizar noticias de 24chaco.com / Resistencia
    const sorted = [...strictLocales].sort((a, b) => {
      const a24 = a.fuente_url?.includes("24chaco.com") ? 1 : 0;
      const b24 = b.fuente_url?.includes("24chaco.com") ? 1 : 0;
      return b24 - a24;
    });
    if (sorted.length > 0) return sorted;
  }

  const exact = cleanPool.filter(
    (n) =>
      n.categoria_slug === slug || n.categorias_extra?.includes(slug)
  );
  if (exact.length > 0) return exact;
  return cleanPool.slice(fallbackStart, fallbackStart + 4);
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q?.trim() || "";

  const allPublished = await getNoticias({ soloPublicadas: true });
  const categoryCounts = buildCategoryCounts(allPublished);
  const gremialSidebar = allPublished
    .filter((n) => n.categoria_slug === "gremial")
    .slice(0, 3);

  if (query) {
    const resultados = await getNoticias({
      soloPublicadas: true,
      busqueda: query,
    });

    return (
      <main className="w-[92%] max-w-[1280px] mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-9 space-y-6">
            <div
              className="extra-card p-5 flex flex-wrap items-center justify-between gap-4"
              style={{ borderTop: "6px solid #00A8FF" }}
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-[3px] bg-[#F6F9FD] text-[#00A8FF] flex items-center justify-center">
                  <Search className="w-4 h-4" />
                </span>
                <div>
                  <h1 className="text-base font-bold uppercase tracking-[0.8px] text-black/80">
                    Resultados de búsqueda
                  </h1>
                  <p className="text-xs text-black/55 mt-0.5">
                    Mostrando {resultados.length} noticias para{" "}
                    <strong className="text-black/80">&ldquo;{query}&rdquo;</strong>
                  </p>
                </div>
              </div>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00A8FF] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Volver a portada
              </Link>
            </div>

            {resultados.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resultados.map((n) => (
                  <NewsCard key={n.id} noticia={n} />
                ))}
              </div>
            ) : (
              <div className="extra-card p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-black/70">
                  No se encontraron noticias para &ldquo;{query}&rdquo;.
                </p>
                <Link
                  href="/"
                  className="inline-block bg-[#3E5062] hover:bg-[#00A8FF] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-[3px] transition"
                >
                  Explorar portada
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <ExtraSidebar
              recientes={allPublished.slice(0, 5)}
              gremial={gremialSidebar}
              categoryCounts={categoryCounts}
            />
          </div>
        </div>
      </main>
    );
  }

  // Hero slides: prioriza destacadas, luego las últimas
  const destacadas = allPublished.filter((n) => n.destacada);
  const heroPool = [
    ...destacadas,
    ...allPublished.filter((n) => !n.destacada),
  ];
  const heroSlides = heroPool.slice(0, 5);

  // Split 2 columnas: Locales + Política
  const localesItems = byCategory(allPublished, "locales", 0);
  const politicaItems = byCategory(allPublished, "politica", 4);

  // Carousel de actualidad (4 tarjetas visibles)
  const carouselItems = allPublished.slice(0, 12);

  // Fila de 3 columnas: Gremial | Nacionales | Economía (con cita verde)
  const gremialItems = byCategory(allPublished, "gremial", 2).sort((a, b) =>
    a.subcategoria_gremial === "CHACO" && b.subcategoria_gremial !== "CHACO"
      ? -1
      : 1
  );
  const nacionalesItems = byCategory(allPublished, "nacionales", 6);
  const economiaItems = byCategory(allPublished, "economia", 8);

  // Módulo inferior con pestañas
  const populares = [...allPublished].sort(
    (a, b) => (b.vistas || 0) - (a.vistas || 0)
  );
  const catColor = (slug: CategoriaSlug) =>
    CATEGORIAS_OFICIALES.find((c) => c.slug === slug)?.color || "#54D0E2";

  const tabData: ExtraTabItem[] = [
    {
      id: "populares",
      label: "Populares",
      color: "#54D0E2",
      items: populares.slice(0, 5),
    },
    {
      id: "politica",
      label: "Política",
      color: catColor("politica"),
      items: allPublished.filter((n) => n.categoria_slug === "politica"),
    },
    {
      id: "gremial",
      label: "Gremial",
      color: catColor("gremial"),
      items: allPublished.filter((n) => n.categoria_slug === "gremial"),
    },
    {
      id: "internacionales",
      label: "Internacionales",
      color: catColor("internacionales"),
      items: allPublished.filter((n) => n.categoria_slug === "internacionales"),
    },
    {
      id: "tecnologia",
      label: "Tecnología",
      color: catColor("tecnologia"),
      items: allPublished.filter((n) => n.categoria_slug === "tecnologia"),
    },
    {
      id: "economia",
      label: "Economía",
      color: catColor("economia"),
      items: allPublished.filter((n) => n.categoria_slug === "economia"),
    },
    {
      id: "locales",
      label: "Locales",
      color: catColor("locales"),
      items: allPublished.filter((n) => n.categoria_slug === "locales"),
    },
  ];

  return (
    <main className="w-[92%] max-w-[1280px] mx-auto py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Principal (~75%) */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. Hero Slider */}
          <ExtraHeroSlider slides={heroSlides} />

          {/* 2. Fila Dividida 50/50: Locales + Política */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <ExtraCategoryModule
              title="Locales"
              accentColor={catColor("locales")}
              href="/categoria/locales"
              items={localesItems}
            />
            <ExtraCategoryModule
              title="Política"
              accentColor={catColor("politica")}
              href="/categoria/politica"
              items={politicaItems}
            />
          </div>

          {/* 3. Carrusel Horizontal 4 Columnas */}
          <ExtraPostsCarousel items={carouselItems} />

          {/* 4. Fila de 3 Columnas: Gremial | Nacionales | Economía (con Cita Orgánica) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <ExtraCategoryModule
              title="Gremial"
              accentColor={catColor("gremial")}
              href="/gremial"
              items={gremialItems}
              compact
            />
            <ExtraCategoryModule
              title="Nacionales"
              accentColor={catColor("nacionales")}
              href="/categoria/nacionales"
              items={nacionalesItems}
              compact
            />
            <ExtraCategoryModule
              title="Economía"
              accentColor={catColor("economia")}
              href="/categoria/economia"
              items={economiaItems}
              compact
              quoteBlock={{
                quote:
                  "La defensa del trabajo, la producción nacional y el federalismo son el camino para una provincia con futuro.",
                attribution: "Editorial Chaco Hoy",
              }}
            />
          </div>

          {/* 5. Módulo de Pestañas Ancho Completo */}
          <ExtraTabbedModule tabs={tabData} />
        </div>

        {/* Sidebar Derecha (~25%) */}
        <div className="lg:col-span-3">
          <ExtraSidebar
            recientes={allPublished.slice(0, 5)}
            gremial={gremialSidebar}
            categoryCounts={categoryCounts}
          />
        </div>
      </div>
    </main>
  );
}
