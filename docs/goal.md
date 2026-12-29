# Meta da Etapa `v2-E1` — Fundação, Saneamento Crítico, WCAG 2.2 AA & Mobile-First

**Objetivo (1 frase):** Eliminar os bugs críticos de navegação, idioma e acessibilidade do English Autêntico PWA, consolidar tipografia em 2 famílias (`Inter` + `Lora`) e entregar navegação mobile thumb-zone de 5 abas com acesso a `Phrasal Verbs`, sem quebrar nenhum teste existente.

## Resultados Mensuráveis (Metas Objetivas)

| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Zoom & Acessibilidade WCAG 2.2 AA | `0` `user-scalable=no` / `maximum-scale=1.0`; `--cor-pietra` dark `#A8988B` (sem sobrescrita em `english.css`); contraste onboarding ≥ 4.5:1 | `tests/v2_e1_sanitation.test.js` + `tests/ux_ergonomics.test.js` |
| Fontes externas carregadas | ≤ **2** famílias (`Inter` + `Lora`) | Inspeção de `index.html` via teste unitário |
| Mobile `390×844` Thumb-Zone | Exatamente **5** botões em `#bottom-nav` (alvos ≥ 44×44 px, 0 truncamento), **0** px overflow horizontal, **0** sobreposição geométrica, `Phrasal Verbs` acessível via `#mobile-explore-sheet` | `tests/v2_e1_visual_overlap.spec.js` (Playwright) |
| Integridade de Templos | `data/temple-36.json` com **20** palavras B2 válidas; `TEMPLO_NIVEL_MINIMO[36] = 7`; Header e Perfil exibem contagem idêntica (`76`) | `tests/v2_e1_sanitation.test.js` + E2E |
| Bugs de texto/locale/navegação | `0` strings literais `{a}/{b}`, `0` `it-IT`, `0` rótulos HTML italianos na nav, `0` ícones duplicados, `0` `"Total de sessoes"`, botão `Perfil` funcional a partir de `#stories`, `#templos` funcional | Unit + Playwright E2E |
| Regressão acumulada & PWA | `npm test` 100% verde, `npm run test:e2e` 100% verde, `node --check` sem erros, `CONSOLE_ERRORS: 0` | Execução direta dos scripts npm e Playwright |

## Escopo Dentro vs. Escopo Fora
- **Dentro:** `RF-01`, `RF-02`, `RNF-01`, `RNF-02`, `RNF-04`, correções de contraste do onboarding, localização de `#profile`/`#notificacoes`/`#pronunciation`/`#ia-box-livro`, hub `#mobile-explore-sheet`, testes `v2_e1`.
- **Fora (etapas seguintes):** novo onboarding comportamental e tela `"Hoje"` (`v2-E2`), upgrade `FSRS-4.5 → FSRS-5/6` (`v2-E2`), `CoverageMeter` em `Stories` e Sentence Mining (`v2-E3`), NMA Step Scrubber e `View Transitions` (`v2-E4`), BYOK IA (`v2-E5`).

## Riscos e Mitigações
- **Risco:** Quebrar `tests/stage1_acceptance.spec.js` ao compactar header mobile. → **Mitigação:** manter todos os IDs e visibilidade dos controles testados; ajustar apenas layout/padding.
- **Risco:** Quebrar `tests/ux_ergonomics.test.js` (F18 contraste / F19 landmarks). → **Mitigação:** preservar `--cor-pietra` em `css/variables.css`, `aria-label` exato de `#bottom-nav` e `"Well Done!"`.
- **Risco:** Descompasso de cache no `sw.js`. → **Mitigação:** bump para `english-v1144` e validar com `tests/pwa_integrity.test.js`.

## DoD (Definição de Pronto)
100% das metas acima medidas como ✅, zero erros de console, zero overlap geométrico em `390×844` e `1280×800` (claro e escuro), `docs/01-requisitos.md` + `docs/04-registro-pdca.md` atualizados, `graphify update .`, commit convencional e tag **`v2-e1-fechada`**.
