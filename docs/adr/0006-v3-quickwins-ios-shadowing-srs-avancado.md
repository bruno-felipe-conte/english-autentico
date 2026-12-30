# ADR 0006 — Quick Wins v3: Limpeza Editorial, Lembrete `.ics` iOS, Shadowing Honesto, Microdrills & SRS Avançado

**Data:** 2026-12-30  
**Status:** Aceito  
**Etapa:** `v3-E1`

## Contexto
A análise multi-agente [analise-mirofish.md](file:///mnt/c/Users/bruno/Documents/english-autentico/docs/analise-mirofish.md) (`v2.0.0`) revelou 5 melhorias imediatas de alto ROI:
1. Sobras de template (`-- Seleziona tempio --`, `PT→IT`, `Options`) e grafia britânica `neighbour`/`neighbourhood` em `stor_001` (`apartment in New York`).
2. Promessa de alarme no iOS Safari onde Web Push local congela sem aba aberta.
3. Feedback `'Excellent! 🌟'` permissivo demais no ASR do navegador (risco de fossilização) e falta de pares mínimos específicos para brasileiros.
4. Falta de aviso explícito no Roleplay offline de que respostas são guiadas/pré-programadas.
5. Fricção de revisão para power users de SRS (`650ms` fixo, `Espaço` inerte após virar, teto fixo de `15`, `Again` sem repetição intra-sessão e `card.history` podado em 5).

## Decisão
1. Limpar `index.html`, `js/i18n.js`, `data/locales/{pt-BR,en-US}.json` e `data/stories.json` (`stor_001`).
2. Adicionar gerador RFC 5545 `.ics` e guia visual de instalação iOS em `js/notificacoes.js`, removendo o guard `'Notification' in window` em `js/profile.js` para garantir visibilidade no iOS Safari.
3. Calibrar feedback em `js/pronunciation.js` e adicionar modal `PHONETIC_DRILLS` (4 grupos: `/θ/ vs /t/`, `/iː/ vs /ɪ/`, `-ed`, *schwa* `/ə/`).
4. Tornar o estado offline explícito em `js/byok_ai.js`.
5. Adicionar `en_fc_adv_settings` (padrão acolhedor inalterado: `{ fastMode: false, dailyLimit: 15, intraDayAgain: true }`), re-tentativa intra-sessão no `Again` (máx. 2/carta) e **`en_fsrs_revlog`** paralelo (capped 2000 registros compactos) **preservando intacta a invariante `card.history.length <= 5`** testada por `tests/fsrs_integrity.test.js`.
