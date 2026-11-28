import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chaco Hoy Noticias - Periodismo Digital del Chaco",
    short_name: "ChacoHoy",
    description:
      "Portal de noticias de Resistencia, Interior del Chaco, Política, Gremial, Economía, Nacionales, Internacionales y Tecnología.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1638b5",
    orientation: "portrait",
    categories: ["news", "magazines"],
    icons: [
      {
        src: "/logo-app.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo-app.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/favicon.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  };
}
