import Link from "next/link";
import { getNoticias } from "@/lib/db";
import GremialFeedClient from "@/components/GremialFeedClient";
import ExtraSidebar from "@/components/extra/ExtraSidebar";
import { buildCategoryCounts } from "@/components/extra/helpers";
import { ArrowLeft, Briefcase } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gremial & Trabajo | CGT, CTA y Sindicatos del Chaco",
  description:
    "Paritarias, conflictos sindicales y agenda de la CGT, CTA, UPCP, ATE, ATECH y UTRE en Chaco y Argentina.",
};

export default async function GremialPage({
  searchParams,
}: {
  searchParams: Promise<{ sub?: string }>;
}) {
  const params = await searchParams;
  const [noticias, allPublished] = await Promise.all([
    getNoticias({ soloPublicadas: true, categoria: "gremial" }),
    getNoticias({ soloPublicadas: true }),
  ]);

  const categoryCounts = buildCategoryCounts(allPublished);

  return (
    <main className="w-[92%] max-w-[1280px] mx-auto py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-6">
          <div
            className="extra-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ borderTop: "6px solid #54D0E2" }}
          >
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[1px] text-[#54D0E2] mb-1">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Sección Sindical &amp; Laboral</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.5px] text-black/85">
                Gremial &amp; Trabajo
              </h1>
              <p className="text-[13.5px] text-black/55 mt-1">
                Paritarias, conflictos sindicales y agenda de la CGT y ambas CTA
                en Chaco (UPCP, ATE, ATECH, UTRE) y el país.
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3E5062] hover:text-[#00A8FF] transition self-start shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver a Portada
            </Link>
          </div>

          <GremialFeedClient
            noticias={noticias}
            initialSub={params?.sub || "TODAS"}
          />
        </div>

        <div className="lg:col-span-3">
          <ExtraSidebar
            recientes={allPublished.slice(0, 5)}
            gremial={noticias.slice(0, 3)}
            categoryCounts={categoryCounts}
          />
        </div>
      </div>
    </main>
  );
}
