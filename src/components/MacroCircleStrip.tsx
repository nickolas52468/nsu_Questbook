"use client";

import { Check, Plus } from "@phosphor-icons/react";
import { getMacroStats, TIERS } from "@/lib/data";
import { MacroIcon } from "@/lib/icons";
import type { MacroObjective, ThemeMode } from "@/lib/types";

interface MacroCircleStripProps {
  macros: MacroObjective[];
  selectedId: string;
  mode: ThemeMode;
  highlightAdd?: boolean;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
}

export function MacroCircleStrip({
  macros,
  selectedId,
  mode,
  highlightAdd = false,
  onSelect,
  onCreateNew,
}: MacroCircleStripProps) {
  const size = 88;
  const stroke = 5;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;

  const trackColor = mode === "dark" ? "rgba(255,255,255,0.14)" : "rgba(20,24,43,0.12)";
  const innerBg = mode === "dark" ? "rgba(51, 51, 51, 0.20)" : "rgba(204, 204, 204, 0.20)";
  const addBorder = mode === "dark" ? "rgba(255,255,255,0.24)" : "rgba(20,24,43,0.20)";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-5">
        <span className="text-xs uppercase tracking-wider opacity-60 font-medium">Macros</span>
        <span className="text-xs opacity-50">Deslize →</span>
      </div>
      <div className="flex items-start gap-4 overflow-x-auto no-scrollbar px-5 py-1.5 snap-x">
        {macros.map((macro) => {
          const stats = getMacroStats(macro);
          const dashOffset = circumference * (1 - stats.pct / 100);
          const isSelected = macro.id === selectedId;
          const tier = TIERS[macro.tier];

          return (
            <button
              key={macro.id}
              type="button"
              onClick={() => onSelect(macro.id)}
              className="flex flex-col items-center gap-2 shrink-0 w-[88px] snap-start transition-transform active:scale-95 focus:outline-none"
              aria-pressed={isSelected}
            >
              <div
                className="relative w-[88px] h-[88px] flex items-center justify-center rounded-full transition-shadow duration-300"
                style={isSelected ? { boxShadow: `0 0 26px ${macro.color}48` } : undefined}
              >
                <svg width={size} height={size} className="absolute inset-0">
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={trackColor}
                    strokeWidth={stroke}
                  />
                  <circle
                    className="progress-ring-circle"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={macro.color}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                </svg>

                <div
                  className="w-[70px] h-[70px] rounded-full flex items-center justify-center border backdrop-blur-md transition-all"
                  style={{
                    background: innerBg,
                    color: macro.color,
                    borderColor: isSelected ? macro.color : "rgba(255,255,255,0.18)",
                  }}
                >
                  <MacroIcon name={macro.icon} size={30} weight={isSelected ? "duotone" : "regular"} />
                </div>

                {stats.completed && (
                  <span
                    className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-md border"
                    style={{
                      background: tier.color,
                      color: "#0f172a",
                      borderColor: "rgba(255,255,255,0.85)",
                    }}
                    title={`Conquista ${tier.label} desbloqueada`}
                  >
                    <Check size={13} weight="bold" />
                  </span>
                )}
              </div>

              <span
                className={`text-xs leading-tight text-center truncate w-full ${
                  isSelected ? "font-semibold opacity-100" : "opacity-70"
                }`}
              >
                {macro.title}
              </span>
            </button>
          );
        })}

        {/* Add new macro button */}
        <button
          type="button"
          onClick={onCreateNew}
          className="flex flex-col items-center gap-2 shrink-0 w-[88px] snap-start transition-transform active:scale-95 focus:outline-none"
        >
          <div
            className={`w-[88px] h-[88px] rounded-full flex items-center justify-center border backdrop-blur-[32px] transition hover:opacity-100 ${
              highlightAdd ? "coach-highlight border-solid opacity-100" : "border-dashed opacity-75"
            }`}
            style={{ background: innerBg, borderColor: addBorder }}
          >
            <Plus size={28} weight="regular" />
          </div>
          <span className="text-xs leading-tight text-center opacity-65">Novo</span>
        </button>
      </div>
    </div>
  );
}
