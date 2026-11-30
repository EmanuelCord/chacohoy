import fs from "fs";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import {
  CATEGORIAS_OFICIALES,
  Categoria,
  FuenteScraping,
  LogActividad,
  MetaConfig,
  Noticia,
} from "./types";
import { GREMIAL_SOURCES } from "@/config/gremial-sources";
import { shouldExcludeArticle } from "./editorial-filters";

interface LocalDatabaseSchema {
  categorias: Categoria[];
  noticias: Noticia[];
  fuentes: FuenteScraping[];
  logs: LogActividad[];
  meta_config?: MetaConfig;
}

const DATA_DIR = path.join(process.cwd(), "data");
const BUNDLED_DB_FILE = path.join(DATA_DIR, "local-db.json");
const TMP_DB_FILE = path.join("/tmp", "chacohoy-local-db.json");
const LOCAL_META_CONFIG_FILE = path.join(DATA_DIR, "meta-config.local.json");
const TMP_META_CONFIG_FILE = path.join("/tmp", "chacohoy-meta-config.json");
const META_CONFIG_LOG_ID = "00000000-0000-4000-8000-000000000001";
const META_CONFIG_LOG_MSG = "__CHACOHOY_META_CONFIG__";
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

const INITIAL_NOTICIAS: Noticia[] = [
  {
    id: "not-1",
    titulo: "Plan de pavimentación e iluminación LED avanza en avenidas troncales del Gran Resistencia",
    slug: "plan-pavimentacion-iluminacion-led-avanza-gran-resistencia",
    volanta: "INFRAESTRUCTURA URBANA",
    bajada: "Las obras conectan corredores clave entre Resistencia, Barranqueras y Fontana para optimizar el transporte público y la seguridad vial en horarios nocturnos.",
    contenido_html: `<p>El programa integral de infraestructura metropolitana continúa ejecutando nuevos frentes de obra en las principales arterias que vinculan a <strong>Resistencia</strong> con <strong>Barranqueras</strong>, <strong>Fontana</strong> y <strong>Puerto Vilelas</strong>.</p><p>Según informaron desde la coordinación técnica, los trabajos incluyen bacheo profundo de hormigón, readecuación de desagües pluviales y la instalación de más de 1.200 luminarias LED de alta eficiencia energética.</p><h3>Impacto en los barrios y corredores seguros</h3><p>Vecinos y comerciantes de la zona destacaron que la renovación lumínica y el nuevo asfalto permiten descomprimir el tránsito en horas pico, mejorando además la frecuencia de las líneas interurbanas de colectivos.</p><blockquote>"Nuestra prioridad es consolidar una red vial moderna y segura para todas las familias del área metropolitana", señalaron durante la recorrida de obra.</blockquote>`,
    categoria_slug: "locales",
    localidad: "Resistencia",
    imagen_url: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Nuevos corredores viales con tecnología LED en la capital chaqueña.",
    autor: "Redacción ChacoHoy",
    estado: "publicado",
    destacada: true,
    es_ia: false,
    publicado_fb: true,
    publicado_ig: true,
    vistas: 1840,
    published_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: "not-2",
    titulo: "Sáenz Peña y Charata lideran la inversión agroindustrial con nuevas plantas de acopio y logística",
    slug: "saenz-pena-charata-lideran-inversion-agroindustrial-chaco",
    volanta: "DESARROLLO DEL INTERIOR",
    bajada: "Productores y cooperativas del centro y sudoeste chaqueño amplían su capacidad instalada de cara a la próxima campaña agrícola.",
    contenido_html: `<p>El interior de la provincia del Chaco consolida un nuevo polo de crecimiento productivo con eje en <strong>Presidencia Roque Sáenz Peña</strong>, <strong>Charata</strong> y <strong>Villa Ángela</strong>.</p><p>Con inversiones privadas y financiamiento orientado al agregado de valor en origen, las nuevas instalaciones permitirán reducir costos de flete y mejorar la competitividad del algodón, girasol, maíz y soja chaqueños.</p><h3>Empleo genuino en el interior provincial</h3><p>Las cámaras empresarias del sudoeste subrayaron la incorporación de mano de obra técnica local y la articulación con universidades y escuelas técnicas de la región.</p>`,
    categoria_slug: "interior",
    localidad: "Sáenz Peña",
    imagen_url: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Expansión agroindustrial en el centro y sudoeste del Chaco.",
    autor: "Redacción ChacoHoy",
    estado: "publicado",
    destacada: true,
    es_ia: true,
    fuente_nombre: "Recopilador IA ChacoHoy",
    publicado_fb: true,
    publicado_ig: false,
    vistas: 1290,
    published_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "not-3",
    titulo: "Debate legislativo en Chaco por el presupuesto y las partidas destinadas a educación y salud",
    slug: "debate-legislativo-chaco-presupuesto-educacion-salud",
    volanta: "AGENDA PARLAMENTARIA",
    bajada: "Las comisiones permanentes analizan las proyecciones fiscales, la inversión en infraestructura escolar y la modernización hospitalaria.",
    contenido_html: `<p>La Cámara de Diputados del Chaco avanza en el tratamiento de los proyectos estratégicos para el próximo período fiscal, con especial énfasis en el equilibrio de las cuentas públicas y el fortalecimiento de los servicios esenciales.</p><p>Durante las reuniones de comisión, legisladores de los distintos bloques escucharon informes técnicos sobre la ejecución presupuestaria y las obras prioritarias para los 70 municipios de la provincia.</p>`,
    categoria_slug: "politica",
    localidad: "Resistencia",
    imagen_url: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Sesión y trabajo en comisiones en la Legislatura chaqueña.",
    autor: "Redacción ChacoHoy",
    estado: "publicado",
    destacada: false,
    es_ia: false,
    publicado_fb: false,
    publicado_ig: false,
    vistas: 940,
    published_at: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
  },
  {
    id: "not-4",
    titulo: "Comercios del Chaco registran repunte en ventas con promociones bancarias y billeteras digitales",
    slug: "comercios-chaco-repunte-ventas-promociones-billeteras-digitales",
    volanta: "CONSUMO Y FINANZAS",
    bajada: "Los planes en cuotas sin interés impulsaron los rubros de indumentaria, electrodomésticos y supermercados en toda la provincia.",
    contenido_html: `<p>Las cámaras de comercio de <strong>Resistencia</strong> y las principales ciudades del interior informaron un crecimiento en el volumen de operaciones gracias a los acuerdos con entidades financieras y pagos mediante QR.</p><p>Los comerciantes destacaron que la financiación en 3, 6 y 12 cuotas volvió a traccionar la demanda de bienes durables y equipamiento para el hogar.</p>`,
    categoria_slug: "economia",
    localidad: "Resistencia",
    imagen_url: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Pagos digitales y financiación impulsan la actividad comercial.",
    autor: "Redacción ChacoHoy",
    estado: "publicado",
    destacada: false,
    es_ia: true,
    fuente_nombre: "Google News Economía",
    publicado_fb: true,
    publicado_ig: true,
    vistas: 815,
    published_at: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
  },
  {
    id: "not-5",
    titulo: "Argentina impulsa la exportación de servicios basados en el conocimiento e inteligencia artificial",
    slug: "argentina-impulsa-exportacion-servicios-conocimiento-ia",
    volanta: "PANORAMA NACIONAL",
    bajada: "El sector tecnológico supera récords de facturación externa con talento distribuido en todas las provincias del país.",
    contenido_html: `<p>La economía del conocimiento se consolida como el tercer complejo exportador de la <strong>República Argentina</strong>, traccionada por el desarrollo de software, biotecnología y soluciones de inteligencia artificial generativa.</p><p>Polos tecnológicos del NEA, incluyendo emprendedores y graduados en el Chaco, participan activamente en proyectos internacionales de alto valor agregado.</p>`,
    categoria_slug: "nacionales",
    localidad: "Buenos Aires",
    imagen_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Crecimiento federal del sector de economía del conocimiento.",
    autor: "Agencia Nacional",
    estado: "publicado",
    destacada: false,
    es_ia: true,
    fuente_nombre: "Google News Argentina",
    publicado_fb: false,
    publicado_ig: false,
    vistas: 670,
    published_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
  {
    id: "not-6",
    titulo: "Cumbre del Mercosur e integración energética: acuerdos clave para el corredor bioceánico norte",
    slug: "cumbre-mercosur-integracion-energetica-corredor-bioceanico",
    volanta: "AGENDA GLOBAL",
    bajada: "Los países de la región priorizan obras de conectividad logística y transporte fluvial en la hidrovía Paraná-Paraguay.",
    contenido_html: `<p>Los cancilleres y ministros de Infraestructura del bloque regional definieron una hoja de ruta para potenciar el corredor bioceánico y modernizar los puertos sobre la hidrovía Paraná-Paraguay, un eje estratégico para la salida exportadora del Chaco y el Norte Grande.</p>`,
    categoria_slug: "internacionales",
    localidad: "Mercosur",
    imagen_url: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Conectividad logística e hidrovía en la agenda regional.",
    autor: "Redacción Internacional",
    estado: "publicado",
    destacada: false,
    es_ia: false,
    publicado_fb: false,
    publicado_ig: false,
    vistas: 530,
    published_at: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
  },
  {
    id: "not-7",
    titulo: "Nuevos modelos de IA ultralivianos permiten automatizar redacciones y análisis de datos en tiempo real",
    slug: "nuevos-modelos-ia-ultralivianos-automatizar-redacciones-datos",
    volanta: "INNOVACIÓN DIGITAL",
    bajada: "Las herramientas de última generación aceleran la clasificación geográfica, verificación de fuentes y edición multimedia.",
    contenido_html: `<p>El avance de los modelos multimodales como <strong>Gemini Flash</strong> está transformando el flujo de trabajo en medios digitales y empresas tecnológicas, permitiendo clasificar información regional, generar resúmenes ejecutivos y asistir a los periodistas sin perder el control editorial humano.</p>`,
    categoria_slug: "tecnologia",
    localidad: "Global",
    imagen_url: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Inteligencia Artificial aplicada al periodismo de nueva generación.",
    autor: "ChacoHoy Tech",
    estado: "publicado",
    destacada: false,
    es_ia: true,
    fuente_nombre: "Google News Tecnología",
    publicado_fb: true,
    publicado_ig: true,
    vistas: 1120,
    published_at: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
  },
  {
    id: "not-8",
    titulo: "[BORRADOR IA] Operativo de pavimentación y desagües pluviales en Juan José Castelli y El Impenetrable",
    slug: "borrador-ia-operativo-pavimentacion-desagues-castelli",
    volanta: "INTERIOR CHAQUEÑO",
    bajada: "Noticia extraída automáticamente por el Recopilador IA lista para tu revisión editorial antes de publicar en ChacoHoy e Instagram.",
    contenido_html: `<p>Equipos viales trabajan en el acceso principal y barrios de <strong>Juan José Castelli</strong> para consolidar nuevas cuadras de pavimento urbano y alcantarillado antes de la temporada de lluvias.</p><p><em>(Este artículo fue clasificado automáticamente en la categoría <strong>Interior</strong> al detectar la localidad de Juan José Castelli y se guardó en estado Borrador según tu configuración).</em></p>`,
    categoria_slug: "interior",
    localidad: "Juan José Castelli",
    imagen_url: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=80",
    imagen_caption: "Obras viales en el portal de El Impenetrable.",
    autor: "Recopilador IA (Gemini)",
    estado: "borrador",
    destacada: false,
    es_ia: true,
    fuente_nombre: "Google News - Interior del Chaco",
    fuente_url: "https://news.google.com/rss/search?q=Castelli+Chaco",
    publicado_fb: false,
    publicado_ig: false,
    vistas: 0,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
];

const INITIAL_FUENTES: FuenteScraping[] = [
  {
    id: "f-24chaco-oficial",
    nombre: "24Chaco - Feed Oficial (Regla por Categorías)",
    url: "https://24chaco.com/feed/",
    urls: [
      "https://24chaco.com/feed/",
      "https://24chaco.com/feed/?paged=2",
    ],
    tipo: "rss",
    categoria_defecto: "locales",
    ambito_destino: "auto",
    activa: true,
    autopublicar_web: true,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  {
    id: "f-pol-kicillof",
    nombre: "Política - Axel Kicillof y Peronismo",
    url: "https://www.bing.com/news/search?q=Axel+Kicillof+Peronismo&format=rss&setlang=es-AR",
    tipo: "rss",
    categoria_defecto: "politica",
    ambito_destino: "nacionales",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  {
    id: "f-pol-patria-soberana",
    nombre: "Política - Peronismo, Socialismo y Patria Soberana",
    url: "https://www.bing.com/news/search?q=Peronismo+Socialismo+Patria+Soberana+Argentina&format=rss&setlang=es-AR",
    tipo: "rss",
    categoria_defecto: "politica",
    ambito_destino: "nacionales",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  {
    id: "f-pol-chaco-peronismo",
    nombre: "Chaco Día por Día - Peronismo y Kicillof",
    url: "https://chacodiapordia.com/?s=peronismo&feed=rss2",
    tipo: "rss",
    categoria_defecto: "politica",
    ambito_destino: "locales",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  {
    id: "f-letrap",
    nombre: "Política Nacional y Congreso",
    url: "https://www.letrap.com.ar/",
    tipo: "web_chaco",
    categoria_defecto: "politica",
    ambito_destino: "nacionales",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  ...GREMIAL_SOURCES.map((g) => ({
    id: g.id,
    nombre: g.nombre,
    url: g.url,
    tipo: "rss" as const,
    categoria_defecto: "gremial" as const,
    ambito_destino: g.ambito,
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  })),
  {
    id: "f-gn-nacionales",
    nombre: "Nacionales Argentina",
    url: "https://news.google.com/topics/CAAqJQgKIh9DQkFTRVFvSEwyMHZNR3BuWkJJR1pYTXROREU1S0FBUAE?hl=es-419&gl=AR&ceid=AR%3Aes-419",
    tipo: "google_news",
    categoria_defecto: "nacionales",
    ambito_destino: "nacionales",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  {
    id: "f-gn-internacionales",
    nombre: "Internacionales",
    url: "https://news.google.com/topics/CAAqLAgKIiZDQkFTRmdvSUwyMHZNRGx1YlY4U0JtVnpMVFF4T1JvQ1FWSW9BQVAB?hl=es-419&gl=AR&ceid=AR%3Aes-419",
    tipo: "google_news",
    categoria_defecto: "internacionales",
    ambito_destino: "auto",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  {
    id: "f-gn-tecnologia",
    nombre: "Ciencia y Tecnología",
    url: "https://news.google.com/topics/CAAqLQgKIidDQkFTRndvSkwyMHZNR1ptZHpWbUVnWmxjeTAwTVRrYUFrRlNLQUFQAQ?hl=es-419&gl=AR&ceid=AR%3Aes-419",
    tipo: "google_news",
    categoria_defecto: "tecnologia",
    ambito_destino: "auto",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
  {
    id: "f-gn-economia",
    nombre: "Economía y Mercados",
    url: "https://news.google.com/topics/CAAqLAgKIiZDQkFTRmdvSUwyMHZNRGx6TVdZU0JtVnpMVFF4T1JvQ1FWSW9BQVAB?hl=es-419&gl=AR&ceid=AR%3Aes-419",
    tipo: "google_news",
    categoria_defecto: "economia",
    ambito_destino: "nacionales",
    activa: true,
    autopublicar_web: false,
    autopublicar_redes: false,
    noticias_extraidas: 0,
  },
];

const INITIAL_LOGS: LogActividad[] = [
  {
    id: "log-1",
    tipo: "ia_gemini",
    estado: "exito",
    mensaje: "Noticia clasificada en 'Interior' (Localidad detectada: Juan José Castelli) -> Guardada en Borrador.",
    created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: "log-2",
    tipo: "scraper",
    estado: "exito",
    mensaje: "Lectura RSS Google News Chaco completada: 5 fuentes activas analizadas, 2 duplicados descartados.",
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: "log-3",
    tipo: "social_ig",
    estado: "exito",
    mensaje: "Placa Instagram 4:5 (1080x1350) generada al vuelo para noticia destacada de Gran Resistencia.",
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
];

export function getSupabaseClient(): SupabaseClient | null {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.STORAGE_NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    process.env.STORAGE_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.STORAGE_SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.STORAGE_NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.STORAGE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.STORAGE_SUPABASE_PUBLISHABLE_KEY;
  if (url && key && url.startsWith("http")) {
    return createClient(url, key);
  }
  return null;
}

function readLocalDb(): LocalDatabaseSchema {
  try {
    if (IS_SERVERLESS && fs.existsSync(TMP_DB_FILE)) {
      return JSON.parse(
        fs.readFileSync(TMP_DB_FILE, "utf-8")
      ) as LocalDatabaseSchema;
    }
    if (fs.existsSync(BUNDLED_DB_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(BUNDLED_DB_FILE, "utf-8")
      ) as LocalDatabaseSchema;
      if (IS_SERVERLESS) {
        try {
          fs.writeFileSync(TMP_DB_FILE, JSON.stringify(parsed, null, 2), "utf-8");
        } catch {}
      }
      return parsed;
    }
    const seed: LocalDatabaseSchema = {
      categorias: CATEGORIAS_OFICIALES,
      noticias: INITIAL_NOTICIAS,
      fuentes: INITIAL_FUENTES,
      logs: INITIAL_LOGS,
    };
    writeLocalDb(seed);
    return seed;
  } catch {
    return {
      categorias: CATEGORIAS_OFICIALES,
      noticias: INITIAL_NOTICIAS,
      fuentes: INITIAL_FUENTES,
      logs: INITIAL_LOGS,
    };
  }
}

function writeLocalDb(data: LocalDatabaseSchema): void {
  try {
    if (IS_SERVERLESS) {
      fs.writeFileSync(TMP_DB_FILE, JSON.stringify(data, null, 2), "utf-8");
      return;
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(BUNDLED_DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    try {
      fs.writeFileSync(TMP_DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    } catch (e) {
      console.error("Error guardando DB local:", e);
    }
  }
}

export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 95);
}

function stripExtendedNoticiaFields(n: Noticia): Record<string, unknown> {
  const { subcategoria_gremial, tags, categorias_extra, ...rest } = n;
  void subcategoria_gremial;
  void tags;
  void categorias_extra;
  return rest;
}

function isStrictLocalChacoArticle(n: Noticia): boolean {
  const titleLower = (n.titulo || "").trim().toLowerCase();
  if (!titleLower || titleLower === "google noticias") return false;

  const locLower = (n.localidad || "").trim().toLowerCase();
  const isNonChacoLoc =
    locLower === "argentina" ||
    locLower === "global" ||
    locLower === "internacional";
  if (isNonChacoLoc) return false;

  if (n.fuente_url?.includes("24chaco.com")) {
    return (
      n.categoria_slug === "locales" ||
      Boolean(n.categorias_extra?.includes("locales"))
    );
  }

  const textLower = `${n.titulo || ""} ${n.bajada || ""}`.toLowerCase();
  const mentionsResistenciaOrChaco =
    /\bresistencia\b/i.test(textLower) ||
    textLower.includes("barranqueras") ||
    textLower.includes("fontana") ||
    textLower.includes("puerto vilelas") ||
    textLower.includes("chaco") ||
    textLower.includes("chaqueñ") ||
    textLower.includes("upcp") ||
    textLower.includes("atech") ||
    textLower.includes("utre") ||
    textLower.includes("sameep") ||
    textLower.includes("secheep");

  if (!mentionsResistenciaOrChaco) return false;

  if (n.categoria_slug === "locales") return true;
  if (
    Array.isArray(n.categorias_extra) &&
    n.categorias_extra.includes("locales")
  ) {
    return (
      locLower.includes("resistencia") ||
      locLower.includes("barranqueras") ||
      locLower.includes("fontana") ||
      locLower.includes("vilelas") ||
      locLower.includes("chaco")
    );
  }

  return false;
}

function matchesCategoria(n: Noticia, cat?: string): boolean {
  if (!cat) return true;
  if (cat === "locales") {
    return isStrictLocalChacoArticle(n);
  }
  if (n.categoria_slug === cat) return true;
  if (
    Array.isArray(n.categorias_extra) &&
    n.categorias_extra.includes(cat as Noticia["categoria_slug"])
  ) {
    return true;
  }
  return false;
}

export async function getNoticias(options?: {
  soloPublicadas?: boolean;
  categoria?: string;
  busqueda?: string;
}): Promise<Noticia[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    let query = supabase
      .from("noticias")
      .select("*")
      .order("published_at", { ascending: false });
    if (options?.soloPublicadas) {
      query = query.eq("estado", "publicado");
    }
    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      let rows = (data as Noticia[]).filter(
        (n) => !shouldExcludeArticle(`${n.titulo} ${n.bajada}`)
      );
      if (options?.categoria) {
        rows = rows.filter((n) => matchesCategoria(n, options.categoria));
      }
      if (options?.busqueda) {
        const q = options.busqueda.toLowerCase();
        rows = rows.filter(
          (n) =>
            n.titulo.toLowerCase().includes(q) ||
            n.bajada.toLowerCase().includes(q) ||
            n.localidad.toLowerCase().includes(q)
        );
      }
      return rows;
    }
    // Si la tabla de Supabase está recién creada y vacía, sembrar las noticias reales iniciales automáticamente
    if (!error && data && data.length === 0 && !options?.categoria && !options?.busqueda) {
      const localSeed = readLocalDb().noticias.filter(
        (n) => !shouldExcludeArticle(`${n.titulo} ${n.bajada}`)
      );
      if (localSeed.length > 0) {
        const { error: upsertErr } = await supabase.from("noticias").upsert(localSeed);
        if (upsertErr) {
          await supabase.from("noticias").upsert(localSeed.map(stripExtendedNoticiaFields));
        }
        return options?.soloPublicadas
          ? localSeed.filter((n) => n.estado === "publicado")
          : localSeed;
      }
    }
  }

  const db = readLocalDb();
  let list = [...db.noticias]
    .filter((n) => !shouldExcludeArticle(`${n.titulo} ${n.bajada}`))
    .sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
  if (options?.soloPublicadas) {
    list = list.filter((n) => n.estado === "publicado");
  }
  if (options?.categoria) {
    list = list.filter((n) => matchesCategoria(n, options.categoria));
  }
  if (options?.busqueda) {
    const q = options.busqueda.toLowerCase();
    list = list.filter(
      (n) =>
        n.titulo.toLowerCase().includes(q) ||
        n.bajada.toLowerCase().includes(q) ||
        n.localidad.toLowerCase().includes(q)
    );
  }
  return list;
}

export async function getNoticiaBySlugOrId(
  slugOrId: string
): Promise<Noticia | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("noticias")
      .select("*")
      .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
      .maybeSingle();
    if (data) return data as Noticia;
  }

  const db = readLocalDb();
  return (
    db.noticias.find((n) => n.slug === slugOrId || n.id === slugOrId) || null
  );
}

export async function saveNoticia(
  input: Partial<Noticia> & { titulo: string }
): Promise<Noticia> {
  const db = readLocalDb();
  const now = new Date().toISOString();
  const existingIndex = input.id
    ? db.noticias.findIndex((n) => n.id === input.id)
    : -1;

  const noticia: Noticia =
    existingIndex >= 0
      ? {
          ...db.noticias[existingIndex],
          ...input,
          slug: input.slug || db.noticias[existingIndex].slug,
        }
      : {
          id: input.id || `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          titulo: input.titulo,
          slug:
            input.slug ||
            `${slugify(input.titulo)}-${Math.floor(100 + Math.random() * 900)}`,
          volanta: input.volanta || "ACTUALIDAD",
          bajada: input.bajada || input.titulo,
          contenido_html: input.contenido_html || `<p>${input.bajada || input.titulo}</p>`,
          categoria_slug: input.categoria_slug || "locales",
          localidad: input.localidad || "Resistencia",
          imagen_url:
            input.imagen_url ||
            "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
          imagen_caption: input.imagen_caption || "ChacoHoy - Periodismo Digital",
          autor: input.autor || "Redacción ChacoHoy",
          estado: input.estado || "borrador",
          destacada: input.destacada ?? false,
          es_ia: input.es_ia ?? false,
          fuente_nombre: input.fuente_nombre,
          fuente_url: input.fuente_url,
          subcategoria_gremial: input.subcategoria_gremial,
          tags: input.tags,
          categorias_extra: input.categorias_extra,
          publicado_fb: input.publicado_fb ?? false,
          publicado_ig: input.publicado_ig ?? false,
          vistas: input.vistas ?? 1,
          published_at: input.published_at || now,
          created_at: now,
        };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("noticias").upsert(noticia);
    if (error) {
      await supabase.from("noticias").upsert(stripExtendedNoticiaFields(noticia));
    }
  }

  if (existingIndex >= 0) {
    db.noticias[existingIndex] = noticia;
  } else {
    db.noticias.unshift(noticia);
  }
  writeLocalDb(db);
  return noticia;
}

export async function deleteNoticia(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("noticias").delete().eq("id", id);
  }
  const db = readLocalDb();
  db.noticias = db.noticias.filter((n) => n.id !== id);
  writeLocalDb(db);
  return true;
}

export async function getFuentes(): Promise<FuenteScraping[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("fuentes")
      .select("*")
      .order("created_at", { ascending: true });
    if (!error && data && data.length > 0) return data as FuenteScraping[];
  }
  return readLocalDb().fuentes;
}

export async function saveFuente(
  input: Partial<FuenteScraping> & { nombre: string; url: string }
): Promise<FuenteScraping> {
  const db = readLocalDb();
  const idx = db.fuentes.findIndex(
    (f) => (input.id && f.id === input.id) || f.url === input.url
  );
  const fuente: FuenteScraping =
    idx >= 0
      ? { ...db.fuentes[idx], ...input }
      : {
          id: input.id || `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          nombre: input.nombre,
          url: input.url,
          urls: input.urls,
          tipo: input.tipo || "rss",
          categoria_defecto: input.categoria_defecto || "locales",
          ambito_destino: input.ambito_destino || "auto",
          activa: input.activa ?? true,
          autopublicar_web: input.autopublicar_web ?? false,
          autopublicar_redes: input.autopublicar_redes ?? false,
          noticias_extraidas: 0,
        };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("fuentes").upsert(fuente);
    if (error) {
      const { ambito_destino, urls, ...legacyFuente } = fuente;
      void ambito_destino;
      void urls;
      await supabase.from("fuentes").upsert(legacyFuente);
    }
  }

  if (idx >= 0) {
    db.fuentes[idx] = fuente;
  } else {
    db.fuentes.push(fuente);
  }
  writeLocalDb(db);
  return fuente;
}

export async function deleteFuente(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("fuentes").delete().eq("id", id);
  }
  const db = readLocalDb();
  db.fuentes = db.fuentes.filter((f) => f.id !== id);
  writeLocalDb(db);
  return true;
}

function readLocalMetaConfig(): Partial<MetaConfig> | null {
  try {
    const filePath = IS_SERVERLESS ? TMP_META_CONFIG_FILE : LOCAL_META_CONFIG_FILE;
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8")) as Partial<MetaConfig>;
    }
  } catch {}
  return readLocalDb().meta_config || null;
}

function writeLocalMetaConfig(config: MetaConfig): void {
  const serialized = JSON.stringify(config, null, 2);
  try {
    if (IS_SERVERLESS) {
      fs.writeFileSync(TMP_META_CONFIG_FILE, serialized, "utf-8");
      return;
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_META_CONFIG_FILE, serialized, "utf-8");
  } catch {
    try {
      fs.writeFileSync(TMP_META_CONFIG_FILE, serialized, "utf-8");
    } catch (e) {
      console.error("Error guardando meta_config local:", e);
    }
  }
}

export async function getLogs(): Promise<LogActividad[]> {
  const isConfigRow = (l: LogActividad) =>
    l.id === META_CONFIG_LOG_ID || l.mensaje === META_CONFIG_LOG_MSG;
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("logs_actividad")
      .select("*")
      .neq("id", META_CONFIG_LOG_ID)
      .order("created_at", { ascending: false })
      .limit(30);
    if (data && data.length > 0) {
      return (data as LogActividad[]).filter((l) => !isConfigRow(l));
    }
  }
  return readLocalDb().logs.filter((l) => !isConfigRow(l)).slice(0, 30);
}

export async function addLog(
  log: Omit<LogActividad, "id" | "created_at">
): Promise<void> {
  const entry: LogActividad = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    created_at: new Date().toISOString(),
    ...log,
  };
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("logs_actividad").insert(entry);
  }
  const db = readLocalDb();
  db.logs.unshift(entry);
  db.logs = db.logs.slice(0, 60);
  writeLocalDb(db);
}

export async function getMetaConfig(): Promise<MetaConfig> {
  let remoteSaved: Partial<MetaConfig> | null = null;
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data } = await supabase
        .from("logs_actividad")
        .select("detalle")
        .eq("id", META_CONFIG_LOG_ID)
        .maybeSingle();
      if (data && data.detalle && typeof data.detalle === "object") {
        remoteSaved = data.detalle as Partial<MetaConfig>;
      }
    } catch {}
  }

  const localSaved = readLocalMetaConfig();
  const saved: Partial<MetaConfig> = {
    ...(localSaved || {}),
    ...(remoteSaved || {}),
  };

  return {
    page_id: saved.page_id || process.env.META_PAGE_ID || "",
    page_name: saved.page_name || process.env.META_PAGE_NAME || "",
    ig_user_id: saved.ig_user_id || process.env.META_IG_USER_ID || "",
    ig_username: saved.ig_username || process.env.META_IG_USERNAME || "",
    access_token: saved.access_token || process.env.META_ACCESS_TOKEN || "",
    site_url:
      saved.site_url ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://chacohoy.vercel.app",
    webhook_url:
      (saved.webhook_url !== undefined ? saved.webhook_url : "") ||
      process.env.SOCIAL_WEBHOOK_URL ||
      "",
    updated_at: saved.updated_at,
  };
}

export async function saveMetaConfig(
  input: Partial<MetaConfig>
): Promise<MetaConfig> {
  const current = await getMetaConfig();
  const updated: MetaConfig = {
    ...current,
    ...input,
    updated_at: new Date().toISOString(),
  };

  writeLocalMetaConfig(updated);

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("logs_actividad").upsert({
      id: META_CONFIG_LOG_ID,
      tipo: "editorial",
      estado: "exito",
      mensaje: META_CONFIG_LOG_MSG,
      detalle: updated,
      created_at: updated.updated_at,
    });
    if (error) {
      console.error("Error guardando meta_config en Supabase:", error);
    }
  }

  return updated;
}

export async function saveDataDeletionRequest(params: {
  email?: string;
  userId?: string;
  reason?: string;
  source?: "web_form" | "meta_callback";
}): Promise<{ confirmationCode: string; status: string; createdAt: string }> {
  const confirmationCode = `CH-DEL-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;
  const createdAt = new Date().toISOString();

  await addLog({
    tipo: "editorial",
    estado: "exito",
    mensaje: `Solicitud de eliminación de datos (${confirmationCode}) recibida vía ${
      params.source || "web_form"
    }.`,
    detalle: {
      confirmationCode,
      email: params.email || null,
      userId: params.userId || null,
      reason: params.reason || null,
      createdAt,
    },
  });

  return {
    confirmationCode,
    status: "completed",
    createdAt,
  };
}


