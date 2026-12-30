# Meta da Etapa `v3-E3` — Sync *Local-First* Opt-In com *Merge* Determinístico & Proteção iOS

**Objetivo (1 frase):** Resolver o atrito #1 do MiroFish (consenso 8/8): eliminar perda/sobrescrita de progresso com **merge determinístico** em backups JSON, **código de transferência entre aparelhos** sem conta, **sync opt-in via GitHub Gist privado** e **alerta preventivo no iOS Safari** — mantendo zero backend próprio e isolamento absoluto de segredos (`en_byok_key`, `en_byok_config`, `en_sync_token`).

## Resultados Mensuráveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Merge determinístico (`RF-22`) | `SyncEngine.mergeStates()` idempotente; preserva maior XP/nível, união de arrays, card FSRS mais recente e `Math.max` no diário | `tests/v3_e3_sync_merge.test.js` |
| Isolamento de segredos (`RNF-10`) | `collectSnapshot()` e `encodeTransferCode()` nunca incluem `en_byok_key`, `en_byok_config` ou `en_sync_token`; token Gist em `sessionStorage` por padrão | `tests/v3_e3_sync_merge.test.js` |
| Sync Gist + Código + iOS (`RF-22`) | Transferência via código funciona offline; `syncWithGist()` com pull→merge→push (mockado); banner iOS Safari após >3 dias sem backup | `tests/v3_e3_sync_merge.test.js` + QA ao vivo |
| CSP & PWA (`RNF-11`, `RNF-09`) | `connect-src` adiciona apenas `https://api.github.com` sem wildcards; `sw.js` `english-v1153` íntegro | `tests/pwa_integrity.test.js` + `tests/v3_e3_sync_merge.test.js` |
