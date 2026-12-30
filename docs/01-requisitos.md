# Requisitos e Discovery — English Autêntico PWA (Evolução v2)

**Status:** `APROVADO` — Discovery Rodadas 1 e 2 concluídas (Zero `PENDENTE` bloqueante; modo `/auto-process` ativado em `2026-12-29`).  
**Documento companheiro:** [pesquisa-melhorias.md](file:///mnt/c/Users/bruno/Documents/english-autentico/docs/pesquisa-melhorias.md)  
**Restrição:** nenhum código do app foi modificado durante esta etapa.

---

## 1. Respostas Registradas (`/discover` — Rodada 1)

| ID | Tema | Decisão Confirmada |
|---|---|---|
| **A1** | Público-alvo | **Unificado (`a + b + c`)**: autodidatas brasileiros (A1–C2, celular/PC), atendendo explicitamente **iniciantes absolutos (A1–A2) que desistem fácil** e **intermediários (B1–B2) travados no platô**, sem sacrificar a profundidade até C2. |
| **A2** | Objetivo principal | **`d`**: equilíbrio entre **Retenção/Hábito diário** + **Velocidade real de aquisição/fluência** + **Craft visual/UX padrão Awwwards**. |
| **B1** | Dispositivo líder | **`a`**: **Mobile-first** (micro-sessões em PWA no celular, escalando bem para desktop). |
| **D1** | Arquitetura | **`b`**: **Híbrida** — núcleo 100% offline-first, Vanilla JS e custo zero; integrações opcionais (ex.: BYOK de API de IA do usuário) nunca podem quebrar o modo offline. |
| **G1** | Ousadia visual (Awwwards) | **`c`**: documentar **ambos os caminhos** — Caminho A (*Quick Wins Refinados*) e Caminho B (*Visão Ousada Editorial/Awwwards*). |
| **K1** | Ferramentas autorizadas | **`a`**: todas (`search_web`, browser ao vivo no Awwwards e no app local, leitura de código/docs e terminal). |
| **K2** | Entregável | **`c`**: documentos persistidos em `docs/` + resumo executivo no chat. |

---

## 2. Personas / Lentes Unificadas

| Código | Perfil | Dor Central | O que o App Precisa Entregar |
|---|---|---|---|
| **P1** | **Iniciante Absoluto (A1–A2)** | Desiste nos primeiros dias por sobrecarga visual, jargão técnico, termos em inglês no modo PT e sensação de "por onde começo?". | Trilha guiada linear, 1 CTA principal (*"3 min agora"*), zero jargão, títulos traduzidos em PT, *Tiny Habits* e reparo compassivo de streak. |
| **P2** | **Intermediário no Platô (B1–B2)** | Entende bem passivamente, mas trava para falar/escrever; conteúdo didático entedia e nativo cansa demais. | Conteúdo `i+1` (cobertura lexical 92–98% via `CoverageMeter`), mineração de frases em 1 toque, ponte Input→Output (`Pronunciation` + `ProductionValidator`) e *interleaving*. |
| **P3** | **Autodidata Avançado (C1–C2)** | Precisa de precisão, ritmo flexível, phrasal verbs, nuances e controle sobre revisão FSRS sem infantilização. | Acesso livre ao Bento Grid completo, imersão `EN`, FSRS calibrado (anti-avalanche), `Phrasal Verbs` (415) e ferramentas de laboratório (`IAImport`, `ThemeStudio`). |

---

## 3. Requisitos Funcionais (`RF`)

| ID | Requisito | Perfis | Camada | Prioridade |
|---|---|---|---|---|
| **RF-01** | **Correção de integridade e navegação**: corrigir botão `👤 Perfil` (a partir de `#stories`), rota `#templos`, template literal `{a}/{b}`, vazamento `it-IT` no seletor de voz, divergência de contagem de templos (`50/51/76` + `temple-36.json` vazio), ícones duplicados e flash de hidratação no header. | P1, P2, P3 | Offline | Alta |
| **RF-02** | **Idioma coerente em modo `PT`**: eliminar rótulos HTML padrão em italiano (`Templi`, `Dialoghi`, etc.) e traduzir blocos em inglês expostos no modo PT (`Grammar` A1, `Pronunciation`, `Profile`, `Study Reminders`, `THE MIRROR`). | P1, P2 | Offline | Alta |
| **RF-03** | **Onboarding comportamental (`B=MAP` + `Se–Então`)**: substituir os 3 slides estáticos por fluxo rápido com (a) escolha de lente ou `VocabDiagnostic`, (b) meta mínima diária (2 / 5 / 10 min) e (c) intenção de rotina (*Se–Então*) vinculada ao lembrete local. | P1, P2, P3 | Offline | Alta |
| **RF-04** | **Tela âncora `"Hoje"` (Ação Única em 3s)**: apresentar acima da dobra um único CTA principal (*"Sessão de Hoje"*), opção **"Dia Corrido (2 min)"**, barra de progresso de sessão (Zeigarnik) e **Bento Grid modular** por habilidade, preservando acesso livre a todos os módulos. | P1, P2, P3 | Offline | Alta |
| **RF-05** | **Três lentes adaptativas (sem trancar conteúdo)**: ajustar densidade da Home, idioma padrão e recomendações conforme o perfil (`P1`, `P2`, `P3`), mantendo troca manual livre a qualquer momento. | P1, P2, P3 | Offline | Alta |
| **RF-06** | **Evolução do motor SRS e proteção anti-avalanche**: alinhar documentação/UI com a versão real do algoritmo (ou evoluir `FSRS-4.5 → FSRS-5/6` com `same-day reviews` `w17..w20`); pausar automaticamente novos cards em backlog; separar fila `"Hoje"` de `"Atrasados"` (ordenação por *descending retrievability*); permitir *interleaving* entre módulos. | P1, P2, P3 | Offline | Alta |
| **RF-07** | **Lembretes éticos, consolidação noturna e *Streak Repair***: substituir copy de culpa em inglês por notificações bilíngues ancoradas no plano *Se–Então*, incluir opção de revisão leve pré-sono e permitir reparo compassivo de sequência após ausência. | P1, P2 | Offline | Média |
| **RF-08** | **Ponte `i+1` (Laufer 95%) na biblioteca**: exibir % de cobertura lexical do `CoverageMeter`, tempo estimado, sinopse em PT e ordenação A1→C2 em `Stories`, `Dialogues` e `Songs`, com destaque para a faixa **92%–98%**. | P2, P3 | Offline | Alta |
| **RF-09** | **Mineração de frases em 1 toque (*Sentence Mining*)**: permitir salvar qualquer frase/palavra vista em `Stories`, `Dialogues` ou `Songs` diretamente nos Flashcards com contexto e áudio, sem sair da leitura. | P2, P3 | Offline | Alta |
| **RF-10** | **Shadowing 2.0 & Output de baixa ansiedade**: adicionar navegação Anterior/Próxima em `#pronunciation`, legenda dos indicadores visuais, feedback não-punitivo por palavra via `SpeechRecognition`, regravação rápida e micro-desafio de `ProductionValidator` ao final de diálogos/histórias. | P1, P2, P3 | Offline | Média |
| **RF-11** | **Micro-lições NMA em 7 passos com *step scrubber***: transformar cada lição de `Grammar` em fluxo passo-a-passo navegável por scrubber tátil no mobile, destacando claramente a *Lesson 1 / Próxima lição*. | P1, P2 | Offline | Média |
| **RF-12** | **Modo Foco Imersivo & Biblioteca com filtros combinados**: recolher chrome (header/nav) durante sessões ativas de Flashcards, Leitura e Shadowing; oferecer acordeões para revelar tradução/notas culturais sob demanda e filtros combinados (Nível + Cobertura + Tema). | P2, P3 | Offline | Média |
| **RF-13** | **Roleplay conversacional opcional (BYOK / fallback `IAImport`)**: modo opcional para praticar cenários reais com chave de API fornecida localmente pelo usuário (ou fluxo copiar/colar existente), nunca obrigatório para o uso offline. | P2, P3 | Híbrida opcional | Baixa |
| **RF-14** | **Gerador opcional de conteúdo `i+1` (BYOK / fallback `IAImport`)**: gerar micro-histórias ou exercícios focados nas palavras difíceis/esquecidas do aluno no FSRS. | P2, P3 | Híbrida opcional | Baixa |
| **RF-15** | **Telemetria de competência real (anti-overjustification)**: além de XP/nível, exibir métricas significativas no Perfil e no fechamento de sessão (ex.: % estimado de compreensão de textos A2/B1, palavras consolidadas fora de risco, consistência semanal). | P1, P2, P3 | Offline | Média |

---

## 4. Requisitos Não-Funcionais (`RNF`)

| ID | Categoria | Requisito Verificável |
|---|---|---|
| **RNF-01** | **Acessibilidade (WCAG 2.2 AA)** | Remover `maximum-scale=1.0, user-scalable=no` (`index.html:7`); corrigir cascata `body.dark-mode` (`css/english.css` vs `css/variables.css`) garantindo contraste ≥ 4.5:1 em claro/escuro e onboarding; alvos de toque mobile ≥ 44×44 px (mín. aceitável 36×36 px em ícones compactos); respeitar `prefers-reduced-motion: reduce`. |
| **RNF-02** | **Ergonomia Mobile-First** | Em `390×844`: header ≤ 56 px, bottom nav com no máximo **5 abas** na zona do polegar (incluindo acesso a `Phrasal Verbs` via hub `Explorar`), 0 px de overflow horizontal, e CTA principal visível acima da dobra. |
| **RNF-03** | **Offline-First & Custo Zero** | 100% dos requisitos `RF-01` a `RF-12` e `RF-15` operam sem internet, sem backend obrigatório e com zero dependências de runtime adicionadas em `package.json`. Recursos híbridos (`RF-13`, `RF-14`) degradam graciosamente para `IAImport` offline. |
| **RNF-04** | **Performance e Peso** | Reduzir carregamento de Google Fonts de 6 para no máximo **2 famílias**; zero flash de conteúdo em inglês/italiano antes da hidratação; manter `sw.js` íntegro (coberto por `tests/pwa_integrity.test.js`). |
| **RNF-05** | **Privacidade & Segurança (LGPD / Local)** | Dados de progresso permanecem no dispositivo (`localStorage`/IndexedDB). Se `RF-13`/`RF-14` forem ativados (BYOK), a chave de API jamais entra em código, logs, commits ou servidor próprio — fica apenas no armazenamento local com aviso claro e opção de limpeza em 1 clique. |
| **RNF-06** | **Regressão & Qualidade** | Todas as entregas preservam `npm test` (unitários/integração) e `npm run test:e2e` (Playwright) verdes, com novos testes cobrindo cada bug corrigido e critério de aceite. |
| **RNF-07** | **Motion Progressivo** | Transições via `View Transitions API` (`document.startViewTransition`) devem ter fallback instantâneo em navegadores sem suporte e respeitar `prefers-reduced-motion: reduce`. |
| **RNF-08** | **Modularidade (Constituição PDCA)** | Novas funcionalidades isoladas por módulo (sem espalhar lógica global em `index.html`) e com *feature flags* / migrações aditivas de `localStorage` (sem quebrar saves existentes). |

---

## 5. Matriz de Rastreabilidade Inicial

| ID | Requisito Resumido | Perfil | Camada | Etapa Alvo (Proposta) | Teste Previsto | Status |
|---|---|---|---|---|---|---|
| **RF-01** | Bugs críticos, rotas, `{a}/{b}`, `it-IT`, templos | P1–P3 | Offline | `v2-E1` | `tests/v2_e1_sanitation.test.js` + QA ao vivo | `CONCLUÍDO (v2-E1)` |
| **RF-02** | Coerência de idioma PT (sem italiano / EN vazando) | P1–P2 | Offline | `v2-E1` | `tests/v2_e1_sanitation.test.js` + QA ao vivo | `CONCLUÍDO (v2-E1)` |
| **RNF-01** | WCAG 2.2 AA (zoom, contraste dark-mode, toque) | P1–P3 | Offline | `v2-E1` | `ux_ergonomics.test.js` + QA ao vivo | `CONCLUÍDO (v2-E1)` |
| **RNF-02** | Mobile-first (header ≤ 56 px, 5 abas thumb-zone) | P1–P3 | Offline | `v2-E1` | `tests/v2_e1_sanitation.test.js` + QA ao vivo | `CONCLUÍDO (v2-E1)` |
| **RNF-04** | Máx. 2 famílias de fonte + sem FOUC + SW íntegro | P1–P3 | Offline | `v2-E1` | `tests/pwa_integrity.test.js` + `v2_e1_sanitation.test.js` | `CONCLUÍDO (v2-E1)` |
| **RF-03** | Onboarding `B=MAP` + `Se–Então` + diagnóstico | P1–P3 | Offline | `v2-E2` | `tests/v2_e2_habit_fsrs.test.js` + QA ao vivo | `CONCLUÍDO (v2-E2)` |
| **RF-04** | Tela `"Hoje"` + Modo Dia Corrido + Bento Grid | P1–P3 | Offline | `v2-E2` | `tests/v2_e2_habit_fsrs.test.js` + QA ao vivo | `CONCLUÍDO (v2-E2)` |
| **RF-05** | 3 lentes adaptativas sem trancar módulos | P1–P3 | Offline | `v2-E2` | `tests/v2_e2_habit_fsrs.test.js` + QA ao vivo | `CONCLUÍDO (v2-E2)` |
| **RF-06** | FSRS-5 + anti-avalanche + interleaving | P1–P3 | Offline | `v2-E2` | `tests/v2_e2_habit_fsrs.test.js` + `fsrs_integrity.test.js` | `CONCLUÍDO (v2-E2)` |
| **RF-07** | Lembretes *Se–Então*, pré-sono, Streak Repair | P1–P2 | Offline | `v2-E2` | `tests/v2_e2_habit_fsrs.test.js` + `notificacoes.js` | `CONCLUÍDO (v2-E2)` |
| **RF-15** | Métricas de competência real (anti-overjustification) | P1–P3 | Offline | `v2-E2` | `tests/v2_e2_habit_fsrs.test.js` + QA ao vivo | `CONCLUÍDO (v2-E2)` |
| **RF-08** | Ponte `i+1` (Laufer 95%) em Stories/Dialogues/Songs | P2–P3 | Offline | `v2-E3` | `tests/v2_e3_i1_mining_shadowing.test.js` + QA ao vivo | `CONCLUÍDO (v2-E3)` |
| **RF-09** | Mineração de frases em 1 toque para Flashcards | P2–P3 | Offline | `v2-E3` | `tests/v2_e3_i1_mining_shadowing.test.js` | `CONCLUÍDO (v2-E3)` |
| **RF-10** | Shadowing 2.0 + Output baixa ansiedade | P1–P3 | Offline | `v2-E3` | `tests/v2_e3_i1_mining_shadowing.test.js` + QA ao vivo | `CONCLUÍDO (v2-E3)` |
| **RF-11** | Micro-lições NMA 7 passos com *step scrubber* | P1–P2 | Offline | `v2-E4` | `tests/v2_e4_editorial_nma.test.js` + QA ao vivo | `CONCLUÍDO (v2-E4)` |
| **RF-12** | Modo Foco Imersivo + View Transitions + filtros | P2–P3 | Offline | `v2-E4` | `tests/v2_e4_editorial_nma.test.js` + QA ao vivo | `CONCLUÍDO (v2-E4)` |
| **RNF-07** | View Transitions com fallback e reduced-motion | P1–P3 | Offline | `v2-E4` | `tests/v2_e4_editorial_nma.test.js` | `CONCLUÍDO (v2-E4)` |
| **RF-13** | Roleplay conversacional opcional (BYOK / IAImport) | P2–P3 | Híbrida | `v2-E5` | `tests/v2_e5_byok_hybrid.test.js` + QA ao vivo | `CONCLUÍDO (v2-E5)` |
| **RF-14** | Gerador opcional de conteúdo `i+1` (BYOK / IAImport) | P2–P3 | Híbrida | `v2-E5` | `tests/v2_e5_byok_hybrid.test.js` + QA ao vivo | `CONCLUÍDO (v2-E5)` |
| **RNF-03** | Offline-first & zero runtime deps no núcleo | P1–P3 | Offline | `v2-E1`–`v2-E5` | `package.json` + `tests/v2_e5_byok_hybrid.test.js` | `CONCLUÍDO (v2-E5)` |
| **RNF-05** | Privacidade/LGPD local e isolamento de chave BYOK | P1–P3 | Híbrida | `v2-E5` | `tests/v2_e5_byok_hybrid.test.js` + `security.test.js` | `CONCLUÍDO (v2-E5)` |
| **RNF-06** | Regressão acumulada (unit + E2E) | P1–P3 | Todas | `v2-E1`–`v2-E5` | `npm test` (240/240 + 10/10) + QA ao vivo (`B-11` pendente WSL) | `CONCLUÍDO (v2-E5)*` |
| **RNF-08** | Modularidade + migrações aditivas + feature flags | P1–P3 | Todas | `v2-E1`–`v2-E5` | Contratos + `v2_e1`..`v2_e5` testes | `CONCLUÍDO (v2-E5)` |

---

## 6. Decisões Confirmadas (`/discover` — Rodada 2)

| ID | Decisão | Escolha Aprovada | Justificativa |
|---|---|---|---|
| **G2 (P-01)** | Trilha visual | **`c`** — Faseado: Caminho A em `v2-E1` → Caminho B progressivo em `v2-E2`/`v2-E4` | Elimina bugs e entrega mobile-first rápido antes do visual editorial completo. |
| **C1 (P-02)** | Algoritmo SRS | **`b`** — Evoluir `FSRS-4.5 → FSRS-5/6` (*same-day reviews* `w17..w20`, migração aditiva) + Escudo Anti-Avalanche | Entrega o que o app já promete e reduz carga diária (~20–30%) preservando saves. |
| **C2** | `temple-36.json` vazio & contagem `50/51/76` | **`a`** — Popular Templo 36 (20 palavras B2 reais) e padronizar contagem por fonte única (76 templos) | Remove divergência na raiz e elimina buracos na trilha. |
| **C3** | Bottom nav mobile (5 abas) | **`a`** — `Início`, `Revisar`, `Praticar`, `Explorar` (hub com todos os módulos + `Phrasal Verbs`), `Perfil` | Garante alvos ≥ 44×44 px na zona do polegar sem truncar rótulos. |
| **E1 (P-03)** | Camada Híbrida BYOK (`RF-13`/`RF-14`) | **`a`** — Alocar na onda `v2-E5` com chave apenas local e botão de limpeza | Protege o núcleo gratuito/offline primeiro. |
| **G3** | Par tipográfico (redução 6 → 2 fontes) | **`a`** — `Inter` (UI) + `Lora` (editorial/inglês) | Reduz peso de carregamento e maximiza legibilidade mobile. |
| **K3** | Modo de execução | **`/auto-process`** (seguindo recomendações em sequência contínua `P → D → C → A`) | Mantém portões objetivos de teste/verificação e segurança (`v2-eN-fechada` sem push/deploy automático). |

---

## 7. Convenção de Tags de Rollback (Evolução v2 & v3)
A tag `e1-fechada` já existe no histórico git (`e24d8e5`), a Evolução v2 usou `v2-e1-fechada` .. `v2-e5-fechada` (`v2.0.0`), e a **Evolução v3** (originada pela análise multi-agente [analise-mirofish.md](file:///mnt/c/Users/bruno/Documents/english-autentico/docs/analise-mirofish.md)) usa **`v3-e1-fechada` .. `v3-e5-fechada`** → **`v3.0.0`**.

---

## 8. Requisitos da Evolução v3 (Pós-MiroFish `v2.0.0`)

| ID | Requisito | Origem MiroFish | Etapa Alvo | Teste Previsto | Status |
|---|---|---|---|---|---|
| **RF-16** | **Limpeza editorial & i18n**: remover `"-- Seleziona tempio --"`, `"⚙️ Options"`, `"PT→IT"`, padronizar `stor_001` para inglês americano (`neighbor`/`neighborhood`). | QW1 (Beatriz/Thiago) | `v3-E1` | `tests/v3_e1_quickwins.test.js` + QA ao vivo | `CONCLUÍDO (v3-E1)` |
| **RF-17** | **iOS Safari honesto + Lembrete `.ics`**: detectar iOS Safari, exibir guia visual *Compartilhar → Adicionar à Tela Inicial* + aviso honesto e gerar arquivo `.ics` diário (RFC 5545) no Perfil e no Onboarding. | QW2 (Fernanda/Beatriz) | `v3-E1` | `tests/v3_e1_quickwins.test.js` + QA ao vivo | `CONCLUÍDO (v3-E1)` |
| **RF-18** | **Shadowing honesto + Microdrills Fonéticos Brasileiros**: calibrar feedback ASR (`"Ótimo ritmo!"` + nota transparente contra falsa certificação) e incluir 4 microdrills de pares mínimos (`/θ/ vs /t/`, `/iː/ vs /ɪ/`, `-ed`, *schwa* `/ə/`). | QW3 + A2 (Marina/Camila) | `v3-E1` | `tests/v3_e1_quickwins.test.js` + QA ao vivo | `CONCLUÍDO (v3-E1)` |
| **RF-19** | **Roleplay transparente & persistência BYOK**: avisar explicitamente no modal offline que não é IA conversacional e facilitar acesso à persistência opcional em `localStorage`. | QW4 (Rafael/Thiago) | `v3-E1` | `tests/v3_e1_quickwins.test.js` + QA ao vivo | `CONCLUÍDO (v3-E1)` |
| **RF-20** | **Preset Avançado de SRS + `revlog`**: toggle Modo Rápido (`0ms` + `Espaço=Bom`), teto diário configurável (`15/30/50/ilimitado`), passo intra-diário no `Again` (máx. 2 re-tentativas/sessão) e log compacto em `en_fsrs_revlog` preservando `card.history.slice(-5)`. | QW5 (Lucas/Rafael/Marina) | `v3-E1` | `tests/v3_e1_quickwins.test.js` + `fsrs_integrity.test.js` | `CONCLUÍDO (v3-E1)` |
| **RF-21** | **Modo Primeiros Passos (14 dias sem jargão) vs. Modo Completo**: esconder siglas técnicas e colapsar os 76 templos/11 módulos para iniciantes, com trilha guiada de 3 passos (3 palavras → 1 frase → micro-revisão) e alternador 1-toque. | E2 (Camila/Fernanda/Marina) | `v3-E2` | `tests/v3_e2_starter_mode.test.js` + QA ao vivo | `CONCLUÍDO (v3-E2)` |
| **RF-22** | **Sync *local-first* opt-in com *merge* determinístico + alerta iOS**: `SyncEngine.mergeStates()` sem sobrescrita destrutiva, código de transferência entre aparelhos, sync opcional via GitHub Gist privado (token nunca exportado) e banner preventivo iOS Safari. | E1 (Consenso 8/8) | `v3-E3` | `tests/v3_e3_sync_merge.test.js` + QA ao vivo | `CONCLUÍDO (v3-E3)` |
| **RF-23** | **Importação fluida direta (texto, `.srt`/`.vtt`, Anki `.tsv`/`.txt`)**: parsers offline seguros com preview de cobertura `i+1` (Laufer 95%) e limpeza de tags/cloze sem exigir prompt JSON manual. | E3 (Lucas/Beatriz/Danilo) | `v3-E4` | `tests/v3_e4_content_importer.test.js` + QA ao vivo | `CONCLUÍDO (v3-E4)` |
| **RF-24** | **Expansão editorial do corpus (`14 → 32` histórias `A1→C2`)**: adicionar 18 histórias em inglês americano autêntico cobrindo `A1`, `A2`, `B1`, `B2`, `C1` e `C2`. | E4 (Beatriz/Lucas/Marina) | `v3-E5` | `tests/v3_e5_corpus_roleplay.test.js` + QA ao vivo | `CONCLUÍDO (v3-E5)` |
| **RF-25** | **Roleplays profissionais ramificados (`4 → 8` cenários)**: adicionar `daily_standup`, `client_meeting`, `salary_negotiation` e `tech_presentation` com árvore ramificada offline e áudio TTS. | E4 (Rafael/Thiago) | `v3-E5` | `tests/v3_e5_corpus_roleplay.test.js` + QA ao vivo | `CONCLUÍDO (v3-E5)` |
| **RNF-09** | **Zero regressão `v2.0.0` + Zero runtime deps**: manter `package.json` sem deps de runtime, `fsrs_integrity`, `pwa_integrity`, `security` e `v2_e1..e5` 100% verdes. | Constituição | `v3-E1`–`v3-E5` | `npm test` (`258/258` + `10/10`) | `CONCLUÍDO (v3-E5)` |
| **RNF-10** | **Isolamento estrito de segredos em Sync/BYOK**: `en_byok_key`, `en_byok_config` e `en_sync_token` nunca entram em backups JSON, códigos de transferência ou Gist sincronizado. | LGPD/STRIDE | `v3-E3` | `tests/v3_e3_sync_merge.test.js` | `CONCLUÍDO (v3-E3)` |
| **RNF-11** | **CSP mínima e explícita**: `connect-src` adiciona apenas `https://api.github.com` em `v3-E3` (sem wildcards). | OWASP | `v3-E3` | `tests/v3_e3_sync_merge.test.js` | `CONCLUÍDO (v3-E3)` |

---

## 9. Requisitos da Evolução v4 (UI Primitives & Leitura Interativa — `v4-E1`)

**Origem:** Referências exploradas em `https://www.shadcn.io/` (Pacote 1 Recomendado: *Circular Progress*, *Annotation Text*, *Toggle Tooltip* & *Easings*).  
**Convenção de tags:** `v4-e1-fechada`.

| ID | Requisito | Origem | Etapa Alvo | Teste Previsto | Status |
|---|---|---|---|---|---|
| **RF-26** | **Anel SVG `Circular Progress` acessível**: exibir progresso radial (`role="progressbar"`, `--cp-*`, tons Laufer) no Medidor de Cobertura 95% (`js/coverage_meter.js`), no resultado do Diagnóstico CEFR (`js/diagnostico.js`) e no Card "O Espelho" do Perfil (`js/profile.js`). | `shadcn.io/ui/circular-progress` | `v4-E1` | `tests/v4_e1_ui_primitives.test.js` + QA ao vivo | `CONCLUÍDO (v4-E1)` |
| **RF-27** | **`Annotation Text` (SVG + CSS puro)**: marcações estilizadas "feitas à mão" (`<mark>`/`<s>`, path determinístico) no Desafio Indutivo da Gramática (`js/grammar.js`) e correção visual `renderCorrectionDiff` no Modo Sem Rede do Quiz (`js/quiz.js`). | `shadcn.io/text/annotation-text` | `v4-E1` | `tests/v4_e1_ui_primitives.test.js` + QA ao vivo | `CONCLUÍDO (v4-E1)` |
| **RF-28** | **`Toggle Tooltip` touch-friendly + endurecimento `StoriesTranslator`**: popover acionado por clique/toque (auto-flip de viewport, seta dinâmica, `aria-expanded`, fechamento por `Esc`/toque fora, TTS e `+ Salvar no FSRS`) nas palavras das Canções (`js/songs.js`) e nas Chaves de Desbloqueio (`js/coverage_meter.js`), além de corrigir listener `Escape` e `aria-expanded` em `js/stories/translator.js`. | `shadcn.io/ui/toggle-tooltip` | `v4-E1` | `tests/v4_e1_ui_primitives.test.js` + QA ao vivo | `CONCLUÍDO (v4-E1)` |
| **RNF-12** | **Tokens de movimento, A11y & Segurança**: adicionar `--ease-out-expo`, `--ease-out-back`, `--ease-in-out-quart`, `--ease-spring-snappy` em `css/variables.css`; suporte completo a `body.dark-mode` (WCAG 2.2 AA), `@media (prefers-reduced-motion: reduce)`, escape XSS via `Sanitize.escapeHtml` e zero dependências externas de runtime. | `shadcn.io/easings` + Constituição | `v4-E1` | `tests/v4_e1_ui_primitives.test.js` + `npm test` | `CONCLUÍDO (v4-E1)` |
| **RF-29** | **`Voice Selector` pesquisável (US / UK / AU)**: modal acessível com busca instantânea, filtros de sotaque (`Todas`, `US`, `UK`, `AU`), badges de qualidade (`Neural`/`Premium`/`Google`), atalhos `Alt+1–4`, audição rápida (`▶ Ouvir`) sem fechar o modal e persistência via `Profile.savePreferredVoice`. | `shadcn.io/ui/voice-selector` | `v4-E2` | `tests/v4_e2_audio_ui.test.js` + QA ao vivo | `CONCLUÍDO (v4-E2)` |
| **RF-30** | **`Audio Player` compacto em pílula nos Diálogos**: barra com Play/Pause sequencial, Anterior/Próximo, progresso `Turno X / N`, velocidade rápida `0.75x / 1.0x / 1.25x`, mudo e atalhos `K`/`J`/`L`/`M` (bloqueados em inputs). | `shadcn.io/ui/audio-player` | `v4-E2` | `tests/v4_e2_audio_ui.test.js` + QA ao vivo | `CONCLUÍDO (v4-E2)` |
| **RF-31** | **`Transcription` sincronizada nos Diálogos**: realce do turno falado (`data-active="true"`, `aria-current="step"`, `.dial-turno-speaking`), seek imediato ao clicar em qualquer turno e parada limpa ao sair ou trocar de modo. | `shadcn.io/ui/transcription` | `v4-E2` | `tests/v4_e2_audio_ui.test.js` + QA ao vivo | `CONCLUÍDO (v4-E2)` |
| **RNF-13** | **Resiliência de áudio, A11y & Anti-XSS (`v4-E2`)**: limpeza de listeners/fala em `unmount()`, suporte a `body.dark-mode` (WCAG 2.2 AA), `@media (prefers-reduced-motion: reduce)`, escape XSS em nomes de voz/falas e zero dependências externas. | Constituição | `v4-E2` | `tests/v4_e2_audio_ui.test.js` + `npm test` | `CONCLUÍDO (v4-E2)` |
| **RF-32** | **`Timer` tabular no Modo Sobrevivência**: exibir `"5.0s"` em `font-variant-numeric: tabular-nums`, `role="timer"` e estados de limiar (`normal` > 50%, `warning` 30–50%, `critical` <= 30%) sem tremor lateral. | `shadcn.io/ui/timer` | `v4-E3` | `tests/v4_e3_retention_ui.test.js` + QA ao vivo | `CONCLUÍDO (v4-E3)` |
| **RF-33** | **`Confetti` em marcos de conquista**: rajada leve CSS (`8..36` partículas, `aria-hidden="true"`, auto-limpeza em `1150ms`, desativada em `prefers-reduced-motion`) ao encerrar Sobrevivência (`>= 3` cartas / `>= 30` pts) ou concluir Diagnóstico CEFR confiável. | `shadcn.io/button/confetti-button` | `v4-E3` | `tests/v4_e3_retention_ui.test.js` + QA ao vivo | `CONCLUÍDO (v4-E3)` |
| **RF-34** | **Heatmap FSRS acessível com legenda + Tour offline fallback**: células navegáveis por teclado (`role="button"`, `tabindex="0"`, `aria-label`, `Enter`/`Space`), legenda `Menos → Mais` (`l0..l4`), e fallback nativo offline (3 passos) caso `driver.js` esteja indisponível. | `shadcn.io/charts` + `shadcn.io/ui/tour` | `v4-E3` | `tests/v4_e3_retention_ui.test.js` + QA ao vivo | `CONCLUÍDO (v4-E3)` |
| **RNF-14** | **Limpeza de DOM/timers, A11y & Anti-XSS (`v4-E3`)**: zero vazamento de DOM ou timers, suporte a `body.dark-mode` (WCAG 2.2 AA), `@media (prefers-reduced-motion: reduce)`, anti-XSS e zero dependências externas. | Constituição | `v4-E3` | `tests/v4_e3_retention_ui.test.js` + `npm test` | `CONCLUÍDO (v4-E3)` |
