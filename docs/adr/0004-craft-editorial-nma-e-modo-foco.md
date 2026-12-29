# ADR 0004 — Craft Editorial Caminho B, NMA Step Scrubber, View Transitions & Modo Foco

**Data:** 2026-12-29  
**Status:** Aceito  
**Etapa:** `v2-E4`

## Contexto
Com saneamento/mobile (`v2-E1`), motor de hábito/FSRS-5 (`v2-E2`) e ponte `i+1`/Shadowing 2.0 (`v2-E3`) prontos, precisamos elevar o craft visual ao padrão editorial (Caminho B inspirado em *Grids/Obys*, *Anime.js*, *The Content Architecture* e *Fine Acts*), reduzir atrito nas 30 lições A1 de Gramática (cujos títulos estavam 100% em inglês no modo PT) e oferecer um **Modo Foco Imersivo** sem chrome.

## Decisão
1. Isolar `EditorialCraft` (`js/editorial_craft.js` + `css/editorial_craft.css`) expondo `transition(domUpdateFn)` (com `document.startViewTransition` e fallback síncrono + respeito estrito a `prefers-reduced-motion: reduce`) e `toggleFocusMode(force)` / `exitFocusMode()`.
2. Adicionar `GRAMMAR_PT_TITLES` com todos os 30 títulos A1 traduzidos no modo `PT` (mantendo o inglês original como subtítulo discreto), badge **`✨ Comece aqui`** na 1ª lição pendente e barra contínua **Step Scrubber** (`.nma-scrubber`) respeitando as 4 abas existentes (`inducao`, `aprender`, `exemplos`, `praticar`).
3. Eliminar todas as referências literais `'Cinzel'` de `css/components.css`, unificando em `var(--fonte-titulo)` (fechando `B-09`).
