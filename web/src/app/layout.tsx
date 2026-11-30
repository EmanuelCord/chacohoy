import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getNoticias } from "@/lib/db";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "800"],
  variable: "--font-open-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#3E5062",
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
  const trending = publicadas.slice(0, 6);
  const recientes = publicadas.slice(0, 4);
  const sortedByViews = [...publicadas].sort(
    (a, b) => (b.vistas || 0) - (a.vistas || 0)
  );
  const hasDistinctViews =
    new Set(publicadas.map((n) => n.vistas || 0)).size > 1;
  const populares = hasDistinctViews
    ? sortedByViews.slice(0, 4)
    : publicadas
        .filter((n) => !recientes.some((r) => r.id === n.id))
        .slice(0, 4);

  return (
    <html lang="es" className={openSans.variable}>
      <body className="min-h-screen flex flex-col bg-[#ECF0F5] text-black/75 font-sans">
        <Header trending={trending} />
        <div className="flex-1">{children}</div>
        <Footer populares={populares} recientes={recientes} />
      </body>
    </html>
  );
}
