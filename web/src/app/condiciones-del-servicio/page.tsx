import Link from "next/link";

export const metadata = {
  title: "Condiciones del Servicio",
  description:
    "Condiciones del Servicio y términos de uso de Chaco Hoy Noticias conforme a los estándares de Meta, Facebook y Google.",
};

export default function CondicionesServicioPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="border-b border-slate-200 pb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
            Marco Legal de Uso
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
            Condiciones del Servicio
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            Última actualización: 28 de noviembre de 2026 • Chaco Hoy Noticias
          </p>
        </div>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            1. Aceptación de los Términos
          </h2>
          <p>
            Al acceder y navegar por <strong>Chaco Hoy</strong> (
            <code>chacohoy.vercel.app</code>) o instalar su Aplicación Web
            Progresiva (PWA), aceptas cumplir con estas Condiciones del Servicio
            y con nuestra{" "}
            <Link
              href="/politica-de-privacidad"
              className="text-brand-700 font-bold underline"
            >
              Política de Privacidad
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            2. Uso Permitido y Propiedad Intelectual
          </h2>
          <p>
            Los contenidos informativos, crónicas, fotografías editoriales,
            diseño gráfico y marca <strong>CHACO HOY</strong> están protegidos
            por las leyes de propiedad intelectual vigentes. Se permite compartir
            enlaces a los artículos citando al medio, quedando prohibida su
            reproducción comercial masiva o automatizada sin autorización.
          </p>
        </section>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            3. Integraciones con Meta (Facebook / Instagram) y Google
          </h2>
          <p>
            El uso de nuestras integraciones con plataformas de terceros (Meta
            Platforms y Google) se rige por las políticas vigentes de dichas
            compañías. Los usuarios que interactúan con nuestras páginas en
            redes sociales pueden solicitar la eliminación de sus datos en{" "}
            <Link
              href="/eliminacion-de-datos"
              className="text-brand-700 font-bold underline"
            >
              /eliminacion-de-datos
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            4. Limitación de Responsabilidad y Jurisdicción
          </h2>
          <p>
            Chaco Hoy procura mantener la máxima veracidad y actualización en
            sus publicaciones, sin garantizar disponibilidad ininterrumpida ante
            eventuales fallas técnicas de red o terceros. Para cualquier
            controversia legal, las partes se someten a la jurisdicción de los
            tribunales ordinarios de la ciudad de Resistencia, Provincia del
            Chaco, República Argentina.
          </p>
        </section>
      </div>
    </main>
  );
}
