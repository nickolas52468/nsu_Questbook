"use client";

import { useEffect, useState } from "react";
import { X } from "@phosphor-icons/react";
import type { MicroObjective, ThemeMode } from "@/lib/types";

interface MicroModalProps {
  open: boolean;
  mode: ThemeMode;
  micro?: MicroObjective | null;
  onClose: () => void;
  onSave: (payload: { id?: string; title: string; date?: string }) => void;
}

export function MicroModal({ open, mode, micro = null, onClose, onSave }: MicroModalProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    if (!open) return;
    if (micro) {
      setTitle(micro.title);
      setDate(micro.date || "");
    } else {
      setTitle("");
      setDate("");
    }
  }, [open, micro]);

  if (!open) return null;

  const surfaceStrong = mode === "dark" ? "acrylic-dark-strong" : "acrylic-gray-strong";
  const inputBg =
    mode === "dark"
      ? "bg-black/25 border-white/15 text-white placeholder:text-white/45"
      : "bg-white/60 border-indigo-950/15 text-indigo-950 placeholder:text-indigo-950/45";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      id: micro?.id,
      title: trimmed,
      date: date || undefined,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[400px] rounded-[28px] p-5 space-y-4 ${surfaceStrong}`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">
            {micro ? "Editar micro-objetivo" : "Novo micro-objetivo"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
            aria-label="Fechar modal"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="space-y-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Montar primeira fase jogável"
            className={`w-full rounded-2xl px-4 py-2.5 text-sm border outline-none transition focus:ring-2 focus:ring-sky-400/50 ${inputBg}`}
            autoFocus
          />
          <div className="flex items-center gap-2">
            <label className="text-xs opacity-70 shrink-0">Data opcional:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`flex-1 rounded-xl px-3 py-1.5 text-xs border outline-none ${inputBg}`}
            />
            {date && (
              <button
                type="button"
                onClick={() => setDate("")}
                className="text-xs opacity-65 hover:opacity-100 px-2 py-1"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        <button
          type="submit"
          className={`w-full py-3 rounded-full text-sm font-semibold active:scale-[0.98] transition ${
            mode === "dark" ? "bg-white text-indigo-950" : "bg-indigo-950 text-white"
          }`}
        >
          {micro ? "Salvar alterações" : "Adicionar micro-objetivo"}
        </button>
      </form>
    </div>
  );
}
