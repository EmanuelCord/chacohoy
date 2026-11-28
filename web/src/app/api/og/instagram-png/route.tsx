import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { getNoticiaBySlugOrId } from "@/lib/db";

export const runtime = "nodejs";

async function resolveImageForPng(imageUrl: string): Promise<string> {
  if (!imageUrl) return "";
  if (imageUrl.startsWith("data:image/jpeg") || imageUrl.startsWith("data:image/png")) {
    return imageUrl;
  }

  let targetUrl = imageUrl;
  if (targetUrl.startsWith("/api/image?url=")) {
    targetUrl = decodeURIComponent(targetUrl.replace("/api/image?url=", ""));
  } else if (targetUrl.includes("/api/image?url=")) {
    const idx = targetUrl.indexOf("/api/image?url=");
    targetUrl = decodeURIComponent(
      targetUrl.slice(idx + "/api/image?url=".length)
    );
  }

  if (!targetUrl.startsWith("http")) return "";

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "image/jpeg,image/png,image/*;q=0.8",
      },
    });
    clearTimeout(timeout);
    if (!res.ok) return "";

    const contentType = (res.headers.get("content-type") || "image/jpeg").split(";")[0].trim();
    const buf = Buffer.from(await res.arrayBuffer());

    // Satori (ImageResponse) solo admite PNG o JPEG; si viene webp o avif, omitimos para evitar crash o convertimos si sharp está disponible
    if (contentType === "image/jpeg" || contentType === "image/png" || contentType === "image/jpg") {
      const mime = contentType === "image/jpg" ? "image/jpeg" : contentType;
      return `data:${mime};base64,${buf.toString("base64")}`;
    }

    return "";
  } catch {
    return "";
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const download = searchParams.get("download") === "1";

  let titulo =
    searchParams.get("titulo") ||
    "Chaco Hoy: Cobertura en vivo de Resistencia y toda la provincia";
  let categoria = (searchParams.get("categoria") || "LOCALES").toUpperCase();
  let localidad = searchParams.get("localidad") || "Resistencia, Chaco";
  let imagenUrl =
    searchParams.get("img") ||
    "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80";

  if (id) {
    const noticia = await getNoticiaBySlugOrId(id);
    if (noticia) {
      titulo = noticia.titulo;
      categoria = noticia.categoria_slug.toUpperCase();
      localidad = noticia.localidad || "Chaco";
      if (noticia.imagen_url) {
        imagenUrl = noticia.imagen_url;
      }
    }
  }

  const embeddedImage = await resolveImageForPng(imagenUrl);

  const imgRes = new ImageResponse(
    (
      <div
        style={{
          width: "1080px",
          height: "1350px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f2a8f",
          position: "relative",
          fontFamily: "sans-serif",
          color: "#ffffff",
        }}
      >
        {embeddedImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={embeddedImage}
            alt="Foto"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "1080px",
              height: "1050px",
              objectFit: "cover",
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1080px",
            height: "1350px",
            display: "flex",
            background:
              "linear-gradient(180deg, rgba(15,42,143,0.75) 0%, rgba(15,42,143,0.22) 35%, rgba(9,23,77,0.92) 72%, rgba(9,23,77,1) 100%)",
          }}
        />

        {/* Cabecera */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "64px 72px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#1638b5",
              border: "3px solid #ffffff",
              padding: "14px 28px",
              borderRadius: "12px",
              fontSize: "42px",
              fontWeight: 900,
              letterSpacing: "-1px",
            }}
          >
            <span>CHACO HOY</span>
          </div>

          <div
            style={{
              display: "flex",
              backgroundColor: "#e0139c",
              padding: "12px 26px",
              borderRadius: "999px",
              fontSize: "24px",
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            {localidad.toUpperCase().slice(0, 22)}
          </div>
        </div>

        {/* Titular inferior */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            padding: "72px",
            gap: "24px",
          }}
        >
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                backgroundColor: "#1638b5",
                border: "2px solid #93c5fd",
                color: "#ffffff",
                padding: "10px 26px",
                borderRadius: "8px",
                fontSize: "26px",
                fontWeight: 800,
                letterSpacing: "2px",
              }}
            >
              {categoria}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: titulo.length > 90 ? "50px" : "60px",
              fontWeight: 900,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            {titulo}
          </div>

          <div
            style={{
              display: "flex",
              width: "180px",
              height: "10px",
              backgroundColor: "#e0139c",
              borderRadius: "5px",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "24px",
              borderTop: "2px solid rgba(255,255,255,0.2)",
              fontSize: "24px",
              color: "#dbeafe",
              fontWeight: 700,
            }}
          >
            <span>chacohoy.vercel.app</span>
            <span>@chacohoy.ar</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
    }
  );

  if (download) {
    const buf = await imgRes.arrayBuffer();
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="chacohoy-placa-${id || "ig"}.png"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return imgRes;
}
