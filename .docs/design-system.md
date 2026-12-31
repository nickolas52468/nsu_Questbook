# Design System — NSU Questbook

Inspirado na minimalidade espacial da interface do **PS5** combinada com gradientes atmosféricos suaves que remetem ao **GTA VI**, sempre priorizando conforto mobile-first.

## 1. Modos de Cor

### Modo Escuro — Azul Índigo
- Base em gradiente linear: `#0b0e2d` → `#121647` → `#090b24`
- Orbes atmosféricos suaves em índigo (`#6366f1`), sky (`#38bdf8`) e magenta (`#ec4899`) para dar profundidade sob o acrílico.
- Texto principal: `#f4f6ff`

### Modo Claro — Cinza 80%
- Base em gradiente linear: `#d6d8de` → `#ccced6` → `#c3c6cf`
- Orbes suaves em branco, lavanda e rosa translúcido.
- Texto principal: `#14182b`

## 2. Efeito Acrílico (Glassmorphism)

| Token | Modo Escuro (Índigo) | Modo Claro (Cinza 80%) |
| --- | --- | --- |
| Surface | `rgba(24, 28, 72, 0.50)` | `rgba(255, 255, 255, 0.38)` |
| Surface Strong | `rgba(18, 21, 58, 0.76)` | `rgba(255, 255, 255, 0.60)` |
| Blur | `blur(24px–28px) saturate(160–180%)` | `blur(24px–28px) saturate(150–170%)` |
| Borda | `1px solid rgba(255,255,255,0.14–0.18)` | `1px solid rgba(255,255,255,0.64–0.82)` |

## 3. Geometria e Tipografia

- **Fonte:** `Inter` (via `next/font/google`)
- **Raios de borda:** `22px` (micros), `24px` (cards menores), `28px` (cards principais e dock), `9999px` (círculos, pills e botões)
- **Números:** `tabular-nums` para evitar deslocamentos ao atualizar porcentagens e contadores.

## 4. Círculos de Macro-objetivos

- Dimensão: `88px × 88px` com scroll horizontal suave (`snap-x`).
- Ícone interno: `@phosphor-icons/react` (`30px`, `duotone` quando selecionado, `regular` caso contrário).
- Anel externo: SVG circular com `transform: rotate(-90deg)` e transição de `stroke-dashoffset` no sentido horário na cor escolhida para o macro.

## 5. Paleta das Conquistas

| Nível | Cor |
| --- | --- |
| Platina | `#7dd3fc` |
| Ouro | `#fbbf24` |
| Prata | `#e2e8f0` |
| Bronze | `#fb923c` |
| Ferro | `#94a3b8` |

## 6. Animação de Conquista (estilo Xbox)

Duração total: `4.2s`.
1. Surge na base central como um orbe circular (`56px`) com pulso luminoso.
2. Expande horizontalmente (`max-width: 56px → 340px`) revelando categoria e nome do macro.
3. Permanece legível e recolhe suavemente de volta ao centro antes de desaparecer.
