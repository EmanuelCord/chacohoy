"use client";

import { useState } from "react";
import { Check, Copy, Facebook, MessageCircle, Share2, Twitter } from "lucide-react";

export default function ExtraShareBar({
  title,
  path,
}: {
  title: string;
  path: string;
}) {
  const [copied, setCopied] = useState(false);

  const getFullUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}${path}`;
    }
    return path;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getFullUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="border-t border-black/10 py-6 flex flex-col items-center justify-center gap-3">
      <span className="text-[11px] font-bold uppercase tracking-[1.2px] text-black/50 inline-flex items-center gap-1.5">
        <Share2 className="w-3.5 h-3.5" /> Compartir esta noticia:
      </span>
      <div className="flex items-center gap-2">
        <a
          href={`https://wa.me/?text=${encodedTitle}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Compartir en WhatsApp"
          title="WhatsApp"
          className="w-9 h-9 rounded-[3px] bg-[#3E5062] hover:bg-[#25D366] text-white flex items-center justify-center transition"
        >
          <MessageCircle className="w-4 h-4" />
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?quote=${encodedTitle}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Compartir en Facebook"
          title="Facebook"
          className="w-9 h-9 rounded-[3px] bg-[#3E5062] hover:bg-[#3B5998] text-white flex items-center justify-center transition"
        >
          <Facebook className="w-4 h-4" />
        </a>
        <a
          href={`https://x.com/intent/tweet?text=${encodedTitle}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Compartir en X"
          title="X / Twitter"
          className="w-9 h-9 rounded-[3px] bg-[#3E5062] hover:bg-[#00A8FF] text-white flex items-center justify-center transition"
        >
          <Twitter className="w-4 h-4" />
        </a>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copiar enlace"
          title="Copiar enlace"
          className="h-9 px-3 rounded-[3px] bg-[#3E5062] hover:bg-[#00A8FF] text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" /> ¡Copiado!
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" /> Copiar
            </>
          )}
        </button>
      </div>
    </div>
  );
}
