# ADR 0001 — Evolução Faseada (A → B), Tipografia `Inter` + `Lora`, Mobile 5 Abas e Tags `v2-eN-fechada`

**Data:** 2026-12-29  
**Status:** Aceito  
**Etapa:** `v2-E1`

## Contexto
Após auditoria estática, inspeção ao vivo em `localhost:8089` e curadoria de 6 referências premiadas no Awwwards, identificamos bugs críticos de acessibilidade/navegação/locale, 6 Google Fonts simultâneas, sobrecarga de 9 botões no bottom-nav mobile (omitindo `Phrasal Verbs`) e necessidade de evoluir visual e pedagogicamente sem reescrever o motor offline-first existente. Além disso, a tag git `e1-fechada` já existe no histórico (`e24d8e5`).

## Opções Consideradas
1. **Redesign big-bang (Caminho B direto):** alto risco de quebrar testes existentes e atrasar correção de bugs críticos.
2. **Apenas Quick Wins (Caminho A permanente):** resolve higiene, mas não entrega diferenciação editorial/hábito.
3. **Evolução faseada (Caminho A em `v2-E1` → Caminho B progressivo em `v2-E2`/`v2-E4`)**: entrega estabilidade e mobile-first rápido antes de construir tela `"Hoje"`, Bento Grid e `View Transitions`.

## Decisão
- Adotar **Opção 3 (faseada A → B)**.
- Consolidar fontes em **2 famílias (`Inter` + `Lora`)** com papel claro via tokens em `css/variables.css`.
- Substituir bottom-nav mobile de 9 botões por **5 abas ergonômicas** (`Início`, `Revisar`, `Praticar`, `Explorar`, `Perfil`) com `#mobile-explore-sheet` expondo todos os 10 módulos incluindo `Phrasal Verbs`.
- Popular `data/temple-36.json` com 20 palavras B2 reais e derivar contagem total de templos de uma fonte única (`App.TEMPLO_NIVEL_MINIMO`).
- Usar tags **`v2-e1-fechada` .. `v2-e5-fechada`** para preservar `e1-fechada` intacta.

## Consequências
- **Positivas:** carregamento mais leve, conformidade WCAG 2.2 AA (zoom + contraste dark mode + alvos táteis), zero regressão, histórico git limpo e rollback granular por onda.
- **Trade-off aceito:** no mobile, módulos secundários (`Phrasal Verbs`, `Gramática`, `Leituras`, `Diálogos`, `Músicas`, `Quiz`, `Vocabulário`) ficam a 2 toques via hub `Explorar` em troca de alvos ≥ 44×44 px sem truncamento.
