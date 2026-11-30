import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getNoticias } from "@/lib/db";
import { CATEGORIAS_OFICIALES } from "@/lib/types";
import NewsCard from "@/components/NewsCard";
import ExtraSidebar from "@/components/extra/ExtraSidebar";
import { buildCategoryCounts } from "@/components/extra/helpers";
import { ArrowLeft, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CategoriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "gremial") {
    redirect("/gremial");
  }
  const categoria = CATEGORIAS_OFICIALES.find((c) => c.slug === slug);
  if (!categoria) {
    notFound();
  }

  const [noticias, allPublished] = await Promise.all([
    getNoticias({ soloPublicadas: true, categoria: slug }),
    getNoticias({ soloPublicadas: true }),
  ]);

  const categoryCounts = buildCategoryCounts(allPublished);
  const gremialSidebar = allPublished
    .filter((n) => n.categoria_slug === "gremial")
    .slice(0, 3);

  return (
    <main className="w-[92%] max-w-[1280px] mx-auto py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-6">
          {/* Cabecera de Sección */}
          <div
            className="extra-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ borderTop: `6px solid ${categoria.color}` }}
          >
            <div>
              <div
                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[1px] mb-1"
                style={{ color: categoria.color }}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Sección Oficial Chaco Hoy</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.5px] text-black/85">
                {categoria.nombre}
              </h1>
              <p className="text-[13.5px] text-black/55 mt-1">
                {categoria.descripcion}
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3E5062] hover:text-[#00A8FF] transition self-start shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver a Portada
            </Link>
          </div>

          {/* Grilla 2 Columnas */}
          {noticias.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {noticias.map((n) => (
                <NewsCard key={n.id} noticia={n} />
              ))}
            </div>
          ) : (
            <div className="extra-card p-12 text-center space-y-4">
              <p className="text-sm font-semibold text-black/70">
                Aún no hay noticias publicadas en la sección {categoria.nombre}.
              </p>
              <Link
                href="/"
                className="inline-block bg-[#3E5062] hover:bg-[#00A8FF] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-[3px] transition"
              >
                Volver a Portada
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
