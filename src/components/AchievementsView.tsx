"use client";

import { Trophy } from "@phosphor-icons/react";
import { getMacroStats, macroHasAchievement, TIER_ORDER, TIERS } from "@/lib/data";
import { MacroIcon } from "@/lib/icons";
import type { MacroObjective, ThemeMode } from "@/lib/types";

interface AchievementsViewProps {
  macros: MacroObjective[];
  mode: ThemeMode;
  onPreviewToast: (macro: MacroObjective) => void;
  onSelectMacro: (id: string) => void;
}

export function AchievementsView({
  macros,
  mode,
  onPreviewToast,
  onSelectMacro,
}: AchievementsViewProps) {
  const achievementMacros = macros.filter(macroHasAchievement);
  const unlocked = achievementMacros.filter((m) => getMacroStats(m).completed);
  const surface = mode === "dark" ? "acrylic-dark" : "acrylic-gray";
  const surfaceStrong = mode === "dark" ? "acrylic-dark-strong" : "acrylic-gray-strong";

  const previewTarget = unlocked[0] ?? achievementMacros[0];

  return (
    <div className="px-5 space-y-4">
      <div className={`rounded-[28px] p-5 space-y-4 ${surfaceStrong}`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider opacity-60 font-medium">
              Sala de Conquistas
            </div>
            <div className="text-2xl font-semibold tabular-nums mt-0.5">
              {unlocked.length} / {achievementMacros.length}
            </div>
          </div>
          {previewTarget && (
            <button
              type="button"
              onClick={() => onPreviewToast(previewTarget)}
              className="px-3.5 py-2 rounded-full text-xs font-medium bg-white/15 border border-white/25 hover:bg-white/25 active:scale-95 transition shrink-0"
            >
              Testar animação
            </button>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5 text-center">
          {TIER_ORDER.map((tierKey) => {
            const tier = TIERS[tierKey];
            const count = unlocked.filter((m) => m.tier === tierKey).length;
            return (
              <div
                key={tierKey}
                className="rounded-2xl py-2 px-1 border"
                style={{
                  background: tier.bg,
                  borderColor: tier.border,
                }}
              >
                <div className="text-sm font-semibold tabular-nums" style={{ color: tier.color }}>
                  {count}
                </div>
                <div className="text-[10px] opacity-80 leading-tight mt-0.5">{tier.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {achievementMacros.length === 0 ? (
        <div className={`rounded-[24px] p-6 text-center text-xs opacity-70 ${surface}`}>
          Nenhum macro-objetivo possui conquista ativa ainda. Ative a opção &ldquo;Possui conquista&rdquo; ao criar ou editar um macro.
        </div>
      ) : (
        <div className="space-y-2.5">
          {achievementMacros.map((macro) => {
            const stats = getMacroStats(macro);
            const tier = TIERS[macro.tier];

            return (
              <button
                key={macro.id}
                type="button"
                onClick={() => onSelectMacro(macro.id)}
                className={`w-full text-left rounded-[24px] p-4 flex items-center gap-3.5 transition-all active:scale-[0.98] ${
                  stats.completed ? surfaceStrong : `${surface} opacity-75`
                }`}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 border"
                  style={{
                    background: tier.bg,
                    color: tier.color,
                    borderColor: tier.border,
                  }}
                >
                  {stats.completed ? (
                    <Trophy size={22} weight="fill" />
                  ) : (
                    <MacroIcon name={macro.icon} size={22} weight="regular" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold" style={{ color: tier.color }}>
                      {tier.label}
                    </span>
                    <span className="text-xs opacity-60 tabular-nums">
                      {stats.done}/{stats.total}
                    </span>
                  </div>
                  <div className="text-sm font-semibold truncate mt-0.5">{macro.title}</div>
                  <div className="text-xs opacity-60 mt-0.5">
                    Dificuldade: {tier.difficulty}
                  </div>
                </div>

                <span
                  className={`text-xs font-semibold font-mono tabular-nums shrink-0 ${
                    stats.completed ? "text-emerald-400" : "opacity-60"
                  }`}
                >
                  {stats.completed ? "✓" : `${stats.pct}%`}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
