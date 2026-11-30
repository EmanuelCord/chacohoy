import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Chaco Hoy Noticias - Periodismo Digital del Chaco",
    short_name: "ChacoHoy",
    description:
      "Portal de noticias de Resistencia, Interior del Chaco, Política, Gremial, Economía, Nacionales, Internacionales y Tecnología.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ECF0F5",
    theme_color: "#3E5062",
    orientation: "portrait",
    categories: ["news", "magazines"],
    icons: [
      {
        src: "/pwa-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
