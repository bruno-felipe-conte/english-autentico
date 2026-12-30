# Registro PDCA — English Autêntico PWA

## Ciclo `/auto-process` — 2026-11-26 20:08 (-03:00)

- **Modo:** `/auto-process` (Etapa de Saneamento QA & Paridade PWA)
- **Origem:** Relatório de QA Autônomo (3 achados estáticos/PWA identificados)

### 1. Plan (`/discover` → `/goal` → `/plan`)
- **Achado 1:** `favicon.ico` referenciado em `index.html` e `sw.js` ausente no disco (404).
- **Achado 2:** `css/theme_studio.css?v=1139` e `js/theme_studio.js?v=1139` carregados em `index.html`, mas ausentes do pré-cache `STATIC` em `sw.js`.
- **Achado 3:** `js/quiz_data.js` (legado italiano em formato ES Module `export default`) não referenciado em `index.html`, causando falha de sintaxe em `node --check` e listado desnecessariamente em `sw.js`.
- **Critério de Aceite:** `npm test` (incluindo `tests/pwa_integrity.test.js`) 100% verde e `node --check` sem erros em `js/**/*.js`.

### 2. Do (`/build`)
- Removida referência quebrada `favicon.ico` de `index.html` (mantido `icons/icon.svg`) e de `sw.js`.
- Adicionados `css/theme_studio.css`, `css/theme_studio.css?v=1139` e `js/theme_studio.js?v=1139` ao array `STATIC` de `sw.js` e atualizado `CACHE` para `english-v1142`.
- Removido arquivo legado órfão `js/quiz_data.js` e sua entrada em `sw.js`.
- Criado teste automatizado `tests/pwa_integrity.test.js`.

### 3. Check (`/check`)
- Validado via `npm test` + `node --test tests/pwa_integrity.test.js` + `node --check` em todos os arquivos JS.
- Bloqueios de ambiente mantidos transparentes: `npm run test:e2e` (sem `node_modules` instalado) e inspeção ao vivo via Chrome DevTools (`DevToolsActivePort` ausente).

### 4. Act (`/act`)
- Regressão blindada com `tests/pwa_integrity.test.js` para evitar novos desvios entre `index.html`, `sw.js` e `manifest.webmanifest`.


### 5. Saneamento E2E Playwright (`npm run test:e2e`) — 2026-11-26 20:34 (-03:00)
- **Descoberta:** `playwright.config.js` não definia `testMatch`, fazendo o runner carregar `tests/vocab.test.js` (que chama `process.exit(0)`), abortando a suíte E2E silenciosamente.
- **Correções:**
  - `playwright.config.js`: adicionado `testMatch: '**/*.spec.js'`.
  - `js/app/state.js`: corrigido fallback de `QuotaExceededError` em `salvarFlashcards()` para não apagar `flashcardData.cards` quando `localStorage.setItem` falha após poda do array legado.
  - `tests/computer_use_verification.spec.js`: removidos os 2 testes legados de outro projeto ("Italiano Autêntico" na porta `8090`).
  - `tests/sidebar_interaction.spec.js`: atualizado de `200px` para `220px` (alinhado com `css/english.css`).
  - `tests/ebbinghaus.spec.js`: atualizado seletor de legenda para `.it-ebbinghaus-dot` (novo gráfico em cascata multi-ciclos).
  - `tests/computer_use_journey.spec.js`: aberta a gaveta `#vocab-btn-toggle-filtros` antes do filtro `phrasal` e ajustada a espera após `Flashcards.avaliar(3)` para `800ms` (respeitando a micro-pausa cognitiva de `650ms`).
- **Resultado Final:** `npm test` **207/207** + **10/10** (`vocab.test.js`); `npm run test:e2e` **29/29** aprovados (`0` falhas).

### 6. Endurecimento UI/UX & Ergonomia Tátil — 2026-11-26 22:53 (-03:00)
- **Melhorias aplicadas:**
  - `css/components.css`: `.hm-nav-btn` ampliado para `36×36px` (antes `18×18px`).
  - `css/header.css` & `css/english.css`: `.theme-toggle-btn` mobile ampliado para `36×36px` (antes `32×32px`); `#lang-toggle` ampliado para `32px` (desktop) e `34px` (mobile); `.lang-pill-seg` e rótulos secundários elevados para melhor legibilidade.
  - `sw.js`: atualizado para `english-v1143`.
- **Impacto medido via Playwright:**
  - Alvos de toque `< 36px` no mobile (`390×844`) reduzidos de **22 → 14** (todos os 6 botões de ação do header e navegação do heatmap agora `>= 36×36px`).
  - Overflow horizontal: **0 px** em todos os viewports (`1920`, `1366`, `390`) e em todas as **10 seções**.

---

## Ciclo `/auto-process` — Evolução v2 (Início: 2026-12-29 15:12 -03:00)

- **Modo:** `/auto-process` ativado pelo usuário (`siga recomendadas /auto-process`).
- **Etapa inicial:** `v2-E1` (Fundação, Saneamento Crítico, WCAG 2.2 AA & Mobile-First Caminho A).
- **Decisões fechadas:** `G2: c`, `C1: b`, `C2: a`, `C3: a`, `E1: a`, `G3: a`.
- **Convenção de tags:** `v2-e1-fechada` .. `v2-e5-fechada` (preservando `e1-fechada` em `e24d8e5`).
- **Portões de segurança ativos:** sem `git push`, sem deploy automático, sem comandos destrutivos.

### Fechamento Etapa `v2-E1` (`/check` + `/act` → tag `v2-e1-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check js/**/*.js`) | ✅ | `ALL JS SYNTAX OK` (0 erros) |
| Scan de segurança (`eval` / `new Function` / segredos) | ✅ | `CLEAN` |
| Suíte unitária/integração (`npm test`) | ✅ | `216/216` + `10/10` (`vocab.test.js`) |
| Paridade PWA (`tests/pwa_integrity.test.js`) | ✅ | `4/4` (`sw.js` `english-v1145`, `?v=1144`) |
| Saneamento `v2-E1` (`tests/v2_e1_sanitation.test.js`) | ✅ | `9/9` |
| Verificação visual/funcional ao vivo (`390×844` claro/escuro + `1280×800`) | ✅ | `13/13 PASS` via subagente browser (`0` console errors, `0` HTTP `>= 400`, `0` overflow, 5 botões `69.4×48px` sem overlap, Explore → Phrasal Verbs, `#stories` → Perfil, `#templos`, `/76`, zero `it-IT`/`{a}/{b}`/`🎧 🎧`, marca `"English Autentico"` visível com folga de `161.3px`) |
| `npm run test:e2e` local (Playwright CLI) | ⚠️ | Bloqueio de ambiente WSL: `libnspr4.so` ausente (registrado como `B-11` em `docs/05-buracos.md`) |

**5 Porquês (desvio `.logo-txt-full` oculto no mobile em `v2-E1`):**
1. Por que a marca não apareceu no primeiro QA mobile? Porque `.logo-txt-full` ainda estava `display: none`.
2. Por que `css/header.css` não prevaleceu? Porque `css/components.css:214` carregado depois também declarava `display: none`.
3. Por que não refletiu após corrigir `components.css`? Porque o Service Worker servia `css/components.css?v=1138` do cache.
4. Por que o cache não atualizou? Porque não havíamos incrementado o `?v=` e o `CACHE` após o segundo ajuste.
5. **Ação corretiva:** bump conjunto (`sw.js` `english-v1145` + `?v=1144` nos CSS alterados) e revalidação ao vivo confirmando `PASS`.

**Rollback:** tag anotada `v2-e1-fechada` (sem migrations destrutivas; `data/temple-36.json` aditivo).

### Fechamento Etapa `v2-E2` (`/check` + `/act` → tag `v2-e2-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check js/**/*.js`) | ✅ | `ALL JS SYNTAX OK` |
| Suíte unitária/integração (`npm test`) | ✅ | `224/224` + `10/10` (`vocab.test.js`) — inclui `tests/v2_e2_habit_fsrs.test.js` (`8/8`) e `tests/fsrs_integrity.test.js` |
| Paridade PWA (`tests/pwa_integrity.test.js`) | ✅ | `sw.js` `english-v1146` com `habit_engine.{css,js}?v=1146` |
| Onboarding comportamental (`B=MAP` + `Se–Então`) | ✅ | QA ao vivo `http://localhost:8089/?cb=1146`: 3 passos interativos gravando lente, tempo mínimo e gatilho |
| Hero `"Hoje"` acima da dobra + 3 Lentes + Bento Grid | ✅ | Mobile `390×844` claro/escuro (`y=167..560`), `0` overflow, `0` overlap, troca instantânea `B1–B2` → `A1–A2` |
| Ação `"⚡ Dia Corrido (2 min)"` | ✅ | Abriu `#flashcards` com sessão real `1/5` (`hello`), sem estado vazio |
| Perfil → Competência Real + Lentes | ✅ | Desktop `1280×800`: 4 métricas (≥21d, ≥7d, semana, A1–A2) + pílulas |
| Console / Rede | ✅ | `0` erros de console, `0` HTTP `>= 400` |

**5 Porquês (desvio de nome de método evitado antes do teste):**
No rascunho inicial de `HabitEngine`, cogitou-se `iniciarRevisaoGeral()`, mas a inspeção direta de `js/flashcards.js` mostrou `initRevisaoGeral()`. A correção antes da execução evitou falha em runtime.

**Rollback:** tag anotada `v2-e2-fechada` (migração aditiva em `en_progress` + FSRS-5 compatível com cards antigos).

### Fechamento Etapa `v2-E3` (`/check` + `/act` → tag `v2-e3-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check js/**/*.js`) | ✅ | `ALL JS SYNTAX OK` |
| Testes `v2-E3` + `pwa_integrity` | ✅ | `8/8` (incluindo parse real de `data/stories.json` retornando 5 palavras-chave) |
| `#stories` ordenação CEFR + sinopse PT + `⏱️ ~Xm` + `🎯 Ideal i+1` | ✅ | QA ao vivo: 4×A1 → 4×A2 → 3×B1 → 3×B2, pill redundante oculta, `0` overflow em `390×844` |
| `🔑 5 Chaves` & `#story-prewarm-modal` | ✅ | 14 botões visíveis; modal abriu com 5 palavras e impacto %, botão abre leitor |
| `#pronunciation` Shadowing 2.0 | ✅ | `← Anterior`/`Próxima →` funcionam, `#dojo-wave` oculto ocioso, `#dojo-btn-mic` `bottom=761.34px <= 800` |
| Console / Rede | ✅ | `0` console errors, `0` HTTP `>= 400` |

**5 Porquês (desvio `🔑 5 Chaves` ausente na 1ª passada de QA):**
`_extractStoryText(s)` assumia `s.testo` como string, mas `data/stories.json` armazena `s.testo` como array de objetos `{ ingles, portugues, vocabulario }`. Corrigido + teste automatizado com o JSON real impedindo regressão.

**Rollback:** tag anotada `v2-e3-fechada`.

### Fechamento Etapa `v2-E4` (`/check` + `/act` → tag `v2-e4-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check js/**/*.js`) | ✅ | `ALL JS SYNTAX OK` |
| Suíte unitária/integração (`npm test`) | ✅ | `233/233` + `10/10` (`vocab.test.js`) |
| `tests/v2_e4_editorial_nma.test.js` + `pwa_integrity` | ✅ | `9/9` (`sw.js` `english-v1148b`) |
| `#grammar` 30 títulos A1 em PT + badge `✨ Comece aqui` | ✅ | QA ao vivo em `1280×800` e `390×844` |
| `.nma-scrubber` + tabela Markdown → `<table>` HTML real | ✅ | `Etapa X de 4` / `%`; `tableCount: 1` (5 colunas × 7 linhas), zero `|---|` cru, scroll interno em `390×844` |
| Modo Foco Imersivo (`🎯 Modo Foco` / `✕ Sair`) | ✅ | Header e bottom-nav ocultos em foco; restaurados ao sair |
| Tipografia unificada em `css/components.css` | ✅ | `42 → 0` ocorrências de `'Cinzel'` hardcoded |
| Console / Rede | ✅ | `0` console errors, `0` HTTP `>= 400`, `0` overflow |

**5 Porquês (desvio `|---|` cru em `Fase 3: Tabela`):**
`_htmlFase3Tabela()` injetava `u.tabela_visual` direto sem converter Markdown em `<table>`. Corrigido com `_renderTabelaVisual()` escapado + wrapper `overflow-x:auto` e coberto por teste unitário + QA ao vivo.

**Rollback:** tag anotada `v2-e4-fechada`.

### Fechamento Etapa `v2-E5` (`/check` + `/act` → tag `v2-e5-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check js/**/*.js`) | ✅ | `ALL JS SYNTAX OK` |
| Scan de segurança (`eval` / `new Function` / chaves / `console.*getKey`) | ✅ | `SECURITY SCAN CLEAN` |
| Suíte unitária/integração (`npm test`) | ✅ | `240/240` + `10/10` (`vocab.test.js`) — inclui `tests/v2_e5_byok_hybrid.test.js` (`7/7`), `tests/pwa_integrity.test.js` (`4/4`) e `tests/security.test.js` |
| Paridade PWA (`sw.js` `english-v1149`) & CSP | ✅ | `connect-src` restrito a `generativelanguage.googleapis.com` e `api.openai.com` sem wildcards; `byok_ai.{css,js}?v=1149` e `profile.js?v=1149` pré-cacheados |
| `#byok-profile-card` em Desktop `1280×800` e Mobile `390×844` | ✅ | QA ao vivo em `http://localhost:8089/?cb=1149#profile`: aviso local visível, status offline, `#byok-key-input` `type="password"`, `#byok-persist-check` desmarcado (`sessionStorage`), botão apagar em 1 clique, `0` overflow |
| Modal Roleplay (`🎭 Abrir Roleplay` + `#mobile-explore-sheet`) | ✅ | 4 cenários reais (`airport`, `coffee`, `interview`, `restaurant`), troca de contexto, resposta rápida + feedback educativo offline em PT, fecha com `Escape`, `0` overflow mobile |
| Modal Gerador `i+1` (`✨ Gerador i+1`) | ✅ | Prompt JSON compatível com `IAImport` (`"testo"`, `"parole"`, `"portugues"`), troca de nível `B1 → B2` atualiza `CEFR B2` |
| Console / Rede | ✅ | `0` console errors, `0` pageerrors, `0` HTTP `>= 400` (50 requisições) |

**5 Porquês (prevenção de vazamento de chave BYOK em URL/backup):**
1. Por que evitamos query string `?key=` na API Gemini? Porque URLs podem aparecer em histórico, proxy logs ou diagnósticos de rede.
2. Por que usamos `sessionStorage` por padrão? Para minimizar janela de exposição em dispositivos compartilhados (`localStorage` exige opt-in explícito).
3. **Ação preventiva:** cabeçalho `x-goog-api-key` (Gemini) / `Authorization: Bearer` (OpenAI), exclusão garantida de `Profile.exportBackup()` e teste automatizado `tests/v2_e5_byok_hybrid.test.js`.

**Rollback:** tag anotada `v2-e5-fechada` (módulo `js/byok_ai.js` 100% opcional e aditivo; nenhuma migration destrutiva).

### Release `v2.0.0` (`/release`)

| Item | Status | Evidência / Decisão |
|---|---|---|
| Pré-voo (tags de fechamento) | ✅ | `v2-e1-fechada` (`e40de29`) · `v2-e2-fechada` (`6313469`) · `v2-e3-fechada` (`6c63e83`) · `v2-e4-fechada` (`aa28251`) · `v2-e5-fechada` (`e1d3273`) |
| Versão SemVer & Changelog (`R1: a`) | ✅ | `package.json` / `package-lock.json` `1.0.0 → 2.0.0`, [CHANGELOG.md](file:///mnt/c/Users/bruno/Documents/english-autentico/CHANGELOG.md), tag anotada `v2.0.0` |
| Destino de publicação (`R2: a`) | ✅ | Push concluído: `origin/master` (`0f2cc9e`), `origin/gh-pages` (`0f2cc9e`, fast-forward), tags `v2-e1-fechada`..`v2-e5-fechada` e `v2.0.0` confirmadas via `git ls-remote` |
| Smoke test pós-release em produção | ✅ | `https://bruno-felipe-conte.github.io/english-autentico/?cb=200` (`1280×800` e `390×844`): **100% PASS** — HTTP `200` em todos os assets relativos (`css/byok_ai.css`, `js/byok_ai.js`, `js/habit_engine.js`, `js/editorial_craft.js`, `data/temple-36.json`), `0` console/pageerror/CSP, `0` HTTP `>= 400`, Hero `"Hoje"` + `"⚡ Dia Corrido (2 min)"` acima da dobra, `14/14` `🔑 5 Chaves` em `A1→B2`, `#grammar` `tableCount: 1` sem `|---|`, `#byok-profile-card` offline, `#bottom-nav` com 5 abas e `#mobile-explore-sheet` com `Phrasal Verbs` + `🎭 Roleplay`, `0` overflow |

---

## Ciclo `/auto-process` — Evolução v3 (Pós-MiroFish | Início: 2026-12-30 01:42 -03:00)

- **Modo:** `/auto-process` reativado pelo usuário (`execute recomendadas e execute todas as mudanças ... siga todas as recomendadas`).
- **Base de decisão:** [analise-mirofish.md](file:///mnt/c/Users/bruno/Documents/english-autentico/docs/analise-mirofish.md) (8 personas × 2 rodadas + `ReportAgent`).
- **Ondas:** `v3-E1` (Quick Wins + `.ics` + Fonética + SRS Avançado) → `v3-E2` (Modo Primeiros Passos) → `v3-E3` (Sync *local-first* + Merge) → `v3-E4` (Importador texto/`.srt`/Anki) → `v3-E5` (Corpus 14→32 `A1→C2` + Roleplay 4→8 ramificado) → preparo local `v3.0.0`.
- **Portões de segurança ativos:** **ZERO `git push`**, **ZERO `force-push`**, **ZERO comandos destrutivos**, **ZERO deploy automático**, **ZERO deps runtime em `package.json`**.

### Fechamento Etapa `v3-E1` (`/check` + `/act` → tag `v3-e1-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check js/**/*.js`) & Scan | ✅ | `ALL JS SYNTAX OK`, `SECURITY SCAN CLEAN` |
| Suíte `npm test` | ✅ | `245/245` + `10/10` (`vocab.test.js`) — inclui `tests/v3_e1_quickwins.test.js`, `tests/fsrs_integrity.test.js` e `tests/pwa_integrity.test.js` |
| QA ao vivo (`http://localhost:8089/?cb=1150`) | ✅ | Onboarding `.ics`, Flashcards sem `"Seleziona tempio"` + `⚡ Opções de ritmo (SRS)`, Pronúncia `🇧🇷 Pares Mínimos` (4 grupos), Perfil `.ics`/guia iOS, Roleplay selo offline honesto, `0` console errors, `0` pageerrors, `0` HTTP `>= 400`, `0` overflow mobile |
| Correção pós-QA (`stor_001` SWR cache) | ✅ | Cache `en_swr_stories_v2` → `en_swr_stories_v3` em `js/stories/loader.js` + `sw.js` `english-v1150b` (eliminando exibição de `The New Neighbour` do cache antigo) |

**5 Porquês (`The New Neighbour` no QA e 2 falhas no 1º `npm test`):**
1. Por que `The New Neighbour` apareceu mesmo após corrigir `data/stories.json`? Porque `StoriesLoader` lia `localStorage['en_swr_stories_v2']` antes do fetch. Bump para `en_swr_stories_v3` invalida caches antigos.
2. Por que `T4.1` falhou no 1º `npm test`? Porque inserir cartas `Again` em `indiceAtual + 3` deslocava o índice de um deck de 50 cartas. Mover a re-tentativa para `.push()` ao final da sessão preserva ordem e consolidação intra-diária.
3. Por que `v2_e5_byok_hybrid.test.js` falhou? Assertava `?v=1149` fixo; ajustado para regex `\?v=\d+`.

**Rollback:** tag anotada `v3-e1-fechada`.

### Fechamento Etapa `v3-E2` (`/check` + `/act` → tag `v3-e2-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check js/habit_engine.js`) | ✅ | `0` erros |
| Suíte `npm test` | ✅ | `248/248` + `10/10` (`vocab.test.js`) — inclui `tests/v3_e2_starter_mode.test.js` (`3/3`) |
| QA ao vivo (`http://localhost:8089/?cb=1152`, `390×844` e `1280×800`) | ✅ | Hero `#today-hero-starter` sem jargões (`FSRS-5`/`Laufer`/`Abbott`/`i+1`/`BYOK`/`CEFR`), `#banner-diagnostico-cefr` e `#temples-grid` ocultos, trilha 3 passos concluída (`Dia 1 concluído!`, `+30 XP`), alternância `🧭 Modo Completo ↔ 🌱` funcional, **`The New Neighbor`** confirmado em `#stories`, `0` console errors, `0` HTTP `>= 400`, `0` overflow mobile |

**5 Porquês (`ReferenceError: alertHtml` no 1º `npm test`):**
Bloco `if (starter)` havia sido inserido antes da declaração de `alertHtml`. Movê-lo para logo após `alertHtml` corrigiu o erro e garantiu que alertas compassivos (Anti-Avalanche / Streak Repair) também apareçam no Modo Primeiros Passos.

**Rollback:** tag anotada `v3-e2-fechada`.

### Fechamento Etapa `v3-E3` (`/check` + `/act` → tag `v3-e3-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`sync_engine.js`, `profile.js`) & Scan | ✅ | `0` erros, `SECURITY SCAN CLEAN` |
| Suíte `npm test` | ✅ | `252/252` + `10/10` (`vocab.test.js`) — inclui `tests/v3_e3_sync_merge.test.js` (`4/4`) |
| QA ao vivo (`http://localhost:8089/?cb=1153#profile`, `1280×800` e `390×844`) | ✅ | `#sync-profile-card` visível, código `EA3:...` gerado e mesclado com sucesso (`✅ Merge concluído! 0 cards FSRS · 30 XP preservados.`), Gist `type="password"` + `sessionStorage` padrão, `0` overflow, `0` console errors, `0` HTTP `>= 400` |

**5 Porquês (prevenção de perda de dados e vazamento de token):**
Exclusão explícita via `FORBIDDEN_KEYS` em `SyncEngine.collectSnapshot()`, merge determinístico idempotente conectado em `Profile._restaurarBackup()` e token PAT em `sessionStorage` por padrão garantem segurança LGPD sem backend próprio.

**Rollback:** tag anotada `v3-e3-fechada`.

### Fechamento Etapa `v3-E4` (`/check` + `/act` → tag `v3-e4-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`content_importer.js`, `stories/renderer.js`) & Scan | ✅ | `0` erros, `SECURITY SCAN CLEAN` |
| Suíte `npm test` | ✅ | `256/256` + `10/10` (`vocab.test.js`) — inclui `tests/v3_e4_content_importer.test.js` (`4/4`) |
| QA ao vivo (`http://localhost:8089/?cb=1154`, `1280×800` e `390×844`) | ✅ | `#content-importer-modal` com 3 abas (`Artigo/Texto`, `.srt/.vtt`, `Anki .tsv`), artigo `"Coffee Habits"` salvo (`Todas (15)`, `Adicionadas (1)`), prévia `.srt` limpa e Anki `2 card(s) pronto(s)`, `0` overflow mobile, `0` console errors, `0` HTTP `>= 400` |

**5 Porquês:**
Eliminado o atrito manual de copiar prompt JSON no `IAImport` para leitura real e migração de decks Anki mantendo sanitização HTML/XSS na borda e zero envio à rede.

**Rollback:** tag anotada `v3-e4-fechada`.

### Fechamento Etapa `v3-E5` (`/check` + `/act` → tag `v3-e5-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`byok_ai.js`, `habit_engine.js`, `stories/loader.js`) | ✅ | `0` erros |
| Suíte `npm test` | ✅ | `258/258` + `10/10` (`vocab.test.js`) — inclui `tests/v3_e5_corpus_roleplay.test.js` (`2/2`) e `tests/v2_e5_byok_hybrid.test.js` atualizado (ADR-0010) |
| QA ao vivo (`http://localhost:8089/?cb=1155`, `1280×800` e `390×844`) | ✅ | `Nativas (32)` (`A1:6, A2:6, B1:6, B2:6, C1:4, C2:4`), leitor C2 com EN+PT, Roleplay **8 cenários** (`Daily Técnica` ramificou sobre PR/review!), `0` overflow mobile (grade 2×4 e 2×2), `0` console errors, `0` HTTP `>= 400` |

**5 Porquês:**
Cache SWR `en_swr_stories_v3` → `en_swr_stories_v4` garantiu carregamento imediato das 32 histórias; atualização documentada via ADR-0010 preservou os 4 cenários originais em `tests/v2_e5_byok_hybrid.test.js`.

**Rollback:** tag anotada `v3-e5-fechada`.

### Pré-Voo Release Local `v3.0.0` (SEM `git push`)

| Item | Status | Evidência |
|---|---|---|
| Tags de fechamento | ✅ | `v3-e1-fechada` (`641ad9b`) · `v3-e2-fechada` (`d79e29c`) · `v3-e3-fechada` (`5007fe6`) · `v3-e4-fechada` (`9234fbe`) · `v3-e5-fechada` (`bcf3c63`) |
| Versão SemVer & Changelog | ✅ | `package.json` / `package-lock.json` `2.0.0 → 3.0.0`, [CHANGELOG.md](file:///mnt/c/Users/bruno/Documents/english-autentico/CHANGELOG.md), tag anotada `v3.0.0` |
| Service Worker / Cache | ✅ | `sw.js` `english-v1155` (`en_swr_stories_v4`), paridade validada |
| `npm test` final | ✅ | `english-learning-app-pro@3.0.0`: `258/258` + `10/10` (`vocab.test.js`), `0` falhas |
| `git push` / deploy em produção | 🔒 Pausado | Portão de segurança `/auto-process`: aguardando usuário rodar `git push` pela manhã |
| Pendência `B-08` (`R3: a`) | ℹ️ | Mantida aberta em [05-buracos.md](file:///mnt/c/Users/bruno/Documents/english-autentico/docs/05-buracos.md) (CDN `driver.js` sem SRI já existia em `e1-fechada`) |
| Service Worker / Migrations | ✅ | `sw.js` `english-v1149`; migrations 100% aditivas e retrocompatíveis com `1.0.0` |
| Plano de Rollback | ✅ | `git revert --no-commit e24d8e5..HEAD` + bump de `CACHE` em `sw.js` (ex.: `english-v1150-rollback`) |

---

## Ciclo `/auto-process` — Evolução v4 (Início: 2026-12-30 07:22 -03:00)

- **Modo:** `/auto-process` ativado pelo usuário (`/auto-process recomendadas`).
- **Etapa inicial:** `v4-E1` (UI Primitives inspiradas em `shadcn.io`: *Circular Progress*, *Annotation Text*, *Toggle Tooltip* & Motion Easings).
- **Decisões adotadas (opções ⭐ recomendadas):** Sem login necessário no `shadcn.io`; Pacote 1 (maior impacto pedagógico/visual) em Vanilla HTML/CSS/JS offline-first com zero dependências externas.
- **Portões de segurança ativos:** sem `git push`, sem deploy em produção, sem comandos destrutivos. Tag alvo: `v4-e1-fechada`.

### Fechamento Etapa `v4-E1` (`/check` + `/act` → tag `v4-e1-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check`) | ✅ | `SYNTAX_OK` em `ui_primitives.js`, `coverage_meter.js`, `diagnostico.js`, `profile.js`, `grammar.js`, `quiz.js`, `songs.js`, `stories/translator.js` |
| Scan de segurança (`eval` / `new Function` / segredos) | ✅ | `SECURITY_SCAN_CLEAN` |
| Suíte `npm test` (regressão + `v4_e1_ui_primitives.test.js` + `pwa_integrity.test.js`) | ✅ | `271/271` + `10/10` (`vocab.test.js`), `0` falhas |
| Tokens CSS `--ease-*` & `window.UIPrimitives` | ✅ | QA ao vivo `http://localhost:8091/?cb=1158`: 4 tokens presentes em `:root`, zero erros |
| `#songs` (`Circular Progress` + `Toggle Tooltip`) | ✅ | `.ui-cp[role="progressbar"]` (`38×38px`); `.unlock-chip` e `.can-word-interactive` abrem `#ui-toggle-tooltip` 100% dentro da viewport em `1280×800` e `390×844` (`right <= innerWidth`, `bottom <= innerHeight`), `aria-expanded` `"true"→"false"` no `Escape`, `0` overflow |
| `#grammar` (`Annotation Text`) | ✅ | 2 SVGs `.ui-annot-svg` visíveis no Desafio Indutivo da Lição 1 (`1280×800` e `390×844`), `0` overflow |
| `#quiz` (`Correction Diff` + `#quiz-feedback`) | ✅ | Revalidação `?cb=1159`: `#quiz-feedback` visível com `.ui-annot-diff` (`s.ui-annot-strike` + `mark.ui-annot-underline` + 2 SVGs visíveis), `gapBelowFb = 16px` (desktop) / `13px` (mobile), `0` overlap, `0` overflow, limpo e ocultado ao avançar para Pergunta 2 |
| `#profile` (claro/escuro) + Diagnóstico CEFR | ✅ | `#profilo-card-espelho` sem overflow em 4 combinações (`1280×800` e `390×844`, claro/escuro); modal `#modal-diagnostico-vocab` (62 itens) abre e fecha sem erros |
| Console / Rede | ✅ | `0` console errors, `0` HTTP `>= 400` |
| Service Worker & Rollback | ✅ | `sw.js` `english-v1159`; rollback via `git revert --no-commit v4-e1-fechada~1..v4-e1-fechada` + bump de `CACHE` |

**5 Porquês (bug `#quiz-feedback` ausente detectado no QA ao vivo de `v4-E1`):**
1. Por que `.ui-annot-diff` não apareceu na 1ª verificação ao vivo de `#quiz`? Porque `if (feedback)` em `Quiz.verificarDigitacao()` avaliou como `null`.
2. Por que `document.getElementById('quiz-feedback')` retornou `null`? Porque o elemento não existia em `index.html` nem era criado em `_injetarDirectTypingDOM()`.
3. Por que os testes unitários anteriores não pegaram? Porque `tests/cognitive_friction_en.test.js` testava `ProductionValidator` e `Quiz.alternarModo()` sem verificar o DOM de feedback.
4. Por que isso importava além da nova primitiva? Porque impedia também todo o feedback textual e diagnóstico morfológico do Modo Sem Rede no navegador real.
5. **Ação corretiva:** adicionado `<div id="quiz-feedback" ...>` em `index.html`, criação defensiva em `Quiz._injetarDirectTypingDOM()` + `verificarDigitacao()`, limpeza em `mostrarPergunta()` e troca de modo, bump `sw.js` `english-v1159`, novo teste em `tests/v4_e1_ui_primitives.test.js` e revalidação ao vivo `PASS`.

---

## Ciclo `/auto-process` — Etapa `v4-E2` (Início: 2026-12-30 08:45 -03:00)

- **Modo:** `/auto-process` continuado pelo usuário (`proxima onda`).
- **Etapa atual:** `v4-E2` (Áudio & Pronúncia: *Voice Selector* pesquisável US/UK/AU, *Audio Player* compacto em pílula e *Transcription* sincronizada nos Diálogos).
- **Portões de segurança ativos:** sem `git push`, sem deploy em produção, sem comandos destrutivos. Tag alvo: `v4-e2-fechada`.

### Fechamento Etapa `v4-E2` (`/check` + `/act` → tag `v4-e2-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check`) | ✅ | `SYNTAX_OK` em `audio_ui.js`, `profile.js`, `dialogues.js`, `app/tts.js` |
| Scan de segurança (`eval` / `new Function` / segredos) | ✅ | `SECURITY_SCAN_CLEAN` |
| Suíte `npm test` (regressão + `v4_e2_audio_ui.test.js` + `audio_resiliency.test.js` + `pwa_integrity.test.js`) | ✅ | `277/277` + `10/10` (`vocab.test.js`), `0` falhas |
| `#profile` (`Voice Selector` modal US/UK/AU) | ✅ | QA ao vivo `http://localhost:8092/?cb=1162`: `.vs-modal` 100% dentro da viewport em `1280×800` e `390×844` (claro e escuro), filtros `Todas/US/UK/AU` e busca funcionam, `Escape` fecha e remove modal, `0` overflow |
| `#dialogues` (`Audio Player` compacto + transcrição sincronizada) | ✅ | `#dial-audio-player` (`1 / 8`), `0.75x` reflete no header (`.75x Voz`), clique no turno 2 destaca `data-active="true"` + `aria-current="step"` + `.dial-turno-speaking`, atalhos `J`/`M` validados, `gap = 15.8–16px` (desktop) / `13px` (mobile), `0` overlap, `0` overflow (claro e escuro), desmonta limpo no modo prática (`✍️`) |
| Revalidação ciclo completo `#dialogues` (`?cb=1163`) | ✅ | Lista `15` diálogos → abrir → turno 2 → prática → voltar: `0` console errors (`0` `ReferenceError`), `0` HTTP `>= 400` |
| Service Worker & Rollback | ✅ | `sw.js` `english-v1163`; rollback via `git revert --no-commit v4-e2-fechada~1..v4-e2-fechada` + bump de `CACHE` |

**5 Porquês (`ReferenceError: leituraTurns is not defined` na 1ª passada de QA):**
1. Por que houve `ReferenceError` ao abrir `#dialogues`? Porque `renderizarSeletor()` continha o bloco `if (leituraTurns && ...)` na linha 196.
2. Por que o bloco foi parar em `renderizarSeletor()`? Porque o trecho alvo `html += '</div>'; c.innerHTML = html;` apareceu duas vezes em `js/dialogues.js` (`renderizarSeletor` e `renderizarDialogo`) e `edit_file` substituiu ambas as ocorrências.
3. Por que o `npm test` não pegou? Porque nenhum teste unitário invocava `Dialogues.renderizarSeletor()` diretamente no Node.
4. Por que a verificação ao vivo pegou imediatamente? Porque abrimos a rota real `#dialogues` no navegador e checamos erros de console.
5. **Ação corretiva:** removido o bloco duplicado de `renderizarSeletor()`, validado escopo com `grep`, bumped `sw.js` para `english-v1163` (`js/dialogues.js?v=1163`) e revalidado ciclo completo com `0` console errors.

---

## Ciclo `/auto-process` — Etapa `v4-E3` (Início: 2026-12-30 09:13 -03:00)

- **Modo:** `/auto-process` continuado pelo usuário (`recomendada /auto-process`).
- **Etapa atual:** `v4-E3` (Gamificação & Retenção: *Timer* tabular no Modo Sobrevivência, *Confetti* de conquistas, *Heatmap* FSRS acessível com legenda e *Tour* offline fallback).
- **Portões de segurança ativos:** sem `git push`, sem deploy em produção, sem comandos destrutivos. Tag alvo: `v4-e3-fechada`.

### Fechamento Etapa `v4-E3` (`/check` + `/act` → tag `v4-e3-fechada`)

| Item | Status | Evidência |
|---|---|---|
| Sintaxe JS (`node --check`) | ✅ | `SYNTAX_OK` em `retention_ui.js`, `flashcards.js`, `diagnostico.js`, `heatmap.js`, `tour.js`, `editorial_craft.js` |
| Scan de segurança (`eval` / `new Function` / segredos) | ✅ | `SECURITY_SCAN_CLEAN` |
| Suíte `npm test` (regressão + `v4_e3_retention_ui.test.js` + `pwa_integrity.test.js`) | ✅ | `284/284` + `10/10` (`vocab.test.js`), `0` falhas |
| `#flashcards` (`Survival Timer` tabular + contraste escuro) | ✅ | QA ao vivo `http://localhost:8095/?cb=1166`: `#fc-survival-arena` abre limpo, `#fc-survival-timer-display` (`role="timer"`, `4.0s → 0.8s` desktop, `4.4s → 2.5s` mobile), `data-state` `normal → warning → critical`, `0` overflow e `0` overlap em `1280×800` e `390×844` (claro e escuro), fecha limpo no `✖ Exit`. Polimento final dark mode aplicado em `css/retention_ui.css` (`?v=1167`). |
| `#temples` (`Heatmap FSRS` legenda + teclado) | ✅ | Apenas **1** legenda (`.hm-legend-row` com `5` swatches `l0..l4`, `.heatmap-legend` legado removido); **91** células `.hm-cell[tabindex="0"][aria-label]` navegáveis por teclado; `Enter` dispara notificação; `0` overflow |
| Onboarding vs. popup de backup | ✅ | `#onboarding-modal` visível e `#backup-popup-container` `count = 0` no 1º acesso |
| Console / Rede | ✅ | `0` console errors (`AbortError` de ViewTransition corrigido em `js/editorial_craft.js`), `0` HTTP `>= 400` |
| Service Worker & Rollback | ✅ | `sw.js` `english-v1167`; rollback via `git revert --no-commit v4-e3-fechada~1..v4-e3-fechada` + bump de `CACHE` |

**5 Porquês (`#btn-modo-sobrevivencia` silencioso na 1ª passada de QA):**
1. Por que clicar em `#btn-modo-sobrevivencia` não abria `#fc-survival-arena`? Porque `_renderizarArenaSobrevivencia()` retornava cedo em `if (!palco) return;`.
2. Por que `palco` era `null`? Porque `js/flashcards.js:2032` buscava `getElementById('sec-flashcard')` (singular).
3. Qual o ID real no DOM? `#sec-flashcards` (plural) em `index.html:231`.
4. Por que os testes anteriores não pegaram? Porque `tests/cognitive_friction_en.test.js` mutava `Flashcards.sobrevivencia` diretamente sem renderizar no DOM real.
5. **Ação corretiva:** corrigido para `getElementById('sec-flashcards') || getElementById('sec-flashcard')`, adicionada asserção de regressão em `tests/v4_e3_retention_ui.test.js`, removida legenda duplicada `.heatmap-legend` em `index.html`, silenciado `AbortError` de `startViewTransition` em `js/editorial_craft.js` e revalidado ao vivo com `0` erros.

---

### Pré-Voo & Publicação Release `v4.0.0` (`/release`)

| Item | Status | Evidência |
|---|---|---|
| Tags de fechamento | ✅ | `v4-e1-fechada` (`c88da10`) · `v4-e2-fechada` (`15c2d91`) · `v4-e3-fechada` (`41062d3`) |
| Versão SemVer & Changelog | ✅ | `package.json` / `package-lock.json` `3.0.0 → 4.0.0`, `CHANGELOG.md`, tag anotada `v4.0.0` |
| Service Worker / Cache | ✅ | `sw.js` `english-v1167` (todos os novos CSS/JS pré-cacheados) |
| Migrations & Compatibilidade | ✅ | 100% aditivas e retrocompatíveis com `v3.0.0` / `v2.0.0` / `v1.0.0` |
| Plano de Rollback | ✅ | `git revert --no-commit v3.0.0..v4.0.0` + bump de `CACHE` em `sw.js` |

### Polimento Responsivo & Touch Targets Mobile `v4-E2` (`?cb=1164`)

| Item | Status | Evidência |
|---|---|---|
| `dvh` em `.vs-modal` | ✅ | `max-height: min(86dvh, 680px)` com fallback `vh` em `css/audio_ui.css` |
| Touch targets `360×780` (`VoiceSelector` e `DialoguePlayer`) | ✅ | `.vs-filter-pill` (`48–51×40px`), `.ap-btn` (`36–40×40px`) e `.ap-speed-btn` (`40×40px` em `0.75x`, `1x`, `1.25x`) — todos `>= 40px` |
| Realce de turno alinhado à direita (`.utente.dial-turno-speaking`) | ✅ | `width: fit-content; max-width: 100%; margin-left: auto;` (`230.48px` em container de `325.30px`) |
| Suíte `npm test` + QA ao vivo | ✅ | `278/278` + `10/10` (`vocab.test.js`), `0` erros de console, `0` HTTP `>= 400`, `0px` overflow |
| Cache / Rollback | ✅ | `sw.js` `english-v1164` (`css/audio_ui.css?v=1164`); tag base `v4-e2-fechada` (`15c2d91`) |
