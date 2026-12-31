"use client";

import {
  Barbell,
  BookOpen,
  Camera,
  Code,
  Compass,
  Flame,
  GameController,
  Globe,
  Heart,
  MusicNotes,
  Palette,
  RocketLaunch,
  type Icon,
} from "@phosphor-icons/react";
import type { MacroIconKey } from "./types";

export const ICON_REGISTRY: Record<MacroIconKey, { label: string; Component: Icon }> = {
  gamepad: { label: "Jogo", Component: GameController },
  rocket: { label: "Projeto", Component: RocketLaunch },
  flame: { label: "Hábito", Component: Flame },
  code: { label: "Código", Component: Code },
  book: { label: "Estudo", Component: BookOpen },
  music: { label: "Música", Component: MusicNotes },
  barbell: { label: "Treino", Component: Barbell },
  palette: { label: "Arte", Component: Palette },
  camera: { label: "Foto", Component: Camera },
  globe: { label: "Viagem", Component: Globe },
  heart: { label: "Saúde", Component: Heart },
  compass: { label: "Explorar", Component: Compass },
};

export const ICON_KEYS = Object.keys(ICON_REGISTRY) as MacroIconKey[];

export function MacroIcon({
  name,
  size = 28,
  weight = "regular",
  className = "",
}: {
  name: MacroIconKey;
  size?: number;
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  className?: string;
}) {
  const IconComp = ICON_REGISTRY[name]?.Component ?? Compass;
  return <IconComp size={size} weight={weight} className={className} />;
}
