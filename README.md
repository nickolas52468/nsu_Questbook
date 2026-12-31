# NSU Questbook

App **mobile-first** em **Next.js** para acompanhar objetivos e conquistas com visual minimalista e efeito acrílico (*glassmorphism*) inspirado na interface do **PS5** e do **GTA VI**.

🌐 **Demo (GitHub Pages):** https://nickolas52468.github.io/nsu_Questbook/

## Resumo do Projeto

- **Macro-objetivos em cards verticais:** anel de progresso circular preenchendo no sentido horário (*clockwise*) com ícone **Phosphor** à esquerda e título/status à direita. Ao tocar no card, abre a tela dedicada com os micro-objetivos.
- **Data final ou recorrente:** cada macro pode ter prazo opcional ou resetar automaticamente todas as suas micros no período programado (**diário, semanal ou mensal**).
- **Editar e apagar por menu contextual:** clique direito (desktop) ou toque longo (mobile) em qualquer macro ou micro abre o menu com **Editar** e **Apagar**.
- **Conquistas opcionais (5 níveis):** escolha se o macro possui conquista (**Platina, Ouro, Prata, Bronze ou Ferro**). Ao concluir todas as micros, a animação estilo Xbox celebra o marco.
- **Dois temas:** **Azul Índigo (modo escuro)** e **Cinza 80% (modo claro)**, ambos com `backdrop-filter: blur`.
- **Persistência local:** tudo é salvo automaticamente no `localStorage`.

## Documentação

Os detalhes completos do projeto estão na pasta [`.docs/`](./.docs/README.md):

- [Visão geral e roadmap](./.docs/README.md)
- [Design System (cores, acrílico, ícones e animações)](./.docs/design-system.md)
- [Arquitetura técnica e modelo de dados](./.docs/architecture.md)

## Como rodar localmente

```bash
npm install
npm run dev
```

Para gerar o build estático:

```bash
npm run build
```

O output estático é gerado na pasta `out/`, pronto para publicação no **GitHub Pages**.