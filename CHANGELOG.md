# Changelog — English Autêntico PWA

Todas as mudanças notáveis deste projeto são documentadas neste arquivo.  
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e versionamento [SemVer](https://semver.org/lang/pt-BR/).

---

## [4.0.0] — 2026-12-30

Entrega consolidada da **Evolução v4 (`v4-E1` → `v4-E3`)**, adaptando referências de UI, áudio, microinterações e acessibilidade inspiradas em `shadcn.io` em módulos **100% Vanilla HTML/CSS/JS, offline-first, zero backend próprio e zero dependências de runtime**, com Service Worker **`english-v1167`**.

### Adicionado
- **`v4-E1` (`c88da10` / `v4-e1-fechada`) — `UIPrimitives` & Motion Easings:**
  - Tokens de movimento em `css/variables.css`: `--ease-out-expo`, `--ease-out-back`, `--ease-in-out-quart` e `--ease-spring-snappy`.
  - Módulo isolado `js/ui_primitives.js` e `css/ui_primitives.css`:
    - **`Circular Progress`** SVG acessível (`role="progressbar"`, tons Laufer) integrado em `CoverageMeter`, `VocabDiagnostic` e card "O Espelho" do `Profile`.
    - **`Annotation Text` & `renderCorrectionDiff`** (`<mark>`/`<s>` com SVG determinístico em CSS puro) integrado no Desafio Indutivo da `Grammatica` e no Modo Sem Rede do `Quiz`.
    - **`Toggle Tooltip`** touch-friendly (auto-flip, `aria-expanded`, `Escape`, áudio TTS e `+ Salvar no FSRS`) nas palavras das `Songs` e nas Chaves de Desbloqueio (`<button>`).
- **`v4-E2` (`15c2d91` / `v4-e2-fechada`) — `AudioUI` (Vozes & Transcrição Sincronizada):**
  - Módulo isolado `js/audio_ui.js` e `css/audio_ui.css`:
    - **`VoiceSelector`** modal pesquisável (`US`/`UK`/`AU`, badges de qualidade, atalhos `Alt+1–4`, audição rápida sem fechar o modal) integrado ao `Profile`.
    - **`DialoguePlayer`** barra compacta em pílula nos `Dialogues` (`0.75x / 1.0x / 1.25x`, mudo, atalhos `K`/`J`/`L`/`M`) com transcrição sincronizada (`data-active="true"`, `aria-current="step"`) e seek por clique.
  - `AppTTS.pronunciar()` atualizado para respeitar a voz escolhida em `VoiceEngine.getSelectedVoice()`.
- **`v4-E3` (`41062d3` / `v4-e3-fechada`) — `RetentionUI` (Gamificação & Retenção):**
  - Módulo isolado `js/retention_ui.js` e `css/retention_ui.css`:
    - **`SurvivalTimer`** tabular (`tabular-nums`, `role="timer"`, estados `normal`/`warning`/`critical`) no Modo Sobrevivência dos `Flashcards`.
    - **`Confetti`** acessível (`aria-hidden="true"`, clamp `8..36` partículas, auto-limpeza e respeito a `prefers-reduced-motion`) ao encerrar Sobrevivência (`>= 3` cartas / `>= 30` pts) ou concluir Diagnóstico CEFR confiável.
    - **`HeatmapLegend`** acessível (`Menos → Mais`, `l0..l4`) e 91 células navegáveis por teclado (`role="button"`, `tabindex="0"`, `aria-label`).
    - **`OfflineTour`** fallback nativo de 3 passos quando a CDN `driver.js` está indisponível offline.

### Corrigido & Polido
- **`Quiz` Modo Sem Rede**: adicionado `<div id="quiz-feedback">` em `index.html` e criação defensiva em `js/quiz.js`, restaurando o feedback textual e visual (`Correction Diff`).
- **`Dialogues`**: removido bloco duplicado `leituraTurns` em `renderizarSeletor()`.
- **Onboarding vs. Popup de Backup (`ceed383`)**: `BackupReminder` agora bloqueia exibição sobre `#onboarding-modal` e modais ativos, e inicia a cadência de 3 dias ao concluir/pular o onboarding pela primeira vez.
- **`Flashcards` Modo Sobrevivência**: corrigido `getElementById('sec-flashcard')` → `#sec-flashcards` (permitindo abrir a arena novamente) + contraste dark mode WCAG AA em `css/retention_ui.css`.
- **`Heatmap`**: removida legenda legada duplicada `.heatmap-legend` de `index.html`.
- **`View Transitions`**: silenciado `AbortError` em `vt.finished`/`vt.ready` em `js/editorial_craft.js`.
- **Responsividade mobile (`c606ed0`, `57b80ee`)**: refinamentos de `dvh`, alvos `>= 40px` e realce de turno no mobile.

---

## [3.0.0] — 2026-12-30

Entrega consolidada da **Evolução v3 (`v3-E1` → `v3-E5`)**, guiada integralmente pela análise multi-agente **[analise-mirofish.md](docs/analise-mirofish.md)** (`8 personas × 2 rodadas + ReportAgent`). Mantém o núcleo **100% offline-first, Vanilla JS, zero backend próprio e zero dependências de runtime**, com Service Worker **`english-v1155`**.

### Adicionado
- **`v3-E1` (`641ad9b` / `v3-e1-fechada`) — Quick Wins Editorial, iOS `.ics`, Fonética & SRS Avançado:**
  - Lembrete diário **RFC 5545 (`.ics`)** e guia visual honesto para iPhone/iPad Safari em `js/notificacoes.js` (Perfil e Onboarding, visível mesmo sem `Notification` API).
  - **4 Microdrills Fonéticos para Brasileiros** (`PHONETIC_DRILLS`: `/θ/ vs /t/`, `/iː/ vs /ɪ/`, `-ed`, *schwa* `/ə/`) em `js/pronunciation.js`.
  - **Preset Avançado de SRS** em `js/flashcards.js` (`fastMode` 0 ms + `Espaço=Bom`, `dailyLimit` configurável `15/30/50/ilimitado`, repetição intra-sessão no `Again` via `.push()`, e log compacto em `en_fsrs_revlog` preservando `card.history.slice(-5)`).
- **`v3-E2` (`d79e29c` / `v3-e2-fechada`) — Modo Primeiros Passos (14 dias sem jargão):**
  - `body.starter-mode` automático para iniciantes ocultando siglas técnicas (`FSRS-5`, `Laufer`, `Abbott`, `i+1`, `BYOK`, `CEFR`), `#banner-diagnostico-cefr` e o paredão de 76 templos.
  - Trilha linear guiada de 3 passos (`3 palavras c/ áudio → 1 frase fácil → micro-revisão 3 toques`) com alternador livre 1-toque para **Modo Completo**.
- **`v3-E3` (`5007fe6` / `v3-e3-fechada`) — Sync *Local-First* Opt-In com *Merge* Determinístico:**
  - Módulo isolado `js/sync_engine.js` e `css/sync_engine.css` integrado a `Profile._restaurarBackup()`.
  - `mergeStates()` idempotente (união de listas, maior XP/nível, card FSRS mais recente, `Math.max` no diário).
  - Transferência offline via código **`EA3:...`**, sync opt-in via **GitHub Gist privado** e alerta preventivo no iOS Safari.
- **`v3-E4` (`9234fbe` / `v3-e4-fechada`) — Importação Fluida Direta (`ContentImporter`):**
  - Módulo isolado `js/content_importer.js` e `css/content_importer.css` com modal de 3 abas: **Artigo/Texto**, **Legenda `.srt`/`.vtt`** e **Anki `.tsv`/`.txt`** (com limpeza de cloze e HTML + preview `i+1`).
- **`v3-E5` (`bcf3c63` / `v3-e5-fechada`) — Corpus `A1→C2` (`32` Histórias) & Roleplay Ramificado (`8` Cenários):**
  - Expansão de `data/stories.json` de **14 → 32 histórias** em inglês americano (`6 A1, 6 A2, 6 B1, 6 B2, 4 C1, 4 C2`) com `en_swr_stories_v4`.
  - Expansão de `ByokAI.SCENARIOS` de **4 → 8 cenários** com 4 árvores profissionais ramificadas offline (`daily_standup`, `client_meeting`, `salary_negotiation`, `tech_presentation`).

### Corrigido & Calibrado
- Removidas sobras `"-- Seleziona tempio --"`, `"⚙️ Options"`, `"PT→IT"` em `index.html` e padronizado `stor_001` para inglês americano (`The New Neighbor` / `neighborhood`).
- Feedback do Shadowing offline calibrado (`'Ótimo ritmo! 🌟'` + nota transparente sobre ASR aproximado).
- Modal offline de Roleplay exibe selo explícito (`não é IA conversacional`) + atalho para configurar chave BYOK.

### Segurança
- `en_byok_key`, `en_byok_config` e `en_sync_token` são estritamente excluídos de backups JSON, códigos `EA3:...` e Gist sincronizado.
- CSP `connect-src` adiciona apenas `https://api.github.com` (sem wildcards).

---

## [2.0.0] — 2026-12-30

Entrega consolidada da **Evolução v2 (`v2-E1` → `v2-E5`)**, mantendo o núcleo **100% offline-first, Vanilla JS e custo zero**, com migrations aditivas compatíveis com saves da `1.0.0` e Service Worker **`english-v1149`**.

### Adicionado
- **`v2-E1` (`e40de29` / `v2-e1-fechada`) — Saneamento Crítico, WCAG 2.2 AA & Mobile-First:**
  - `data/temple-36.json` populado com 20 palavras B2 reais; contagem unificada em 76 templos.
  - Barra inferior mobile (`#bottom-nav`) com 5 abas ergonômicas na zona do polegar (`Início`, `Revisar`, `Praticar`, `Explorar`, `Perfil`) e hub `#mobile-explore-sheet` expondo todos os 10 módulos (incluindo `Phrasal Verbs`).
  - Aliases de navegação em português (`#templos`, `#perfil`, `#leituras`, `#hoje`, etc.).
- **`v2-E2` (`6313469` / `v2-e2-fechada`) — Motor de Hábito, Tela `"Hoje"`, 3 Lentes & FSRS-5:**
  - Módulo isolado `js/habit_engine.js` e `css/habit_engine.css`.
  - Hero `"Hoje"` acima da dobra com CTA único, botão `"⚡ Dia Corrido (2 min)"`, 7 indicadores semanais e Bento Grid 2×2.
  - 3 lentes adaptativas (`iniciante`, `intermediario`, `avancado`) sem bloquear nenhum módulo.
  - Onboarding comportamental (`B=MAP` + plano `Se–Então`).
  - Evolução `FSRS-4.5 → FSRS-5` (`sameDayStability`), escudo anti-avalanche, *Streak Repair* compassivo, lembretes pré-sono e card de **Competência Real** no Perfil.
- **`v2-E3` (`6c63e83` / `v2-e3-fechada`) — Ponte `i+1` (Laufer 95%), Sentence Mining & Shadowing 2.0:**
  - Ordenação CEFR `A1→C2`, sinopse em PT, tempo estimado (`⏱️ ~Xm`), filtro `🎯 Ideal i+1` e modal pré-aquecimento `🔑 5 Chaves` em `Stories`.
  - *Sentence Mining* em 1 toque salvando frase de contexto e áudio nos Flashcards (`_mined: true`).
  - Shadowing 2.0 em `#pronunciation` com navegação `Anterior`/`Próxima`, feedback âmbar não-punitivo e microfone acima da dobra.
- **`v2-E4` (`aa28251` / `v2-e4-fechada`) — Craft Editorial (Caminho B), NMA Step Scrubber & Modo Foco:**
  - Módulo isolado `js/editorial_craft.js` e `css/editorial_craft.css` com `View Transitions API` (fallback síncrono e respeito a `prefers-reduced-motion`).
  - **Modo Foco Imersivo** com recolhimento do chrome e barra `#focus-exit-bar`.
  - 30 títulos A1 de Gramática traduzidos para PT (`GRAMMAR_PT_TITLES`), badge `✨ Comece aqui` e `.nma-scrubber` contínuo.
  - Conversor seguro de tabelas Markdown (`|---|`) para `<table>` HTML na Fase 3 de Gramática.
- **`v2-E5` (`e1d3273` / `v2-e5-fechada`) — Camada Híbrida Opcional BYOK (`ByokAI`):**
  - Módulo isolado `js/byok_ai.js` e `css/byok_ai.css` (100% opcional, desligado por padrão).
  - **Roleplay situacional** com 4 cenários (`airport`, `coffee`, `interview`, `restaurant`), áudio TTS, atalho em `#mobile-explore-sheet` e fallback educativo 100% offline.
  - **Gerador `i+1` pessoal** focado nas palavras difíceis do FSRS, gerando prompt JSON compatível com `IAImport` (fallback offline) ou história sanitizada em `en_stories_custom` via BYOK.

### Alterado & Corrigido
- Consolidado carregamento de Google Fonts de 6 para **2 famílias** (`Inter` + `Lora`) e removidas 42 referências hardcoded `'Cinzel'` de `css/components.css`.
- Removido `maximum-scale=1.0, user-scalable=no` (`index.html`), corrigida cascata de `body.dark-mode` e contraste de `.onb-card h3`.
- Corrigidos rótulos italianos residuais, `it-IT → en-US`, interpolação `{a}/{b}`, ícones duplicados e `Total de sessões`.
- Service Worker atualizado para **`english-v1149`** com paridade validada (`tests/pwa_integrity.test.js`).

### Segurança & Privacidade
- Chave BYOK opcional mantida em `sessionStorage` por padrão (`localStorage` apenas sob opt-in explícito), enviada via cabeçalho (`x-goog-api-key` / `Authorization: Bearer`), nunca incluída em logs ou `Profile.exportBackup()`, com exclusão em 1 clique.
- CSP `connect-src` atualizada apenas com `https://generativelanguage.googleapis.com` e `https://api.openai.com` (sem wildcards).
- Nenhuma dependência de runtime adicionada em `package.json`.

### Compatibilidade & Rollback
- Todas as migrations de `localStorage` são **aditivas**; a versão `1.0.0` (`e1-fechada`) ignora com segurança os novos campos.
- Rollback documentado em `docs/04-registro-pdca.md` (reversão segura de commits + bump de `CACHE` em `sw.js`).

### Pendências Conhecidas (Não-Bloqueantes)
- **`B-08` (parcial):** `driver.js` via CDN ainda sem atributo `integrity` (SRI).
- **`B-11` (ambiente WSL):** ausência de `libnspr4.so` no WSL impede lançamento do Playwright CLI local; mitigado por QA ao vivo no navegador.

---

## [1.0.0] — `e1-fechada` (`e24d8e5`)

Linha de base anterior em produção: PWA offline-first com 76 templos, Flashcards FSRS-4.5, Quiz, Gramática NMA, Phrasal Verbs, Leituras, Diálogos, Músicas, Pronúncia, Diagnóstico CEFR, `CoverageMeter` (Laufer 95%), `ThemeStudio`, `IAImport`, testes unitários (`207/207` + `10/10`) e E2E estabilizados.
