import { SubcategoriaGremial } from "./types";

/**
 * Términos excluidos por línea editorial: cualquier noticia que mencione a Leandro Zdero
 * se descarta automáticamente en scraping, IA y visualización.
 */
export const EXCLUDED_KEYWORDS = [
  "zdero",
  "leandro zdero",
  "gobernador zdero",
];

/**
 * Términos de enfoque editorial prioritario para Chaco Hoy:
 * Axel Kicillof, Peronismo, Socialismo, Patria Soberana y agenda gremial/sindical.
 */
export const FOCUS_KEYWORDS = [
  "axel kicillof",
  "kicillof",
  "peronismo",
  "peronista",
  "partido justicialista",
  "justicialismo",
  "socialismo",
  "socialista",
  "patria soberana",
  "fuerza patria",
  "union por la patria",
  "derecho al futuro",
  "cgt",
  "cta",
  "upcp",
  "atech",
  "utre",
  "ate chaco",
  "paritaria",
  "paritarias",
  "sindicato",
  "gremio",
];

function normalizeForMatch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function shouldExcludeArticle(text: string): boolean {
  if (!text) return false;
  const norm = normalizeForMatch(text);
  return EXCLUDED_KEYWORDS.some((kw) => norm.includes(normalizeForMatch(kw)));
}

export function isPriorityPoliticalTopic(text: string): boolean {
  if (!text) return false;
  const norm = normalizeForMatch(text);
  return FOCUS_KEYWORDS.some((kw) => norm.includes(normalizeForMatch(kw)));
}

export function detectGremialSubcategory(text: string): SubcategoriaGremial {
  const norm = normalizeForMatch(text);
  if (
    norm.includes("chaco") ||
    norm.includes("resistencia") ||
    norm.includes("upcp") ||
    norm.includes("atech") ||
    norm.includes("utre") ||
    norm.includes("ate chaco") ||
    norm.includes("saenz pena")
  ) {
    return "CHACO";
  }
  if (
    norm.includes("paritaria") ||
    norm.includes("paritarias") ||
    norm.includes("aumento salarial") ||
    norm.includes("salario minimo") ||
    norm.includes("bono")
  ) {
    return "PARITARIAS";
  }
  if (
    norm.includes("cta") ||
    norm.includes("ctaa") ||
    norm.includes("cta autonoma") ||
    norm.includes("cta de los trabajadores")
  ) {
    return "CTA";
  }
  return "CGT";
}

export function extractGremialTags(text: string): string[] {
  const norm = normalizeForMatch(text);
  const candidates: Array<[string, string]> = [
    ["upcp", "UPCP"],
    ["ate ", "ATE"],
    ["ate chaco", "ATE Chaco"],
    ["atech", "ATECH"],
    ["utre", "UTRE"],
    ["cgt", "CGT"],
    ["cta", "CTA"],
    ["paritaria", "Paritarias"],
    ["estatal", "Estatales"],
    ["docente", "Docentes"],
    ["chaco", "Chaco"],
    ["resistencia", "Resistencia"],
    ["sindicat", "Sindicatos"],
    ["paro", "Medida de fuerza"],
    ["movilizacion", "Movilización"],
  ];

  const found: string[] = [];
  for (const [needle, label] of candidates) {
    if (norm.includes(needle) && !found.includes(label)) {
      found.push(label);
    }
  }
  if (found.length === 0) found.push("Gremial", "Trabajo");
  return found.slice(0, 5);
}
