# Meta da Etapa `v3-E2` — Modo Primeiros Passos (A1–A2, 14 dias sem jargão) vs. Modo Completo

**Objetivo (1 frase):** Desacoplar a tela inicial por maturidade (`RF-21`): oferecer ao iniciante uma trilha guiada limpa de 14 dias sem siglas técnicas (`FSRS-5`, `CEFR`, `Laufer 95%`, `Abbott`, `i+1`, `BYOK`), mantendo acesso livre em 1 clique ao **Modo Completo**.

## Resultados Mensuráveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Zero jargão no Modo Primeiros Passos | Hero oculta `FSRS-5`, `i+1`, `Laufer`, `Abbott`, `CEFR`, `BYOK`; `body.starter-mode` recolhe `#banner-diagnostico-cefr` e `#temples-grid` | `tests/v3_e2_starter_mode.test.js` + QA ao vivo |
| Trilha guiada de 3 passos | Modal `#starter-session-modal`: 3 palavras c/ áudio → 1 frase fácil interativa → micro-revisão 3 toques → celebração + `primeiros_passos_dia++` | `tests/v3_e2_starter_mode.test.js` + QA ao vivo |
| Alternador livre 1-toque | `HabitEngine.setStarterMode(bool)` alterna instantaneamente entre `🌱 Primeiros Passos` e `🧭 Modo Completo` sem trancar conteúdo | `tests/v3_e2_starter_mode.test.js` + QA ao vivo |
| Regressão & PWA | `node --check` 0 erros, `npm test` 100% verde, `sw.js` `english-v1152` íntegro | `npm test` + QA ao vivo |
