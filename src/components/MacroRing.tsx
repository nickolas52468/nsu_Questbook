"use client";

import { Check } from "@phosphor-icons/react";
import { MacroIcon } from "@/lib/icons";
import type { MacroIconKey, ThemeMode } from "@/lib/types";

interface MacroRingProps {
  icon: MacroIconKey;
  color: string;
  pct: number;
  mode: ThemeMode;
  size?: number;
  completedBadgeColor?: string;
}

export function MacroRing({
  icon,
  color,
  pct,
  mode,
  size = 64,
  completedBadgeColor,
}: MacroRingProps) {
  const stroke = size >= 70 ? 5 : 4.5;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, pct)) / 100);
  const innerSize = size - stroke * 2 - 6;

  const trackColor = mode === "dark" ? "rgba(255,255,255,0.14)" : "rgba(20,24,43,0.12)";
  const innerBg = mode === "dark" ? "rgba(51, 51, 51, 0.20)" : "rgba(204, 204, 204, 0.20)";

  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{ width: size, height: size }}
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
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>

      <div
        className="rounded-full flex items-center justify-center border backdrop-blur-[32px]"
        style={{
          width: innerSize,
          height: innerSize,
          background: innerBg,
          color,
          borderColor: `${color}55`,
        }}
      >
        <MacroIcon name={icon} size={Math.round(innerSize * 0.5)} weight="duotone" />
      </div>

      {completedBadgeColor && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center shadow-md border"
          style={{
            background: completedBadgeColor,
            color: "#0f172a",
            borderColor: "rgba(255,255,255,0.85)",
          }}
        >
          <Check size={11} weight="bold" />
        </span>
      )}
    </div>
  );
}
