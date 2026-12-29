# ADR 0003 — Ponte `i+1` (Laufer 95%), Sentence Mining Contextual & Shadowing 2.0

**Data:** 2026-12-29  
**Status:** Aceito  
**Etapa:** `v2-E3`

## Contexto
Alunos no platô `B1–B2` abandonam textos nativos quando não sabem o grau real de dificuldade antes de abrir, e não conseguem transformar palavras lidas em flashcards com contexto de frase em 1 toque. Além disso, o estúdio de pronúncia (`#pronunciation`) deixava o botão do microfone abaixo da dobra em `1280×800` e não tinha botões `← Anterior` / `Próxima →`.

## Decisão
1. Integrar `CoverageMeter` diretamente na renderização de cards de `Stories`, ordenando por CEFR (`A1→C2`), exibindo sinopse PT, tempo estimado, badge de cobertura e pré-aquecimento **`🔑 5 Chaves`** antes da leitura.
2. Enriquecer `StoriesTranslator` com `mineSentence()` preservando a frase real de contexto (`exemplo`) e metadado `_mined: true`, reaproveitando as chaves existentes `en_vocab_custom` / `en_flashcards`.
3. Reduzir o filtro afetivo em `Pronunciation` substituindo erro vermelho punitivo por âmbar gentil, escondendo barras `#dojo-wave` inativas, compactando o card para o microfone caber acima da dobra em `1280×800` e adicionando `prev()`/`next()`.
