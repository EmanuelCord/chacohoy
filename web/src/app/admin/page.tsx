"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AmbitoDestino,
  CATEGORIAS_OFICIALES,
  CategoriaSlug,
  FuenteScraping,
  LogActividad,
  Noticia,
  SubcategoriaGremial,
} from "@/lib/types";
import { buildSocialCopyFallback } from "@/lib/social-copy";
import RichTextEditor from "@/components/RichTextEditor";
import AdminAuthScreen, {
  AuthenticatedAdminUser,
} from "@/components/admin/AdminAuthScreen";
import AdminCategoryGrid from "@/components/admin/AdminCategoryGrid";
import AdminCategoryTable from "@/components/admin/AdminCategoryTable";
import {
  Bell,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Facebook,
  Globe,
  Image as ImageIcon,
  Instagram,
  Loader2,
  Menu,
  Plus,
  Rss,
  Send,
  Settings,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1A2B45] flex items-center justify-center text-sm font-semibold text-white">
          Cargando panel editorial ChacoHoy...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthenticatedAdminUser>({
    username: "director.chacohoy",
    role: "Admin",
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "noticias" | "redactar" | "fuentes" | "ia" | "meta" | "logs"
  >("noticias");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoriaSlug | null>(null);

  // Estado de Conexión Meta Business / Redes (Sin Tokens + API)
  const [metaToken, setMetaToken] = useState("");
  const [metaPageId, setMetaPageId] = useState("");
  const [metaPageName, setMetaPageName] = useState("");
  const [metaIgId, setMetaIgId] = useState("");
  const [metaIgUsername, setMetaIgUsername] = useState("");
  const [metaSiteUrl, setMetaSiteUrl] = useState("https://chacohoy.vercel.app");
  const [metaWebhookUrl, setMetaWebhookUrl] = useState("");
  const [detectingMeta, setDetectingMeta] = useState(false);
  const [savingWebhook, setSavingWebhook] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);

  // Modal "Publicar Fácil en IG/FB"
  const [socialModalNoticia, setSocialModalNoticia] = useState<Noticia | null>(
    null
  );
  const [socialModalCaption, setSocialModalCaption] = useState("");
  const [generatingCopy, setGeneratingCopy] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedRss, setCopiedRss] = useState(false);
  const [sendingSocial, setSendingSocial] = useState(false);
  const activeSocialIdRef = useRef<string | null>(null);

  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [fuentes, setFuentes] = useState<FuenteScraping[]>([]);
  const [logs, setLogs] = useState<LogActividad[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Estado del formulario estilo WordPress
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titulo, setTitulo] = useState("");
  const [volanta, setVolanta] = useState("ACTUALIDAD");
  const [bajada, setBajada] = useState("");
  const [contenidoHtml, setContenidoHtml] = useState(
    "<p>Escribe aquí el desarrollo periodístico de la noticia...</p>"
  );
  const [categoriaSlug, setCategoriaSlug] = useState<CategoriaSlug>("locales");
  const [subcategoriaGremial, setSubcategoriaGremial] =
    useState<SubcategoriaGremial>("CHACO");
  const [extraLocales, setExtraLocales] = useState(false);
  const [extraNacionales, setExtraNacionales] = useState(false);
  const [localidad, setLocalidad] = useState("Resistencia");
  const [imagenUrl, setImagenUrl] = useState(
    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=80"
  );
  const [imagenCaption, setImagenCaption] = useState("");
  const [autor, setAutor] = useState("Redacción ChacoHoy");
  const [estado, setEstado] = useState<"borrador" | "publicado">("borrador");
  const [destacada, setDestacada] = useState(false);
  const [publicarEnRedesAlGuardar, setPublicarEnRedesAlGuardar] =
    useState(false);
  const [saving, setSaving] = useState(false);

  // Estado de Nueva Fuente (soporta múltiples links por categoría y ámbito Locales/Nacionales)
  const [nuevaFuenteNombre, setNuevaFuenteNombre] = useState("");
  const [nuevaFuenteUrl, setNuevaFuenteUrl] = useState("");
  const [nuevaFuenteTipo, setNuevaFuenteTipo] = useState<
    "google_news" | "rss" | "web_chaco"
  >("rss");
  const [nuevaFuenteCat, setNuevaFuenteCat] =
    useState<CategoriaSlug>("locales");
  const [nuevaFuenteAmbito, setNuevaFuenteAmbito] =
    useState<AmbitoDestino>("auto");
  const [runningGremial, setRunningGremial] = useState(false);

  // Estado del Recopilador con IA
  const [scrapingNow, setScrapingNow] = useState(false);
  const [urlNoticiaIA, setUrlNoticiaIA] = useState("");
  const [textoCrudoIA, setTextoCrudoIA] = useState("");
  const [procesandoIA, setProcesandoIA] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [resNot, resFue, resLog, resMeta] = await Promise.all([
        fetch("/api/noticias", { cache: "no-store" }),
        fetch("/api/fuentes", { cache: "no-store" }),
        fetch("/api/scraper?logs=1", { cache: "no-store" }),
        fetch("/api/social/config", { cache: "no-store" }),
      ]);
      const dataNot = await resNot.json();
      const dataFue = await resFue.json();
      const dataLog = await resLog.json();
      const dataMeta = await resMeta.json();
      setNoticias(dataNot.noticias || []);
      setFuentes(dataFue.fuentes || []);
      setLogs(dataLog.logs || []);
      if (resMeta.ok && dataMeta.config) {
        setMetaToken(dataMeta.config.access_token || "");
        setMetaPageId(dataMeta.config.page_id || "");
        setMetaPageName(dataMeta.config.page_name || "");
        setMetaIgId(dataMeta.config.ig_user_id || "");
        setMetaIgUsername(dataMeta.config.ig_username || "");
        setMetaSiteUrl(
          dataMeta.config.site_url || "https://chacohoy.vercel.app"
        );
        setMetaWebhookUrl(dataMeta.config.webhook_url || "");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        if (d.user) {
          setCurrentUser(d.user);
        }
        setAuthChecked(true);
        if (d.authenticated) {
          loadAll();
        }
      })
      .catch(() => setAuthChecked(true));
  }, []);

  const handleAuthSuccess = (user: AuthenticatedAdminUser) => {
    setCurrentUser(user);
    setAuthenticated(true);
    loadAll();
  };

  const handleLogout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthenticated(false);
    setSelectedCategory(null);
  };

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (
      tabParam === "fuentes" ||
      tabParam === "ia" ||
      tabParam === "redactar" ||
      tabParam === "meta" ||
      tabParam === "logs"
    ) {
      setActiveTab(tabParam);
    }
    const editParam = searchParams.get("edit");
    if (editParam && noticias.length > 0) {
      const found = noticias.find((n) => n.id === editParam);
      if (found) {
        startEdit(found);
      }
    }
  }, [searchParams, noticias]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 5000);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitulo("");
    setVolanta("ACTUALIDAD");
    setBajada("");
    setContenidoHtml("<p>Escribe o pega aquí el desarrollo de la noticia...</p>");
    setCategoriaSlug("locales");
    setSubcategoriaGremial("CHACO");
    setExtraLocales(false);
    setExtraNacionales(false);
    setLocalidad("Resistencia");
    setImagenUrl(
      "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=80"
    );
    setImagenCaption("");
    setAutor("Redacción ChacoHoy");
    setEstado("borrador");
    setDestacada(false);
    setPublicarEnRedesAlGuardar(false);
  };

  const startEdit = (n: Noticia) => {
    setEditingId(n.id);
    setTitulo(n.titulo);
    setVolanta(n.volanta || "ACTUALIDAD");
    setBajada(n.bajada);
    setContenidoHtml(n.contenido_html);
    setCategoriaSlug(n.categoria_slug);
    setSubcategoriaGremial(n.subcategoria_gremial || "CHACO");
    setExtraLocales(Boolean(n.categorias_extra?.includes("locales")));
    setExtraNacionales(Boolean(n.categorias_extra?.includes("nacionales")));
    setLocalidad(n.localidad || "Resistencia");
    setImagenUrl(n.imagen_url);
    setImagenCaption(n.imagen_caption || "");
    setAutor(n.autor);
    setEstado(n.estado);
    setDestacada(n.destacada);
    setActiveTab("redactar");
  };

  // Compresión automática de foto a WebP en el navegador (ahorra 95% de espacio en Supabase Free)
  const handleFileUploadWebP = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 1200;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const webpDataUrl = canvas.toDataURL("image/webp", 0.8);
          setImagenUrl(webpDataUrl);
          notify(
            `Imagen optimizada a WebP (${canvas.width}x${canvas.height}px) lista para ahorrar espacio.`
          );
        }
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveNoticia = async (
    forcedEstado?: "borrador" | "publicado"
  ) => {
    if (!titulo.trim()) {
      notify("Por favor ingresa un titular para la noticia.");
      return;
    }
    setSaving(true);
    const finalEstado = forcedEstado || estado;
    try {
      const res = await fetch("/api/noticias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          titulo,
          volanta,
          bajada: bajada || titulo,
          contenido_html: contenidoHtml,
          categoria_slug: categoriaSlug,
          subcategoria_gremial:
            categoriaSlug === "gremial" ? subcategoriaGremial : undefined,
          categorias_extra: [
            ...(extraLocales && categoriaSlug !== "locales" ? ["locales"] : []),
            ...(extraNacionales && categoriaSlug !== "nacionales"
              ? ["nacionales"]
              : []),
          ],
          localidad,
          imagen_url: imagenUrl,
          imagen_caption: imagenCaption,
          autor,
          estado: finalEstado,
          destacada,
        }),
      });
      const data = await res.json();
      if (data.noticia) {
        if (publicarEnRedesAlGuardar && finalEstado === "publicado") {
          await fetch("/api/social/publish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              noticiaId: data.noticia.id,
              platforms: ["facebook", "instagram"],
            }),
          });
          notify(
            "Noticia publicada en ChacoHoy y enviada a Facebook e Instagram."
          );
        } else {
          notify(
            finalEstado === "publicado"
              ? "¡Noticia publicada en vivo en ChacoHoy!"
              : "Borrador guardado correctamente."
          );
        }
        await loadAll();
        setActiveTab("noticias");
        resetForm();
      }
    } catch (e) {
      console.error(e);
      notify("Error al guardar la noticia.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNoticia = async (id: string) => {
    await fetch(`/api/noticias?id=${id}`, { method: "DELETE" });
    notify("Noticia eliminada.");
    loadAll();
  };

  const handleQuickPublish = async (n: Noticia) => {
    const nuevoEstado: "borrador" | "publicado" =
      n.estado === "publicado" ? "borrador" : "publicado";

    // Actualización visual instantánea en la lista
    setNoticias((prev) =>
      prev.map((item) =>
        item.id === n.id ? { ...item, estado: nuevoEstado } : item
      )
    );

    const res = await fetch("/api/noticias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...n,
        estado: nuevoEstado,
      }),
    });

    if (res.ok) {
      notify(
        nuevoEstado === "publicado"
          ? "¡Noticia aprobada y publicada en ChacoHoy!"
          : "Noticia pasada a Borrador."
      );
      await loadAll();
    } else {
      notify("No se pudo actualizar la noticia. Recarga la página e intenta de nuevo.");
      await loadAll();
    }
  };

  const fetchSocialCopy = async (n: Noticia) => {
    setGeneratingCopy(true);
    try {
      const res = await fetch("/api/social/copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noticiaId: n.id }),
      });
      const data = await res.json();
      if (data.ok && data.caption && activeSocialIdRef.current === n.id) {
        setSocialModalCaption(data.caption);
      }
    } catch {
      // Mantiene el fallback ig-chacohoy-skill generado al instante
    } finally {
      if (activeSocialIdRef.current === n.id) {
        setGeneratingCopy(false);
      }
    }
  };

  const openSocialModal = (n: Noticia) => {
    activeSocialIdRef.current = n.id;
    setSocialModalNoticia(n);
    setSocialModalCaption(buildSocialCopyFallback(n));
    setCopiedCaption(false);
    void fetchSocialCopy(n);
  };

  const handleSocialShare = async (
    n: Noticia,
    captionOverride?: string
  ) => {
    setSendingSocial(true);
    try {
      const res = await fetch("/api/social/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noticiaId: n.id,
          platforms: ["facebook", "instagram"],
          customCaption: captionOverride,
        }),
      });
      const data = await res.json();
      notify(data.message || "Publicación en redes procesada.");
      loadAll();
    } finally {
      setSendingSocial(false);
    }
  };

  const handleAddFuente = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawLines = nuevaFuenteUrl
      .split(/\r?\n|,/)
      .map((u) => u.trim())
      .filter((u) => u.startsWith("http"));
    if (!nuevaFuenteNombre.trim() || rawLines.length === 0) {
      notify("Ingresa un nombre y al menos una URL válida (https://...).");
      return;
    }

    for (let i = 0; i < rawLines.length; i++) {
      const linkUrl = rawLines[i];
      const detectedTipo = linkUrl.includes("news.google.com/topics")
        ? "google_news"
        : linkUrl.includes("letrap.com.ar")
        ? "web_chaco"
        : nuevaFuenteTipo;
      await fetch("/api/fuentes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre:
            rawLines.length > 1
              ? `${nuevaFuenteNombre.trim()} (${i + 1})`
              : nuevaFuenteNombre.trim(),
          url: linkUrl,
          tipo: detectedTipo,
          categoria_defecto: nuevaFuenteCat,
          ambito_destino: nuevaFuenteAmbito,
          activa: true,
          autopublicar_web: false,
          autopublicar_redes: false,
        }),
      });
    }

    setNuevaFuenteNombre("");
    setNuevaFuenteUrl("");
    notify(
      `Se agregaron ${rawLines.length} link(s) de búsqueda a la categoría "${nuevaFuenteCat.toUpperCase()}".`
    );
    loadAll();
  };

  const handleChangeFuenteAmbito = async (
    f: FuenteScraping,
    ambito: AmbitoDestino
  ) => {
    await fetch("/api/fuentes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...f,
        ambito_destino: ambito,
      }),
    });
    notify(`Ubicación de "${f.nombre}" actualizada a: ${ambito.toUpperCase()}.`);
    loadAll();
  };

  const handleRunGremialNow = async () => {
    setRunningGremial(true);
    notify("Extrayendo noticias gremiales (UPCP, ATE, ATECH, UTRE, CGT, CTA)...");
    try {
      const res = await fetch("/api/cron/gremial", { method: "POST" });
      const data = await res.json();
      notify(
        data.message ||
          `Ingesta gremial finalizada: ${data.processed || 0} noticias agregadas.`
      );
      await loadAll();
    } catch {
      notify("Error al ejecutar la ingesta gremial.");
    } finally {
      setRunningGremial(false);
    }
  };

  const handleToggleFuente = async (
    f: FuenteScraping,
    field: "activa" | "autopublicar_web" | "autopublicar_redes"
  ) => {
    await fetch("/api/fuentes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...f,
        [field]: !f[field],
      }),
    });
    loadAll();
  };

  const handleDeleteFuente = async (id: string) => {
    await fetch(`/api/fuentes?id=${id}`, { method: "DELETE" });
    notify("Fuente eliminada.");
    loadAll();
  };

  const handleRunScraperNow = async (categoria?: CategoriaSlug) => {
    setScrapingNow(true);
    notify(
      categoria
        ? `Extrayendo noticias exclusivamente para ${categoria.toUpperCase()}...`
        : "Consultando fuentes del Chaco y clasificando localidades..."
    );
    try {
      const res = await fetch("/api/scraper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          categoria ? { action: "run_category", categoria } : { action: "run_all" }
        ),
      });
      const data = await res.json();
      notify(
        data.message ||
          `Recopilación completada: ${data.nuevas || 0} noticias extraídas.`
      );
      await loadAll();
      setActiveTab("noticias");
    } catch {
      notify("Error al ejecutar el recopilador.");
    } finally {
      setScrapingNow(false);
    }
  };

  const handleAddFuenteForCategory = async ({
    nombre,
    urlsRaw,
    categoria,
  }: {
    nombre: string;
    urlsRaw: string;
    categoria: CategoriaSlug;
  }) => {
    const rawLines = urlsRaw
      .split(/\r?\n|,|\s+/)
      .map((u) => u.trim())
      .filter((u) => u.startsWith("http"));
    if (!nombre.trim() || rawLines.length === 0) {
      notify("Ingresa un nombre y al menos una URL válida (https://...).");
      return;
    }

    for (let i = 0; i < rawLines.length; i++) {
      const linkUrl = rawLines[i];
      const detectedTipo = linkUrl.includes("news.google.com/topics")
        ? "google_news"
        : linkUrl.includes("letrap.com.ar")
        ? "web_chaco"
        : "rss";
      await fetch("/api/fuentes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre:
            rawLines.length > 1
              ? `${nombre.trim()} (${i + 1})`
              : nombre.trim(),
          url: linkUrl,
          tipo: detectedTipo,
          categoria_defecto: categoria,
          ambito_destino:
            categoria === "locales"
              ? "locales"
              : categoria === "nacionales"
              ? "nacionales"
              : "auto",
          activa: true,
          autopublicar_web: false,
          autopublicar_redes: false,
        }),
      });
    }

    notify(
      `Se agregaron ${rawLines.length} link(s) a la categoría "${categoria.toUpperCase()}".`
    );
    await loadAll();
  };

  const handleProcesarTextoConIA = async () => {
    if (!textoCrudoIA.trim() && !urlNoticiaIA.trim()) return;
    setProcesandoIA(true);
    try {
      const res = await fetch("/api/scraper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rewrite_text",
          rawText: textoCrudoIA,
          articleUrl: urlNoticiaIA,
        }),
      });
      const data = await res.json();
      if (data.resultado) {
        const r = data.resultado;
        setEditingId(null);
        setTitulo(r.titulo_reescrito);
        setVolanta(r.volanta || "COBERTURA CHACOHOY");
        setBajada(r.bajada);
        setContenidoHtml(r.desarrollo_html);
        setCategoriaSlug(r.categoria);
        setLocalidad(r.localidad);
        if (r.imagen_url) {
          setImagenUrl(r.imagen_url);
        }
        setEstado("borrador");
        setActiveTab("redactar");
        notify(
          `IA extrajo la foto, clasificó la noticia en "${r.categoria.toUpperCase()}" (${r.localidad}) y la cargó en el editor.`
        );
      }
    } catch {
      notify("Error al procesar noticia con IA.");
    } finally {
      setProcesandoIA(false);
    }
  };

  const borradoresCount = noticias.filter((n) => n.estado === "borrador").length;
  const publicadasCount = noticias.filter(
    (n) => n.estado === "publicado"
  ).length;

  const placaPreviewUrl = `/api/og/instagram?titulo=${encodeURIComponent(
    titulo || "Titular de ChacoHoy en Instagram"
  )}&categoria=${encodeURIComponent(
    categoriaSlug.toUpperCase()
  )}&localidad=${encodeURIComponent(
    localidad || "Chaco"
  )}&img=${encodeURIComponent(imagenUrl)}`;

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#1A2B45] text-white flex items-center justify-center text-sm font-semibold">
        Verificando sesión editorial...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminAuthScreen onSuccess={handleAuthSuccess} />;
  }

  const userInitials = (currentUser.username || "CH")
    .slice(0, 2)
    .toUpperCase();

  const sidebarItems: Array<{
    id: "noticias" | "redactar" | "ia" | "meta" | "logs";
    label: string;
  }> = [
    { id: "noticias", label: "Escritorio" },
    { id: "redactar", label: "Redactar" },
    { id: "ia", label: "Laboratorio IA" },
    { id: "meta", label: "Publicar en Redes" },
    { id: "logs", label: "Actividad en Redes" },
  ];

  const handleSelectSidebarTab = (
    id: "noticias" | "redactar" | "ia" | "meta" | "logs"
  ) => {
    if (id === "noticias") {
      setSelectedCategory(null);
    }
    if (id === "redactar" && !editingId) {
      resetForm();
    }
    setActiveTab(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex text-[#202224]">
      {/* Overlay móvil */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar Izquierdo Fullness */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[230px] shrink-0 bg-white border-r border-[#E8ECF2] flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Logo CHACO HOY */}
          <div className="px-6 pt-6 pb-5 flex flex-col items-center">
            <Link href="/" className="block text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/chacohoy-admin-logo.png"
                alt="CHACO HOY"
                className="h-7 w-auto mx-auto object-contain"
              />
              <span className="block text-[9px] font-semibold tracking-[1.2px] uppercase text-[#606060] mt-1">
                PORTAL DE NOTICIAS
              </span>
            </Link>
          </div>

          {/* Menú principal */}
          <nav className="mt-2 space-y-1.5">
            {sidebarItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <div key={item.id} className="relative flex items-center pr-4">
                  {isActive && (
                    <span className="w-1 h-9 rounded-r-full bg-[#3E56B5] absolute left-0" />
                  )}
                  <button
                    type="button"
                    onClick={() => handleSelectSidebarTab(item.id)}
                    className={`ml-4 w-full text-left px-5 py-2.5 rounded-[6px] text-[13px] font-medium transition ${
                      isActive
                        ? "bg-[#3E56B5] text-white font-semibold shadow-xs"
                        : "text-[#202224] hover:bg-[#F5F6FA]"
                    }`}
                  >
                    {item.label}
                  </button>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Pie del Sidebar: Configuración + Salir */}
        <div className="border-t border-[#E8ECF2] py-4 px-4 space-y-1">
          <button
            type="button"
            onClick={() => handleSelectSidebarTab("meta")}
            className="w-full text-left px-5 py-2.5 rounded-[6px] text-[13px] font-medium text-[#202224] hover:bg-[#F5F6FA] transition"
          >
            Configuración
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left px-5 py-2.5 rounded-[6px] text-[13px] font-medium text-[#202224] hover:bg-red-50 hover:text-red-600 transition"
          >
            Salir
          </button>
        </div>
      </aside>

      {/* Contenedor Derecho */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header Superior Blanco Fullness */}
        <header className="h-[70px] bg-white border-b border-[#E8ECF2] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden p-2 rounded-[6px] border border-[#E8ECF2] text-[#202224] hover:bg-[#F5F6FA]"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setActiveTab("redactar");
              }}
              className="inline-flex items-center gap-1 bg-[#EFF3F8] hover:bg-[#E2E8F0] text-[#202224] text-xs font-semibold px-3 py-2 rounded-[6px] transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nueva Noticia</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#606060] hover:text-[#3E56B5] px-2 py-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Ver Portal</span>
            </Link>
          </div>

          {/* Perfil Usuario + Iconos Derecha */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#D5E1FF] text-[#3E56B5] font-bold text-xs flex items-center justify-center shrink-0">
                {userInitials}
              </div>
              <div className="hidden sm:block leading-tight">
                <span className="block text-[13px] font-bold text-[#202224]">
                  {currentUser.username}
                </span>
                <span className="block text-[11px] text-[#606060]">
                  {currentUser.role || "Admin"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("logs")}
              title="Actividad reciente"
              className="w-8 h-8 rounded-full border border-[#E8ECF2] hover:bg-[#F5F6FA] text-[#606060] flex items-center justify-center transition relative"
            >
              <Bell className="w-4 h-4" />
              {borradoresCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#3E56B5] absolute top-1.5 right-1.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("meta")}
              title="Configuración de redes"
              className="w-8 h-8 rounded-full border border-[#E8ECF2] hover:bg-[#F5F6FA] text-[#606060] flex items-center justify-center transition"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Notificación flotante */}
        {statusMsg && (
          <div className="bg-[#2D3E55] text-white px-4 py-2.5 text-center text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow">
            <CheckCircle2 className="w-4 h-4 text-[#00B69B] shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Área Principal (#F5F6FA) */}
        <main className="flex-1 p-5 sm:p-8 space-y-6">
          {/* PESTAÑA 1: ESCRITORIO (GRID 8 CATEGORÍAS / VER MÁS TABLA) */}
          {activeTab === "noticias" &&
            (selectedCategory ? (
              <AdminCategoryTable
                categorySlug={selectedCategory}
                noticias={noticias}
                fuentes={fuentes}
                extracting={scrapingNow}
                onBack={() => setSelectedCategory(null)}
                onExtractCategory={(slug) => handleRunScraperNow(slug)}
                onAddFuente={handleAddFuenteForCategory}
                onToggleFuente={handleToggleFuente}
                onDeleteFuente={handleDeleteFuente}
                onQuickPublish={handleQuickPublish}
                onEdit={startEdit}
                onOpenSocial={openSocialModal}
                onDelete={handleDeleteNoticia}
              />
            ) : (
              <AdminCategoryGrid
                noticias={noticias}
                loading={loading}
                onSelectCategory={(slug) => setSelectedCategory(slug)}
                onQuickPublish={handleQuickPublish}
                onEdit={startEdit}
                onOpenSocial={openSocialModal}
                onDelete={handleDeleteNoticia}
              />
            ))}

          {/* PESTAÑA 2: REDACTAR / EDITOR ESTILO WORDPRESS + PLACA IG EN VIVO */}
          {activeTab === "redactar" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Columna Principal del Editor */}
              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingId ? "Editando Noticia" : "Redactar Nueva Noticia"}
                  </h2>
                  {editingId && (
                    <button
                      onClick={resetForm}
                      className="text-xs text-slate-500 hover:text-brand-800"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Volanta / Antetítulo
                    </label>
                    <input
                      type="text"
                      value={volanta}
                      onChange={(e) => setVolanta(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      placeholder="Ej: INFRAESTRUCTURA"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Localidad (Define Locales vs Interior)
                    </label>
                    <input
                      type="text"
                      value={localidad}
                      onChange={(e) => setLocalidad(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      placeholder="Ej: Resistencia, Sáenz Peña, Charata, Castelli..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Titular Periodístico
                  </label>
                  <input
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 font-serif text-xl font-bold text-slate-900"
                    placeholder="Escribe el titular principal de la noticia..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Bajada / Copete (Resumen para SEO y Redes)
                  </label>
                  <textarea
                    rows={2}
                    value={bajada}
                    onChange={(e) => setBajada(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-700"
                    placeholder="Resumen de 2 líneas que engancha al lector..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Cuerpo de la Noticia (Editor Enriquecido)
                  </label>
                  <RichTextEditor
                    value={contenidoHtml}
                    onChange={setContenidoHtml}
                  />
                </div>
              </div>

              {/* Barra Lateral Derecha Estilo WordPress */}
              <div className="lg:col-span-4 space-y-5">
                {/* Caja de Publicación */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
                    Publicación y Categoría
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sección de ChacoHoy
                    </label>
                    <select
                      value={categoriaSlug}
                      onChange={(e) =>
                        setCategoriaSlug(e.target.value as CategoriaSlug)
                      }
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-semibold text-brand-900"
                    >
                      {CATEGORIAS_OFICIALES.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {categoriaSlug === "gremial" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Subcategoría Gremial
                      </label>
                      <select
                        value={subcategoriaGremial}
                        onChange={(e) =>
                          setSubcategoriaGremial(
                            e.target.value as SubcategoriaGremial
                          )
                        }
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-semibold text-brand-900"
                      >
                        <option value="CHACO">Chaco (UPCP / ATE / ATECH / UTRE)</option>
                        <option value="CGT">CGT</option>
                        <option value="CTA">CTA</option>
                        <option value="PARITARIAS">Paritarias</option>
                      </select>
                    </div>
                  )}

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                    <span className="block text-[11px] font-bold uppercase text-slate-500">
                      Ubicar también en:
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={extraLocales}
                          onChange={(e) => setExtraLocales(e.target.checked)}
                        />
                        <span>Locales (Chaco)</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={extraNacionales}
                          onChange={(e) => setExtraNacionales(e.target.checked)}
                        />
                        <span>Nacionales</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Autor / Firma
                    </label>
                    <input
                      type="text"
                      value={autor}
                      onChange={(e) => setAutor(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={destacada}
                      onChange={(e) => setDestacada(e.target.checked)}
                      className="rounded text-brand-800"
                    />
                    Destacar en portada principal
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold text-brand-900 bg-brand-50 border border-brand-200 p-2.5 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publicarEnRedesAlGuardar}
                      onChange={(e) =>
                        setPublicarEnRedesAlGuardar(e.target.checked)
                      }
                      className="rounded text-brand-800"
                    />
                    <span>
                      Publicar también en <strong>Instagram y Facebook</strong>{" "}
                      al publicar
                    </span>
                  </label>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSaveNoticia("borrador")}
                      className="w-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs py-2.5 rounded-lg transition"
                    >
                      Guardar Borrador
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSaveNoticia("publicado")}
                      className="w-full bg-brand-800 hover:bg-brand-700 text-white font-bold text-xs py-2.5 rounded-lg transition shadow-xs"
                    >
                      {saving ? "Guardando..." : "Publicar Ahora"}
                    </button>
                  </div>
                </div>

                {/* Caja de Imagen Destacada con Compresión WebP Gratis */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" /> Imagen Destacada (WebP)
                  </h3>

                  <input
                    type="text"
                    value={imagenUrl}
                    onChange={(e) => setImagenUrl(e.target.value)}
                    placeholder="Pega URL de imagen o sube un archivo..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                  />

                  <label className="block w-full text-center bg-slate-100 hover:bg-slate-200 border border-dashed border-slate-300 rounded-lg py-2.5 px-3 text-xs font-semibold text-slate-700 cursor-pointer transition">
                    Subir foto desde mi PC (Auto-WebP 50KB)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUploadWebP}
                      className="hidden"
                    />
                  </label>

                  {imagenUrl && (
                    <div className="rounded-lg overflow-hidden border border-slate-200 max-h-40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imagenUrl}
                        alt="Vista previa"
                        className="w-full h-36 object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Vista Previa en Vivo de la Placa de Instagram (4:5) */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-pink-700 flex items-center gap-1.5">
                      <Instagram className="w-3.5 h-3.5" /> Placa Instagram 4:5
                    </h3>
                    <a
                      href={placaPreviewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-bold text-brand-800 hover:underline"
                    >
                      Abrir 1080×1350
                    </a>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Generada al vuelo sin ocupar espacio en tu cuenta gratuita
                    de Supabase:
                  </p>
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-brand-950 aspect-[4/5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={placaPreviewUrl}
                      alt="Placa Instagram ChacoHoy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA 3: GESTOR DE FUENTES Y RSS (MÚLTIPLES LINKS POR CATEGORÍA + ÁMBITO) */}
          {activeTab === "fuentes" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Agregar Uno o Varios Links de Búsqueda por Categoría
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Puedes pegar <strong>múltiples URLs de RSS o búsqueda (una por línea)</strong> para la misma categoría y definir si sus noticias se ubican en <strong>Locales</strong>, <strong>Nacionales</strong> o <strong>Ambas</strong>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunGremialNow}
                    disabled={runningGremial}
                    className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition"
                  >
                    {runningGremial ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Rss className="w-3.5 h-3.5" />
                    )}
                    <span>Actualizar Gremial (CGT/CTA/Chaco)</span>
                  </button>
                </div>

                <form
                  onSubmit={handleAddFuente}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3"
                >
                  <input
                    type="text"
                    required
                    value={nuevaFuenteNombre}
                    onChange={(e) => setNuevaFuenteNombre(e.target.value)}
                    placeholder="Nombre de la fuente (Ej: Kicillof / Gremios Chaco)"
                    className="sm:col-span-4 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={nuevaFuenteCat}
                    onChange={(e) =>
                      setNuevaFuenteCat(e.target.value as CategoriaSlug)
                    }
                    className="sm:col-span-3 border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-semibold"
                  >
                    {CATEGORIAS_OFICIALES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        Categoría: {c.nombre}
                      </option>
                    ))}
                  </select>
                  <select
                    value={nuevaFuenteAmbito}
                    onChange={(e) =>
                      setNuevaFuenteAmbito(e.target.value as AmbitoDestino)
                    }
                    className="sm:col-span-3 border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-semibold text-brand-900"
                  >
                    <option value="auto">Ubicación: Automática</option>
                    <option value="locales">Ubicar también en Locales</option>
                    <option value="nacionales">Ubicar también en Nacionales</option>
                    <option value="ambas">Ubicar en Locales y Nacionales</option>
                  </select>
                  <button
                    type="submit"
                    className="sm:col-span-2 bg-brand-800 hover:bg-brand-700 text-white font-bold text-xs rounded-lg px-4 py-2 transition"
                  >
                    + Agregar Link(s)
                  </button>

                  <textarea
                    rows={3}
                    required
                    value={nuevaFuenteUrl}
                    onChange={(e) => setNuevaFuenteUrl(e.target.value)}
                    placeholder={"Pega una o varias URLs (una por línea):\nhttps://...\nhttps://..."}
                    className="sm:col-span-12 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </form>
              </div>

              {/* Fuentes agrupadas por categoría */}
              <div className="space-y-4">
                {CATEGORIAS_OFICIALES.map((cat) => {
                  const catFuentes = fuentes.filter(
                    (f) => f.categoria_defecto === cat.slug
                  );
                  return (
                    <div
                      key={cat.slug}
                      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
                    >
                      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {cat.nombre}
                          </span>
                          <span className="bg-brand-100 text-brand-900 text-[11px] font-bold px-2 py-0.5 rounded-full">
                            {catFuentes.length} link(s)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setNuevaFuenteCat(cat.slug);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="text-xs font-bold text-brand-700 hover:underline"
                        >
                          + Agregar link a {cat.nombre}
                        </button>
                      </div>

                      {catFuentes.length === 0 ? (
                        <div className="p-4 text-xs text-slate-400">
                          Sin links configurados en esta categoría aún.
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {catFuentes.map((f) => (
                            <div
                              key={f.id}
                              className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                            >
                              <div className="space-y-1 max-w-xl">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`w-2.5 h-2.5 rounded-full ${
                                      f.activa ? "bg-emerald-500" : "bg-slate-300"
                                    }`}
                                  />
                                  <span className="font-bold text-sm text-slate-900">
                                    {f.nombre}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 truncate">
                                  {f.url}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                <select
                                  value={f.ambito_destino || "auto"}
                                  onChange={(e) =>
                                    handleChangeFuenteAmbito(
                                      f,
                                      e.target.value as AmbitoDestino
                                    )
                                  }
                                  className="border border-slate-300 rounded px-2 py-1 text-xs font-semibold bg-white text-slate-700"
                                  title="Ubicación en el portal"
                                >
                                  <option value="auto">Ámbito: Auto</option>
                                  <option value="locales">Solo Locales / +Locales</option>
                                  <option value="nacionales">Solo Nacionales / +Nacionales</option>
                                  <option value="ambas">Locales y Nacionales</option>
                                </select>

                                <label className="inline-flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={f.activa}
                                    onChange={() =>
                                      handleToggleFuente(f, "activa")
                                    }
                                  />
                                  <span className="font-semibold">Activa</span>
                                </label>

                                <label className="inline-flex items-center gap-1 cursor-pointer text-emerald-800 bg-emerald-50 px-2 py-1 rounded">
                                  <input
                                    type="checkbox"
                                    checked={f.autopublicar_web}
                                    onChange={() =>
                                      handleToggleFuente(f, "autopublicar_web")
                                    }
                                  />
                                  <span className="font-semibold">
                                    Autopublicar Web
                                  </span>
                                </label>

                                <label className="inline-flex items-center gap-1 cursor-pointer text-pink-800 bg-pink-50 px-2 py-1 rounded">
                                  <input
                                    type="checkbox"
                                    checked={f.autopublicar_redes}
                                    onChange={() =>
                                      handleToggleFuente(
                                        f,
                                        "autopublicar_redes"
                                      )
                                    }
                                  />
                                  <span className="font-semibold">
                                    Autopublicar IG/FB
                                  </span>
                                </label>

                                <button
                                  onClick={() => handleDeleteFuente(f.id)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PESTAÑA 4: LABORATORIO IA CHACO (CLASIFICADOR Y REESCRITURA) */}
          {activeTab === "ia" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div>
                <span className="bg-sky-100 text-brand-900 text-xs font-bold px-2.5 py-1 rounded">
                  MOTOR GEMINI • PERIODISMO-SKILL + REGLA GEOGRÁFICA DEL CHACO
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-2">
                  Redactor Periodístico y Clasificador Geográfico con IA
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Pega aquí una URL externa, cable de agencia o texto crudo. La IA
                  aplicará <strong>periodismo-skill</strong> (tono formal y
                  analítico, pirámide invertida, atribución explícita de fuentes,
                  citas textuales entrecomilladas y reelaboración 100% original
                  sin plagio) junto con tu regla:{" "}
                  <strong>
                    Resistencia, Barranqueras, Fontana o Puerto Vilelas →
                    Locales
                  </strong>
                  ; cualquier otra ciudad del Chaco (Sáenz Peña, Villa Ángela,
                  Charata, Castelli, San Martín, etc.) →{" "}
                  <strong>Interior</strong>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  1. Pegar URL de la Noticia Original (Extrae Titular + Cuerpo + Foto og:image automáticamente)
                </label>
                <input
                  type="url"
                  value={urlNoticiaIA}
                  onChange={(e) => setUrlNoticiaIA(e.target.value)}
                  placeholder="https://www.diariochaco.com/... o cualquier portal de noticias"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  2. O pegar texto / gacetilla de prensa (Opcional si ya pusiste URL arriba)
                </label>
                <textarea
                  rows={5}
                  value={textoCrudoIA}
                  onChange={(e) => setTextoCrudoIA(e.target.value)}
                  placeholder="Ejemplo: 'La Municipalidad de Villa Ángela junto a Vialidad Provincial inauguraron 15 nuevas cuadras de pavimento y desagües en el acceso norte de la ciudad...'"
                  className="w-full border border-slate-300 rounded-xl p-4 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() =>
                    setTextoCrudoIA(
                      "En un operativo conjunto realizado este jueves en Presidencia Roque Sáenz Peña y Villa Ángela, el Ministerio de Producción del Chaco anunció líneas de crédito y asistencia para productores algodoneros y pymes metalmecánicas del interior provincial."
                    )
                  }
                  className="text-xs font-semibold text-sky-700 hover:underline"
                >
                  Cargar texto de prueba del Interior del Chaco
                </button>

                <button
                  onClick={handleProcesarTextoConIA}
                  disabled={procesandoIA}
                  className="inline-flex items-center gap-2 bg-brand-800 hover:bg-brand-700 text-white font-bold text-xs px-5 py-3 rounded-xl transition"
                >
                  {procesandoIA ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>
                    Reescribir con IA, Clasificar Localidad y Abrir en Editor
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* PESTAÑA 5: PUBLICAR EN REDES (MODO FÁCIL SIN TOKENS + META API) */}
          {activeTab === "meta" && (
            <div className="space-y-6">
              {/* BLOQUE 1: MODO FÁCIL SIN TOKENS (FEED RSS + WEBHOOK MAKE/METRICOOL/BUFFER) */}
              <div className="bg-white rounded-xl border-2 border-emerald-500/40 p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                      Recomendado • Sin Tokens ni Permisos de Meta Developers
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-2">
                      Autopublicación Fácil en Instagram y Facebook ($0/mes)
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Conecta tu Instagram y Facebook iniciando sesión normalmente (sin tokens que vencen) usando <strong>Metricool Free</strong>, <strong>Buffer Free</strong> o <strong>Make.com</strong>.
                    </p>
                  </div>
                </div>

                {/* Opción A: Feed RSS Oficial con Placa PNG */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-brand-900">
                      Opción 1: Feed RSS Oficial (Incluye Placa PNG 1080×1350 + Texto)
                    </span>
                    <a
                      href="/api/rss"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-brand-700 hover:underline"
                    >
                      Probar Feed RSS ↗
                    </a>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`${(
                        metaSiteUrl || "https://chacohoy.vercel.app"
                      ).replace(/\/$/, "")}/api/rss`}
                      className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const rssUrl = `${(
                          metaSiteUrl || "https://chacohoy.vercel.app"
                        ).replace(/\/$/, "")}/api/rss`;
                        navigator.clipboard.writeText(rssUrl);
                        setCopiedRss(true);
                        notify("¡URL del Feed RSS copiada! Pégala en Metricool, Buffer o Make.com.");
                        setTimeout(() => setCopiedRss(false), 3000);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedRss ? "¡Copiado!" : "Copiar Feed RSS"}</span>
                    </button>
                  </div>
                  <ol className="list-decimal pl-5 text-xs text-slate-600 space-y-1">
                    <li>
                      Crea una cuenta gratis en{" "}
                      <a
                        href="https://metricool.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-800 font-bold underline"
                      >
                        Metricool Free
                      </a>{" "}
                      o{" "}
                      <a
                        href="https://www.make.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-800 font-bold underline"
                      >
                        Make.com Free
                      </a>{" "}
                      y conecta tu Facebook e Instagram tocando el botón normal <strong>&ldquo;Continuar con Facebook&rdquo;</strong>.
                    </li>
                    <li>
                      Elige <strong>Autolista / RSS Feed</strong> y pega la URL de arriba. Cada noticia que publiques en Chaco Hoy saldrá sola con su placa 4:5 en PNG.
                    </li>
                  </ol>
                </div>

                {/* Opción B: Webhook Directo (Instantáneo) */}
                <div className="bg-brand-50/60 border border-brand-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-bold uppercase text-brand-900">
                      Opción 2: URL de Webhook Instantáneo (Make.com / Zapier / n8n)
                    </label>
                    {metaWebhookUrl.startsWith("http") && (
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                        ✓ Webhook activo y guardado
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="url"
                      value={metaWebhookUrl}
                      onChange={(e) => setMetaWebhookUrl(e.target.value)}
                      placeholder="https://hook.us1.make.com/..."
                      className="flex-1 bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-mono"
                    />
                    <button
                      type="button"
                      disabled={savingWebhook}
                      onClick={async () => {
                        setSavingWebhook(true);
                        try {
                          const res = await fetch("/api/social/config", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "save_webhook",
                              webhook_url: metaWebhookUrl.trim(),
                              site_url: metaSiteUrl,
                            }),
                          });
                          const data = await res.json();
                          if (!res.ok || data.ok === false) {
                            notify(
                              data.message ||
                                data.error ||
                                "Error al guardar el Webhook."
                            );
                            return;
                          }
                          if (data.config) {
                            setMetaWebhookUrl(data.config.webhook_url || "");
                          }
                          notify(data.message || "¡Webhook guardado!");
                          await loadAll();
                        } catch {
                          notify("Error de conexión al guardar el Webhook.");
                        } finally {
                          setSavingWebhook(false);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition shrink-0"
                    >
                      {savingWebhook && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      <span>
                        {savingWebhook ? "Guardando..." : "Guardar Webhook"}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={testingWebhook || !metaWebhookUrl.trim()}
                      onClick={async () => {
                        setTestingWebhook(true);
                        try {
                          const res = await fetch("/api/social/config", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "test_webhook",
                              webhook_url: metaWebhookUrl.trim(),
                              site_url: metaSiteUrl,
                            }),
                          });
                          const data = await res.json();
                          if (data.config) {
                            setMetaWebhookUrl(data.config.webhook_url || "");
                          }
                          notify(
                            data.message ||
                              data.error ||
                              "Prueba de Webhook completada."
                          );
                        } catch {
                          notify("Error al enviar la prueba al Webhook.");
                        } finally {
                          setTestingWebhook(false);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-1.5 bg-brand-800 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition shrink-0"
                    >
                      {testingWebhook ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {testingWebhook ? "Probando..." : "Probar Webhook"}
                      </span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Si pegas aquí la URL de un Webhook de Make.com, al pulsar el botón <strong>IG/FB</strong> de cualquier noticia se enviará al instante la placa PNG + texto + link para publicarse automáticamente.
                  </p>
                </div>
              </div>

              {/* BLOQUE 2: META GRAPH API AVANZADO */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Facebook className="w-5 h-5 text-blue-600" />
                      <Instagram className="w-5 h-5 text-pink-600" />
                      <h2 className="text-lg font-bold text-slate-900">
                        Conexión Directa Meta Graph API (Opcional / Avanzado)
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Requiere los permisos <code>pages_manage_posts</code>, <code>instagram_basic</code> e <code>instagram_content_publish</code>.
                    </p>
                  </div>

                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      metaToken
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {metaToken
                      ? `Conectado ${metaPageName ? `(${metaPageName})` : ""}`
                      : "Pendiente de Token (Modo Simulación)"}
                  </span>
                </div>

                {/* Paso 1: Pegar Token y Autodetectar */}
                <div className="bg-brand-50/70 border border-brand-200 rounded-xl p-4 space-y-3">
                  <label className="block text-xs font-bold uppercase text-brand-900">
                    1. Token de Acceso de Meta (Page Access Token)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="password"
                      value={metaToken}
                      onChange={(e) => setMetaToken(e.target.value)}
                      placeholder="EAAGm0PX4ZCpsBA..."
                      className="flex-1 border border-slate-300 bg-white rounded-lg px-3.5 py-2 text-sm font-mono"
                    />
                    <button
                      type="button"
                      disabled={detectingMeta}
                      onClick={async () => {
                        setDetectingMeta(true);
                        try {
                          const res = await fetch("/api/social/config", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "detect_from_token",
                              access_token: metaToken,
                              site_url: metaSiteUrl,
                            }),
                          });
                          const data = await res.json();
                          notify(data.message || "Verificación finalizada.");
                          if (data.config) {
                            setMetaPageId(data.config.page_id || "");
                            setMetaPageName(data.config.page_name || "");
                            setMetaIgId(data.config.ig_user_id || "");
                            setMetaIgUsername(data.config.ig_username || "");
                            setMetaToken(data.config.access_token || metaToken);
                          }
                          loadAll();
                        } catch {
                          notify("Error al verificar Token con Meta.");
                        } finally {
                          setDetectingMeta(false);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition shrink-0"
                    >
                      {detectingMeta ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      <span>Autodetectar Fanpage e Instagram con 1 Clic</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Al tocar <strong>Autodetectar</strong>, ChacoHoy consulta Meta Graph API con tu Token y completa solo el ID de tu Fanpage y el ID de tu cuenta de Instagram Profesional vinculada.
                  </p>
                </div>

                {/* Campos de IDs detectados o manuales */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      ID de Fanpage Facebook (META_PAGE_ID)
                    </label>
                    <input
                      type="text"
                      value={metaPageId}
                      onChange={(e) => setMetaPageId(e.target.value)}
                      placeholder="Ej: 104829104921"
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                    {metaPageName && (
                      <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                        ✓ Página: {metaPageName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      ID Instagram Profesional (META_IG_USER_ID)
                    </label>
                    <input
                      type="text"
                      value={metaIgId}
                      onChange={(e) => setMetaIgId(e.target.value)}
                      placeholder="Ej: 17841405822304914"
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                    {metaIgUsername && (
                      <p className="text-[11px] text-pink-700 font-semibold mt-1">
                        ✓ Instagram: @{metaIgUsername}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      URL Pública del Portal (Para placas IG)
                    </label>
                    <input
                      type="url"
                      value={metaSiteUrl}
                      onChange={(e) => setMetaSiteUrl(e.target.value)}
                      placeholder="https://chacohoy.vercel.app"
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch("/api/social/config", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          page_id: metaPageId,
                          page_name: metaPageName,
                          ig_user_id: metaIgId,
                          ig_username: metaIgUsername,
                          access_token: metaToken,
                          site_url: metaSiteUrl,
                          webhook_url: metaWebhookUrl,
                        }),
                      });
                      const data = await res.json();
                      notify(data.message || "Configuración guardada.");
                      loadAll();
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition"
                  >
                    Guardar Credenciales de Meta
                  </button>
                </div>
              </div>

              {/* Guía rápida paso a paso */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  ¿Cómo obtener tu Token gratuito en 3 pasos desde Meta Business?
                </h3>
                <ol className="list-decimal pl-5 space-y-2 text-xs text-slate-600 leading-relaxed">
                  <li>
                    Vincula tu cuenta de <strong>Instagram Profesional</strong> a tu{" "}
                    <strong>Fanpage de Facebook</strong> (desde Configuración de tu Página → Cuentas vinculadas → Instagram).
                  </li>
                  <li>
                    Entra a{" "}
                    <a
                      href="https://developers.facebook.com/tools/explorer/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-800 font-bold underline"
                    >
                      Meta Graph API Explorer
                    </a>
                    , selecciona tu App, elige{" "}
                    <strong>Obtener token de acceso de página</strong> y marca los permisos:{" "}
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                      pages_manage_posts
                    </code>
                    ,{" "}
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                      pages_read_engagement
                    </code>
                    ,{" "}
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                      instagram_basic
                    </code>{" "}
                    e{" "}
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                      instagram_content_publish
                    </code>
                    .
                  </li>
                  <li>
                    Copia el Token generado, pégalo arriba en el punto 1 y haz clic en{" "}
                    <strong>Autodetectar Fanpage e Instagram con 1 Clic</strong>. ¡Listo!
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* PESTAÑA 6: LOGS DE ACTIVIDAD Y REDES SOCIALES */}
          {activeTab === "logs" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  Historial del Recopilador IA y Meta Graph API
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Facebook className="w-4 h-4 text-blue-600" />
                  <Instagram className="w-4 h-4 text-pink-600" />
                  <Globe className="w-4 h-4 text-brand-800" />
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3 flex items-start justify-between gap-4 text-xs"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold uppercase text-brand-800 mr-2">
                        [{log.tipo}]
                      </span>
                      <span className="text-slate-700">{log.mensaje}</span>
                    </div>
                    <span className="text-slate-400 shrink-0">
                      {new Date(log.created_at).toLocaleTimeString("es-AR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL "PUBLICAR FÁCIL EN INSTAGRAM Y FACEBOOK" EN 1 CLIC */}
      {socialModalNoticia && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-brand-950 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Instagram className="w-5 h-5 text-pink-400" />
                <Facebook className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-base">
                  Publicar Fácil en Instagram y Facebook
                </h3>
              </div>
              <button
                onClick={() => {
                  activeSocialIdRef.current = null;
                  setGeneratingCopy(false);
                  setSocialModalNoticia(null);
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Columna Izquierda: Placa PNG 1080x1350 */}
              <div className="md:col-span-5 space-y-3">
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-brand-950 aspect-[4/5]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/og/instagram-png?id=${socialModalNoticia.id}`}
                    alt="Placa PNG Chaco Hoy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <a
                  href={`/api/og/instagram-png?id=${socialModalNoticia.id}&download=1`}
                  download={`chacohoy-${socialModalNoticia.id}.png`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition"
                >
                  <Download className="w-4 h-4" />
                  <span>1. Descargar Placa PNG (1080×1350)</span>
                </a>
              </div>

              {/* Columna Derecha: Texto listo + Botones 1 Clic */}
              <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold uppercase text-slate-500">
                      2. Copy para Redes (ig-chacohoy-skill) •{" "}
                      <span
                        className={
                          socialModalCaption.length >= 2000
                            ? "text-red-600"
                            : "text-emerald-700"
                        }
                      >
                        {socialModalCaption.length} / 2000
                      </span>
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={generatingCopy}
                        onClick={() => void fetchSocialCopy(socialModalNoticia)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-pink-700 hover:underline disabled:opacity-50"
                      >
                        {generatingCopy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {generatingCopy ? "Generando..." : "Regenerar Copy IA"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(socialModalCaption);
                          setCopiedCaption(true);
                          setTimeout(() => setCopiedCaption(false), 2500);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedCaption ? "¡Copiado!" : "Copiar Texto"}</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={10}
                    value={socialModalCaption}
                    onChange={(e) => setSocialModalCaption(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-3 text-xs text-slate-800 leading-relaxed"
                  />
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <span className="block text-[11px] font-bold uppercase text-slate-400">
                    3. Elige cómo publicarlo ahora mismo:
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href="https://business.facebook.com/latest/composer"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-brand-800 hover:bg-brand-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition"
                    >
                      <Instagram className="w-4 h-4" />
                      <span>Abrir Meta Business Suite</span>
                    </a>

                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                        `${(
                          metaSiteUrl || "https://chacohoy.vercel.app"
                        ).replace(/\/$/, "")}/${
                          socialModalNoticia.categoria_slug === "gremial"
                            ? "gremial"
                            : "noticia"
                        }/${socialModalNoticia.slug}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Compartir en Facebook</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    disabled={sendingSocial}
                    onClick={() =>
                      handleSocialShare(socialModalNoticia, socialModalCaption)
                    }
                    className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition"
                  >
                    {sendingSocial ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>
                      Enviar Automático (Webhook Make / Meta API)
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
