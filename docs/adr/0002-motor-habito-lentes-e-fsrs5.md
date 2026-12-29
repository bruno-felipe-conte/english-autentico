# ADR 0002 — Motor de Hábito (`HabitEngine`), 3 Lentes Adaptativas & Upgrade `FSRS-4.5 → FSRS-5`

**Data:** 2026-12-29  
**Status:** Aceito  
**Etapa:** `v2-E2`

## Contexto
A etapa `v2-E1` (`v2-e1-fechada`) estabilizou acessibilidade, idioma, contagem de templos e navegação mobile de 5 abas. Ainda restam as causas centrais de abandono e platô:
- Onboarding estático sem plano `Se–Então` nem seleção de perfil.
- Home sem ação única acima da dobra (paralisia de escolha).
- `js/flashcards.js` operando em FSRS-4.5 (17 pesos padrão, sem `same-day reviews`) enquanto docs e UI já referenciam FSRS-5, além de ausência de proteção anti-avalanche.
- Gamificação centrada em XP genérico sem métricas de competência real.

## Decisão
1. **Isolar regras de hábito, lentes, anti-avalanche e competência real** no módulo único `js/habit_engine.js` (`window.HabitEngine` + `module.exports`) com folha própria `css/habit_engine.css`.
2. **Migração estritamente aditiva em `en_progress`:** novos campos opcionais (`perfil_lente`, `meta_minutos`, `ancora_habito`, `streak_shields`, `streak_broken_repairable`) com fallbacks seguros para qualquer save existente.
3. **3 Lentes adaptativas sem trancar conteúdo:** `'iniciante'` (`A1–A2`), `'intermediario'` (`B1–B2`), `'avancado'` (`C1–C2`). Alteram CTA recomendado, idioma sugerido e destaque no Hero `"Hoje"`.
4. **Upgrade aditivo `FSRS-4.5 → FSRS-5`:** adicionar `version = '5.0'`, pesos `w[17] = 0.51`, `w[18] = 0.29` e método `sameDayStability(s, rating)` com guard `Number.isFinite`, mantendo 100% das invariantes de `tests/fsrs_integrity.test.js`.
5. **Escudo Anti-Avalanche:** acima de `limiteDiario = 15` cartas devidas, pausar novas cartas (`novasPermitidas = 0`), separar `"Essencial de Hoje"` de `"Backlog"` e ordenar por *descending retrievability*.

## Consequências
- **Positivas:** módulo facilmente testável e extensível (pronto para os slots `i+1` de `v2-E3` e `View Transitions` de `v2-E4`); zero quebra de saves legados; alinhamento real entre código e documentação FSRS-5.
- **Trade-off aceito:** pesos `w[17..18]` usam valores padrão do paper FSRS-5 (sem otimizador de gradiente no browser, mantendo zero runtime dependencies).
