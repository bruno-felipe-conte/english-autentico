# Meta da Etapa `v2-E5` — Camada Híbrida Opcional (BYOK: Roleplay & Gerador `i+1` com Fallback Offline)

**Objetivo (1 frase):** Entregar uma camada híbrida estritamente opcional e isolada (`js/byok_ai.js` + `css/byok_ai.css`) que habilita **Roleplay situacional** (4 cenários reais) e **Gerador de micro-histórias `i+1`** focado nas palavras difíceis do FSRS, com **degradação graciosa 100% offline** (prompt copiável compatível com `IAImport`), chave BYOK mantida localmente com exclusão em 1 clique e zero vazamento para backups/logs/código.

## Resultados Mensáveis
| Métrica | Valor-Alvo | Como Medir |
|---|---|---|
| Isolamento de Chave BYOK (`RNF-05`) | Chave em `sessionStorage` por padrão (`en_byok_key`), opt-in explícito em `localStorage`; `clearKey()` remove ambos; ausente em `Profile.exportBackup()`; zero log da chave | `tests/v2_e5_byok_hybrid.test.js` |
| Roleplay Situacional (`RF-13`) | 4 cenários reais (`airport`, `coffee`, `interview`, `restaurant`), TTS via `App.speak`, avaliação/dica offline sem chave e integração opcional Gemini/OpenAI com chave | `tests/v2_e5_byok_hybrid.test.js` + QA ao vivo |
| Gerador `i+1` Pessoal (`RF-14`) | `coletarPalavrasDificeis()` prioriza lapsos/erros e baixa estabilidade no FSRS; gera prompt JSON compatível com `IAImport` (fallback offline) ou história sanitizada em `en_stories_custom` via BYOK | `tests/v2_e5_byok_hybrid.test.js` + QA ao vivo |
| CSP & Offline-First (`RNF-03`, `RNF-06`, `RNF-08`) | `connect-src` adiciona apenas `https://generativelanguage.googleapis.com` e `https://api.openai.com`; `sw.js` `english-v1149` íntegro; zero dependências runtime em `package.json`; `npm test` 100% verde | `tests/pwa_integrity.test.js` + `tests/security.test.js` + `tests/v2_e5_byok_hybrid.test.js` |
