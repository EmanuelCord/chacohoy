import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getNoticias } from "@/lib/db";

export const viewport: Viewport = {
  themeColor: "#1638b5",
};

export const metadata: Metadata = {
  title: {
    default: "Chaco Hoy | Noticias de Resistencia, Interior del Chaco y Argentina",
    template: "%s | Chaco Hoy",
  },
  description:
    "Diario digital del Chaco. Noticias al instante de Gran Resistencia (Locales), Interior provincial, Política, Gremial, Economía, Nacionales, Internacionales y Tecnología.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.png",
    apple: "/logo-app.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Chaco Hoy",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const publicadas = await getNoticias({ soloPublicadas: true });
  const internacionales = publicadas
    .filter((n) => n.categoria_slug === "internacionales")
    .slice(0, 6);
  const populares = [...publicadas]
    .sort((a, b) => (b.vistas || 0) - (a.vistas || 0))
    .slice(0, 3);

  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-white text-slate-900">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer
          populares={populares}
          internacionales={
            internacionales.length > 0 ? internacionales : publicadas.slice(0, 6)
          }
        />
      </body>
    </html>
  );
}
