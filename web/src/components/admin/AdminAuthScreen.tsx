"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export interface AuthenticatedAdminUser {
  username: string;
  email?: string;
  role: string;
}

export default function AdminAuthScreen({
  onSuccess,
}: {
  onSuccess: (user: AuthenticatedAdminUser) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setError(null);
    setForgotNotice(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload =
        mode === "login"
          ? {
              username,
              password,
              remember,
              website_trap: honeypot,
            }
          : {
              action: "register",
              email,
              username,
              password,
              acceptTerms,
              website_trap: honeypot,
            };

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.authenticated) {
        onSuccess(
          data.user || {
            username: username || "director.chacohoy",
            role: "Admin",
          }
        );
      } else {
        setError(data.message || "No se pudo completar la operación.");
      }
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#1A2B45] flex flex-col items-center justify-center px-4 py-10">
      {/* Líneas orgánicas de fondo estilo Fullness */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-100"
      >
        <path
          d="M-80 180 C 180 60, 420 260, 620 120 C 840 -30, 1080 280, 1520 140"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1.5"
        />
        <path
          d="M-120 420 C 140 240, 320 560, 560 440 C 820 310, 1140 520, 1540 310"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1.5"
        />
        <path
          d="M-60 760 C 260 590, 520 820, 820 690 C 1100 570, 1280 790, 1540 650"
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="1.5"
        />
        <circle
          cx="1160"
          cy="140"
          r="240"
          fill="none"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1.5"
        />
        <circle
          cx="220"
          cy="720"
          r="260"
          fill="none"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative z-10 w-full max-w-[440px] bg-white rounded-[20px] shadow-[0_24px_60px_rgba(0,0,0,0.35)] px-8 sm:px-10 py-9">
        {/* Icono circular CH arriba a la izquierda */}
        <div className="mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon-login-register.png"
            alt="Chaco Hoy"
            className="w-11 h-11 rounded-full object-cover"
          />
        </div>

        <div className="text-center mb-7">
          <h1 className="text-[24px] font-bold text-[#202224] tracking-tight">
            {mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
          </h1>
          <p className="text-[13px] text-[#606060] mt-1">
            {mode === "login"
              ? "Ingresa tu usuario y contraseña para continuar"
              : "Crear una cuenta para continuar"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo Honeypot invisible */}
          <div className="hidden" aria-hidden="true">
            <label>
              No completar
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-[8px] px-3.5 py-2.5">
              {error}
            </div>
          )}

          {forgotNotice && mode === "login" && (
            <div className="bg-[#F1F4F9] border border-[#D8D8D8] text-[#202224] text-xs rounded-[8px] px-3.5 py-2.5">
              Para restablecer el acceso editorial principal, actualiza{" "}
              <code className="font-mono font-semibold">ADMIN_PASSWORD</code> en
              las variables de entorno o contacta a dirección.
            </div>
          )}

          {mode === "register" && (
            <div>
              <label className="block text-[13px] font-medium text-[#202224] mb-1.5">
                E-mail:
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@mail.com"
                className="w-full bg-[#F1F4F9] border border-[#D8D8D8] rounded-[8px] px-3.5 py-2.5 text-[13.5px] text-[#202224] placeholder-[#A6A6A6] focus:outline-none focus:border-[#3E56B5] focus:bg-white transition"
              />
            </div>
          )}

          <div>
            <label className="block text-[13px] font-medium text-[#202224] mb-1.5">
              {mode === "login" ? "Usuario:" : "Usuario"}
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={mode === "login" ? "correo@mail.com" : "Username"}
              className="w-full bg-[#F1F4F9] border border-[#D8D8D8] rounded-[8px] px-3.5 py-2.5 text-[13.5px] text-[#202224] placeholder-[#A6A6A6] focus:outline-none focus:border-[#3E56B5] focus:bg-white transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[13px] font-medium text-[#202224]">
                Contraseña
              </label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => setForgotNotice((v) => !v)}
                  className="text-[12px] text-[#606060] hover:text-[#3E56B5] transition"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              )}
            </div>
            <input
              type="password"
              required
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full bg-[#F1F4F9] border border-[#D8D8D8] rounded-[8px] px-3.5 py-2.5 text-[13.5px] text-[#202224] placeholder-[#A6A6A6] focus:outline-none focus:border-[#3E56B5] focus:bg-white transition"
            />
          </div>

          {mode === "login" ? (
            <label className="inline-flex items-center gap-2 text-[12.5px] text-[#606060] cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-[#D8D8D8] text-[#2D3E55] focus:ring-0"
              />
              <span>Recordar</span>
            </label>
          ) : (
            <label className="inline-flex items-center gap-2 text-[12.5px] text-[#606060] cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="w-4 h-4 rounded border-[#D8D8D8] text-[#2D3E55] focus:ring-0"
              />
              <span>Acepto los términos y condiciones.</span>
            </label>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-[78%] mx-auto bg-[#2D3E55] hover:bg-[#1F2D40] disabled:opacity-60 text-white font-semibold text-[14px] py-3 rounded-[8px] transition flex items-center justify-center gap-2 shadow-sm"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? "Procesando..." : "Confirmar"}</span>
            </button>
          </div>
        </form>

        <div className="mt-5 text-center text-[12.5px] text-[#606060]">
          {mode === "login" ? (
            <>
              ¿No tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => switchMode("register")}
                className="text-[#5A8CFF] hover:text-[#3E56B5] font-medium underline ml-1"
              >
                Crear Cuenta
              </button>
            </>
          ) : (
            <>
              ¿Ya tienes una cuenta?{" "}
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="text-[#5A8CFF] hover:text-[#3E56B5] font-medium underline ml-1"
              >
                Inicia Sesión
              </button>
            </>
          )}
        </div>
      </div>

      <Link
        href="/"
        className="relative z-10 mt-6 text-xs font-medium text-white/70 hover:text-white transition"
      >
        ← Volver al portal público
      </Link>
    </div>
  );
}
