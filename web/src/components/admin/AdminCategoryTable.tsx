"use client";

import { CATEGORIAS_OFICIALES, CategoriaSlug, Noticia } from "@/lib/types";
import AdminActionIcons from "@/components/admin/AdminActionIcons";
import { ArrowLeft } from "lucide-react";

function formatShortDateDDMMYYYY(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return "—";
  }
}

export default function AdminCategoryTable({
  categorySlug,
  noticias,
  onBack,
  onQuickPublish,
  onEdit,
  onOpenSocial,
  onDelete,
}: {
  categorySlug: CategoriaSlug;
  noticias: Noticia[];
  onBack: () => void;
  onQuickPublish: (n: Noticia) => void;
  onEdit: (n: Noticia) => void;
  onOpenSocial: (n: Noticia) => void;
  onDelete: (id: string) => void;
}) {
  const categoria =
    CATEGORIAS_OFICIALES.find((c) => c.slug === categorySlug) ||
    CATEGORIAS_OFICIALES[0];

  const filtered = noticias.filter(
    (n) =>
      n.categoria_slug === categorySlug ||
      n.categorias_extra?.includes(categorySlug)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] sm:text-[28px] font-bold text-[#202224] tracking-tight">
          <button
            type="button"
            onClick={onBack}
            className="hover:text-[#3E56B5] transition"
          >
            Gestión de noticias
          </button>{" "}
          <span className="text-[#9499A1] font-normal mx-1">|</span>{" "}
          <span>{categoria.nombre}</span>
        </h1>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E56B5] bg-white border border-[#E8ECF2] hover:bg-[#EFF3F8] px-3.5 py-2 rounded-[8px] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a categorías
        </button>
      </div>

      <div className="bg-white rounded-[14px] border border-[#E8ECF2] shadow-[0_2px_10px_rgba(17,24,39,0.03)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#606060]">
            No hay noticias cargadas en <strong>{categoria.nombre}</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-fixed min-w-[840px]">
              <thead>
                <tr className="border-b border-[#E8ECF2] text-[12px] font-bold text-[#202224]">
                  <th className="py-3.5 px-4 w-[32%]">Noticia</th>
                  <th className="py-3.5 px-3 w-[12%]">Fecha</th>
                  <th className="py-3.5 px-3 w-[11%]">Estado</th>
                  <th className="py-3.5 px-3 w-[11%]">Compartir</th>
                  <th className="py-3.5 px-4 w-[34%]">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {filtered.map((n) => (
                  <tr
                    key={n.id}
                    className="hover:bg-[#FAFBFD] transition-colors"
                  >
                    <td className="py-3.5 px-4 align-middle">
                      <div className="font-semibold text-[12.5px] text-[#202224] truncate">
                        {n.titulo}
                      </div>
                      <div className="text-[11.5px] text-[#606060] truncate mt-0.5">
                        {n.bajada || n.titulo}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-[12px] text-[#202224] whitespace-nowrap align-middle">
                      {formatShortDateDDMMYYYY(
                        n.published_at || n.created_at
                      )}
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      <span
                        className={`inline-block text-[11px] font-semibold px-3 py-1 rounded-[5px] ${
                          n.estado === "publicado"
                            ? "bg-[#CCF0EB] text-[#00B69B]"
                            : "bg-[#DDD4FA] text-[#6226EF]"
                        }`}
                      >
                        {n.estado === "publicado" ? "Publicado" : "Borrador"}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          n.titulo
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block bg-[#CCF0EB] hover:bg-[#B4EAE1] text-[#00B69B] text-[11px] font-semibold px-3 py-1 rounded-[5px] transition"
                      >
                        Whatsapp
                      </a>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onQuickPublish(n)}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-[5px] transition shrink-0 ${
                            n.estado === "publicado"
                              ? "bg-[#ECEFF3] hover:bg-[#DCE2EA] text-[#202224]"
                              : "bg-[#CCF0EB] hover:bg-[#B4EAE1] text-[#00B69B]"
                          }`}
                        >
                          {n.estado === "publicado"
                            ? "Pasar a borrador"
                            : "Publicar"}
                        </button>

                        <AdminActionIcons
                          noticia={n}
                          onEdit={onEdit}
                          onOpenSocial={onOpenSocial}
                          onDelete={onDelete}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
