# ADR 0010 — Corpus Editorial `A1→C2` (32 Histórias) & Roleplay Profissional Ramificado (8 Cenários)

**Data:** 2026-12-30  
**Status:** Aceito  
**Etapa:** `v3-E5`

## Contexto
Personas `B1–C2` (`Beatriz`, `Lucas`, `Prof. Marina`, `Rafael`, `Thiago`) apontaram o teto de 14 histórias até B2 (zero C1–C2) e os apenas 4 cenários básicos de Roleplay com loop linear como barreiras fortes de retenção após a semana 1.

## Decisão
1. Expandir **`data/stories.json`** de `14 → 32` histórias em inglês americano autêntico cobrindo todos os níveis CEFR (`6 A1, 6 A2, 6 B1, 6 B2, 4 C1, 4 C2`) com tradução PT, IPA e vocabulário-chave.
2. Incrementar a chave de cache SWR em `js/stories/loader.js` para **`en_swr_stories_v4`** para que navegadores existentes carreguem imediatamente as 32 histórias.
3. Expandir **`ByokAI.SCENARIOS`** de `4 → 8` cenários preservando integralmente os 4 originais (`airport`, `coffee`, `interview`, `restaurant`) e adicionando 4 cenários profissionais com **árvore ramificada offline** (`branches` por palavra-chave/intenção): `daily_standup`, `client_meeting`, `salary_negotiation`, `tech_presentation`.
4. Atualizar a asserção estática de `tests/v2_e5_byok_hybrid.test.js:128` para confirmar os 4 cenários originais + total de 8 cenários (conforme política de ADR para testes de etapa fechada).
