# ADR 0005 — Camada Híbrida Opcional BYOK (`ByokAI`) com Fallback 100% Offline

**Data:** 2026-12-29  
**Status:** Aceito  
**Etapa:** `v2-E5`

## Contexto
Os requisitos `RF-13` (Roleplay conversacional situacional) e `RF-14` (Gerador de micro-histórias `i+1` focado nas palavras difíceis do aluno no FSRS) agregam alto valor aos perfis `B1–B2` e `C1–C2`, mas exigem preservar a garantia arquitetural **`D1: b`** e **`RNF-03`**: o English Autêntico PWA deve permanecer **100% gratuito, offline-first e sem backend próprio**, com **zero vazamento de chaves de API** (`RNF-05`).

## Decisão
1. Isolar a camada híbrida em um único módulo opcional: **`js/byok_ai.js`** (`window.ByokAI` + `module.exports`) e **`css/byok_ai.css`**.
2. **Isolamento estrito da chave BYOK (`RNF-05`)**:
   - Metadados não sensíveis (`provider`, `persist`) ficam em `localStorage['en_byok_config']`.
   - A chave de API fica em **`sessionStorage['en_byok_key']` por padrão** (expira ao fechar a aba). Persistência em `localStorage['en_byok_key']` só ocorre sob **opt-in explícito** (`persist === true`).
   - `clearKey()` apaga ambos os armazenamentos em 1 clique.
   - A chave **nunca** é escrita em `console.*`, **nunca** é incluída em `Profile.exportBackup()` / `exportCustomContent()`, e **nunca** é enviada a servidor próprio.
3. **CSP restritiva explícita**: `connect-src` em `index.html` autoriza apenas `https://generativelanguage.googleapis.com` e `https://api.openai.com` (além dos endpoints de tradução já existentes).
4. **Fallback educativo 100% offline**:
   - Sem chave ou sem rede, o **Roleplay** funciona com 4 cenários reais (`airport`, `coffee`, `interview`, `restaurant`), dicas práticas, áudio TTS via `App.speak`, avaliação heurística local e prompt copiável para `IAImport`.
   - O **Gerador `i+1`** coleta automaticamente as palavras difíceis do `flashcardData` (priorizando `lapses`/`erros` e baixa `stability`), monta prompt JSON compatível com `IAImport` / `StoriesLoader._normalize` (com cópia em 1 clique) e, se o usuário ativar BYOK, gera e salva a história sanitizada de forma aditiva em `en_stories_custom`.
5. **Segurança na borda**: toda saída de LLM exibida no DOM passa por `Sanitize.escapeHtml`, e histórias importadas são validadas e sanitizadas antes da persistência.
