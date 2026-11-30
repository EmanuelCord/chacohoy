import { CATEGORIAS_OFICIALES, Categoria, Noticia } from "@/lib/types";

export function getArticleHref(n: Noticia): string {
  return n.categoria_slug === "gremial"
    ? `/gremial/${n.slug}`
    : `/noticia/${n.slug}`;
}

export function getCategoryMeta(slug: string): Categoria {
  return (
    CATEGORIAS_OFICIALES.find((c) => c.slug === slug) || CATEGORIAS_OFICIALES[0]
  );
}

export function getCategoryHref(slug: string): string {
  return slug === "gremial" ? "/gremial" : `/categoria/${slug}`;
}

export function formatShortDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("es-AR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
}

export function buildCategoryCounts(noticias: Noticia[]) {
  return CATEGORIAS_OFICIALES.map((cat) => ({
    slug: cat.slug,
    nombre: cat.nombre,
    color: cat.color,
    href: getCategoryHref(cat.slug),
    count: noticias.filter(
      (n) =>
        n.categoria_slug === cat.slug ||
        n.categorias_extra?.includes(cat.slug)
    ).length,
  }));
}
