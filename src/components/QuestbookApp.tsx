"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowsClockwise,
  CalendarBlank,
  CaretRight,
  Check,
  Info,
  Moon,
  Plus,
  Sun,
  Target,
  Trophy,
} from "@phosphor-icons/react";
import {
  applyRecurringResets,
  formatShortDate,
  getMacroStats,
  INITIAL_MACROS,
  macroHasAchievement,
  RECURRENCE_LABELS,
  TIERS,
} from "@/lib/data";
import type {
  MacroIconKey,
  MacroObjective,
  MacroScheduleType,
  MicroObjective,
  RecurrencePeriod,
  ThemeMode,
  TierKey,
} from "@/lib/types";
import { AchievementsView } from "./AchievementsView";
import { ContextActionSheet } from "./ContextActionSheet";
import { MacroModal } from "./MacroModal";
import { MacroRing } from "./MacroRing";
import { MicroModal } from "./MicroModal";
import { OnboardingCarousel } from "./OnboardingCarousel";
import { XboxToast } from "./XboxToast";

const STORAGE_KEY = "nsu_questbook_macros_v1";
const THEME_KEY = "nsu_questbook_theme_v1";
const ONBOARDING_KEY = "nsu_questbook_onboarding_done_v1";

type TabKey = "goals" | "achievements";
type TutorialStep = "intro" | "create_macro" | "create_micro" | "done";

type ContextTarget =
  | { kind: "macro"; macro: MacroObjective }
  | { kind: "micro"; macroId: string; micro: MicroObjective };

const LONG_PRESS_MS = 500;

export function QuestbookApp() {
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [tab, setTab] = useState<TabKey>("goals");
  const [macros, setMacros] = useState<MacroObjective[]>([]);
  const [activeMacroId, setActiveMacroId] = useState<string | null>(null);
  const [tutorialStep, setTutorialStep] = useState<TutorialStep>("intro");

  // Quick-add micro state
  const [microTitle, setMicroTitle] = useState("");
  const [microDate, setMicroDate] = useState("");

  // Modals
  const [macroModalOpen, setMacroModalOpen] = useState(false);
  const [editingMacro, setEditingMacro] = useState<MacroObjective | null>(null);
  const [editingMicro, setEditingMicro] = useState<{
    macroId: string;
    micro: MicroObjective;
  } | null>(null);

  // Context action sheet (right-click / long-press)
  const [contextTarget, setContextTarget] = useState<ContextTarget | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggeredRef = useRef(false);

  // Xbox Toast
  const [toastMacro, setToastMacro] = useState<MacroObjective | null>(null);
  const [toastKey, setToastKey] = useState(0);

  // Load persisted state and apply recurring resets
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "gray") {
        setMode(savedTheme);
      }

      const savedMacrosRaw = window.localStorage.getItem(STORAGE_KEY);
      const onboardingDone = window.localStorage.getItem(ONBOARDING_KEY) === "true";

      if (savedMacrosRaw) {
        const parsed = JSON.parse(savedMacrosRaw) as MacroObjective[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const refreshed = applyRecurringResets(parsed);
          setMacros(refreshed);
          setTutorialStep("done");
          return;
        }
      }

      setMacros([]);
      setTutorialStep(onboardingDone ? "done" : "intro");
    } catch {
      setMacros([]);
      setTutorialStep("intro");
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

  // Persist onboarding completion
  useEffect(() => {
    if (!hydrated) return;
    if (tutorialStep === "done") {
      try {
        window.localStorage.setItem(ONBOARDING_KEY, "true");
      } catch {
        // Ignore quota errors
      }
    }
  }, [tutorialStep, hydrated]);

  function clearLongPress() {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }

  function startLongPress(target: ContextTarget) {
    clearLongPress();
    longPressTriggeredRef.current = false;
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      setContextTarget(target);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(15);
      }
    }, LONG_PRESS_MS);
  }

  function consumeLongPressClick(): boolean {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return true;
    }
    return false;
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-indigo-theme flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-white/20 border-t-sky-300 animate-spin" />
      </div>
    );
  }

  if (tutorialStep === "intro") {
    return (
      <OnboardingCarousel
        mode={mode}
        onToggleMode={() => setMode((prev) => (prev === "dark" ? "gray" : "dark"))}
        onFinish={() => setTutorialStep("create_macro")}
        onSkipAll={() => setTutorialStep("done")}
      />
    );
  }

  const activeMacro = activeMacroId ? macros.find((m) => m.id === activeMacroId) ?? null : null;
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
        if (!wasDone && isNowDone && macroHasAchievement(updated)) {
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

  function handleSaveMicro(payload: { id: string; title: string; date?: string }) {
    if (!editingMicro) return;
    setMacros((prev) =>
      prev.map((m) =>
        m.id === editingMicro.macroId
          ? {
              ...m,
              micros: m.micros.map((item) =>
                item.id === payload.id
                  ? { ...item, title: payload.title, date: payload.date }
                  : item
              ),
            }
          : m
      )
    );
  }

  function handleAddMicro(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMacro) return;
    const trimmed = microTitle.trim();
    if (!trimmed) return;

    const newMicro: MicroObjective = {
      id: `micro-${Date.now()}`,
      title: trimmed,
      done: false,
      date: microDate || undefined,
    };

    setMacros((prev) =>
      prev.map((m) =>
        m.id === activeMacro.id ? { ...m, micros: [...m.micros, newMicro] } : m
      )
    );
    setMicroTitle("");
    setMicroDate("");

    if (tutorialStep === "create_micro") {
      setTutorialStep("done");
    }
  }

  function handleSaveMacro(payload: {
    id?: string;
    title: string;
    icon: MacroIconKey;
    color: string;
    tier: TierKey;
    hasAchievement: boolean;
    scheduleType: MacroScheduleType;
    dueDate?: string;
    recurrence?: RecurrencePeriod;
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
                hasAchievement: payload.hasAchievement,
                scheduleType: payload.scheduleType,
                dueDate: payload.dueDate,
                recurrence: payload.recurrence,
                lastResetAt:
                  payload.scheduleType === "recurring"
                    ? m.lastResetAt ?? new Date().toISOString()
                    : undefined,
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
      hasAchievement: payload.hasAchievement,
      scheduleType: payload.scheduleType,
      dueDate: payload.dueDate,
      recurrence: payload.recurrence,
      lastResetAt: payload.scheduleType === "recurring" ? new Date().toISOString() : undefined,
      micros: [],
    };

    setMacros((prev) => [...prev, newMacro]);
    setTab("goals");

    if (tutorialStep === "create_macro") {
      setActiveMacroId(newId);
      setTutorialStep("create_micro");
    }
  }

  function handleDeleteMacro(macroId: string) {
    setMacros((prev) => prev.filter((m) => m.id !== macroId));
    if (activeMacroId === macroId) {
      setActiveMacroId(null);
    }
  }

  function handleLoadExamples() {
    setMacros(applyRecurringResets(INITIAL_MACROS));
    setActiveMacroId(null);
    setTutorialStep("done");
  }

  function renderScheduleBadge(macro: MacroObjective) {
    if (macro.scheduleType === "recurring" && macro.recurrence) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/10 opacity-80">
          <ArrowsClockwise size={11} weight="bold" />
          {RECURRENCE_LABELS[macro.recurrence]}
        </span>
      );
    }
    if (macro.dueDate) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/10 opacity-75">
          <CalendarBlank size={11} />
          {formatShortDate(macro.dueDate)}
        </span>
      );
    }
    return null;
  }

  const activeStats = activeMacro ? getMacroStats(activeMacro) : null;
  const activeTier = activeMacro ? TIERS[activeMacro.tier] : null;
  const showDetail = tab === "goals" && activeMacro !== null;

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        mode === "dark" ? "bg-indigo-theme" : "bg-gray80-theme"
      }`}
    >
      <main className="mx-auto w-full max-w-[460px] min-h-screen relative pb-28 pt-6 flex flex-col gap-5">
        {/* Header */}
        <header className="flex items-center justify-between px-5 gap-3">
          {showDetail ? (
            <button
              type="button"
              onClick={() => setActiveMacroId(null)}
              className={`h-10 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-medium transition active:scale-95 ${surface}`}
            >
              <ArrowLeft size={16} weight="bold" />
              Voltar
            </button>
          ) : (
            <div>
              <h1 className="text-2xl font-semibold tracking-tight leading-none">Questbook</h1>
              <p className="text-xs opacity-65 mt-1 tabular-nums">
                {macros.length === 0
                  ? "Nenhum macro-objetivo ainda"
                  : `${macros.length} macro-objetivo${macros.length > 1 ? "s" : ""}`}
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {!showDetail && (
              <button
                type="button"
                onClick={() => setTutorialStep("intro")}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition active:scale-95 ${surface}`}
                title="Ver apresentação e tutorial"
                aria-label="Ver apresentação e tutorial"
              >
                <Info size={18} weight="duotone" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMode((prev) => (prev === "dark" ? "gray" : "dark"))}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition active:scale-95 ${surface}`}
              title={mode === "dark" ? "Mudar para Cinza 80%" : "Mudar para Azul Índigo"}
              aria-label="Alternar tema"
            >
              {mode === "dark" ? <Sun size={18} weight="duotone" /> : <Moon size={18} weight="duotone" />}
            </button>
            {!showDetail && (
              <button
                type="button"
                onClick={() => {
                  setEditingMacro(null);
                  setModalOpenWithMacro();
                }}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition active:scale-95 ${surface} ${
                  tutorialStep === "create_macro" ? "coach-highlight" : ""
                }`}
                title="Novo macro-objetivo"
                aria-label="Novo macro-objetivo"
              >
                <Plus size={18} weight="bold" />
              </button>
            )}
          </div>
        </header>

        {/* Guided Tutorial Banners */}
        {tutorialStep === "create_macro" && tab === "goals" && !showDetail && (
          <section className="px-5">
            <div className={`rounded-[24px] p-4 space-y-2.5 border border-sky-400/50 ${surfaceStrong}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-sky-400">
                  Tutorial • Passo 1 de 2
                </span>
                <button
                  type="button"
                  onClick={() => setTutorialStep("done")}
                  className="text-xs opacity-60 hover:opacity-100 transition"
                >
                  Pular
                </button>
              </div>
              <p className="text-sm font-medium leading-snug">
                Crie seu primeiro <strong>macro-objetivo</strong> (com data final ou recorrente, e conquista opcional).
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingMacro(null);
                  setMacroModalOpen(true);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition active:scale-95 ${
                  mode === "dark" ? "bg-white text-indigo-950" : "bg-indigo-950 text-white"
                }`}
              >
                <Plus size={14} weight="bold" />
                Criar macro-objetivo
              </button>
            </div>
          </section>
        )}

        {tutorialStep === "create_micro" && showDetail && (
          <section className="px-5">
            <div className={`rounded-[24px] p-4 space-y-1.5 border border-sky-400/50 ${surfaceStrong}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-sky-400">
                  Tutorial • Passo 2 de 2
                </span>
                <button
                  type="button"
                  onClick={() => setTutorialStep("done")}
                  className="text-xs opacity-60 hover:opacity-100 transition"
                >
                  Pular
                </button>
              </div>
              <p className="text-sm font-medium leading-snug">
                Adicione um <strong>micro-objetivo</strong> abaixo. Dica: segure ou clique com o botão direito em qualquer item para editar ou apagar.
              </p>
            </div>
          </section>
        )}

        {tab === "goals" ? (
          showDetail && activeMacro && activeStats && activeTier ? (
            /* Macro Detail Page with Micro-objectives */
            <div className="px-5 space-y-5">
              {/* Macro Summary Card (also supports right-click / long-press to edit/delete) */}
              <section
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextTarget({ kind: "macro", macro: activeMacro });
                }}
                onTouchStart={() => startLongPress({ kind: "macro", macro: activeMacro })}
                onTouchEnd={clearLongPress}
                onTouchMove={clearLongPress}
                onTouchCancel={clearLongPress}
                className={`rounded-[28px] p-5 relative overflow-hidden space-y-4 select-none ${surfaceStrong}`}
              >
                <div
                  className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl pointer-events-none"
                  style={{ background: `${activeMacro.color}36` }}
                />
                <div className="relative z-10 flex items-center gap-4">
                  <MacroRing
                    icon={activeMacro.icon}
                    color={activeMacro.color}
                    pct={activeStats.pct}
                    mode={mode}
                    size={72}
                    completedBadgeColor={
                      activeStats.completed && macroHasAchievement(activeMacro)
                        ? activeTier.color
                        : undefined
                    }
                  />

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {macroHasAchievement(activeMacro) && (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border"
                          style={{
                            color: activeTier.color,
                            background: activeTier.bg,
                            borderColor: activeTier.border,
                          }}
                        >
                          <Trophy size={11} weight="fill" />
                          {activeTier.label}
                        </span>
                      )}
                      {renderScheduleBadge(activeMacro)}
                    </div>
                    <h2 className="text-xl font-semibold leading-tight truncate">
                      {activeMacro.title}
                    </h2>
                    <div className="text-xs opacity-65 tabular-nums">
                      {activeStats.done} de {activeStats.total} concluído{activeStats.done === 1 ? "" : "s"} • {activeStats.pct}%
                    </div>
                  </div>
                </div>
              </section>

              {/* Micro-objectives list */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider opacity-60 font-medium">
                    Micro-objetivos
                  </span>
                  <span className="text-[11px] opacity-50">
                    Toque longo / clique direito para opções
                  </span>
                </div>

                <div className="space-y-2.5">
                  {activeMacro.micros.length === 0 ? (
                    <div className={`rounded-[22px] p-5 text-center text-xs opacity-70 ${surface}`}>
                      Nenhum micro-objetivo ainda. Adicione o primeiro passo abaixo.
                    </div>
                  ) : (
                    activeMacro.micros.map((micro) => (
                      <div
                        key={micro.id}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setContextTarget({
                            kind: "micro",
                            macroId: activeMacro.id,
                            micro,
                          });
                        }}
                        onTouchStart={() =>
                          startLongPress({
                            kind: "micro",
                            macroId: activeMacro.id,
                            micro,
                          })
                        }
                        onTouchEnd={clearLongPress}
                        onTouchMove={clearLongPress}
                        onTouchCancel={clearLongPress}
                        onClick={() => {
                          if (consumeLongPressClick()) return;
                          handleToggleMicro(activeMacro.id, micro.id);
                        }}
                        className={`rounded-[22px] p-3.5 flex items-center gap-3 transition-all cursor-pointer select-none active:scale-[0.99] ${surface}`}
                      >
                        <div
                          className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all"
                          style={
                            micro.done
                              ? {
                                  background: activeMacro.color,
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
                                      ? "rgba(51,51,51,0.20)"
                                      : "rgba(204,204,204,0.20)",
                                }
                          }
                        >
                          {micro.done && <Check size={12} weight="bold" />}
                        </div>

                        <span
                          className={`flex-1 min-w-0 text-sm leading-snug ${
                            micro.done ? "line-through opacity-50" : "font-medium"
                          }`}
                        >
                          {micro.title}
                        </span>

                        {micro.date && (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/10 opacity-75 shrink-0">
                            <CalendarBlank size={11} />
                            {formatShortDate(micro.date)}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Quick-add micro-objective form */}
                <form
                  onSubmit={handleAddMicro}
                  className={`rounded-[24px] p-2.5 pl-4 flex items-center gap-2 ${surface} ${
                    tutorialStep === "create_micro" ? "coach-highlight" : ""
                  }`}
                >
                  <input
                    type="text"
                    value={microTitle}
                    onChange={(e) => setMicroTitle(e.target.value)}
                    placeholder="Adicionar micro-objetivo..."
                    className="flex-1 min-w-0 bg-transparent text-xs outline-none placeholder:opacity-55"
                    autoFocus={tutorialStep === "create_micro"}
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
            </div>
          ) : (
            /* Vertical Scroll List of Macro Cards */
            <div className="px-5 space-y-3">
              {macros.length === 0 ? (
                <div className={`rounded-[28px] p-6 text-center space-y-4 ${surfaceStrong}`}>
                  <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center bg-sky-400/15 text-sky-300 border border-sky-400/35">
                    <Target size={32} weight="duotone" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold">Comece seu primeiro objetivo</h2>
                    <p className="text-xs opacity-70 leading-relaxed">
                      Tudo que você criar aqui fica salvo localmente no seu dispositivo.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMacro(null);
                        setMacroModalOpen(true);
                      }}
                      className={`w-full py-3 rounded-full text-sm font-semibold active:scale-[0.98] transition ${
                        mode === "dark" ? "bg-white text-indigo-950" : "bg-indigo-950 text-white"
                      }`}
                    >
                      Criar meu primeiro macro
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadExamples}
                      className="text-xs opacity-60 hover:opacity-100 py-1.5 transition"
                    >
                      Ou carregar dados de exemplo
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs uppercase tracking-wider opacity-60 font-medium">
                      Seus Macros
                    </span>
                    <span className="text-[11px] opacity-50">
                      Toque longo / clique direito
                    </span>
                  </div>

                  {macros.map((macro) => {
                    const stats = getMacroStats(macro);
                    const tier = TIERS[macro.tier];
                    const withAchievement = macroHasAchievement(macro);

                    return (
                      <button
                        key={macro.id}
                        type="button"
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setContextTarget({ kind: "macro", macro });
                        }}
                        onTouchStart={() => startLongPress({ kind: "macro", macro })}
                        onTouchEnd={clearLongPress}
                        onTouchMove={clearLongPress}
                        onTouchCancel={clearLongPress}
                        onClick={() => {
                          if (consumeLongPressClick()) return;
                          setActiveMacroId(macro.id);
                        }}
                        className={`w-full text-left rounded-[26px] p-4 flex items-center gap-4 transition-all active:scale-[0.98] select-none ${surface}`}
                      >
                        {/* Left: Circular fill + Phosphor icon */}
                        <MacroRing
                          icon={macro.icon}
                          color={macro.color}
                          pct={stats.pct}
                          mode={mode}
                          size={64}
                          completedBadgeColor={
                            stats.completed && withAchievement ? tier.color : undefined
                          }
                        />

                        {/* Right: Title & Metadata */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-base font-semibold leading-tight truncate">
                            {macro.title}
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {withAchievement && (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border"
                                style={{
                                  color: tier.color,
                                  background: tier.bg,
                                  borderColor: tier.border,
                                }}
                              >
                                <Trophy size={10} weight="fill" />
                                {tier.label}
                              </span>
                            )}
                            {renderScheduleBadge(macro)}
                          </div>
                          <div className="text-xs opacity-60 tabular-nums">
                            {stats.done}/{stats.total} micro-objetivo{stats.total === 1 ? "" : "s"}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className="text-sm font-semibold font-mono tabular-nums"
                            style={{ color: macro.color }}
                          >
                            {stats.pct}%
                          </span>
                          <CaretRight size={15} className="opacity-45" />
                        </div>
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          )
        ) : (
          <AchievementsView
            macros={macros}
            mode={mode}
            onPreviewToast={triggerXboxToast}
            onSelectMacro={(id) => {
              setActiveMacroId(id);
              setTab("goals");
            }}
          />
        )}
      </main>

      {/* Xbox-style Achievement Unlock Toast */}
      <XboxToast macro={toastMacro} triggerKey={toastKey} />

      {/* Right-click / Long-press Context Menu */}
      <ContextActionSheet
        open={contextTarget !== null}
        title={
          contextTarget?.kind === "macro"
            ? contextTarget.macro.title
            : contextTarget?.micro.title ?? ""
        }
        subtitle={
          contextTarget?.kind === "macro" ? "Macro-objetivo" : "Micro-objetivo"
        }
        mode={mode}
        onClose={() => setContextTarget(null)}
        onEdit={() => {
          if (!contextTarget) return;
          if (contextTarget.kind === "macro") {
            setEditingMacro(contextTarget.macro);
            setMacroModalOpen(true);
          } else {
            setEditingMicro({
              macroId: contextTarget.macroId,
              micro: contextTarget.micro,
            });
          }
        }}
        onDelete={() => {
          if (!contextTarget) return;
          if (contextTarget.kind === "macro") {
            handleDeleteMacro(contextTarget.macro.id);
          } else {
            handleDeleteMicro(contextTarget.macroId, contextTarget.micro.id);
          }
        }}
      />

      {/* Create / Edit Macro Modal */}
      <MacroModal
        open={macroModalOpen}
        mode={mode}
        editingMacro={editingMacro}
        onClose={() => setMacroModalOpen(false)}
        onSave={handleSaveMacro}
      />

      {/* Edit Micro Modal */}
      <MicroModal
        open={editingMicro !== null}
        mode={mode}
        micro={editingMicro?.micro ?? null}
        onClose={() => setEditingMicro(null)}
        onSave={handleSaveMicro}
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

  function setModalOpenWithMacro() {
    setMacroModalOpen(true);
  }
}
