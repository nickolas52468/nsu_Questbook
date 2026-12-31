# Arquitetura Técnica — NSU Questbook

## Stack

- **Framework:** Next.js 15 (App Router, `output: "export"`)
- **UI:** React 19 + TypeScript + Tailwind CSS 3
- **Ícones:** `@phosphor-icons/react`
- **Persistência (MVP):** `localStorage` no navegador
- **Hospedagem:** GitHub Pages via GitHub Actions

## Estrutura de Pastas

```text
nsu_Questbook/
├── .docs/                      # Documentação do projeto
│   ├── README.md
│   ├── design-system.md
│   └── architecture.md
├── .github/workflows/
│   └── deploy.yml              # Build estático e deploy no GitHub Pages
├── public/
│   └── .nojekyll               # Evita processamento Jekyll no Pages
└── src/
    ├── app/
    │   ├── globals.css         # Temas, classes acrílicas e animações
    │   ├── layout.tsx          # Metadata, viewport e fonte Inter
    │   └── page.tsx            # Entrada principal
    ├── components/
    │   ├── AchievementsView.tsx
    │   ├── MacroCircleStrip.tsx
    │   ├── MacroModal.tsx
    │   ├── QuestbookApp.tsx
    │   └── XboxToast.tsx
    └── lib/
        ├── data.ts             # Tiers, cores, dados iniciais e helpers
        ├── icons.tsx           # Registro de ícones Phosphor
        └── types.ts            # Tipagens TypeScript
```

## Modelo de Dados

```ts
interface MicroObjective {
  id: string;
  title: string;
  done: boolean;
  date?: string; // ISO YYYY-MM-DD (opcional)
}

interface MacroObjective {
  id: string;
  title: string;
  icon: MacroIconKey; // chave registrada em ICON_REGISTRY
  color: string;      // cor hex do anel e destaques
  tier: "Platina" | "Ouro" | "Prata" | "Bronze" | "Ferro";
  dueDate?: string;   // ISO YYYY-MM-DD (opcional)
  micros: MicroObjective[];
}
```

## Persistência (`localStorage`)

- `nsu_questbook_macros_v1`: lista completa de macro e micro-objetivos.
- `nsu_questbook_theme_v1`: preferência de tema (`"dark"` ou `"gray"`).
- `nsu_questbook_onboarding_done_v1`: indica se o usuário já concluiu/pulou a apresentação inicial e o tutorial de primeiro macro e micro-objetivo.

## Build e Deploy (GitHub Pages)

O arquivo `next.config.mjs` ativa `output: "export"`, `trailingSlash: true` e `basePath: "/nsu_Questbook"` em produção. A workflow `.github/workflows/deploy.yml` roda `npm run build` em cada push na branch `main` e publica o conteúdo de `./out` no GitHub Pages.
