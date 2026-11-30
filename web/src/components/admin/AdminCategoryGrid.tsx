"use client";

import { CATEGORIAS_OFICIALES, CategoriaSlug, Noticia } from "@/lib/types";
import AdminActionIcons from "@/components/admin/AdminActionIcons";

export default function AdminCategoryGrid({
  noticias,
  loading,
  onSelectCategory,
  onQuickPublish,
  onEdit,
  onOpenSocial,
  onDelete,
}: {
  noticias: Noticia[];
  loading: boolean;
  onSelectCategory: (slug: CategoriaSlug) => void;
  onQuickPublish: (n: Noticia) => void;
  onEdit: (n: Noticia) => void;
  onOpenSocial: (n: Noticia) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-[26px] sm:text-[28px] font-bold text-[#202224] tracking-tight">
        Gestión de noticias
      </h1>

      {loading ? (
        <div className="bg-white rounded-[14px] border border-[#E8ECF2] p-12 text-center text-sm text-[#606060]">
          Cargando noticias...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIAS_OFICIALES.map((cat) => {
            const catNoticias = noticias.filter(
              (n) =>
                n.categoria_slug === cat.slug ||
                n.categorias_extra?.includes(cat.slug)
            );
            const previewItems = catNoticias.slice(0, 3);

            return (
              <div
                key={cat.slug}
                className="bg-white rounded-[14px] border border-[#E8ECF2] p-3.5 flex flex-col justify-between shadow-[0_2px_10px_rgba(17,24,39,0.03)]"
              >
                <div>
                  {/* Cabecera oscura de categoría */}
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.slug)}
                    className="w-full bg-[#2D3E55] hover:bg-[#223044] text-white text-center font-semibold text-[13px] py-2.5 px-4 rounded-[8px] mb-4 transition"
                  >
                    {cat.nombre}
                  </button>

                  {previewItems.length === 0 ? (
                    <div className="py-10 text-center text-xs text-[#9499A1]">
                      Sin noticias en {cat.nombre} aún.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {previewItems.map((n) => (
                        <div
                          key={`${cat.slug}-${n.id}`}
                          className="pb-3.5 border-b border-[#F2F4F8] last:border-b-0 last:pb-0"
                        >
                          <p className="text-[11.5px] font-medium text-[#202224] leading-[1.45] line-clamp-3 mb-2">
                            {n.titulo}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mb-2.5">
                            <button
                              type="button"
                              onClick={() => onQuickPublish(n)}
                              className={`text-[10.5px] font-semibold px-3 py-1 rounded-[5px] transition ${
                                n.estado === "publicado"
                                  ? "bg-[#CCF0EB] text-[#00B69B] hover:bg-[#B7EAE2]"
                                  : "bg-[#D8DADF] text-[#4A4E5A] hover:bg-[#C6C9D0]"
                              }`}
                              title={
                                n.estado === "publicado"
                                  ? "Clic para pasar a borrador"
                                  : "Clic para aprobar y publicar"
                              }
                            >
                              {n.estado === "publicado"
                                ? "Publicado"
                                : "Publicar"}
                            </button>

                            <span className="bg-[#D5E1FF] text-[#3E56B5] text-[10.5px] font-semibold px-3 py-1 rounded-[5px]">
                              {cat.nombre}
                            </span>
                          </div>

                          <AdminActionIcons
                            noticia={n}
                            onEdit={onEdit}
                            onOpenSocial={onOpenSocial}
                            onDelete={onDelete}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.slug)}
                    className="bg-[#EFF3F8] hover:bg-[#3E56B5] text-[#202224] hover:text-white text-[12px] font-semibold px-8 py-2 rounded-[6px] transition"
                  >
                    Ver más
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
