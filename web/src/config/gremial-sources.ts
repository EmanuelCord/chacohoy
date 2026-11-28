import { AmbitoDestino, SubcategoriaGremial } from "@/lib/types";

export interface GremialSourceConfig {
  id: string;
  nombre: string;
  url: string;
  tagBase: SubcategoriaGremial | "Nacional";
  ambito: AmbitoDestino;
  requireKeywordFilter: boolean;
}

export const GREMIAL_KEYWORDS = [
  "CGT",
  "CTA",
  "paritaria",
  "paritarias",
  "sindicato",
  "gremio",
  "UPCP",
  "ATE",
  "ATECH",
  "UTRE",
  "salario",
  "paro",
  "movilización",
  "Chaco",
  "trabajadores",
];

export const GREMIAL_SOURCES: GremialSourceConfig[] = [
  {
    id: "f-grem-gremiar-chaco",
    nombre: "Gremiar Chaco (Local)",
    url: "https://gremiar.com.ar/lugar/nea/chaco/feed/",
    tagBase: "CHACO",
    ambito: "locales",
    requireKeywordFilter: false,
  },
  {
    id: "f-grem-chacodia-cgt",
    nombre: "Chaco Día por Día - CGT",
    url: "https://chacodiapordia.com/?s=CGT&feed=rss2",
    tagBase: "CHACO",
    ambito: "locales",
    requireKeywordFilter: true,
  },
  {
    id: "f-grem-chacodia-paritaria",
    nombre: "Chaco Día por Día - Paritarias",
    url: "https://chacodiapordia.com/?s=paritaria&feed=rss2",
    tagBase: "CHACO",
    ambito: "locales",
    requireKeywordFilter: true,
  },
  {
    id: "f-grem-infogremiales",
    nombre: "InfoGremiales (Nacional)",
    url: "https://www.infogremiales.com.ar/feed/",
    tagBase: "Nacional",
    ambito: "nacionales",
    requireKeywordFilter: true,
  },
  {
    id: "f-grem-online-cgt",
    nombre: "Gremial Online - CGT",
    url: "https://gremialonline.com/category/cgt/feed/",
    tagBase: "CGT",
    ambito: "nacionales",
    requireKeywordFilter: false,
  },
  {
    id: "f-grem-online-cta",
    nombre: "Gremial Online - CTA",
    url: "https://gremialonline.com/category/cta/feed/",
    tagBase: "CTA",
    ambito: "nacionales",
    requireKeywordFilter: false,
  },
  {
    id: "f-grem-ctaa",
    nombre: "CTA Autónoma Oficial",
    url: "https://ctaa.org.ar/feed/",
    tagBase: "CTA",
    ambito: "nacionales",
    requireKeywordFilter: false,
  },
];
