# Meta da Etapa `v2-E3` — Ponte `i+1` (Laufer 95%), Sentence Mining & Shadowing 2.0

**Objetivo (1 frase):** Quebrar o platô intermediário `B1–B2` conectando o `CoverageMeter` (Laufer 95%) à biblioteca de histórias, permitindo minerar frases com contexto em 1 toque para o FSRS-5 e evoluindo o estúdio de pronúncia para feedback não-punitivo com navegação livre e microfone acima da dobra.

## Resultados Mensuráveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Biblioteca `i+1` (`RF-08`) | Ordenação `A1 → A2 → B1 → B2 → C1 → C2`, sinopse PT, tempo estimado `~X min`, badge de cobertura `i+1`, filtro `🎯 Ideal i+1` e pré-aquecimento `🔑 5 Chaves` | `tests/v2_e3_i1_mining_shadowing.test.js` + QA ao vivo |
| Sentence Mining 1 toque (`RF-09`) | `mineSentence()` / modal salva `exemplo` (frase de contexto), `audio_ipa`, `_mined: true` no `localStorage` e `flashcardData` | `tests/v2_e3_i1_mining_shadowing.test.js` |
| Shadowing 2.0 (`RF-10`) | `prev()` / `next()` visíveis no HUD, `#dojo-btn-mic` 100% acima da dobra em `1280×800`, feedback âmbar não-punitivo, `#dojo-wave` oculto quando inativo, ponte `"Praticar fala"` ao fim das histórias | Unit + QA ao vivo |
| Regressão & PWA | `node --check` 0 erros, `npm test` 100% verde, `sw.js` `english-v1147` íntegro, `0` console errors | `npm test` + QA ao vivo |
