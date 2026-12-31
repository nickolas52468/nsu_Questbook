# Design System — NSU Questbook

Inspirado na minimalidade espacial da interface do **PS5** combinada com gradientes atmosféricos suaves que remetem ao **GTA VI**, sempre priorizando conforto mobile-first.

## 1. Modos de Cor

### Modo Escuro — Azul Índigo
- Base em gradiente linear: `#0b0e2d` → `#121647` → `#090b24`
- Orbes atmosféricos suaves em índigo (`#6366f1`), sky (`#38bdf8`) e magenta (`#ec4899`) para dar profundidade sob o acrílico.
- Texto principal: `#f4f6ff`

### Modo Claro — Cinza Claro (`#e2e2e2`)
- Base em gradiente linear: `#eaeaea` → `#e2e2e2` → `#dadada`
- Orbes suaves em branco, lavanda e rosa translúcido.
- Texto principal: `#14182b`

## 2. Efeito Acrílico (Glassmorphism)

| Token | Modo Escuro (Índigo) | Modo Claro (Cinza 80%) |
| --- | --- | --- |
| Surface | `rgba(51, 51, 51, 0.20)` (cinza 20%, alfa 20%) | `rgba(204, 204, 204, 0.20)` (cinza 80%, alfa 20%) |
| Surface Strong | `rgba(51, 51, 51, 0.20)` | `rgba(204, 204, 204, 0.20)` |
| Blur | `blur(32px–38px) saturate(160–180%)` | `blur(32px–38px) saturate(150–170%)` |
| Borda | `1px solid rgba(255,255,255,0.14–0.20)` | `1px solid rgba(255,255,255,0.58–0.74)` |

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
