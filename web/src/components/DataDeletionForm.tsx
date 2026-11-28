"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, ShieldAlert } from "lucide-react";

export default function DataDeletionForm({
  initialCode = "",
}: {
  initialCode?: string;
}) {
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState(initialCode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() && !userId.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/meta/data-deletion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, userId, reason }),
      });
      const data = await res.json();
      if (data.confirmation_code) {
        setConfirmationCode(data.confirmation_code);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmationCode) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
          <CheckCircle2 className="w-5 h-5" />
          <span>Solicitud de Eliminación Registrada y Completada</span>
        </div>
        <p className="text-sm text-emerald-900">
          Tus datos vinculados en <strong>Chaco Hoy</strong> han sido marcados
          para eliminación definitiva conforme a los estándares de Meta y
          Google.
        </p>
        <div className="bg-white border border-emerald-200 rounded-lg px-4 py-3 text-xs">
          <span className="text-slate-500 uppercase font-bold block">
            Código de Confirmación (Confirmation Code):
          </span>
          <span className="text-lg font-mono font-bold text-slate-900">
            {confirmationCode}
          </span>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
          Correo electrónico vinculado
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@email.com"
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
          ID de usuario de Facebook / Instagram (Opcional)
        </label>
        <input
          type="text"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Ej: 1029384756"
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
          Motivo o detalle (Opcional)
        </label>
        <textarea
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Solicito la eliminación de mis datos de suscripción o interacción..."
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs px-5 py-3 rounded-lg transition"
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <ShieldAlert className="w-4 h-4" />
        )}
        <span>Solicitar Eliminación Definitiva de Datos</span>
      </button>
    </form>
  );
}
