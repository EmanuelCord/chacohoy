import DataDeletionForm from "@/components/DataDeletionForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Eliminación de Datos de Usuario",
  description:
    "Instrucciones y formulario oficial de eliminación de datos de usuario para cumplir con Meta (Facebook / Instagram) y Google.",
};

export default async function EliminacionDatosPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="border-b border-slate-200 pb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
            Cumplimiento Meta Platforms &amp; Ley 25.326
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
            Eliminación de Datos de Usuario
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            Chaco Hoy Noticias • Proceso automático de baja y borrado de datos
          </p>
        </div>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">
            1. Cómo eliminar tus datos desde Facebook / Instagram
          </h2>
          <p>
            Si interactuaste o vinculaste permisos con la aplicación de{" "}
            <strong>Chaco Hoy</strong> a través de Facebook o Instagram, puedes
            revocar el acceso y disparar el borrado siguiendo estos pasos:
          </p>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              Ingresa a tu cuenta de Facebook y ve a{" "}
              <strong>Configuración y privacidad → Configuración</strong>.
            </li>
            <li>
              Haz clic en <strong>Apps y sitios web</strong>.
            </li>
            <li>
              Busca <strong>Chaco Hoy</strong> y haz clic en{" "}
              <strong>Eliminar</strong>.
            </li>
            <li>
              Facebook enviará automáticamente la solicitud a nuestro endpoint
              oficial de devolución de llamada (<code>/api/meta/data-deletion</code>)
              y recibirás un código de confirmación de seguimiento.
            </li>
          </ol>
        </section>

        <section className="space-y-3 text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            2. Solicitud Directa de Eliminación de Datos
          </h2>
          <p>
            También puedes solicitar de forma directa la eliminación de tu
            correo de suscripción o cualquier dato asociado completando el
            siguiente formulario:
          </p>

          <DataDeletionForm initialCode={params?.code || ""} />
        </section>
      </div>
    </main>
  );
}
