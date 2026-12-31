import type { MacroObjective, RecurrencePeriod, TierKey, TierMeta } from "./types";

export const TIER_ORDER: TierKey[] = ["Platina", "Ouro", "Prata", "Bronze", "Ferro"];

export const TIERS: Record<TierKey, TierMeta> = {
  Platina: {
    key: "Platina",
    label: "Platina",
    difficulty: "Épico",
    color: "#7dd3fc",
    bg: "rgba(125, 211, 252, 0.20)",
    border: "rgba(125, 211, 252, 0.50)",
  },
  Ouro: {
    key: "Ouro",
    label: "Ouro",
    difficulty: "Difícil",
    color: "#fbbf24",
    bg: "rgba(251, 191, 36, 0.20)",
    border: "rgba(251, 191, 36, 0.50)",
  },
  Prata: {
    key: "Prata",
    label: "Prata",
    difficulty: "Médio",
    color: "#e2e8f0",
    bg: "rgba(226, 232, 240, 0.22)",
    border: "rgba(226, 232, 240, 0.50)",
  },
  Bronze: {
    key: "Bronze",
    label: "Bronze",
    difficulty: "Leve",
    color: "#fb923c",
    bg: "rgba(251, 146, 60, 0.20)",
    border: "rgba(251, 146, 60, 0.50)",
  },
  Ferro: {
    key: "Ferro",
    label: "Ferro",
    difficulty: "Simples",
    color: "#94a3b8",
    bg: "rgba(148, 163, 184, 0.22)",
    border: "rgba(148, 163, 184, 0.45)",
  },
};

export const RECURRENCE_LABELS: Record<RecurrencePeriod, string> = {
  daily: "Diário",
  weekly: "Semanal",
  monthly: "Mensal",
};

export const MACRO_COLORS = [
  "#38bdf8",
  "#a78bfa",
  "#f472b6",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#818cf8",
  "#2dd4bf",
];

export const INITIAL_MACROS: MacroObjective[] = [
  {
    id: "macro-game",
    title: "Criar Jogo",
    icon: "gamepad",
    color: "#38bdf8",
    tier: "Platina",
    hasAchievement: true,
    scheduleType: "deadline",
    dueDate: "2027-03-15",
    micros: [
      { id: "m-1", title: "Definir mecânica principal", done: true, date: "2027-01-05" },
      { id: "m-2", title: "Protótipo do personagem", done: true, date: "2027-01-12" },
      { id: "m-3", title: "Montar primeira fase jogável", done: false, date: "2027-01-28" },
      { id: "m-4", title: "Efeitos sonoros e trilha", done: false },
      { id: "m-5", title: "Build final e testes", done: false, date: "2027-03-10" },
    ],
  },
  {
    id: "macro-app",
    title: "Lançar App",
    icon: "rocket",
    color: "#a78bfa",
    tier: "Ouro",
    hasAchievement: true,
    scheduleType: "deadline",
    dueDate: "2027-02-01",
    micros: [
      { id: "m-6", title: "Aprovar conceito visual", done: true, date: "2027-01-02" },
      { id: "m-7", title: "Criar esquema em Next.js", done: true, date: "2027-01-08" },
      { id: "m-8", title: "Publicar MVP no GitHub Pages", done: false, date: "2027-01-30" },
    ],
  },
  {
    id: "macro-habit",
    title: "Constância Diária",
    icon: "flame",
    color: "#f472b6",
    tier: "Bronze",
    hasAchievement: false,
    scheduleType: "recurring",
    recurrence: "daily",
    lastResetAt: new Date().toISOString(),
    micros: [
      { id: "m-9", title: "30 min de estudo focado", done: true },
      { id: "m-10", title: "Revisar metas do dia", done: false },
    ],
  },
  {
    id: "macro-shaders",
    title: "Shaders 3D",
    icon: "code",
    color: "#34d399",
    tier: "Prata",
    hasAchievement: true,
    scheduleType: "deadline",
    dueDate: "2027-02-20",
    micros: [
      { id: "m-11", title: "Entender UV e ruído procedural", done: true },
      { id: "m-12", title: "Shader de vidro acrílico", done: false, date: "2027-01-25" },
      { id: "m-13", title: "Iluminação atmosférica", done: false },
    ],
  },
  {
    id: "macro-read",
    title: "Leitura Semanal",
    icon: "book",
    color: "#fbbf24",
    tier: "Ferro",
    hasAchievement: true,
    scheduleType: "recurring",
    recurrence: "weekly",
    lastResetAt: new Date().toISOString(),
    micros: [
      { id: "m-14", title: "Ler capítulo da semana", done: false },
      { id: "m-15", title: "Anotar principais ideias", done: false },
    ],
  },
];

export function formatShortDate(iso?: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [, m, d] = parts;
  const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const monthLabel = months[parseInt(m, 10) - 1];
  if (!monthLabel) return iso;
  return `${parseInt(d, 10)} ${monthLabel}`;
}

export function getMacroStats(macro: MacroObjective) {
  const total = macro.micros.length;
  const done = macro.micros.filter((item) => item.done).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const completed = total > 0 && done === total;
  return { total, done, pct, completed };
}

export function macroHasAchievement(macro: MacroObjective): boolean {
  return macro.hasAchievement !== false;
}

function getPeriodKey(date: Date, period: RecurrencePeriod): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  if (period === "daily") return `${y}-${m}-${d}`;
  if (period === "monthly") return `${y}-${m}`;

  // Weekly key based on Monday start of local week
  const weekStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = weekStart.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  weekStart.setDate(weekStart.getDate() + diff);
  return `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, "0")}-${String(
    weekStart.getDate()
  ).padStart(2, "0")}`;
}

/**
 * Resets all micros of recurring macros when the scheduled period has rolled over.
 */
export function applyRecurringResets(macros: MacroObjective[], now = new Date()): MacroObjective[] {
  return macros.map((macro) => {
    if (macro.scheduleType !== "recurring" || !macro.recurrence) return macro;
    if (!macro.lastResetAt) {
      return { ...macro, lastResetAt: now.toISOString() };
    }
    const lastDate = new Date(macro.lastResetAt);
    if (Number.isNaN(lastDate.getTime())) {
      return { ...macro, lastResetAt: now.toISOString() };
    }
    const currentPeriod = getPeriodKey(now, macro.recurrence);
    const lastPeriod = getPeriodKey(lastDate, macro.recurrence);
    if (currentPeriod !== lastPeriod) {
      return {
        ...macro,
        lastResetAt: now.toISOString(),
        micros: macro.micros.map((micro) => ({ ...micro, done: false })),
      };
    }
    return macro;
  });
}
