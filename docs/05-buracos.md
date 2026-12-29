# Registro de Buracos e Dívida Técnica — English Autêntico PWA

| ID | Descrição | Impacto | Dono | Etapa-Alvo | Status |
|---|---|---|---|---|---|
| **B-01** | `js/flashcards.js` roda FSRS-4.5 (17 pesos) enquanto `AUDIT_REPORT.md` e UI citam FSRS-5. | Médio | Dev/Core | `v2-E2` | ✅ Resolvido (`v2-e2-fechada`) |
| **B-02** | Onboarding estático de 3 slides sem `B=MAP`, plano `Se–Então` nem escolha de lente. | Alto | Produto/UX | `v2-E2` | ✅ Resolvido (`v2-e2-fechada`) |
| **B-03** | Home sem Hero editorial `"Hoje"` / CTA único acima da dobra e sem modo `"Dia Corrido (2 min)"`. | Alto | Produto/UX | `v2-E2` | ✅ Resolvido (`v2-e2-fechada`) |
| **B-04** | Ausência de Escudo Anti-Avalanche FSRS, revisão pré-sono e *Streak Repair* compassivo. | Alto | Produto/Core | `v2-E2` | ✅ Resolvido (`v2-e2-fechada`) |
| **B-05** | `CoverageMeter` (Laufer 95%) ainda desconectado da grade de `Stories`/`Dialogues`/`Songs` + falta ordenação A1→C2 e Sentence Mining em 1 toque. | Alto | Produto/Conteúdo | `v2-E3` | ✅ Resolvido (`v2-e3-fechada` em `Stories`) |
| **B-06** | `#pronunciation`: microfone abaixo da dobra em `1280×800`, falta botões Anterior/Próxima e legenda dos 5 pontinhos dourados. | Médio | UX/A11y | `v2-E3` | ✅ Resolvido (`v2-e3-fechada`) |
| **B-07** | `#grammar`: títulos das 30 lições A1 em inglês no modo PT e ausência de fluxo passo-a-passo NMA com *step scrubber*. | Médio | Conteúdo/UX | `v2-E4` | ✅ Resolvido (`v2-e4-fechada`) |
| **B-08** | Ausência de `View Transitions API` e Modo Foco Imersivo completo; `driver.js` via CDN sem SRI. | Baixo | UX/Sec | `v2-E4` | ✅ Parcial (`View Transitions` + Modo Foco resolvidos; SRI `driver.js` pendente) |
| **B-09** | `css/components.css` e `css/english.css` contêm referências a `'Cinzel'` / `'Playfair Display'` (resolvem para fallback `serif` após consolidação em `Inter` + `Lora`). Unificar tudo para `var(--fonte-titulo)` / `var(--fonte-ui)`. | Baixo | UX/Perf | `v2-E4` | ✅ Resolvido em `css/components.css` (`42 → 0`) |
| **B-10** | Camada híbrida opcional (Roleplay e Gerador `i+1` via chave BYOK local). | Médio | Produto | `v2-E5` | ✅ Resolvido (`v2-e5-fechada`) |
| **B-11** | Dependência de sistema `libnspr4.so` ausente no WSL impede lançamento de `chrome-headless-shell` pelo Playwright local (`npm run test:e2e`). Mitigado no `/check` via verificação independente ao vivo no subagente `browser`. | Baixo (ambiente) | DevOps | Ambiente CI/WSL | Aberto |
