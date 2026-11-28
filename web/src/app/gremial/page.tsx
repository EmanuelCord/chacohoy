import Link from "next/link";
import { getNoticias } from "@/lib/db";
import GremialFeedClient from "@/components/GremialFeedClient";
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
  const noticias = await getNoticias({
    soloPublicadas: true,
    categoria: "gremial",
  });

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-white border-l-4 border-brand-700 rounded-r-xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700 mb-1">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Sección Sindical & Laboral</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900">
            Gremial &amp; Trabajo
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Paritarias, conflictos sindicales y agenda de la CGT y ambas CTA en
            Chaco (UPCP, ATE, ATECH, UTRE) y el país.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline self-start"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a Portada
        </Link>
      </div>

      <GremialFeedClient
        noticias={noticias}
        initialSub={params?.sub || "TODAS"}
      />
    </main>
  );
}
