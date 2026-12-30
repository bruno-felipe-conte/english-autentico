# Roadmap em Ondas — English Autêntico PWA (Evolução v2)

**Status:** Aprovado via `/auto-process` em `2026-12-29`  
**Base de requisitos:** [01-requisitos.md](file:///mnt/c/Users/bruno/Documents/english-autentico/docs/01-requisitos.md)  
**Convenção de tags:** `v2-e1-fechada` .. `v2-e5-fechada` *(tag legada `e1-fechada` permanece imutável em `e24d8e5`)*.

---

## Visão Geral das Ondas

| Onda | Nome | Camada | Requisitos Cobertos | Tag de Fechamento |
|---|---|---|---|---|
| **v2-E1** | Fundação, Saneamento Crítico, WCAG 2.2 AA & Mobile-First (Caminho A) | Offline | `RF-01`, `RF-02`, `RNF-01`, `RNF-02`, `RNF-04`, `RNF-03`, `RNF-06`, `RNF-08` | `v2-e1-fechada` |
| **v2-E2** | Motor de Hábito, Tela `"Hoje"`, 3 Lentes & FSRS-5/6 Anti-Avalanche | Offline | `RF-03`, `RF-04`, `RF-05`, `RF-06`, `RF-07`, `RF-15` | `v2-e2-fechada` |
| **v2-E3** | Ponte `i+1` (Laufer 95%), Sentence Mining & Shadowing 2.0 | Offline | `RF-08`, `RF-09`, `RF-10` | `v2-e3-fechada` |
| **v2-E4** | Craft Editorial Awwwards (Caminho B), NMA Step Scrubber & Modo Foco | Offline | `RF-11`, `RF-12`, `RNF-07` | `v2-e4-fechada` |
| **v2-E5** | Camada Híbrida Opcional (Roleplay & Gerador `i+1` BYOK) | Híbrida | `RF-13`, `RF-14`, `RNF-05` | `v2-e5-fechada` |

---

## Etapa `v2-E1` (Detalhada — Atual)
- **Objetivo:** eliminar bugs críticos de navegação/locale/dados, atingir conformidade WCAG 2.2 AA (zoom + contraste escuro/onboarding), consolidar tipografia em 2 famílias (`Inter` + `Lora`) e implantar barra inferior mobile ergonômica de 5 abas com hub `Explorar` (incluindo `Phrasal Verbs`).
- **Requisitos:** `RF-01`, `RF-02`, `RNF-01`, `RNF-02`, `RNF-04`, `RNF-03`, `RNF-06`, `RNF-08`.
- **Dependências:** nenhuma (parte da tag `e1-fechada`).
- **Contrato de entrega (`v2-E1` → `v2-E2`):**
  - `AppNavigation` suporta aliases PT (`#templos`, `#perfil`, `#leituras`, `#gramatica`, `#dialogos`, `#musicas`, `#pronuncia`, `#hoje`) e fecha overlays ao navegar.
  - `#bottom-nav` possui exatamente 5 botões ergonômicos (`temples`, `flashcards`, `pronunciation`, `explore`, `profile`) e `#mobile-explore-sheet` expõe todas as 10 áreas incluindo `phrasal`.
  - `data/temple-36.json` possui 20 palavras B2 válidas; contagem única de 76 templos via `Object.keys(App.TEMPLO_NIVEL_MINIMO).length`.
  - `css/variables.css` é fonte única de `body.dark-mode` e do par tipográfico `Inter` + `Lora`.
  - Todos os testes unitários e E2E (`tests/v2_e1_sanitation.test.js`, `tests/v2_e1_visual_overlap.spec.js` + suíte existente) 100% verdes.
- **Slots abertos previstos para `v2-E2`:**
  1. `Slot #today-hero-slot` (topo de `#sec-temples`): receberá o Hero editorial `"Hoje"` + botão `"Dia Corrido (2 min)"`.
  2. `Slot AppNavigation` (`hoje` alias + `toggleExploreHub()`): pronto para abrigar a tela `"Hoje"` e o seletor de lente.
  3. `Slot localStorage en_progresso`: compatível aditivamente para receber `perfil_lente`, `meta_minutos`, `ancora_habito` e `streak_shields` em `v2-E2`.

---

## Etapa `v2-E2` (Detalhada — Próxima)
- **Objetivo:** substituir onboarding estático por onboarding comportamental (`B=MAP` + `Se–Então` + diagnóstico), lançar tela `"Hoje"` com 1 CTA principal + modo `"Dia Corrido"`, aplicar as 3 lentes adaptativas (`P1`/`P2`/`P3`), evoluir `FSRS-4.5 → FSRS-5/6` com Escudo Anti-Avalanche e adicionar métricas de competência real + lembretes éticos pré-sono / *Streak Repair*.
- **Requisitos:** `RF-03`, `RF-04`, `RF-05`, `RF-06`, `RF-07`, `RF-15`.
- **Dependências:** `v2-e1-fechada`.
- **Contrato de entrega (`v2-E2` → `v2-E3`):**
  - `App.estado.progresso.perfil_lente` (`'iniciante' | 'intermediario' | 'avancado'`) exposto com fallback seguro.
  - `window.FSRS` v5/v6 compatível com todos os cards existentes (migração aditiva sem perda de histórico).
  - API de sessão mista capaz de puxar itens `i+1` de `Stories`/`Dialogues` quando `v2-E3` conectar `CoverageMeter`.
- **Slots abertos previstos para `v2-E3`:** `i+1 recommendation feed` na tela `"Hoje"` e `Output challenge hook` pós-sessão.

---

## Ondas Futuras (`v2-E3` a `v2-E5`)
- **`v2-E3` (Ponte `i+1` & Quebra-Platô B1–B2):** conecta `CoverageMeter` em `Stories`/`Dialogues`/`Songs`, ordenação A1→C2, pré-aquecimento Top 5 palavras-chave, Sentence Mining em 1 toque e Shadowing 2.0 com navegação Anterior/Próxima e feedback não-punitivo. *(Depende de `v2-e2-fechada`; ocupa o slot `i+1 feed` e `Output hook`.)*
- **`v2-E4` (Craft Editorial Awwwards — Caminho B):** Grid Suíço + `step scrubber` tátil nas 90 lições NMA, `View Transitions API` (com fallback e `prefers-reduced-motion`), acordeões de divulgação progressiva e Modo Foco Imersivo. *(Depende de `v2-e3-fechada`; ocupa o slot de layout modular NMA e transições de navegação.)*
- **`v2-E5` (Camada Híbrida Opcional — BYOK):** Roleplay conversacional situacional e gerador de conteúdo `i+1` usando chave de API opcional armazenada apenas localmente, com degradação graciosa para `IAImport` offline. *(Depende de `v2-e4-fechada`; ocupa slot isolado `js/byok_ai.js` sob feature flag.)*

---

## Evolução v4 — Craft de Interação & Primitivas UI (Inspiradas em `shadcn.io`)

**Convenção de tags:** `v4-e1-fechada` .. `v4-e3-fechada`.

| Onda | Nome | Camada | Requisitos Cobertos | Tag de Fechamento |
|---|---|---|---|---|
| **v4-E1** | Primitivas UI (`Circular Progress`, `Annotation Text`, `Toggle Tooltip` & Motion Easings) | Offline | `RF-26`, `RF-27`, `RF-28`, `RNF-12` | `v4-e1-fechada` *(concluída)* |
| **v4-E2** | Áudio & Pronúncia (*Voice Selector* US/UK/AU, *Transcription* sincronizada, *Audio Player* compacto) | Offline | `RF-29`, `RF-30`, `RF-31`, `RNF-13` | `v4-e2-fechada` *(concluída)* |
| **v4-E3** | Gamificação & Retenção (*Timer* tabular, *Confetti*, *Heatmap* FSRS acessível, *Tour* offline fallback) | Offline | `RF-32`, `RF-33`, `RF-34`, `RNF-14` | `v4-e3-fechada` *(atual)* |

### Contrato de Entrega (`v4-E1` → `v4-E2`)
- `window.UIPrimitives` (`js/ui_primitives.js` + `css/ui_primitives.css`, UMD Browser/CommonJS, zero deps) expõe:
  - `renderCircularProgress(opts)`
  - `renderAnnotation(text, opts)` / `renderCorrectionDiff(typed, expected)`
  - `ToggleTooltip.{computePosition, open, close, inspectWord}`
- Tokens `--ease-out-expo`, `--ease-out-back`, `--ease-in-out-quart`, `--ease-spring-snappy` disponíveis em `css/variables.css`.

### Contrato de Entrega (`v4-E2` → `v4-E3`)
- `window.AudioUI` (`js/audio_ui.js` + `css/audio_ui.css`, UMD Browser/CommonJS, zero deps) expõe:
  - `classifyVoice(voice)` / `filterVoices(voices, opts)`
  - `VoiceSelector.{getVoices, open, close, previewVoice, selectVoice}`
  - `DialoguePlayer.{SPEEDS, renderBarHTML, mount, unmount, togglePlay, playTurn, pause, stop, next, prev, setRate, toggleMute}`
- **Slots abertos previstos para `v4-E3`:** `AudioUI.DialoguePlayer` e tokens `--ease-*` prontos para microinterações de conquista, cronômetro tabular no Modo Sobrevivência e Heatmap FSRS.
