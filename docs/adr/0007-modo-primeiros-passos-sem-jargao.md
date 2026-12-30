# ADR 0007 — Modo Primeiros Passos (14 dias sem jargão) vs. Modo Completo

**Data:** 2026-12-30  
**Status:** Aceito  
**Etapa:** `v3-E2`

## Contexto
O debate MiroFish (`v2.0.0`) revelou polarização central: iniciantes (`Camila A1`, `Fernanda A2`, `Prof. Marina`) se intimidam com siglas técnicas (`CEFR`, `FSRS-5`, `Laufer 95%`, `Abbott`, `i+1`) e com 11 módulos/76 templos concorrendo na primeira tela; já usuários intermediários/avançados (`Lucas`, `Rafael`) valorizam a transparência do motor.

## Decisão
1. Adicionar estado aditivo em `en_progress`: `modo_primeiros_passos` (`boolean`) e `primeiros_passos_dia` (`1..14`).
2. Quando `perfil_lente === 'iniciante'` e `modo_primeiros_passos !== false`, ativar **`body.starter-mode`**:
   - Hero `"Hoje"` remove todo jargão técnico e destaca o botão **trilha guiada de 3 passos** (`3 palavras c/ áudio → 1 frase fácil → revisão de 3 toques`).
   - `#banner-diagnostico-cefr` e `#temples-grid` ficam recolhidos atrás de um botão limpo `"🧭 Ver todos os 76 templos e módulos"`.
3. Nenhum conteúdo é trancado: 1 toque alterna entre **Primeiros Passos** e **Modo Completo**.
