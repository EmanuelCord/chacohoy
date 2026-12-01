"""
CHACOHOY - WORKER DE SCRAPING, CLASIFICACIÓN IA (GEMINI) Y META GRAPH API
=========================================================================
Este script corre gratis cada 30 minutos mediante GitHub Actions (.github/workflows/scraper-cron.yml).
También tienes el mismo motor integrado en Next.js (/api/scraper y /api/cron/gremial).
"""

import os
import json
import re
from datetime import datetime, timezone
import requests
import feedparser
from bs4 import BeautifulSoup
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
PORTAL_BASE_URL = os.getenv("PORTAL_BASE_URL", "https://chacohoy.vercel.app")
META_PAGE_ID = os.getenv("META_PAGE_ID", "")
META_IG_USER_ID = os.getenv("META_IG_USER_ID", "")
META_ACCESS_TOKEN = os.getenv("META_ACCESS_TOKEN", "")

EXCLUDED_KEYWORDS = ["zdero", "leandro zdero"]

GRAN_RESISTENCIA = ["resistencia", "barranqueras", "fontana", "puerto vilelas"]
INTERIOR_CHACO = [
    "sáenz peña", "saenz peña", "villa ángela", "villa angela", "charata",
    "castelli", "san martín", "san martin", "las breñas", "quitilipi",
    "machagai", "general pinedo", "corzuela", "villa berthet", "miraflores",
    "tres isletas", "pampa del infierno", "taco pozo", "el impenetrable"
]


def debe_excluir(texto: str) -> bool:
    lower = texto.lower()
    return any(kw in lower for kw in EXCLUDED_KEYWORDS)


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9\s-]", "", text)
    return re.sub(r"[\s_-]+", "-", text)[:90]


def clasificar_Con_gemini(titulo: str, resumen: str, categoria_defecto: str = "locales") -> dict:
    """Envía el artículo a Gemini 2.5 Flash con línea editorial y regla geográfica estricta del Chaco."""
    prompt = f"""
    Analiza y redacta la siguiente noticia para el portal Chaco Hoy (Provincia del Chaco, Argentina) aplicando estrictamente periodismo-skill:
    CRITERIOS DE REDACCIÓN (periodismo-skill):
    - Tono formal, objetivo, analítico y respetuoso, adaptado a medios de comunicación profesionales.
    - Estructura de pirámide invertida (lo más importante primero: qué, quién, cuándo, dónde, por qué y cómo).
    - Claridad y concisión: evita redundancias, muletillas y lenguaje publicitario o sensacionalista.
    - Atribución explícita: toda afirmación basada en datos externos, declaraciones o informes debe atribuirse explícitamente a su fuente original ("según el informe publicado por...", "de acuerdo con declaraciones de...").
    - Citas textuales y entrecomillado: palabras exactas de personas o documentos oficiales rigurosamente entrecomilladas y acreditadas.
    - Síntesis y reelaboración analítica 100% original: no recurras al reemplazo mecánico de sinónimos ni copies literalmente; sintetiza conceptos y aporta contexto analítico propio.
    - Transparencia en datos: verifica cifras, estadísticas y fechas citando la entidad responsable.
    - Sin sugerencias ni comentarios meta: entrega la respuesta limpia lista para publicar.

    LÍNEA EDITORIAL Y CLASIFICACIÓN:
    - Descarta cualquier noticia cuyo protagonista sea Leandro Zdero.
    - Prioriza noticias sobre Axel Kicillof, Peronismo, Socialismo, Patria Soberana, gremios (CGT, CTA, UPCP, ATE, ATECH, UTRE) y paritarias.
    - Si menciona Resistencia, Barranqueras, Fontana o Puerto Vilelas, asigna categoria "locales".
    - Si menciona cualquier otra localidad del Chaco (Sáenz Peña, Villa Ángela, Charata, Castelli, San Martín, etc.), asigna categoria "interior".
    - Si es sindical o laboral, asigna "gremial".
    - En otros casos usa: "politica", "economia", "nacionales", "internacionales", "tecnologia".

    Devuelve SOLO un JSON válido con:
    {{
      "titulo_reescrito": "Titular periodístico formal, informativo y original",
      "volanta": "ANTETÍTULO BREVE",
      "bajada": "Resumen periodístico informativo de 2 líneas",
      "desarrollo_html": "<p>Primer párrafo (pirámide invertida)...</p><p>Segundo párrafo...</p><h3>Subtítulo analítico</h3><p>Tercer párrafo...</p>",
      "categoria": "{categoria_defecto}",
      "localidad": "Nombre de la ciudad"
    }}

    Título original: {titulo}
    Contenido: {resumen}
    """

    if GEMINI_API_KEY:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
        resp = requests.post(
            url,
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"responseMimeType": "application/json"},
            },
            timeout=20,
        )
        if resp.ok:
            data = resp.json()
            raw_json = data["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(raw_json)

    texto_lower = f"{titulo} {resumen}".lower()
    categoria = categoria_defecto
    localidad = "Resistencia"

    for loc in INTERIOR_CHACO:
        if loc in texto_lower:
            categoria = "interior"
            localidad = loc.title()
            break

    for loc in GRAN_RESISTENCIA:
        if loc in texto_lower:
            categoria = "locales"
            localidad = loc.title()
            break

    return {
        "titulo_reescrito": titulo,
        "volanta": "ACTUALIDAD CHACO",
        "bajada": resumen[:220] if resumen else titulo,
        "desarrollo_html": f"<p>{resumen or titulo}</p>",
        "categoria": categoria,
        "localidad": localidad,
    }


def extraer_imagen_articulo(article_url: str, entry: dict) -> str:
    """Extrae la imagen real de la noticia desde el feed RSS o desde la etiqueta og:image del artículo original."""
    for media in entry.get("media_content", []) + entry.get("links", []):
        href = media.get("url") or media.get("href", "")
        mtype = media.get("type", "")
        if href and ("image" in mtype or href.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))):
            return href

    if article_url and article_url.startswith("http"):
        try:
            resp = requests.get(
                article_url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0"},
                timeout=8,
            )
            if resp.ok:
                soup = BeautifulSoup(resp.text, "html.parser")
                for meta_prop in ["og:image", "og:image:secure_url", "twitter:image", "twitter:image:src"]:
                    tag = soup.find("meta", attrs={"property": meta_prop}) or soup.find("meta", attrs={"name": meta_prop})
                    if tag and tag.get("content"):
                        img = tag["content"].strip()
                        if "googleusercontent.com/J6_coFbogxhRI9iM864NL" not in img:
                            return img
        except Exception:
            pass

    return "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80"


def map_rss_category(entry, default_cat: str) -> str:
    """Mapea etiquetas <category> del feed RSS (ej. https://24chaco.com/feed/) a las 8 categorías oficiales."""
    cat_map = {
        "locales": "locales",
        "local": "locales",
        "resistencia": "locales",
        "gran resistencia": "locales",
        "interior": "interior",
        "provinciales": "interior",
        "politica": "politica",
        "política": "politica",
        "gremial": "gremial",
        "gremiales": "gremial",
        "economia": "economia",
        "economía": "economia",
        "nacionales": "nacionales",
        "internacionales": "internacionales",
        "tecnologia": "tecnologia",
        "tecnología": "tecnologia",
    }
    for tag in getattr(entry, "tags", []) or []:
        term = str(getattr(tag, "term", "") or tag.get("term", "")).strip().lower()
        if term in cat_map:
            return cat_map[term]
    return default_cat


def run_worker():
    print(f"[{datetime.now(timezone.utc).isoformat()}] Iniciando Recopilador IA Chaco Hoy...")
    feeds = [
        ("https://24chaco.com/feed/", "locales"),
        ("https://www.bing.com/news/search?q=Axel+Kicillof+Peronismo&format=rss&setlang=es-AR", "politica"),
        ("https://gremiar.com.ar/lugar/nea/chaco/feed/", "gremial"),
        ("https://www.infogremiales.com.ar/feed/", "gremial"),
    ]

    for feed_url, default_cat in feeds:
        parsed = feedparser.parse(feed_url)
        print(f"Feed {feed_url} -> {len(parsed.entries)} entradas")
        limit = 10 if "24chaco.com" in feed_url else 3
        for entry in parsed.entries[:limit]:
            clean_title = entry.title.split(" - ")[0]
            summary = BeautifulSoup(getattr(entry, "summary", ""), "html.parser").get_text()
            if debe_excluir(f"{clean_title} {summary}"):
                print(f" -> [OMITIDA por filtro editorial] {clean_title}")
                continue
            link = getattr(entry, "link", "")
            mapped_cat = map_rss_category(entry, default_cat)
            imagen_url = extraer_imagen_articulo(link, entry)
            resultado = clasificar_Con_gemini(clean_title, summary, mapped_cat)
            resultado["imagen_url"] = imagen_url
            print(f" -> [{resultado['categoria'].upper()} | {resultado['localidad']}] {resultado['titulo_reescrito']} (Foto: {imagen_url})")


if __name__ == "__main__":
    run_worker()
