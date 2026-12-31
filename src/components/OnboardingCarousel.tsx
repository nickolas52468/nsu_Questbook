"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  DeviceMobile,
  Moon,
  Sun,
  Target,
  Trophy,
} from "@phosphor-icons/react";
import type { ThemeMode } from "@/lib/types";

interface OnboardingCarouselProps {
  mode: ThemeMode;
  onToggleMode: () => void;
  onFinish: () => void;
  onSkipAll: () => void;
}

const SLIDES = [
  {
    key: "welcome",
    badge: "Bem-vindo",
    title: "Seus objetivos em cards minimalistas",
    description:
      "Cada macro-objetivo aparece em um card com anel circular de progresso horário e ícone Phosphor. Toque para abrir seus micro-objetivos e segure ou clique direito para editar ou apagar.",
    color: "#38bdf8",
    Icon: Target,
    highlights: ["Com data final ou recorrente (diário/semanal/mensal)", "Conquista opcional por macro-objetivo"],
  },
  {
    key: "micros",
    badge: "Sem XP artificial",
    title: "Divida o macro em micro-objetivos",
    description:
      "Cada grande objetivo (como criar um jogo) é composto por passos reais e opcionais com data. Sem pontos ou níveis inventados — só seu progresso de verdade.",
    color: "#a78bfa",
    Icon: CheckCircle,
    highlights: ["Datas opcionais de conclusão", "Acompanhamento limpo (ex: 2/5 e %)"],
  },
  {
    key: "trophies",
    badge: "Conquistas",
    title: "5 níveis de troféu estilo Xbox",
    description:
      "Defina a dificuldade do macro entre Platina, Ouro, Prata, Bronze e Ferro. Ao concluir todos os micro-objetivos, uma animação de conquista celebra o marco.",
    color: "#fbbf24",
    Icon: Trophy,
    highlights: ["Platina • Ouro • Prata • Bronze • Ferro", "Animação de pílula expansível"],
  },
  {
    key: "local",
    badge: "Privado & Local",
    title: "Tudo salvo no seu dispositivo",
    description:
      "Seus objetivos, progresso e tema ficam gravados no armazenamento local do navegador. Agora vamos criar seu primeiro macro e micro-objetivo em dois passos.",
    color: "#34d399",
    Icon: DeviceMobile,
    highlights: ["Funciona offline após carregar", "Nenhum dado sai do seu aparelho"],
  },
];

export function OnboardingCarousel({
  mode,
  onToggleMode,
  onFinish,
  onSkipAll,
}: OnboardingCarouselProps) {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;
  const IconComp = slide.Icon;

  const surface = mode === "dark" ? "acrylic-dark" : "acrylic-gray";
  const surfaceStrong = mode === "dark" ? "acrylic-dark-strong" : "acrylic-gray-strong";
  const primaryBtn =
    mode === "dark" ? "bg-white text-indigo-950" : "bg-indigo-950 text-white";

  return (
    <div
      className={`min-h-screen flex flex-col justify-between transition-colors duration-500 ${
        mode === "dark" ? "bg-indigo-theme" : "bg-gray80-theme"
      }`}
    >
      <div className="mx-auto w-full max-w-[460px] flex-1 flex flex-col px-5 pt-6 pb-8">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold tracking-tight opacity-90">NSU Questbook</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMode}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition active:scale-95 ${surface}`}
              title={mode === "dark" ? "Mudar para Cinza 80%" : "Mudar para Azul Índigo"}
              aria-label="Alternar tema"
            >
              {mode === "dark" ? <Sun size={16} weight="duotone" /> : <Moon size={16} weight="duotone" />}
            </button>
            <button
              type="button"
              onClick={onSkipAll}
              className="px-3 py-1.5 rounded-full text-xs font-medium opacity-70 hover:opacity-100 transition"
            >
              Pular
            </button>
          </div>
        </div>

        {/* Main Slide Card */}
        <div className="flex-1 flex flex-col justify-center py-8">
          <div
            key={slide.key}
            className={`rounded-[32px] p-6 relative overflow-hidden space-y-6 ${surfaceStrong}`}
          >
            {/* Ambient orb matching slide color */}
            <div
              className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-45"
              style={{ background: slide.color }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span
                className="px-3 py-1 rounded-full text-xs font-medium border"
                style={{
                  color: slide.color,
                  background: `${slide.color}1f`,
                  borderColor: `${slide.color}4d`,
                }}
              >
                {slide.badge}
              </span>
              <span className="text-xs font-mono opacity-60 tabular-nums">
                {index + 1} / {SLIDES.length}
              </span>
            </div>

            {/* Hero circular icon preview */}
            <div className="relative z-10 flex justify-center py-2">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center border-2"
                style={{
                  color: slide.color,
                  borderColor: `${slide.color}88`,
                  background: `${slide.color}18`,
                  boxShadow: `0 0 36px ${slide.color}38`,
                }}
              >
                <IconComp size={42} weight="duotone" />
              </div>
            </div>

            <div className="relative z-10 space-y-2.5 text-center">
              <h1 className="text-2xl font-semibold tracking-tight leading-tight">
                {slide.title}
              </h1>
              <p className="text-sm opacity-75 leading-relaxed">{slide.description}</p>
            </div>

            <div className="relative z-10 space-y-2 pt-1">
              {slide.highlights.map((item) => (
                <div
                  key={item}
                  className={`rounded-2xl px-4 py-2.5 text-xs font-medium flex items-center gap-2.5 ${surface}`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: slide.color }}
                  />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dots & Navigation */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            {SLIDES.map((item, i) => {
              const active = i === index;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ir para slide ${i + 1}`}
                  className="h-2 rounded-full transition-all duration-300"
                  style={{
                    width: active ? "28px" : "8px",
                    background: active ? slide.color : "rgba(148, 163, 184, 0.35)",
                  }}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {index > 0 ? (
              <button
                type="button"
                onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition active:scale-95 ${surface}`}
                aria-label="Slide anterior"
              >
                <ArrowLeft size={18} weight="bold" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  onFinish();
                } else {
                  setIndex((prev) => Math.min(SLIDES.length - 1, prev + 1));
                }
              }}
              className={`flex-1 h-12 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98] shadow-lg ${primaryBtn}`}
            >
              {isLast ? "Começar tutorial" : "Continuar"}
              <ArrowRight size={16} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
