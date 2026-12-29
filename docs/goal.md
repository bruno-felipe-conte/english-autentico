# Meta da Etapa `v2-E4` — Craft Editorial Awwwards (Caminho B), NMA Step Scrubber, View Transitions & Modo Foco

**Objetivo (1 frase):** Elevar a experiência visual e de foco do English Autêntico ao padrão editorial (Caminho B), traduzindo os 30 títulos A1 de Gramática no modo `PT`, destacando a próxima lição (`✨ Comece aqui`), adicionando `Step Scrubber` NMA, `View Transitions API` (com fallback e `prefers-reduced-motion`) e **Modo Foco Imersivo**.

## Resultados Mensuráveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| `EditorialCraft` (`RNF-07`, `RF-12`) | `transition()` respeita `prefers-reduced-motion`; `toggleFocusMode()` oculta chrome e exibe `#focus-exit-bar` | `tests/v2_e4_editorial_nma.test.js` + QA ao vivo |
| NMA `RF-11` | `GRAMMAR_PT_TITLES` (30 A1 em PT), badge `✨ Comece aqui` na 1ª lição pendente, `.nma-scrubber` + botão `🎯 Modo Foco` na lição aberta | `tests/v2_e4_editorial_nma.test.js` + QA ao vivo |
| Tipografia Unificada (`B-09`) | Zero ocorrências de `'Cinzel'` hardcoded em `css/components.css` | `tests/v2_e4_editorial_nma.test.js` |
| Regressão & PWA | `node --check` 0 erros, `npm test` 100% verde, `sw.js` `english-v1148` íntegro, `0` console errors | `npm test` + QA ao vivo |
