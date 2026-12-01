"use client";

import { useState } from "react";
import {
  CATEGORIAS_OFICIALES,
  CategoriaSlug,
  FuenteScraping,
  Noticia,
} from "@/lib/types";
import AdminActionIcons from "@/components/admin/AdminActionIcons";
import { buildSocialCopyFallback } from "@/lib/social-copy";
import { ArrowLeft, Loader2 } from "lucide-react";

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
  fuentes,
  extracting,
  onBack,
  onExtractCategory,
  onAddFuente,
  onToggleFuente,
  onDeleteFuente,
  onQuickPublish,
  onEdit,
  onOpenSocial,
  onDelete,
}: {
  categorySlug: CategoriaSlug;
  noticias: Noticia[];
  fuentes: FuenteScraping[];
  extracting: boolean;
  onBack: () => void;
  onExtractCategory: (slug: CategoriaSlug) => void;
  onAddFuente: (params: {
    nombre: string;
    urlsRaw: string;
    categoria: CategoriaSlug;
  }) => Promise<void>;
  onToggleFuente: (
    f: FuenteScraping,
    field: "activa" | "autopublicar_web" | "autopublicar_redes"
  ) => void;
  onDeleteFuente: (id: string) => void;
  onQuickPublish: (n: Noticia) => void;
  onEdit: (n: Noticia) => void;
  onOpenSocial: (n: Noticia) => void;
  onDelete: (id: string) => void;
}) {
  const [sourceName, setSourceName] = useState("");
  const [sourceUrls, setSourceUrls] = useState("");
  const [addingSource, setAddingSource] = useState(false);

  const categoria =
    CATEGORIAS_OFICIALES.find((c) => c.slug === categorySlug) ||
    CATEGORIAS_OFICIALES[0];

  const filtered = noticias.filter(
    (n) =>
      n.categoria_slug === categorySlug ||
      n.categorias_extra?.includes(categorySlug)
  );

  const catFuentes = fuentes.filter(
    (f) =>
      f.categoria_defecto === categorySlug ||
      ((categorySlug === "interior" || categorySlug === "locales") &&
        f.url.includes("24chaco.com/feed"))
  );

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceName.trim() || !sourceUrls.trim()) return;
    setAddingSource(true);
    try {
      await onAddFuente({
        nombre: sourceName,
        urlsRaw: sourceUrls,
        categoria: categorySlug,
      });
      setSourceName("");
      setSourceUrls("");
    } finally {
      setAddingSource(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera: Breadcrumb + Botón Extraer Noticias con IA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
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
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#606060] hover:text-[#3E56B5] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver
          </button>
        </div>

        <button
          type="button"
          disabled={extracting}
          onClick={() => onExtractCategory(categorySlug)}
          className="inline-flex items-center gap-2 bg-[#C8D6F7] hover:bg-[#3E56B5] text-[#2B43A8] hover:text-white disabled:opacity-60 text-[12.5px] font-semibold px-5 py-2.5 rounded-[8px] transition shrink-0"
        >
          {extracting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>
            {extracting
              ? `Extrayendo ${categoria.nombre}...`
              : "Extraer Noticias con IA"}
          </span>
        </button>
      </div>

      {/* Tarjeta Unificada: Agregar Links + Links Guardados + Tabla de Noticias */}
      <div className="bg-white rounded-[14px] border border-[#E8ECF2] shadow-[0_2px_10px_rgba(17,24,39,0.03)] overflow-hidden">
        {/* Bloque 1: Agregar Links de Búsqueda a esta categoría */}
        <div className="p-5 sm:px-6 space-y-3 border-b border-[#E8ECF2]">
          <h2 className="text-[13px] font-medium text-[#202224]">
            Agregar Links de Búsqueda a esta categoría
          </h2>
          <form
            onSubmit={handleAddSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <input
              type="text"
              required
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="Nombre de la Fuente"
              className="sm:w-[220px] bg-[#F5F6FA] border border-[#D8D8D8] rounded-full px-4 py-2 text-[12.5px] text-[#202224] placeholder-[#8E94A0] focus:outline-none focus:border-[#3E56B5] focus:bg-white transition"
            />
            <input
              type="text"
              required
              value={sourceUrls}
              onChange={(e) => setSourceUrls(e.target.value)}
              placeholder="Pega una o Varias URL (separadas por coma)"
              className="flex-1 bg-[#F5F6FA] border border-[#D8D8D8] rounded-full px-4 py-2 text-[12.5px] text-[#202224] placeholder-[#8E94A0] focus:outline-none focus:border-[#3E56B5] focus:bg-white transition"
            />
            <button
              type="submit"
              disabled={addingSource}
              className="bg-[#C8D6F7] hover:bg-[#3E56B5] text-[#2B43A8] hover:text-white disabled:opacity-60 text-[12px] font-semibold px-5 py-2 rounded-[6px] transition shrink-0"
            >
              {addingSource ? "Guardando..." : "Agregar Link"}
            </button>
          </form>
        </div>

        {/* Bloque 2: Links Guardados */}
        <div className="bg-[#F8F9FC] px-5 sm:px-6 py-4 border-b border-[#E8ECF2] space-y-2.5">
          <h3 className="text-[12.5px] font-bold text-[#202224]">
            Links Guardados
          </h3>

          {catFuentes.length === 0 ? (
            <p className="text-xs text-[#8E94A0] py-1">
              Sin links RSS configurados en {categoria.nombre} aún. Agrega uno
              arriba.
            </p>
          ) : (
            <div className="divide-y divide-[#EBEEF4]">
              {catFuentes.map((f) => (
                <div
                  key={f.id}
                  className="py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-[12px]"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="font-medium text-[#202224] truncate max-w-[220px]">
                      {f.nombre}
                    </span>
                    <span className="text-[#9499A1] shrink-0">|</span>
                    <span className="text-[#606060] truncate font-mono text-[11px]">
                      {f.url}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFuente(f, "activa")}
                      className="inline-flex items-center gap-1.5 text-[12px] text-[#202224] hover:opacity-80 transition"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          f.activa
                            ? "/icons/admin/radio_button_checked.svg"
                            : "/icons/admin/radio_button_unchecked.svg"
                        }
                        alt={f.activa ? "Activa" : "Inactiva"}
                        className="w-[16px] h-[16px]"
                      />
                      <span>Activa</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFuente(f, "autopublicar_web")}
                      className="inline-flex items-center gap-1.5 text-[12px] text-[#202224] hover:opacity-80 transition"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          f.autopublicar_web
                            ? "/icons/admin/radio_button_checked.svg"
                            : "/icons/admin/radio_button_unchecked.svg"
                        }
                        alt="Autopublicar Web"
                        className="w-[16px] h-[16px]"
                      />
                      <span>Autopublicar Web</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFuente(f, "autopublicar_redes")}
                      className="inline-flex items-center gap-1.5 text-[12px] text-[#202224] hover:opacity-80 transition"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          f.autopublicar_redes
                            ? "/icons/admin/radio_button_checked.svg"
                            : "/icons/admin/radio_button_unchecked.svg"
                        }
                        alt="Autopublicar IG/FB"
                        className="w-[16px] h-[16px]"
                      />
                      <span>Autopublicar IG/FB</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteFuente(f.id)}
                      title="Eliminar link"
                      aria-label="Eliminar link"
                      className="p-1 rounded-[5px] hover:bg-red-50 transition"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/icons/admin/delete.svg"
                        alt="Eliminar"
                        className="w-[16px] h-[16px]"
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bloque 3: Tabla de Noticias de la Categoría */}
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#606060]">
            No hay noticias cargadas en <strong>{categoria.nombre}</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-fixed min-w-[740px]">
              <thead>
                <tr className="border-b border-[#E8ECF2] text-[12px] font-bold text-[#202224]">
                  <th className="py-3.5 px-4 w-[30%]">Noticia</th>
                  <th className="py-3.5 px-2.5 w-[11%]">Fecha</th>
                  <th className="py-3.5 px-2.5 w-[11%]">Estado</th>
                  <th className="py-3.5 px-2.5 w-[11%]">Compartir</th>
                  <th className="py-3.5 px-4 w-[37%]">Acciones</th>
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

                    <td className="py-3.5 px-2.5 text-[12px] text-[#202224] whitespace-nowrap align-middle">
                      {formatShortDateDDMMYYYY(n.published_at || n.created_at)}
                    </td>

                    <td className="py-3.5 px-2.5 align-middle whitespace-nowrap">
                      <span
                        className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-[5px] ${
                          n.estado === "publicado"
                            ? "bg-[#CCF0EB] text-[#00B69B]"
                            : "bg-[#DDD4FA] text-[#6226EF]"
                        }`}
                      >
                        {n.estado === "publicado" ? "Publicado" : "Borrador"}
                      </span>
                    </td>

                    <td className="py-3.5 px-2.5 align-middle whitespace-nowrap">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          buildSocialCopyFallback(n)
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block bg-[#CCF0EB] hover:bg-[#B4EAE1] text-[#00B69B] text-[11px] font-semibold px-2.5 py-1 rounded-[5px] transition"
                      >
                        Whatsapp
                      </a>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="flex items-center justify-between gap-1.5">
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
