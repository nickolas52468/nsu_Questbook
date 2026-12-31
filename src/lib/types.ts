export type ThemeMode = "dark" | "gray";

export type ThemePreference = "auto" | "dark" | "gray";

export type TierKey = "Platina" | "Ouro" | "Prata" | "Bronze" | "Ferro";

export type MacroScheduleType = "deadline" | "recurring";

export type RecurrencePeriod = "daily" | "weekly" | "monthly";

export type MacroIconKey =
  | "gamepad"
  | "rocket"
  | "flame"
  | "code"
  | "book"
  | "music"
  | "barbell"
  | "palette"
  | "camera"
  | "globe"
  | "heart"
  | "compass";

export interface MicroObjective {
  id: string;
  title: string;
  done: boolean;
  date?: string;
}

export interface MacroObjective {
  id: string;
  title: string;
  icon: MacroIconKey;
  color: string;
  tier: TierKey;
  hasAchievement?: boolean;
  scheduleType?: MacroScheduleType;
  dueDate?: string;
  recurrence?: RecurrencePeriod;
  lastResetAt?: string;
  micros: MicroObjective[];
}

export interface TierMeta {
  key: TierKey;
  label: string;
  difficulty: string;
  color: string;
  bg: string;
  border: string;
}
