# Meta da Etapa `v3-E1` — Quick Wins Editorial, iOS `.ics`, Shadowing Honesto & Microdrills Fonéticos, Roleplay Transparente & SRS Avançado

**Objetivo (1 frase):** Eliminar os atritos imediatos apontados pela simulação MiroFish (`QW1`–`QW5` + microdrills fonéticos `A2`) mantendo 100% de compatibilidade retroativa com a `v2.0.0`.

## Resultados Mensuráveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Limpeza editorial/i18n (`RF-16`) | Zero `"Seleziona tempio"`, `"Options"`/`"PT→IT"` em `index.html`, zero `neighbour`/`neighbourhood` em `stor_001` | `tests/v3_e1_quickwins.test.js` |
| iOS `.ics` (`RF-17`) | `Notificacoes.gerarICS('20:00')` válido (RFC 5545), `renderizarCard()` renderiza mesmo sem `Notification` API, botão `.ics` no Perfil e Onboarding | `tests/v3_e1_quickwins.test.js` + QA ao vivo |
| Shadowing honesto & Fonética (`RF-18`) | Zero `'Excellent! 🌟'` em `js/pronunciation.js`; 4 microdrills de pares mínimos acessíveis no Dojo | `tests/v3_e1_quickwins.test.js` + QA ao vivo |
| Roleplay transparente (`RF-19`) | Selo claro `"não é IA conversacional"` no modal offline + link rápido para configurar chave BYOK | `tests/v3_e1_quickwins.test.js` + QA ao vivo |
| Preset Avançado SRS (`RF-20`) | `fastMode`, `dailyLimit`, `intraDayAgain`, `Espaço=Good` quando virado, `en_fsrs_revlog` preservando `card.history.slice(-5)` | `tests/v3_e1_quickwins.test.js` + `tests/fsrs_integrity.test.js` |
| Regressão & PWA (`RNF-09`) | `node --check` 0 erros, `npm test` 100% verde, `sw.js` `english-v1150` íntegro, `0` console errors | `npm test` + QA ao vivo |
