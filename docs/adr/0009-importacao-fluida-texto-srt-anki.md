# ADR 0009 — Importação Fluida Direta (`ContentImporter`: Artigos, `.srt`/`.vtt` & Anki `.tsv`)

**Data:** 2026-12-30  
**Status:** Aceito  
**Etapa:** `v3-E4`

## Contexto
Personas `B1–C2` (`Lucas`, `Beatriz`, `Rafael`, `Danilo`) apontaram que depender de copiar prompts JSON manuais no `IAImport` quebra o fluxo de leitura `i+1` e dificulta trazer vocabulário já estudado no Anki.

## Decisão
1. Isolar `ContentImporter` em **`js/content_importer.js`** (`window.ContentImporter` + `module.exports`) e **`css/content_importer.css`**.
2. Suportar 3 fluxos 100% offline e sanitizados:
   - **Texto/Artigo:** agrupa parágrafos legíveis, calcula cobertura lexical via `CoverageMeter` e salva aditivamente em `en_stories_custom`.
   - **Legendas `.srt`/`.vtt`:** remove `WEBVTT`, índices, timestamps (`-->`) e tags HTML (`<i>`, `<b>`, `<font>`), agrupa ~4 falas/parágrafo e salva em `en_stories_custom`.
   - **Anki `.tsv`/`.txt`:** aceita separadores `\t` ou `;`, ignora comentários `#`, converte cloze `{{c1::word}}` → `word`, remove HTML e salva aditivamente (sem duplicatas) em `en_vocab_custom`.
3. Toda string exibida passa por `Sanitize.escapeHtml` e toda string persistida tem `<` / `>` removidos.
