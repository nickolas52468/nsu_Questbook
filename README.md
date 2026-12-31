# NSU Questbook

App **mobile-first** em **Next.js** para acompanhar objetivos e conquistas com visual minimalista e efeito acrílico (*glassmorphism*) inspirado na interface do **PS5** e do **GTA VI**.

🌐 **Demo (GitHub Pages):** https://nickolas52468.github.io/nsu_Questbook/

## Resumo do Projeto

- **Macro-objetivos em círculos no topo:** scroll horizontal estilo *Status do WhatsApp* (maiores), com título abaixo, ícone selecionável do **Phosphor Icons**, cor customizável e anel de progresso preenchendo no sentido horário (*clockwise*).
- **Micro-objetivos com datas opcionais:** adicione, conclua ou remova passos dentro de cada macro sem linguagem de XP ou níveis artificiais.
- **Conquistas por dificuldade (5 níveis):** **Platina, Ouro, Prata, Bronze e Ferro**, desbloqueadas ao concluir todos os micro-objetivos de um macro.
- **Animação estilo Xbox:** ao desbloquear uma conquista, uma pílula acrílica surge na parte inferior central, expande revelando o troféu e recolhe suavemente.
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