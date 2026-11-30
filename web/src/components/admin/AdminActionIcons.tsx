"use client";

import Link from "next/link";
import { Noticia } from "@/lib/types";

export default function AdminActionIcons({
  noticia,
  onEdit,
  onOpenSocial,
  onDelete,
}: {
  noticia: Noticia;
  onEdit: (n: Noticia) => void;
  onOpenSocial: (n: Noticia) => void;
  onDelete: (id: string) => void;
}) {
  const articleHref =
    noticia.categoria_slug === "gremial"
      ? `/gremial/${noticia.slug}`
      : `/noticia/${noticia.slug}`;

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => onEdit(noticia)}
        title="Editar noticia"
        aria-label="Editar noticia"
        className="p-1 rounded-[5px] hover:bg-[#F1F4F9] transition hover:scale-105"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/admin/editar.svg"
          alt="Editar"
          className="w-[17px] h-[17px] block"
        />
      </button>

      <a
        href={`/api/og/instagram-png?id=${noticia.id}`}
        target="_blank"
        rel="noreferrer"
        title="Ver placa Instagram 4:5 (PNG)"
        aria-label="Ver placa Instagram"
        className="p-1 rounded-[5px] hover:bg-[#F1F4F9] transition hover:scale-105"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/admin/instagram.svg"
          alt="Instagram"
          className="w-[16px] h-[16px] block"
        />
      </a>

      <button
        type="button"
        onClick={() => onOpenSocial(noticia)}
        title="Enviar a redes (IG/FB)"
        aria-label="Enviar a redes"
        className="p-1 rounded-[5px] hover:bg-[#F1F4F9] transition hover:scale-105"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/admin/enviar_a_redes.svg"
          alt="Enviar a redes"
          className="w-[16px] h-[16px] block"
        />
      </button>

      <Link
        href={articleHref}
        target="_blank"
        title="Ver nota publicada"
        aria-label="Ver nota"
        className="p-1 rounded-[5px] hover:bg-[#F1F4F9] transition hover:scale-105"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/admin/ver.svg"
          alt="Ver"
          className="w-[17px] h-[17px] block"
        />
      </Link>

      <button
        type="button"
        onClick={() => onDelete(noticia.id)}
        title="Eliminar noticia"
        aria-label="Eliminar noticia"
        className="p-1 rounded-[5px] hover:bg-red-50 transition hover:scale-105"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/admin/delete.svg"
          alt="Eliminar"
          className="w-[16px] h-[16px] block"
        />
      </button>
    </div>
  );
}
