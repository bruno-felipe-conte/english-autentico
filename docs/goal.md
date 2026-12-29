# Meta da Etapa `v2-E2` — Motor de Hábito, Tela `"Hoje"`, 3 Lentes & FSRS-5 Anti-Avalanche

**Objetivo (1 frase):** Transformar o English Autêntico em um motor diário de baixa fricção que atende simultaneamente iniciantes (`A1–A2`), intermediários (`B1–B2`) e avançados (`C1–C2`), com onboarding comportamental (`B=MAP` + `Se–Então`), Hero `"Hoje"` com 1 CTA acima da dobra, `FSRS-5` com Escudo Anti-Avalanche, lembretes pré-sono / *Streak Repair* e telemetria de competência real.

## Resultados Mensuráveis (Metas Objetivas)

| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| 3 Lentes Adaptativas (`RF-05`) | Alternância instantânea `iniciante` / `intermediario` / `avancado` no Hero `"Hoje"` e Perfil sem trancar nenhum módulo | `tests/v2_e2_habit_fsrs.test.js` + QA ao vivo |
| Onboarding Comportamental (`RF-03`) | 3 passos (Perfil + Mínimo Diário 2/5/10 min + Gatilho `Se–Então`) salvando em `en_progress` + `en_notif_hora` | QA ao vivo + unit |
| Tela `"Hoje"` acima da dobra (`RF-04`) | `#today-hero-slot` renderiza saudação, 7 bolinhas semanais, CTA principal único, `"⚡ Dia Corrido (2 min)"` e Bento Grid de 4 habilidades | QA ao vivo `390×844` e `1280×800` |
| Upgrade `FSRS-5` + Anti-Avalanche (`RF-06`) | `FSRS.version === '5.0'`, `19` pesos (`w17..w18`), `sameDayStability()` sem `NaN`; acima de 15 devidas pausa novas (`0`) e ordena por *descending retrievability* | `tests/v2_e2_habit_fsrs.test.js` + `tests/fsrs_integrity.test.js` |
| Lembretes Éticos, Pré-Sono & Streak Repair (`RF-07`) | Copy ancorado no `Se–Então`, escudo em 1 dia de falta, reparo compassivo em ≥ 2 dias, `freshStart` segunda-feira | `tests/v2_e2_habit_fsrs.test.js` + `js/notificacoes.js` |
| Competência Real (`RF-15`) | Card no Perfil exibindo memória longa (≥ 21d), em consolidação (≥ 7d), consistência semanal e % base A1–A2 | `tests/v2_e2_habit_fsrs.test.js` + QA ao vivo |
| Regressão & PWA | `npm test` 100% verde, `node --check` 0 erros, `sw.js` `english-v1146` íntegro, `0` console errors | `npm test` + QA ao vivo |

## DoD
100% das metas ✅, `docs/01-requisitos.md` + `docs/04-registro-pdca.md` + `docs/05-buracos.md` atualizados, commit convencional e tag **`v2-e2-fechada`**.
