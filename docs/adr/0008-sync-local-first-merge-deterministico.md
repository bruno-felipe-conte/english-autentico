# ADR 0008 — Sync *Local-First* Opt-In com *Merge* Determinístico (`SyncEngine`)

**Data:** 2026-12-30  
**Status:** Aceito  
**Etapa:** `v3-E3`

## Contexto
Todas as 8 personas da simulação MiroFish apontaram a falta de sincronização e o risco de sobrescrita no import/export JSON (além da purga de `localStorage` no iOS Safari) como o **principal fator de abandono (`#1`)**. Precisamos resolver isso **sem violar `D1: b`** (zero backend próprio, custo zero, offline-first) e **`RNF-10`** (zero vazamento de chaves BYOK/tokens).

## Decisão
1. Criar módulo isolado **`js/sync_engine.js`** (`window.SyncEngine` + `module.exports`) e **`css/sync_engine.css`**.
2. Implementar **`mergeStates(localSnap, remoteSnap)`** determinístico e idempotente (união de listas, maior `xp`/`nivel`, card FSRS com maior `lastReview`, `Math.max` por data em `en_diario`).
3. Integrar `Profile._restaurarBackup()` com `merge: true` por padrão quando `SyncEngine` estiver disponível.
4. Oferecer 2 caminhos *local-first* sem backend próprio:
   - **Código de transferência UTF-8/Base64** (colar entre celular e PC com merge automático, 100% offline);
   - **GitHub Gist Privado opt-in** (PAT `gist` em `sessionStorage` por padrão, `localStorage` só sob opt-in explícito, botão apagar em 1 clique).
5. Adicionar **alerta preventivo iOS Safari** após >3 dias sem backup/sync.
6. Autorizar apenas `https://api.github.com` no `connect-src` da CSP em `index.html`.
