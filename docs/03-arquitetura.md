# Arquitetura — English Autêntico PWA (Evolução v2 / Etapa `v2-E1`)

## 1. Diagrama de Componentes e Fronteiras de Confiança

```mermaid
flowchart TD
  subgraph Client["Dispositivo do Usuário (100% Offline-First / Vanilla JS)"]
    UI["index.html + CSS Tokens (css/variables.css: Inter + Lora)"]
    Nav["js/app/navigation.js (Rotas + Mobile Explore Hub)"]
    State["js/app/state.js (localStorage + IndexedDB)"]
    I18n["js/i18n.js + data/locales/{pt-BR,en-US}.json"]
    Data["data/*.json (76 Templos, 90 Lições, 415 Phrasal, etc.)"]
    Modules["Módulos (Templos, Flashcards, Quiz, Grammar, Phrasal, Stories, Pronunciation, Profile, Notificações)"]
    SW["sw.js (CacheFirst + NetworkFirst data/*.json)"]
    San["js/sanitize.js (Escape HTML / XSS Guard)"]
  end

  subgraph External["Fronteiras Externas (Opcionais)"]
    Fonts["Google Fonts (Inter + Lora)"]
    Driver["CDN driver.js (Tour opcional)"]
    Translate["APIs de tradução sob demanda (Stories)"]
  end

  UI --> Nav --> Modules
  Modules --> State
  Modules --> I18n
  Modules --> San
  SW --> Data
  SW --> UI
  UI -. "Opcional (stale-while-revalidate)" .-> Fonts
  UI -. "Opcional" .-> Driver
  Modules -. "Sob clique do usuário" .-> Translate
```

## 2. Tabela das 5 Fronteiras — Etapa `v2-E1`

| Operação / Mudança | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **Navegação + Hub `Explorar` (`#mobile-explore-sheet`)** | Lê `hash`, `data-section` e `sectionMap` (normalizando aliases PT/EN/IT) | Síncrono; fecha overlays antes de ativar `.section.active`; listener único `Escape` | Atualiza `estado.secaoAtiva`, `ultima_secao` e `history.replaceState` sem perda de progresso | `js/app/navigation.js` expõe `navegar`, `toggleExploreHub`, `fecharExploreHub` | Compatível com todas as abas e eventos existentes |
| **Templo 36 (`data/temple-36.json`) & Contagem Única** | Valida schema JSON idêntico a `temple-35.json` (`id`, `ingles`, `portugues`, `exemplo`, `exemplo_pt`, `audio_ipa`) | Fetch paralelo já existente em `AppBootstrap.carregarDados()` | Migração aditiva: apenas popula array antes vazio (`[] → 20 palavras`) e reduz `TEMPLO_NIVEL_MINIMO[36]` (`99 → 7`) | `js/app/templos.js` + `js/app/xp.js` + `js/profile.js` leem `App.TEMPLO_NIVEL_MINIMO` | Nenhum save existente é quebrado |
| **Tokens CSS (`Inter` + `Lora`, Dark Mode único)** | Apenas CSS estático (`css/variables.css`) | `display=swap` em Google Fonts; zero JS bloqueante | Remove sobrescrita antiga de `body.dark-mode` em `css/english.css` | `css/variables.css` é fonte única de tema | Compatível com `ThemeStudio` e `tests/ux_ergonomics.test.js` |
| **Localização PT/EN (`profile`, `notificacoes`, `pronunciation`, `i18n`, `locales`)** | Lê `I18n.idioma` (`'pt' \| 'en'`) com fallback seguro | Reativo ao evento `i18n:changed` e renderização da seção | Sem mudança de schema em `localStorage` | Cada módulo localiza seus próprios rótulos fixos | Sem impacto em chaves antigas |
| **Service Worker `english-v1144`** | Lista `STATIC` espelhada com `index.html` | `install` / `activate` limpa caches anteriores | Cache bump aditivo | `sw.js` | Validado por `tests/pwa_integrity.test.js` |

## 3. Slots de Extensão Abertos para `v2-E2`
- **`#today-hero-slot`** *(previsto em `v2-E2`)*: topo de `#sec-temples` reservado para Hero Editorial `"Hoje"` e botão `"Dia Corrido (2 min)"`.
- **Aliases `hoje` e `toggleExploreHub()` em `AppNavigation`** *(previsto em `v2-E2`)*: permitem ligar a nova tela inicial e menus adaptativos por lente (`P1`/`P2`/`P3`).
- **`estado.progresso`** *(previsto em `v2-E2`)*: preparado para receber campos aditivos (`perfil_lente`, `meta_minutos`, `ancora_habito`, `streak_shields`).

## 4. Tabela das 5 Fronteiras — Etapa `v2-E2` (`HabitEngine` & `FSRS-5`)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`HabitEngine.setHabitPlan` / `setLens`** | Valida `lens ∈ {iniciante, intermediario, avancado}`, `metaMinutos ∈ {2,5,10}`, `ancoraId`, `HH:MM` | Síncrono; idempotente | Migração aditiva em `en_progress` (`perfil_lente`, `meta_minutos`, `ancora_habito`, `streak_shields`, `streak_broken_repairable`) | `js/habit_engine.js` API única | Compatível com `App.estado.progresso`, `Notificacoes` e `Profile` |
| **`FSRS.review` (FSRS-5 `sameDayStability`)** | Valida `s`, `d`, `tDays`, `rating` com `Number.isFinite` | Ativa branch curto-prazo quando `state !== 'new' && tDays < 1` | Mantém `history.slice(-5)` e compatibilidade total com cards FSRS-4.5/SM-2 antigos | `js/flashcards.js` (`window.FSRS`) | `tests/fsrs_integrity.test.js` 100% preservado |
| **`classificarFilaAntiAvalanche`** | Lê lista de cartas + `flashcardData` | O(n log n) em memória local | Não muta cartas; retorna `{ avalancheAtiva, novasPermitidas, filaHoje, backlog }` | `js/habit_engine.js` | Consumido por `Flashcards` e Hero `"Hoje"` |
| **`avaliarStreakCompassivo` / `repararStreak`** | Datas locais `YYYY-MM-DD` (compensando fuso horário) | Sem timer; avaliado sob demanda | Atualiza `streak` / `streak_broken_repairable` de forma aditiva | `js/habit_engine.js` | Dispara `iniciarDiaCorrido()` ao reparar |

## 5. Tabela das 5 Fronteiras — Etapa `v2-E3` (`i+1`, Mining & Shadowing 2.0)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`_analisarCoberturaHistoria(s)` + `abrirPreAquecimento(id)`** | Extrai `s.testo` / `s.capitulos` e cruza com `CoverageMeter.getUserKnownLemmas()` | Memoizado em memória por sessão | Não muta dados nem `localStorage` | `js/stories/renderer.js` | Reusa `CoverageMeter` e `TextNormalizer` |
| **`StoriesTranslator.mineSentence(...)`** | Valida `word` não vazio; recorta frase em ≤ 220 chars | Síncrono; idempotente (evita duplicata case-insensitive) | Aditivo em `en_vocab_custom` e `flashcardData` (`_mined: true`, `exemplo`) | `js/stories/translator.js` | Compatível com `Flashcards` FSRS-5 |
| **`Pronunciation.prev()` / `next()` / `evaluatePronunciation()`** | Lê índice `_listaAtual`; trata wrap seguro | Síncrono; limpa áudio anterior | Não altera schema salvo | `js/pronunciation.js` | Expõe aliases `anterior` / `avancar` |

## 6. Tabela das 5 Fronteiras — Etapa `v2-E4` (`EditorialCraft` & NMA)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`EditorialCraft.transition(fn)`** | Checa `startViewTransition` e `prefers-reduced-motion: reduce` | Síncrono se indisponível ou reduzido; animação ≤ 180ms caso contrário | Não muta `localStorage` | `js/editorial_craft.js` | Usado em `js/app/navigation.js` |
| **`EditorialCraft.toggleFocusMode`** | Estado booleano `body.focus-mode` | Listener único `Escape` | Não persistido (sempre sai ao voltar para `temples`/`profile`) | `js/editorial_craft.js` | Acionado em `Grammar` |
| **NMA `GRAMMAR_PT_TITLES` + `.nma-scrubber`** | Lê `I18n.idioma` e `etapaAtual` | Síncrono | Preserva `grammatica_completadas` | `js/grammar.js` | Zero alteração em `data/grammar.json` |

## 7. Tabela das 5 Fronteiras — Etapa `v2-E5` (`ByokAI` Híbrido Opcional)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`saveKey` / `getKey` / `hasKey` / `clearKey`** | Lê/grava `en_byok_config` (somente `{ provider, persist }`) e chave em `sessionStorage['en_byok_key']` (padrão) ou `localStorage['en_byok_key']` (opt-in explícito) | Síncrono; nunca registra chave em log | Excluído de `Profile.exportBackup()`; `clearKey()` remove ambos os armazenamentos | `js/byok_ai.js` API única | Nunca obrigatório; app segue 100% offline |
| **`sendRoleplayTurn(scenarioId, level, userReply)`** | Valida cenário (`airport`, `coffee`, `interview`, `restaurant`), sanitiza entrada e saída | Offline instantâneo se sem chave/rede; `fetch` com timeout `15s` e abort seguro se chave configurada | Histórico apenas em memória da sessão do modal | `js/byok_ai.js` | Degrada graciosamente para feedback educativo + prompt copiável `IAImport` |
| **`coletarPalavrasDificeis` / `buildIPlusOneStoryPrompt`** | Lê `flashcardData` e `vocabCache` (somente leitura) | Síncrono O(n log n) | Não muta saves; ao importar história gerada via BYOK, sanitiza e adiciona de forma aditiva em `en_stories_custom` | `js/byok_ai.js` | Schema 100% compatível com `StoriesLoader._normalize` e `IAImport` |
| **CSP `connect-src`** | Lista explícita de domínios em `index.html:31` | Estático | Adiciona apenas `https://generativelanguage.googleapis.com` e `https://api.openai.com` | `index.html` | Sem wildcards; sem backend próprio |

## 8. Tabela das 5 Fronteiras — Etapa `v3-E1` (Quick Wins v3)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`Notificacoes.gerarICS` / `baixarLembreteICS`** | Lê `hora` (`HH:MM`) e idioma | Síncrono; gera Blob `text/calendar` | Não altera `localStorage` | `js/notificacoes.js` | Acionado no Perfil e Onboarding (iOS/Android/Desktop) |
| **`Pronunciation.abrirMicrodrills()`** | Lê catálogo estático `PHONETIC_DRILLS` | Síncrono; áudio sob clique (`App.speak`) | Sem persistência | `js/pronunciation.js` | Zero alteração em `data/pronunciation.json` |
| **`Flashcards.setAdvancedSettings` / `en_fsrs_revlog`** | Lê `localStorage['en_fc_adv_settings']` | Síncrono; `0ms` só se `fastMode===true` | Aditivo (`en_fc_adv_settings`, `en_fsrs_revlog` máx. 2000) | `js/flashcards.js` | Preserva `card.history.slice(-5)` (`fsrs_integrity.test.js`) |
| **`ByokAI` selo offline explícito** | `this.hasKey()` | Síncrono | Sem alteração de schema | `js/byok_ai.js` | Mantém isolamento BYOK |

## 9. Tabela das 5 Fronteiras — Etapa `v3-E3` (`SyncEngine` *Local-First*)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`SyncEngine.mergeStates(a, b)`** | Recebe 2 snapshots JSON compatíveis com backup v4 | Síncrono O(n); puro e idempotente | Não muta `localStorage` nem os argumentos | `js/sync_engine.js` | Reutilizado por `Profile._restaurarBackup`, Código e Gist |
| **`encodeTransferCode` / `importTransferCode`** | Lê `collectSnapshot()` (sem chaves BYOK/token) | Síncrono | Aplica merge seguro aditivo no `localStorage` | `js/sync_engine.js` | Offline 100% |
| **`syncWithGist`** | Token PAT em `sessionStorage['en_sync_token']` (padrão) ou `localStorage` (opt-in) | Fetch HTTPS `api.github.com` com timeout `15s` | Atualiza `en_sync_last_at`; nunca exporta token | `js/sync_engine.js` | CSP `connect-src` explícita |

## 10. Tabela das 5 Fronteiras — Etapa `v3-E4` (`ContentImporter`)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`parsePlainArticle` / `parseSubtitles`** | Texto livre, `.srt` ou `.vtt` (sanitiza `<`/`>`) | Síncrono | Não muta até usuário confirmar importação | `js/content_importer.js` | Reusa `CoverageMeter` e `StoriesLoader._normalize` |
| **`parseAnkiTsv`** | Exportação `\t` ou `;` (ignora `#`, limpa cloze e HTML) | Síncrono | Deduplica case-insensitive | `js/content_importer.js` | Aditivo em `en_vocab_custom` |
| **`openModal(tab)`** | Aba `'texto' \| 'srt' \| 'anki'` | Síncrono; `FileReader` local | Zero envio à rede | `js/content_importer.js` | Botões em `#stories` e `#flashcards` |

## 11. Tabela das 5 Fronteiras — Etapa `v3-E5` (Corpus `A1–C2` & Roleplay Ramificado)

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **Corpus `data/stories.json` (`32` histórias)** | `StoriesLoader` via `en_swr_stories_v4` + fetch network-first | Assíncrono SWR | Aditivo (`stor_015..stor_032`) | `data/stories.json` + `js/stories/loader.js` | `CoverageMeter` e filtro `C1`/`C2` prontos |
| **`ByokAI.SCENARIOS` (8 cenários) + `_avaliarRespostaLocal`** | Lê `scenario.branches` (match de keywords) | Síncrono | Preserva os 4 IDs originais (`v2-E5`) | `js/byok_ai.js` | Fallback offline mais natural, sem BYOK obrigatório |

## 12. Tabela das 5 Fronteiras — Etapa `v4-E1` (`UIPrimitives` & Motion Tokens)

Fluxo unidirecional: **`módulos (CoverageMeter, VocabDiagnostic, Profile, Grammatica, Quiz, Songs) → UIPrimitives → Sanitize`**. Zero dependências externas de runtime.

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`UIPrimitives.renderCircularProgress(opts)`** | Valida `value`/`max` com clamp seguro `[0, max]` | Síncrono; transição CSS `var(--ease-out-expo)` (desativada em `prefers-reduced-motion`) | Função pura; sem mutação de estado | `js/ui_primitives.js` + `css/ui_primitives.css` | Consumido por `CoverageMeter`, `VocabDiagnostic` e `Profile` |
| **`UIPrimitives.renderAnnotation` / `renderCorrectionDiff`** | Valida `type` ∈ `{underline, circle, box, strike}` e `color` ∈ `{accent, success, danger, gold}`; escapa texto via `Sanitize.escapeHtml` | Síncrono; keyframe CSS `uiAnnotDraw` com hash determinístico | Função pura; sem mutação de estado | `js/ui_primitives.js` | Consumido por `Grammatica` (Estágio 0) e `Quiz` (Modo Sem Rede) |
| **`UIPrimitives.ToggleTooltip.open/close/inspectWord`** | `computePosition` puro com auto-flip e clamp de viewport; consulta `App.estado.vocabCache` antes de acionar API de tradução opcional | Assíncrono apenas se `fetchTranslation` for invocado online; listeners únicos `keydown` (`Escape`), `pointerdown` externo e `resize` | Popover efêmero `#ui-toggle-tooltip` em `document.body`; ao salvar via `+ Salvar no FSRS`, delega para `StoriesTranslator.mineSentence` (aditivo em `en_vocab_custom` e `flashcardData`) | `js/ui_primitives.js` | Integrado em `Songs`, `CoverageMeter` (Chaves de Desbloqueio) e alinhado a `StoriesTranslator` (`aria-expanded` + `Escape`) |

## 13. Tabela das 5 Fronteiras — Etapa `v4-E2` (`AudioUI`: `VoiceSelector` & `DialoguePlayer`)

Fluxo unidirecional: **`Profile / Dialogues → AudioUI → VoiceEngine / AppTTS / Sanitize`**. Zero dependências externas de runtime.

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`AudioUI.classifyVoice` / `filterVoices`** | Recebe `{ name, lang, voiceURI }`, filtro de sotaque e query textual | Síncrono, puro | Sem mutação de estado | `js/audio_ui.js` | Consumido por `VoiceSelector` e testes |
| **`AudioUI.VoiceSelector.open/previewVoice/selectVoice/close`** | Lê `VoiceEngine.getBestEnglishVoices()` (fallback `speechSynthesis.getVoices()`) e `en_preferred_voice` | Modal com listener único (`Escape`, `Alt+1–4`) limpo no `close()` | `previewVoice` não altera `localStorage`; `selectVoice` delega para `Profile.savePreferredVoice` | `js/audio_ui.js` + `css/audio_ui.css` | Acionado via `#btn-open-voice-selector` em `Profile` |
| **`AudioUI.DialoguePlayer.mount/playTurn/setRate/unmount`** | Lista `turns` do modo leitura de `Dialogues` e `localStorage['en_audio_speed']` | Sequencial via `SpeechSynthesisUtterance.onend`; atalhos `K`/`J`/`L`/`M` ignorados em inputs e limpos em `unmount()` | Atualiza `en_audio_speed` apenas em `setRate()`; destaque efêmero `data-active`/`aria-current="step"` | `js/audio_ui.js` + `css/audio_ui.css` | Integrado em `js/dialogues.js` e respeita `AppTTS.pronunciar` |

## 14. Tabela das 5 Fronteiras — Etapa `v4-E3` (`RetentionUI`)

Fluxo unidirecional: **`Flashcards / VocabDiagnostic / Calor / Tour → RetentionUI → Sanitize`**. Zero dependências externas de runtime.

| Operação | **Leitura** | **Tempo** | **Estado** | **Módulo** | **Ciclo** |
|---|---|---|---|---|---|
| **`RetentionUI.SurvivalTimer`** | `ms` e `limitMs` | Síncrono; `tabular-nums` a cada tick de 50ms | Puro; atualiza apenas `.ret-timer-val` e `data-state` | `js/retention_ui.js` + `css/retention_ui.css` | Integrado em `Flashcards` (Modo Sobrevivência) |
| **`RetentionUI.Confetti.burst`** | `count` (clamp `8..36`), `origin`, `prefers-reduced-motion` | Auto-remoção via `setTimeout(1150ms)` | Container efêmero `aria-hidden="true"` em `document.body` | `js/retention_ui.js` | Acionado em `Flashcards` (Sobrevivência) e `VocabDiagnostic` |
| **`RetentionUI.HeatmapLegend`** | Flag `isEn` | Síncrono, puro | HTML estático de 5 swatches `l0..l4` | `js/retention_ui.js` | Anexado em `Calor.renderizar()` (`js/heatmap.js`) |
| **`RetentionUI.OfflineTour`** | `forcar` e `localStorage['en_tour_done']` | Listener único `Escape` limpo no `close()` | Atualiza apenas `en_tour_done = '1'` ao concluir/pular | `js/retention_ui.js` | Fallback offline quando `window.driver` está ausente (`js/tour.js`) |

## 15. Task List Atômica (`v2-E1`..`v4-E2` fechadas · `v4-E3` atual)
1. **[v4-E3 · T1]** Criar `css/retention_ui.css` e `js/retention_ui.js` (`SurvivalTimer`, `Confetti`, `HeatmapLegend`, `OfflineTour`).
2. **[v4-E3 · T2]** Integrar em `js/flashcards.js`, `js/diagnostico.js`, `js/heatmap.js` e `js/tour.js`.
3. **[v4-E3 · T3]** Bump `index.html` e `sw.js` (`english-v1165`) + suíte `tests/v4_e3_retention_ui.test.js`.
4. **[v4-E3 · T4]** `/check` independente (`node --check`, security scan, `npm test`, QA ao vivo `1280×800` e `390×844` claro/escuro).
5. **[v4-E3 · T5]** `/act`: `docs/04-registro-pdca.md`, `graphify update .`, commit convencional e tag anotada `v4-e3-fechada` (sem `git push`).
