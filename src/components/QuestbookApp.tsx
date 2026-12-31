"use client";

import { useEffect, useState } from "react";
import {
  CalendarBlank,
  Check,
  Moon,
  PencilSimple,
  Plus,
  Sun,
  Target,
  Trash,
  Trophy,
} from "@phosphor-icons/react";
import { formatShortDate, getMacroStats, INITIAL_MACROS, TIERS } from "@/lib/data";
import { MacroIcon } from "@/lib/icons";
import type { MacroIconKey, MacroObjective, ThemeMode, TierKey } from "@/lib/types";
import { AchievementsView } from "./AchievementsView";
import { MacroCircleStrip } from "./MacroCircleStrip";
import { MacroModal } from "./MacroModal";
import { XboxToast } from "./XboxToast";

const STORAGE_KEY = "nsu_questbook_macros_v1";
const THEME_KEY = "nsu_questbook_theme_v1";

type TabKey = "goals" | "achievements";

export function QuestbookApp() {
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [tab, setTab] = useState<TabKey>("goals");
  const [macros, setMacros] = useState<MacroObjective[]>(INITIAL_MACROS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_MACROS[0].id);

  // Quick-add micro state
  const [microTitle, setMicroTitle] = useState("");
  const [microDate, setMicroDate] = useState("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMacro, setEditingMacro] = useState<MacroObjective | null>(null);

  // Xbox Toast state
  const [toastMacro, setToastMacro] = useState<MacroObjective | null>(null);
  const [toastKey, setToastKey] = useState(0);

  // Load persisted state from localStorage
  useEffect(() => {
    try {
      const savedMacros = window.localStorage.getItem(STORAGE_KEY);
      if (savedMacros) {
        const parsed = JSON.parse(savedMacros) as MacroObjective[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMacros(parsed);
          setSelectedId(parsed[0].id);
        }
      }
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "gray") {
        setMode(savedTheme);
      }
    } catch {
      // Fallback to defaults if storage is unavailable
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist macros
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(macros));
    } catch {
      // Ignore quota errors
    }
  }, [macros, hydrated]);

  // Persist theme
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(THEME_KEY, mode);
    } catch {
      // Ignore quota errors
    }
  }, [mode, hydrated]);

  const selectedMacro = macros.find((m) => m.id === selectedId) ?? macros[0] ?? null;
  const surface = mode === "dark" ? "acrylic-dark" : "acrylic-gray";
  const surfaceStrong = mode === "dark" ? "acrylic-dark-strong" : "acrylic-gray-strong";

  function triggerXboxToast(macro: MacroObjective) {
    setToastMacro(macro);
    setToastKey((prev) => prev + 1);
  }

  function handleToggleMicro(macroId: string, microId: string) {
    let unlockedMacro: MacroObjective | null = null;

    setMacros((prev) =>
      prev.map((m) => {
        if (m.id !== macroId) return m;
        const wasDone = getMacroStats(m).completed;
        const nextMicros = m.micros.map((item) =>
          item.id === microId ? { ...item, done: !item.done } : item
        );
        const updated = { ...m, micros: nextMicros };
        const isNowDone = getMacroStats(updated).completed;
        if (!wasDone && isNowDone) {
          unlockedMacro = updated;
        }
        return updated;
      })
    );

    if (unlockedMacro) {
      triggerXboxToast(unlockedMacro);
    }
  }

  function handleDeleteMicro(macroId: string, microId: string) {
    setMacros((prev) =>
      prev.map((m) =>
        m.id === macroId
          ? { ...m, micros: m.micros.filter((item) => item.id !== microId) }
          : m
      )
    );
  }

  function handleAddMicro(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMacro) return;
    const trimmed = microTitle.trim();
    if (!trimmed) return;

    const newMicro = {
      id: `micro-${Date.now()}`,
      title: trimmed,
      done: false,
      date: microDate || undefined,
    };

    setMacros((prev) =>
      prev.map((m) =>
        m.id === selectedMacro.id ? { ...m, micros: [...m.micros, newMicro] } : m
      )
    );
    setMicroTitle("");
    setMicroDate("");
  }

  function handleSaveMacro(payload: {
    id?: string;
    title: string;
    icon: MacroIconKey;
    color: string;
    tier: TierKey;
    dueDate?: string;
  }) {
    if (payload.id) {
      setMacros((prev) =>
        prev.map((m) =>
          m.id === payload.id
            ? {
                ...m,
                title: payload.title,
                icon: payload.icon,
                color: payload.color,
                tier: payload.tier,
                dueDate: payload.dueDate,
              }
            : m
        )
      );
      return;
    }

    const newId = `macro-${Date.now()}`;
    const newMacro: MacroObjective = {
      id: newId,
      title: payload.title,
      icon: payload.icon,
      color: payload.color,
      tier: payload.tier,
      dueDate: payload.dueDate,
      micros: [
        {
          id: `micro-${Date.now() + 1}`,
          title: "Primeiro passo",
          done: false,
        },
      ],
    };

    setMacros((prev) => [...prev, newMacro]);
    setSelectedId(newId);
    setTab("goals");
  }

  function handleDeleteMacro(macroId: string) {
    if (macros.length <= 1) return;
    const remaining = macros.filter((m) => m.id !== macroId);
    setMacros(remaining);
    if (selectedId === macroId && remaining[0]) {
      setSelectedId(remaining[0].id);
    }
  }

  const selectedStats = selectedMacro ? getMacroStats(selectedMacro) : null;
  const selectedTier = selectedMacro ? TIERS[selectedMacro.tier] : null;

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        mode === "dark" ? "bg-indigo-theme" : "bg-gray80-theme"
      }`}
    >
      <main className="mx-auto w-full max-w-[460px] min-h-screen relative pb-28 pt-6 flex flex-col gap-5">
        {/* Minimal Header */}
        <header className="flex items-center justify-between px-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight leading-none">Questbook</h1>
            <p className="text-xs opacity-65 mt-1 tabular-nums">
              {macros.length} macro-objetivos ativos
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode((prev) => (prev === "dark" ? "gray" : "dark"))}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition active:scale-95 ${surface}`}
              title={mode === "dark" ? "Mudar para Cinza 80%" : "Mudar para Azul Índigo"}
              aria-label="Alternar tema"
            >
              {mode === "dark" ? <Sun size={18} weight="duotone" /> : <Moon size={18} weight="duotone" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingMacro(null);
                setModalOpen(true);
              }}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition active:scale-95 ${surface}`}
              title="Novo macro-objetivo"
              aria-label="Novo macro-objetivo"
            >
              <Plus size={18} weight="bold" />
            </button>
          </div>
        </header>

        {tab === "goals" ? (
          <div className="space-y-5">
            {/* Horizontal Macro Circles Strip (WhatsApp Status style) */}
            <MacroCircleStrip
              macros={macros}
              selectedId={selectedMacro?.id ?? ""}
              mode={mode}
              onSelect={(id) => setSelectedId(id)}
              onCreateNew={() => {
                setEditingMacro(null);
                setModalOpen(true);
              }}
            />

            {/* Selected Macro Summary Card */}
            {selectedMacro && selectedStats && selectedTier && (
              <section className="px-5">
                <div className={`rounded-[28px] p-5 relative overflow-hidden space-y-4 ${surfaceStrong}`}>
                  <div
                    className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl pointer-events-none"
                    style={{ background: `${selectedMacro.color}36` }}
                  />
                  <div className="relative z-10 flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                      style={{
                        background: `${selectedMacro.color}22`,
                        color: selectedMacro.color,
                        borderColor: `${selectedMacro.color}48`,
                      }}
                    >
                      <MacroIcon name={selectedMacro.icon} size={24} weight="duotone" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium border"
                          style={{
                            color: selectedTier.color,
                            background: selectedTier.bg,
                            borderColor: selectedTier.border,
                          }}
                        >
                          {selectedTier.label}
                        </span>
                        {selectedMacro.dueDate ? (
                          <span className="inline-flex items-center gap-1 text-xs opacity-70">
                            <CalendarBlank size={12} />
                            {formatShortDate(selectedMacro.dueDate)}
                          </span>
                        ) : (
                          <span className="text-xs opacity-50">Sem prazo</span>
                        )}
                      </div>
                      <h2 className="text-lg font-semibold leading-tight mt-1 truncate">
                        {selectedMacro.title}
                      </h2>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className="text-xl font-semibold font-mono tabular-nums"
                        style={{ color: selectedMacro.color }}
                      >
                        {selectedStats.pct}%
                      </div>
                    </div>
                  </div>

                  {/* Subtle progress bar + actions */}
                  <div className="relative z-10 flex items-center justify-between gap-3 pt-1">
                    <div className="flex-1 h-1.5 rounded-full bg-black/20 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${selectedStats.pct}%`,
                          background: selectedMacro.color,
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMacro(selectedMacro);
                          setModalOpen(true);
                        }}
                        className="w-7 h-7 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition"
                        title="Editar macro"
                        aria-label="Editar macro"
                      >
                        <PencilSimple size={14} />
                      </button>
                      {macros.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMacro(selectedMacro.id)}
                          className="w-7 h-7 rounded-full flex items-center justify-center bg-white/10 hover:bg-rose-500/30 transition"
                          title="Remover macro"
                          aria-label="Remover macro"
                        >
                          <Trash size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Micro-objectives list */}
            {selectedMacro && selectedStats && (
              <section className="px-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider opacity-60 font-medium">
                    Micro-objetivos
                  </span>
                  <span className="text-xs font-mono opacity-75 tabular-nums">
                    {selectedStats.done}/{selectedStats.total}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {selectedMacro.micros.length === 0 ? (
                    <div className={`rounded-[22px] p-5 text-center text-xs opacity-65 ${surface}`}>
                      Nenhum micro-objetivo ainda. Adicione o primeiro abaixo.
                    </div>
                  ) : (
                    selectedMacro.micros.map((micro) => (
                      <div
                        key={micro.id}
                        className={`rounded-[22px] p-3.5 flex items-center gap-3 transition-all ${surface}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleMicro(selectedMacro.id, micro.id)}
                          className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all active:scale-90"
                          style={
                            micro.done
                              ? {
                                  background: selectedMacro.color,
                                  borderColor: "transparent",
                                  color: "#0b1026",
                                }
                              : {
                                  borderColor:
                                    mode === "dark"
                                      ? "rgba(255,255,255,0.32)"
                                      : "rgba(20,24,43,0.28)",
                                  background:
                                    mode === "dark"
                                      ? "rgba(255,255,255,0.05)"
                                      : "rgba(255,255,255,0.45)",
                                }
                          }
                          aria-label={micro.done ? "Desmarcar objetivo" : "Concluir objetivo"}
                        >
                          {micro.done && <Check size={12} weight="bold" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleMicro(selectedMacro.id, micro.id)}
                          className={`flex-1 min-w-0 text-left text-sm leading-snug ${
                            micro.done ? "line-through opacity-50" : "font-medium"
                          }`}
                        >
                          {micro.title}
                        </button>

                        {micro.date && (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/10 opacity-75 shrink-0">
                            <CalendarBlank size={11} />
                            {formatShortDate(micro.date)}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteMicro(selectedMacro.id, micro.id)}
                          className="opacity-40 hover:opacity-90 transition p-1 shrink-0"
                          title="Excluir micro-objetivo"
                          aria-label="Excluir micro-objetivo"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Quick-add micro-objective form */}
                <form
                  onSubmit={handleAddMicro}
                  className={`rounded-[24px] p-2.5 pl-4 flex items-center gap-2 ${surface}`}
                >
                  <input
                    type="text"
                    value={microTitle}
                    onChange={(e) => setMicroTitle(e.target.value)}
                    placeholder="Adicionar micro-objetivo..."
                    className="flex-1 min-w-0 bg-transparent text-xs outline-none placeholder:opacity-55"
                  />
                  <input
                    type="date"
                    value={microDate}
                    onChange={(e) => setMicroDate(e.target.value)}
                    className="w-[104px] bg-transparent text-[11px] opacity-70 outline-none shrink-0"
                    title="Data opcional de conclusão"
                    aria-label="Data opcional de conclusão"
                  />
                  <button
                    type="submit"
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:scale-95 transition ${
                      mode === "dark" ? "bg-white text-indigo-950" : "bg-indigo-950 text-white"
                    }`}
                    aria-label="Adicionar micro-objetivo"
                  >
                    <Plus size={14} weight="bold" />
                  </button>
                </form>
              </section>
            )}
          </div>
        ) : (
          <AchievementsView
            macros={macros}
            mode={mode}
            onPreviewToast={triggerXboxToast}
            onSelectMacro={(id) => {
              setSelectedId(id);
              setTab("goals");
            }}
          />
        )}
      </main>

      {/* Xbox-style Achievement Unlock Toast */}
      <XboxToast macro={toastMacro} triggerKey={toastKey} />

      {/* Create / Edit Macro Modal */}
      <MacroModal
        open={modalOpen}
        mode={mode}
        editingMacro={editingMacro}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveMacro}
      />

      {/* Floating Acrylic Bottom Navigation */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[min(320px,84%)] z-30">
        <nav className={`rounded-[28px] p-1.5 flex items-center gap-1 ${surfaceStrong}`}>
          <button
            type="button"
            onClick={() => setTab("goals")}
            className={`flex-1 py-2.5 px-4 rounded-[22px] text-xs flex items-center justify-center gap-2 transition-all ${
              tab === "goals"
                ? mode === "dark"
                  ? "font-semibold bg-white/20 text-white shadow-sm"
                  : "font-semibold bg-white/85 text-indigo-950 shadow-sm"
                : "font-medium opacity-60 hover:opacity-100"
            }`}
          >
            <Target size={16} weight={tab === "goals" ? "duotone" : "regular"} />
            Objetivos
          </button>
          <button
            type="button"
            onClick={() => setTab("achievements")}
            className={`flex-1 py-2.5 px-4 rounded-[22px] text-xs flex items-center justify-center gap-2 transition-all ${
              tab === "achievements"
                ? mode === "dark"
                  ? "font-semibold bg-white/20 text-white shadow-sm"
                  : "font-semibold bg-white/85 text-indigo-950 shadow-sm"
                : "font-medium opacity-60 hover:opacity-100"
            }`}
          >
            <Trophy size={16} weight={tab === "achievements" ? "duotone" : "regular"} />
            Conquistas
          </button>
        </nav>
      </div>
    </div>
  );
}
