# Reality Seed — English Autêntico PWA `v2.0.0` (MiroFish)

> **Propósito:** documento-semente (*Reality Seed*) factual e sem viés promocional, pronto tanto para a simulação multi-agente executada neste repositório (`docs/analise-mirofish.md`) quanto para upload direto no motor oficial **`666ghj/MiroFish`**.

---

## 1. Identidade do Produto
- **Nome:** English Autêntico PWA (`v2.0.0`)
- **URL Pública:** `https://bruno-felipe-conte.github.io/english-autentico/`
- **Público-Alvo:** Autodidatas brasileiros (`A1` a `C2`, celular e PC) — atendendo simultaneamente iniciantes absolutos (`A1–A2`) que desistem fácil, intermediários (`B1–B2`) travados no platô e avançados (`C1–C2`).
- **Arquitetura:** PWA 100% offline-first, Vanilla JS, zero dependências de runtime, zero backend próprio, custo zero. Service Worker em `english-v1149`.
- **Modelo de Negócio / Preço:** Totalmente gratuito, sem anúncios, sem assinatura e sem paywall.

## 2. Inventário Real de Recursos (`v2.0.0`)
1. **Tela `"Hoje"` + Onboarding Comportamental (`js/habit_engine.js`):**
   - Onboarding em 3 passos (`B=MAP` + plano `Se–Então` vinculado a lembrete local).
   - Acima da dobra: saudação editorial, **1 CTA principal** (`"Começar Sessão de Hoje (~5 min) →"`), botão **`"⚡ Dia Corrido (2 min)"`**, 7 bolinhas de consistência semanal e **Bento Grid 2×2** de acesso modular.
   - **3 Lentes Adaptativas** (`iniciante`, `intermediario`, `avancado`) que ajustam densidade e recomendações sem bloquear nenhum conteúdo.
   - *Streak Repair* compassivo, escudos de sequência e opção de revisão leve pré-sono.
   - Card de **Competência Real** no Perfil (palavras consolidadas ≥21 dias, em retenção ≥7 dias, consistência semanal, além de XP).
2. **Templos de Vocabulário & FSRS-5:**
   - **76 Templos** (1.520+ palavras organizadas por nível/tema; `temple-36.json` recém-populado).
   - Flashcards com **FSRS-5** (`sameDayStability`, 19 pesos) + **Escudo Anti-Avalanche** (pausa novos cards se houver backlog e ordena atrasados).
   - Modo Sobrevivência e digitação ativa (`ProductionValidator`).
3. **Gramática Estruturada (NMA):**
   - **90 lições** (com as 30 lições A1 traduzidas para PT em `GRAMMAR_PT_TITLES`, mantendo inglês original como subtítulo).
   - Badge **`✨ Comece aqui`** na próxima lição pendente, **`.nma-scrubber`** contínuo por etapas e parser seguro de tabelas Markdown para `<table>` HTML real na Fase 3.
4. **Leituras, Diálogos, Músicas & Ponte `i+1` (Laufer 95%):**
   - **14 histórias nativas** (`A1`–`B2`) ordenadas por CEFR com sinopse em PT, tempo estimado (`⏱️ ~Xm`), cobertura lexical real (`CoverageMeter`), filtro **`🎯 Ideal i+1`** e modal pré-aquecimento **`🔑 5 Chaves`**.
   - ***Sentence Mining* em 1 toque:** salva frase de contexto + áudio diretamente nos Flashcards (`_mined: true`).
   - **415 Phrasal Verbs**, além de módulos dedicados de **Diálogos** e **Músicas** (com sincronia de áudio).
   - Importação manual de livros/histórias/diálogos/músicas via **`IAImport`** (copiar prompt → colar JSON no app).
5. **Shadowing 2.0 (`#pronunciation`):**
   - `SpeechRecognition` local com navegação `Anterior`/`Próxima`, onda oculta quando ociosa, feedback âmbar não-punitivo e microfone acima da dobra em desktop (`1280×800`).
   - **Diagnóstico CEFR (Abbott CAT)** medindo vocabulário passivo/ativo e distância até autonomia (Laufer 95%).
6. **Craft Editorial, Navegação & Acessibilidade:**
   - Tipografia unificada em **2 famílias** (`Inter` + `Lora`), dark mode com contraste WCAG 2.2 AA, zoom mobile liberado (`user-scalable=no` removido).
   - **`View Transitions API`** (com fallback síncrono e respeito a `prefers-reduced-motion: reduce`) e **Modo Foco Imersivo** (oculta header e bottom-nav).
   - Mobile (`390×844`): `#bottom-nav` com **5 abas** (`Início`, `Revisar`, `Praticar`, `Explorar`, `Perfil`) + `#mobile-explore-sheet` com **11 módulos** (`Templos`, `Phrasal Verbs`, `Gramática`, `Leituras`, `Diálogos`, `Músicas`, `Flashcards`, `Quiz`, `Vocabulário`, `Pronúncia`, `Roleplay`).
7. **Camada Híbrida Opcional (`js/byok_ai.js` — BYOK):**
   - Desligada por padrão; nunca obrigatória para o modo offline.
   - **Roleplay situacional** com 4 cenários (`airport`, `coffee`, `interview`, `restaurant`): avaliação heurística local + TTS offline; respostas ao vivo com chave Gemini ou OpenAI do usuário.
   - **Gerador `i+1` pessoal** coletando palavras difíceis do FSRS e gerando prompt JSON compatível com `IAImport` (ou história sanitizada em `en_stories_custom` via BYOK).
   - Chave armazenada em **`sessionStorage` por padrão** (`localStorage` apenas opt-in), nunca incluída em backups/logs/servidores, exclusão em 1 clique.

## 3. Restrições, Limitações e Trade-offs Reais (Honestidade de Produto)
- **Sem conta / sem nuvem / sem sync automático:** progresso fica exclusivamente em `localStorage`/IndexedDB no aparelho. Trocar entre celular e PC exige exportar/importar JSON manualmente.
- **PWA fora das lojas:** não está na Google Play nem na App Store; exige o usuário instalar via navegador ("Adicionar à Tela Inicial").
- **Limitação de notificações no iOS Safari:** lembretes locais dependem do navegador/aba ativa e suporte da plataforma.
- **TTS dependente do SO ou pacote de ~28 MB:** voz neural WASM offline exige download inicial; sem ela, a qualidade varia conforme as vozes instaladas no celular/PC.
- **Amplitude de módulos:** mesmo com o Hero `"Hoje"`, existem 11 áreas no hub `Explorar`, criando risco de fadiga de escolha ou sensação de "app grande demais para 3 min/dia".
- **Acervo nativo finito de leitura:** apenas **14 histórias nativas** (`A1`–`B2`, nenhuma `C1`–`C2` nativa ainda); conteúdo extra depende de `IAImport` manual ou BYOK.
- **Barreira técnica do BYOK:** configurar uma chave de API Gemini/OpenAI ainda é complexo para a maioria dos usuários leigos; sem ela, o Roleplay usa feedback heurístico estático.
- **Zero camada social:** sem amigos, rankings, ligas ou placares públicos (decisão intencional anti-*overjustification*).
- **Observações técnicas conhecidas:** `driver.js` CDN sem SRI (`B-08`); no carregamento frio muito rápido antes da hidratação, o clique inicial em `Perfil` já exigiu navegação por `#profile` em teste automatizado; Playwright CLI local no WSL depende de `libnspr4.so` (`B-11`).

## 4. Concorrentes de Referência
- **Duolingo:** referência de hábito, onboarding instantâneo, fricção zero e notificações; criticado por infantilização, pouca aquisição profunda de fala/leitura e monetização agressiva (vidas/anúncios).
- **LingQ:** referência de imersão `i+1`, leitura massiva com áudio e mineração de vocabulário; criticado por UI densa e preço alto em dólar.
- **Anki:** referência máxima de SRS/FSRS, customização e sync gratuito (AnkiWeb); criticado por curva de aprendizado brutal e estética datada.
- **Speak / ELSA:** referência de prática oral guiada por IA com baixa ansiedade; criticado por assinatura cara.

## 5. Pergunta Central da Simulação (`M2: a`)
> *Como diferentes perfis de autodidatas brasileiros reagem ao English Autêntico PWA `v2.0.0` nos dias **D1, D7 e D30**? Onde exatamente abandonam, o que gera encantamento real ("momento UAU"), como se compara honestamente com Duolingo, LingQ e Anki, quais tensões emergem quando os usuários debatem entre si e quais mudanças para uma **v3** teriam o maior retorno sobre retenção?*
