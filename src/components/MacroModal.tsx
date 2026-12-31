"use client";

import { useEffect, useState } from "react";
import { ArrowsClockwise, CalendarBlank, Trophy, X } from "@phosphor-icons/react";
import { MACRO_COLORS, RECURRENCE_LABELS, TIER_ORDER, TIERS } from "@/lib/data";
import { ICON_KEYS, ICON_REGISTRY, MacroIcon } from "@/lib/icons";
import type {
  MacroIconKey,
  MacroObjective,
  MacroScheduleType,
  RecurrencePeriod,
  ThemeMode,
  TierKey,
} from "@/lib/types";

interface MacroModalProps {
  open: boolean;
  mode: ThemeMode;
  editingMacro?: MacroObjective | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    icon: MacroIconKey;
    color: string;
    tier: TierKey;
    hasAchievement: boolean;
    scheduleType: MacroScheduleType;
    dueDate?: string;
    recurrence?: RecurrencePeriod;
  }) => void;
}

const RECURRENCE_OPTIONS: RecurrencePeriod[] = ["daily", "weekly", "monthly"];

export function MacroModal({ open, mode, editingMacro, onClose, onSave }: MacroModalProps) {
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState<MacroIconKey>("gamepad");
  const [color, setColor] = useState(MACRO_COLORS[0]);
  const [hasAchievement, setHasAchievement] = useState(true);
  const [tier, setTier] = useState<TierKey>("Ouro");
  const [scheduleType, setScheduleType] = useState<MacroScheduleType>("deadline");
  const [dueDate, setDueDate] = useState("");
  const [recurrence, setRecurrence] = useState<RecurrencePeriod>("daily");

  useEffect(() => {
    if (!open) return;
    if (editingMacro) {
      setTitle(editingMacro.title);
      setIcon(editingMacro.icon);
      setColor(editingMacro.color);
      setHasAchievement(editingMacro.hasAchievement !== false);
      setTier(editingMacro.tier);
      setScheduleType(editingMacro.scheduleType ?? "deadline");
      setDueDate(editingMacro.dueDate || "");
      setRecurrence(editingMacro.recurrence ?? "daily");
    } else {
      setTitle("");
      setIcon("gamepad");
      setColor(MACRO_COLORS[0]);
      setHasAchievement(true);
      setTier("Ouro");
      setScheduleType("deadline");
      setDueDate("");
      setRecurrence("daily");
    }
  }, [open, editingMacro]);

  if (!open) return null;

  const surfaceStrong = mode === "dark" ? "acrylic-dark-strong" : "acrylic-gray-strong";
  const inputBg =
    mode === "dark"
      ? "bg-black/25 border-white/15 text-white placeholder:text-white/45"
      : "bg-white/60 border-indigo-950/15 text-indigo-950 placeholder:text-indigo-950/45";
  const chipInactive =
    mode === "dark"
      ? "bg-white/5 border-white/12 opacity-70 hover:opacity-100"
      : "bg-white/35 border-indigo-950/15 opacity-75 hover:opacity-100";
  const chipActive =
    mode === "dark"
      ? "bg-white/20 border-white/55 text-white font-semibold"
      : "bg-indigo-950 text-white border-indigo-950 font-semibold";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      id: editingMacro?.id,
      title: trimmed,
      icon,
      color,
      tier,
      hasAchievement,
      scheduleType,
      dueDate: scheduleType === "deadline" ? dueDate || undefined : undefined,
      recurrence: scheduleType === "recurring" ? recurrence : undefined,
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
        className={`w-full max-w-[430px] max-h-[90vh] overflow-y-auto no-scrollbar rounded-[30px] p-5 space-y-4 ${surfaceStrong}`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">
            {editingMacro ? "Editar macro-objetivo" : "Novo macro-objetivo"}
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

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Criar meu jogo indie"
          className={`w-full rounded-2xl px-4 py-2.5 text-sm border outline-none transition focus:ring-2 focus:ring-sky-400/50 ${inputBg}`}
          autoFocus
          maxLength={40}
        />

        {/* Schedule Type: Deadline OR Recurring */}
        <div className="space-y-2">
          <div className="text-xs opacity-70">Tipo de objetivo</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setScheduleType("deadline")}
              className={`rounded-2xl px-3 py-2 text-xs border flex items-center justify-center gap-1.5 transition ${
                scheduleType === "deadline" ? chipActive : chipInactive
              }`}
            >
              <CalendarBlank size={14} weight="duotone" />
              Data final
            </button>
            <button
              type="button"
              onClick={() => setScheduleType("recurring")}
              className={`rounded-2xl px-3 py-2 text-xs border flex items-center justify-center gap-1.5 transition ${
                scheduleType === "recurring" ? chipActive : chipInactive
              }`}
            >
              <ArrowsClockwise size={14} weight="duotone" />
              Recorrente
            </button>
          </div>

          {scheduleType === "deadline" ? (
            <div className="flex items-center gap-2 pt-0.5">
              <label className="text-xs opacity-70 shrink-0">Prazo opcional:</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`flex-1 rounded-xl px-3 py-1.5 text-xs border outline-none ${inputBg}`}
              />
              {dueDate && (
                <button
                  type="button"
                  onClick={() => setDueDate("")}
                  className="text-xs opacity-65 hover:opacity-100 px-1.5"
                >
                  Limpar
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 pt-0.5">
              {RECURRENCE_OPTIONS.map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setRecurrence(period)}
                  className={`rounded-xl py-1.5 text-xs border transition ${
                    recurrence === period ? chipActive : chipInactive
                  }`}
                >
                  {RECURRENCE_LABELS[period]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Icon Picker */}
        <div className="space-y-1.5">
          <div className="text-xs opacity-70">Ícone (Phosphor)</div>
          <div className="grid grid-cols-6 gap-2">
            {ICON_KEYS.map((key) => {
              const active = icon === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setIcon(key)}
                  title={ICON_REGISTRY[key].label}
                  className={`aspect-square rounded-2xl flex items-center justify-center border transition active:scale-95 ${
                    active
                      ? "scale-105 bg-white/20 border-white/60"
                      : "bg-white/5 border-white/10 opacity-65 hover:opacity-100"
                  }`}
                  style={{ color }}
                >
                  <MacroIcon name={key} size={20} weight={active ? "duotone" : "regular"} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Color Picker */}
        <div className="space-y-1.5">
          <div className="text-xs opacity-70">Cor do progresso</div>
          <div className="flex items-center gap-2.5 flex-wrap">
            {MACRO_COLORS.map((c) => {
              const active = color === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition ${
                    active
                      ? "scale-110 border-white shadow-md"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  style={{ background: c }}
                  aria-label={`Selecionar cor ${c}`}
                />
              );
            })}
          </div>
        </div>

        {/* Optional Achievement Toggle */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium">
              <Trophy size={15} weight="duotone" className="text-amber-400" />
              <span>Possui conquista</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hasAchievement}
              onClick={() => setHasAchievement((prev) => !prev)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                hasAchievement ? "bg-sky-400 justify-end" : "bg-white/20 justify-start"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          {hasAchievement && (
            <div className="grid grid-cols-5 gap-1.5">
              {TIER_ORDER.map((tierKey) => {
                const t = TIERS[tierKey];
                const active = tier === tierKey;
                return (
                  <button
                    key={tierKey}
                    type="button"
                    onClick={() => setTier(tierKey)}
                    className={`py-2 px-1 rounded-xl text-[11px] font-medium border transition ${
                      active ? "scale-105 font-semibold" : "opacity-60 hover:opacity-90"
                    }`}
                    style={{
                      color: t.color,
                      background: t.bg,
                      borderColor: active ? t.color : t.border,
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="submit"
          className={`w-full py-3 rounded-full text-sm font-semibold active:scale-[0.98] transition ${
            mode === "dark" ? "bg-white text-indigo-950" : "bg-indigo-950 text-white"
          }`}
        >
          {editingMacro ? "Salvar alterações" : "Criar macro-objetivo"}
        </button>
      </form>
    </div>
  );
}
