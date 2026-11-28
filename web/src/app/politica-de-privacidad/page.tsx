import Link from "next/link";

export const metadata = {
  title: "Política de Privacidad",
  description:
    "Política de Privacidad de Chaco Hoy Noticias conforme a los estándares de Meta (Facebook/Instagram), Google y Ley 25.326.",
};

export default function PoliticaPrivacidadPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="border-b border-slate-200 pb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
            Cumplimiento Legal &amp; Transparencia
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
            Política de Privacidad
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            Última actualización: 28 de noviembre de 2026 • Chaco Hoy Noticias
            (chacohoy.vercel.app)
          </p>
        </div>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            1. Responsable del Tratamiento
          </h2>
          <p>
            <strong>Chaco Hoy Noticias</strong>, con domicilio editorial en la
            ciudad de Resistencia, Provincia del Chaco, República Argentina, es
            responsable del tratamiento de los datos recabados a través de este
            portal web, su aplicación progresiva (PWA) y sus integraciones
            oficiales con <strong>Meta Platforms (Facebook e Instagram)</strong>{" "}
            y <strong>Google</strong>.
          </p>
        </section>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            2. Datos que Recopilamos y Finalidad
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Datos de navegación y cookies técnicas:</strong>{" "}
              Utilizamos cookies esenciales, caché de Service Worker (PWA) y
              métricas anónimas de rendimiento para mejorar la velocidad de
              lectura y recordar preferencias básicas de navegación.
            </li>
            <li>
              <strong>Suscripción a boletines (Newsletter):</strong> Si ingresas
              voluntariamente tu correo electrónico, se utiliza exclusivamente
              para enviarte resúmenes informativos de Chaco Hoy.
            </li>
            <li>
              <strong>Integración con Meta (Facebook / Instagram) y Google:</strong>{" "}
              Nuestra plataforma editorial utiliza las APIs oficiales de Meta
              Graph y servicios de Google únicamente para publicar contenidos
              periodísticos en nuestras propias cuentas oficiales y medir
              audiencia agregada. No vendemos, alquilamos ni cedemos datos
              personales a terceros.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            3. Cookies de Terceros y Estándares de Google y Meta
          </h2>
          <p>
            Este sitio cumple con las políticas para editores de Google y las
            Condiciones de la Plataforma de Meta. Los usuarios pueden gestionar o
            desactivar las cookies desde la configuración de su navegador en
            cualquier momento.
          </p>
        </section>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            4. Derechos de los Usuarios y Eliminación de Datos (Ley 25.326)
          </h2>
          <p>
            De conformidad con la Ley N.º 25.326 de Protección de Datos
            Personales de la República Argentina y los requisitos de Meta,
            tienes derecho a acceder, rectificar o solicitar la eliminación
            total de tus datos personales en cualquier momento.
          </p>
          <p>
            Para solicitar la eliminación inmediata de tus datos o revocar
            permisos vinculados, ingresa a nuestra página dedicada:{" "}
            <Link
              href="/eliminacion-de-datos"
              className="text-brand-700 font-bold underline"
            >
              Solicitud de Eliminación de Datos de Usuario
            </Link>{" "}
            o escribe a{" "}
            <a
              href="mailto:contacto@chacohoy.com.ar"
              className="text-brand-700 font-bold underline"
            >
              contacto@chacohoy.com.ar
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
