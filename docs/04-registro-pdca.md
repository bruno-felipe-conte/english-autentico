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
