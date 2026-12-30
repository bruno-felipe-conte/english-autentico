# Meta da Etapa `v3-E4` — Importação Fluida Direta (Artigos, Legendas `.srt`/`.vtt` & Anki `.tsv`/`.txt`)

**Objetivo (1 frase):** Permitir importar artigos em texto puro, legendas `.srt`/`.vtt` e baralhos Anki `.tsv`/`.txt` diretamente no app (com preview de cobertura `i+1` Laufer 95% e sanitização XSS), eliminando a fricção de copiar/colar prompts JSON no `IAImport`.

## Resultados Mensuráveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Parsers offline (`RF-23`) | `parsePlainArticle`, `parseSubtitles` (`.srt`/`.vtt`), `parseAnkiTsv` (com cloze e sanitização XSS) | `tests/v3_e4_content_importer.test.js` |
| UI & Preview `i+1` | Modal `#content-importer-modal` com 3 abas, upload local e preview Laufer 95%; botões em `#stories` e `#flashcards` | `tests/v3_e4_content_importer.test.js` + QA ao vivo |
| Regressão & PWA (`RNF-09`) | `node --check` 0 erros, `npm test` 100% verde, `sw.js` `english-v1154` íntegro, `0` console errors | `npm test` + QA ao vivo |
