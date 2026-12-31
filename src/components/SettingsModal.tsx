"use client";

import { Desktop, Info, Moon, Sun, X } from "@phosphor-icons/react";
import type { ThemeMode, ThemePreference } from "@/lib/types";

interface SettingsModalProps {
  open: boolean;
  mode: ThemeMode;
  preference: ThemePreference;
  onChangePreference: (pref: ThemePreference) => void;
  onReplayOnboarding: () => void;
  onClose: () => void;
}

const THEME_OPTIONS: {
  key: ThemePreference;
  label: string;
  desc: string;
  Icon: typeof Desktop;
}[] = [
  {
    key: "auto",
    label: "Automático",
    desc: "Segue o tema do sistema",
    Icon: Desktop,
  },
  {
    key: "dark",
    label: "Azul Índigo",
    desc: "Escuro",
    Icon: Moon,
  },
  {
    key: "gray",
    label: "Claro",
    desc: "Base #e2e2e2",
    Icon: Sun,
  },
];

export function SettingsModal({
  open,
  mode,
  preference,
  onChangePreference,
  onReplayOnboarding,
  onClose,
}: SettingsModalProps) {
  if (!open) return null;

  const surface = mode === "dark" ? "acrylic-dark" : "acrylic-gray";
  const surfaceStrong = mode === "dark" ? "acrylic-dark-strong" : "acrylic-gray-strong";
  const optionInactive =
    mode === "dark"
      ? "bg-white/5 border-white/12 opacity-75 hover:opacity-100"
      : "bg-white/35 border-indigo-950/15 opacity-80 hover:opacity-100";
  const optionActive =
    mode === "dark"
      ? "bg-white/20 border-sky-400/70 text-white font-semibold"
      : "bg-indigo-950 text-white border-indigo-950 font-semibold";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[420px] rounded-[30px] p-5 space-y-5 ${surfaceStrong}`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Configurações</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
            aria-label="Fechar configurações"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        {/* Theme Section */}
        <section className="space-y-2.5">
          <div className="text-xs uppercase tracking-wider opacity-60 font-medium">
            Aparência (Tema)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map(({ key, label, desc, Icon }) => {
              const active = preference === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangePreference(key)}
                  className={`rounded-2xl p-3 border flex flex-col items-center gap-1.5 text-center transition active:scale-95 ${
                    active ? optionActive : optionInactive
                  }`}
                >
                  <Icon size={20} weight={active ? "duotone" : "regular"} />
                  <div className="text-xs leading-tight">{label}</div>
                  <div className="text-[10px] opacity-65 leading-tight">{desc}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* General / Help Section */}
        <section className="space-y-2">
          <div className="text-xs uppercase tracking-wider opacity-60 font-medium">
            Sobre o app
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayOnboarding();
            }}
            className={`w-full rounded-2xl px-4 py-3 flex items-center gap-3 text-sm font-medium transition active:scale-[0.98] ${surface}`}
          >
            <Info size={18} weight="duotone" className="text-sky-400 shrink-0" />
            <span>Rever apresentação e tutorial</span>
          </button>
        </section>

        <div className="text-center text-[11px] opacity-50 pt-1">
          Mais opções serão adicionadas aqui em breve.
        </div>
      </div>
    </div>
  );
}
