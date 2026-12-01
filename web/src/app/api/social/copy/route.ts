import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth";
import { getNoticiaBySlugOrId } from "@/lib/db";
import { generateSocialCopyWithAI } from "@/lib/editorial-skills";
import { SocialCopyInput } from "@/lib/social-copy";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  let target: SocialCopyInput | null = null;

  if (typeof body.noticiaId === "string" && body.noticiaId.trim()) {
    const found = await getNoticiaBySlugOrId(body.noticiaId.trim());
    if (!found) {
      return NextResponse.json(
        { error: "Noticia no encontrada" },
        { status: 404 }
      );
    }
    target = found;
  } else if (body.noticia && typeof body.noticia === "object") {
    target = {
      titulo: String(body.noticia.titulo || "Noticia de Chaco Hoy"),
      bajada: String(body.noticia.bajada || ""),
      contenido_html: String(body.noticia.contenido_html || ""),
      categoria_slug: body.noticia.categoria_slug || "locales",
      localidad: String(body.noticia.localidad || "Chaco"),
      volanta: String(body.noticia.volanta || "ACTUALIDAD"),
      tags: Array.isArray(body.noticia.tags) ? body.noticia.tags : undefined,
    };
  }

  if (!target) {
    return NextResponse.json(
      { error: "Falta noticiaId o noticia" },
      { status: 400 }
    );
  }

  const { caption, source } = await generateSocialCopyWithAI(target);
  return NextResponse.json({
    ok: true,
    caption,
    source,
    length: caption.length,
  });
}
