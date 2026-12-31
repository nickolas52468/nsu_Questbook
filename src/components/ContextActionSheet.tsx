"use client";

import { useEffect } from "react";
import { PencilSimple, Trash, X } from "@phosphor-icons/react";
import type { ThemeMode } from "@/lib/types";

interface ContextActionSheetProps {
  open: boolean;
  title: string;
  subtitle?: string;
  mode: ThemeMode;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ContextActionSheet({
  open,
  title,
  subtitle,
  mode,
  onClose,
  onEdit,
  onDelete,
}: ContextActionSheetProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const surfaceStrong = mode === "dark" ? "acrylic-dark-strong" : "acrylic-gray-strong";
  const rowHover = mode === "dark" ? "hover:bg-white/10" : "hover:bg-black/5";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[380px] rounded-[28px] p-4 space-y-2 ${surfaceStrong}`}
        role="menu"
        aria-label={`Opções de ${title}`}
      >
        <div className="flex items-start justify-between gap-3 px-2 pt-1 pb-2 border-b border-white/15">
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{title}</div>
            {subtitle && <div className="text-xs opacity-60 mt-0.5">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
            aria-label="Fechar menu"
          >
            <X size={14} weight="bold" />
          </button>
        </div>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onEdit();
          }}
          className={`w-full rounded-2xl px-3.5 py-3 flex items-center gap-3 text-sm font-medium transition active:scale-[0.98] ${rowHover}`}
        >
          <span className="w-8 h-8 rounded-full flex items-center justify-center bg-sky-400/15 text-sky-400 border border-sky-400/30">
            <PencilSimple size={16} weight="duotone" />
          </span>
          Editar
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onDelete();
          }}
          className={`w-full rounded-2xl px-3.5 py-3 flex items-center gap-3 text-sm font-medium text-rose-400 transition active:scale-[0.98] ${rowHover}`}
        >
          <span className="w-8 h-8 rounded-full flex items-center justify-center bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <Trash size={16} weight="duotone" />
          </span>
          Apagar
        </button>
      </div>
    </div>
  );
}
