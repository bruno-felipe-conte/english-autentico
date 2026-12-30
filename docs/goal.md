# Meta da Etapa `v3-E5` — Corpus Editorial `14 → 32` (`A1→C2`) & Roleplays Profissionais Ramificados (`4 → 8`)

**Objetivo (1 frase):** Romper o teto B2 das leituras (`RF-24`: 32 histórias graduadas em inglês americano autêntico cobrindo `A1`–`C2`) e elevar a prática oral offline (`RF-25`: 8 cenários de Roleplay com 4 árvores profissionais ramificadas), sem depender de BYOK.

## Resultados Mensuráveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Corpus `A1→C2` (`RF-24`) | `32` histórias em `data/stories.json` (`6 A1, 6 A2, 6 B1, 6 B2, 4 C1, 4 C2`), inglês americano, schema válido, `en_swr_stories_v4` | `tests/v3_e5_corpus_roleplay.test.js` + QA ao vivo |
| Roleplay ramificado (`RF-25`) | `8` cenários (4 originais + `daily_standup`, `client_meeting`, `salary_negotiation`, `tech_presentation`) com `branches` offline contextuais | `tests/v3_e5_corpus_roleplay.test.js` + QA ao vivo |
| Regressão & PWA (`RNF-09`) | `node --check` 0 erros, `npm test` 100% verde, `sw.js` `english-v1155` íntegro, `0` console errors | `npm test` + QA ao vivo |
