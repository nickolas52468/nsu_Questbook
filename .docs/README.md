# Documentação do Projeto — NSU Questbook

Esta pasta concentra a documentação viva do **NSU Questbook**: visão do produto, sistema de design, arquitetura técnica e próximos passos.

## Índice

- [Design System](./design-system.md) — Paleta (azul índigo e cinza 80%), efeito acrílico, ícones Phosphor, anel de progresso horário, conquistas e animação estilo Xbox.
- [Arquitetura e Dados](./architecture.md) — Estrutura de pastas Next.js, modelo de dados (`MacroObjective` / `MicroObjective`), persistência local (`localStorage`) e pipeline de deploy no GitHub Pages.

## Visão do Produto

O **NSU Questbook** é um aplicativo **mobile-first** de objetivos organizado em dois níveis:

- **Macro-objetivos:** grandes metas representadas por círculos no topo com scroll horizontal (estilo *Status do WhatsApp*, maiores), ícone **Phosphor** selecionável, cor customizável, prazo opcional e **anel de progresso preenchendo no sentido horário (*clockwise*)**.
- **Micro-objetivos:** passos práticos dentro de cada macro, com **datas de conclusão opcionais**.

> **Princípio de linguagem:** sem XP, pontos ou níveis artificiais. O foco é 100% no avanço real (`concluídos / total` e `%`).

## Conquistas

Cada macro-objetivo possui uma dificuldade associada a um troféu:

| Nível | Dificuldade |
| --- | --- |
| **Platina** | Épico |
| **Ouro** | Difícil |
| **Prata** | Médio |
| **Bronze** | Leve |
| **Ferro** | Simples |

Ao concluir todos os micro-objetivos de um macro, o app exibe uma notificação animada inspirada nas **conquistas do Xbox** (orbe brilhante na parte inferior central que expande em pílula acrílica e depois recolhe).

## Roadmap pós-MVP

- [ ] Reordenação de macro e micro-objetivos (drag & drop).
- [ ] Exportação / importação de backup em JSON.
- [ ] Suporte PWA (instalável no celular).
- [ ] Sincronização em nuvem opcional.
- [ ] Histórico/linha do tempo de conquistas desbloqueadas com data.
