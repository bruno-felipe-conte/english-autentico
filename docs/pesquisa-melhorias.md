# Dossiê de Pesquisa e Melhorias — English Autêntico PWA

**Data:** 2026-12-29  
**Escopo aprovado (`/discover` Rodada 1):** Público unificado (`A1–A2` iniciantes que desistem fácil + `B1–B2` intermediários no platô + `C1–C2` autodidatas avançados) · Objetivo equilibrado (Retenção/Hábito + Fluência real + Craft Awwwards) · Mobile-first (PWA) · Arquitetura híbrida (núcleo 100% offline-first / Vanilla JS / custo zero + camada opcional) · Dois caminhos visuais (Caminho A: Quick Wins Refinados; Caminho B: Visão Ousada Editorial/Awwwards).  
**Regra desta entrega:** nenhum arquivo de código da aplicação foi alterado.

---

## 1. Raio-X do English Autêntico Hoje

### 1.1 Proposta de Valor e Pontos Fortes Reais (não reimplementar)
O **English Autêntico** já entrega uma base pedagógica e técnica rara em PWAs gratuitos e offline-first (`Zero Runtime Dependencies` em `package.json`, `207+10` testes unitários/integração e `29/29` E2E Playwright aprovados segundo `docs/04-registro-pdca.md`):

- **Acervo medido diretamente em `data/`**:
  - `data/grammar.json`: **5 módulos, 90 lições** (A1–C2) com metodologia NMA de 7 passos.
  - `data/phrasal_verbs.json`: **415 phrasal verbs** com classificação sintática, prática FSRS e mini-game.
  - `data/temple-*.json`: **76 arquivos** (sendo `temple-36.json` vazio: 0 palavras e 0 quizzes).
  - `data/pronunciation.json`: **26 frases** com `MediaRecorder` e `SpeechRecognition`.
  - `data/songs.json`: **16 músicas** (cloze lyrics).
  - `data/dialogues.json`: **15 diálogos** situacionais.
  - `data/stories.json`: **14 histórias** paginadas com tradutor inline.
- **Motores científicos e técnicos já embarcados**:
  - **FSRS + Curva de Ebbinghaus** (`js/flashcards.js`, `js/ebbinghaus.js`).
  - **"O Espelho"**: `CoverageMeter` (limiar de 95% de Laufer em `js/coverage_meter.js`) + `VocabDiagnostic` adaptativo com pseudopalavras (`js/diagnostico.js`).
  - **"A Provocação"**: `ProductionValidator` com tolerância Levenshtein ≤ 1 e diagnóstico morfológico (`js/production.js`).
  - **Áudio & DSP offline**: `VoiceEngine` com chunking, ranking neural e masterização Web Audio + `AudioCache` (`js/voice_engine.js`, `js/audio_cache.js`).
  - **Extensibilidade sem servidor**: `IAImport` (prompt→JSON para diálogos, músicas, pronúncia) e `ThemeStudio` (temas e arte SVG).
  - **Acessibilidade de movimento**: bloco global `@media (prefers-reduced-motion:reduce)` já presente em `css/english.css:1027`.

### 1.2 Gargalos Empíricos Encontrados (Código + Inspeção ao Vivo `localhost:8089`)

Inspeção estática somada à navegação real em **desktop (`1280×800`)** e **mobile (`390×844`)** via subagente browser (host-verificado em `http://localhost:8089`):

#### A. Arquitetura de Informação, Hábito e Carga Cognitiva
1. **Paralisia de escolha e ausência de "Próxima Ação em 3 segundos"**: a Home (`#sec-temples`) coloca acima da dobra: banner de meta com prazo, card `O ESPELHO` com jargão acadêmico (*"correção de Abbott e projeção de autonomia (Laufer 95%)"*), heatmap vazio e `Palavra do Dia` (`GOOD NIGHT`). **A seção `Sua Jornada` e o Templo 1 ficam abaixo da dobra**, sem card de `Continuar` no estado inicial.
2. **Header e navegação congestionados no mobile (`390×844`)**:
   - Cabeçalho ocupa ~170 px (~20% da tela), perde o título `"English Autentico"` (sobra `"US"`) e empilha 6 botões + 5 métricas em 3 linhas.
   - A `Navegação Rápida Inferior` espreme **9 botões** (~42 px de largura), trunca `"Ouvir e Re..."`, abrevia `"Vocab"` e **omite `Phrasal Verbs`**.
3. **Onboarding sem diagnóstico nem plano de hábito (`js/onboarding.js`)**: apenas 3 slides estáticos com jargão técnico (*"algoritmo FSRS-4.5"*, *"modo imersão 3D"*, *"cloze lyrics"*), nomes que não batem com o menu lateral real (*Stories* vs *Leituras*; *Dialogues* vs *Diálogos*; *Songs* vs *Músicas*; *Pronunciation* vs *Ouvir e Repetir*), e sem captura de nível, meta ou intenção "Se–Então".
4. **Notificações reativas a culpa (`js/notificacoes.js`)**: texto fixo `"don't lose your streak!"`, sempre em inglês mesmo no modo PT, horário padrão estático `20:00`, sem ancoragem na rotina real do aluno.
5. **Barreira de idioma em modo PT**:
   - Títulos das 30 lições A1 em `#grammar` estão 100% em inglês (*Demonstrative Pronouns*, *Countable vs Uncountable Nouns*).
   - `#pronunciation` mistura `"CONTEXT & CULTURAL ORIGIN"` e `"RHYTHM & INTONATION TIP"` em inglês com dica em português.
   - `#profile` exibe blocos inteiros em inglês (`English Voice (Synthesizer)`, `THE MIRROR`, `Study Reminders`).
   - `#stories` não ordena A1 primeiro, repete `"English Autentico"` como autor em todos os 14 cards e não exibe sinopse em PT nem tempo estimado de leitura.
6. **Progressão inconsistente dos Templos**: exibe todos os 76 templos de uma vez (75 bloqueados) sem agrupamento CEFR; requisitos sobem até `Nível 20` nos templos 6–10, voltam para `Nível 2` no templo 11 e exigem `Nível 99` no templo 36 (que está vazio em `data/temple-36.json`).

#### B. Bugs Concretos, Contradições e Acessibilidade Encontrados
| Prioridade | Achado | Local / Evidência |
|---|---|---|
| **Crítica** | `maximum-scale=1.0, user-scalable=no` bloqueia zoom mobile (viola WCAG 2.2 AA). | `index.html:7` |
| **Crítica** | `css/english.css` redeclara `body.dark-mode` depois de `css/variables.css`, sobrescrevendo `--cor-pietra: #A8988B` por `#5A4D40` (derruba contraste no modo escuro). | `index.html:11,18` + `css/variables.css:77` + `css/english.css:1035-1041` |
| **Alta** | Botão `👤 Perfil` no cabeçalho não navegou a partir de `#stories` (precisou usar `#profile` via URL). | Inspeção ao vivo em `localhost:8089` |
| **Alta** | Rota `#templos` renderiza `<main>` vazio (rodapé colado no cabeçalho). | Inspeção ao vivo em `localhost:8089` |
| **Alta** | Texto literal de template no Templo 1: `"0/20 {a}/{b} palavras dominadas"`. | Inspeção ao vivo em `localhost:8089` |
| **Alta** | Vazamento de italiano: `"Padrão do Navegador (it-IT)"` no seletor de voz em `#profile`, e rótulos HTML padrão em italiano (`Templi`, `Dialoghi`, `Canzoni`, `Imitazione`, `Vocabolario`, `Grammatica`, `Storie`). | `index.html:111-120` + `#profile` ao vivo |
| **Média** | Contagem conflitante de Templos em 4 lugares (`1/51` no HTML/flash inicial, `1/50` em `js/profile.js:79`, `1/76` no header hidratado, e `temple-36.json` vazio). | `index.html:81`, `js/profile.js:79`, `data/index.json`, `data/temple-36.json` |
| **Média** | Divergência técnica: `AUDIT_REPORT.md` e UI de Flashcards citam **FSRS-5**, mas `js/flashcards.js:2-10` implementa **FSRS-4.5** (17 pesos padrão, sem os pesos `w17..w20` de same-day review / curva adaptativa do FSRS-5/6). | `js/flashcards.js:2-10` vs `AUDIT_REPORT.md` |
| **Média** | Performance de fontes: 6 famílias Google Fonts carregadas simultaneamente (`Playfair Display`, `Lora`, `Cinzel`, `EB Garamond`, `Inter`, `UnifrakturMaguntia`) + CDN `driver.js`. | `index.html:21-22` |
| **Média** | Flash de hidratação mobile (`Level 1`, `XP: 0/500`, `Temples: 1/51`, `Words: 0` → `Nível 1`, `XP: 0/300`, `Templos: 1/76`, `Palavras: 1500`). | Inspeção ao vivo `390×844` |
| **Média** | Baixo contraste no Onboarding (títulos vermelhos sobre fundo azul-marinho), subtítulo duplicado no slide 3 e toast `Salve seu Progresso!` desaparecendo rápido demais. | Inspeção ao vivo `localhost:8089` |
| **Baixa** | Micro-detalhes de UI: ícones duplicados (`🎧 🎧 VELOCIDADE DO ÁUDIO`, `🔊 🔊 Testar Áudio`), `"Total de sessoes"` sem til, falta de botões Anterior/Próxima em `#pronunciation`, 5 pontos dourados sem legenda em `#pronunciation`, instrução `"↑ use o seletor acima"` apontando para o lado errado no desktop em `#flashcards`. | Inspeção ao vivo `localhost:8089` |

---

## 2. Benchmark "Melhores dos Melhores" em EdTech

Análise apenas das referências globais de elite, separando o que gera **retenção + fluência real** dos **dark patterns** que devemos evitar no English Autêntico.

| Referência | Principal Superpoder | O que adotar/adaptar no English Autêntico | Anti-padrões a evitar |
|---|---|---|---|
| **Duolingo** | Motor de hábito: **Path linear** (reduz fadiga de decisão), micro-sessões de ~3 min, *Streak Freeze* como válvula de segurança ética e feedback instantâneo. | Criar uma **Trilha "Hoje / Próximo Passo"** com 1 CTA principal (sem esconder o modo exploratório livre), sessões mínimas de 2–3 min e **Streak Freeze / Reparo Compassivo** para impedir abandono total após faltar 1 dia. | Manipulação emocional/culpa (*guilt-tripping* agressivo), excesso de notificações e sistema de "corações" que pune o aluno por errar. |
| **LingQ / Readlang / Migaku** | Operacionalização do **Input Compreensível (`i+1`)** para romper o platô B1–B2: densidade de palavras desconhecidas visível, leitura sem atrito e *sentence mining*. | Conectar `CoverageMeter` (Laufer 95%) diretamente à escolha de `Stories`, `Dialogues` e `Songs`: mostrar **% de compreensão estimada** antes de abrir cada texto + **captura em 1 toque** de frase/palavra para Flashcards com contexto e áudio (estilo Readlang/Migaku). | Interface burocrática/planilha (fricção do LingQ ao gerenciar centenas de estados amarelos) e excesso de cards que gera fadiga de SRS. |
| **ELSA Speak / Speak** | **Filtro afetivo baixo** (Krashen): ambiente sem plateia, feedback objetivo/neutro por cor, regravação infinita e progressão de micro-sons para frases completas. | Evoluir `#pronunciation` para feedback **não-punitivo e acionável**: diferenciar palavra/som entendido vs. divergente (sem nota vermelha humilhante), botão "Tentar de novo" sem atrito, navegação Anterior/Próxima e microcopy encorajador. | Promessa exagerada de sotaque nativo perfeito ou dependência obrigatória de servidor para treinar voz básica. |
| **Brilliant.org** | **Aprendizado ativo e visual craft**: *chunking* em micro-lições (3–5 min), verificação imediata após cada conceito, widgets táteis e *game feel* limpo (Rive / ustwo). | Fragmentar a Gramática NMA (90 lições) em blocos curtos com **progressão visual de 7 passos** (um passo por tela em mobile) e micro-interações táteis ao acertar exercícios `P→R→C` e `Phrasal Verbs`. | Substituir explicação rigorosa por jogos superficiais sem retenção espaçada. |
| **Anki + FSRS-5/6** | Eficiência matemática de memória: `FSRS-5/6` inclui revisões do mesmo dia (`same-day reviews`) e curva ajustável (`w17..w20`), reduzindo carga de revisões em ~20–30% para retenção de 90%. | Planejar upgrade documentado de **FSRS-4.5 → FSRS-5/6** (ou alinhar documentação até a migração), **limite inteligente anti-avalanche** (zerar novos cards quando há backlog, separar "Hoje" de "Atrasados" com *Descending Retrievability* para vitórias rápidas) e **interleaving** real entre templos/phrasal verbs. | Permitir `Reset` que apaga histórico ou empurrar retenção-alvo acima de 95% (causa explosão exponencial de revisões). |

*Referência adicional de craft mobile (Apple Design Award — Delight and Fun):* **CapWords** demonstra o poder de microinterações físicas táteis, feedback sonoro gostoso e tipografia dinâmica para transformar vocabulário cotidiano em prazer visual — sem estética acadêmica árida.

---

## 3. Benchmark de Craft & Design (`awwwards.com`)

Curadoria de **6 referências reais** inspecionadas diretamente em `https://www.awwwards.com/` via subagente browser (host-verificado, zero bloqueios):

| # | Projeto (Estúdio) | Prêmio / URL no Awwwards | Padrões Concretos de Craft | Tradução Leve para o English Autêntico (PWA) |
|---|---|---|---|---|
| 1 | **VONDER** (REJOUICE®) | SOTD (7.79) + Dev Award (WPO 7.60) · [awwwards.com/sites/vonder](https://www.awwwards.com/sites/vonder) | Contraste editorial (serif itálico expressivo + microcopy direto), **ação única acima da dobra** (pill button de alto contraste) e disciplina de performance. | Hero da tela **"Hoje"**: frase em inglês com tipografia editorial de destaque, contexto discreto e **1 único CTA principal** (*"Começar 3 min"*). |
| 2 | **The Content Architecture** (Edoardo Lunardi) | SOTD (7.46) + Dev Award (8.23 · Motion 9.00 · Resp 8.60 · A11y 7.80) · [awwwards.com/sites/the-content-architecture](https://www.awwwards.com/sites/the-content-architecture) | Paleta estrita de **2 cores** (`#232323`/`#404040` sobre `#EAEAEA`), blocos estruturais orientados a conteúdo e excelência em responsividade/acessibilidade. | Telas de estudo focado (Flashcards, Cloze de Músicas, Exercícios NMA): reduzir competição cromática, deixar o conteúdo respirar e usar CSS View Transitions leves. |
| 3 | **Grids** (Obys Agency) | SOTM + SOTD (7.63) + Dev Award (7.64 · Culture & Education) · [awwwards.com/sites/grids-1](https://www.awwwards.com/sites/grids-1) | Grid suíço estrutural, divisórias finas, numeração modular (`GRIDS \| S03`), alto contraste editorial e microinterações didáticas. | Organizar **Templos, Gramática NMA e Phrasal Verbs** com índice numérico limpo, alinhamento tabular e metadados escaneáveis (nível, duração, % domínio) sem WebGL. |
| 4 | **Dropbox Brand** (Daybreak Studio) | SOTM + SOTD (7.67) + Dev Award (7.80 · Resp 8.60 · Motion 8.40) · [awwwards.com/sites/dropbox-brand](https://www.awwwards.com/sites/dropbox-brand) | **Bento grid modular** com codificação funcional por cor, widgets interativos de demonstração e navegação responsiva exemplar. | Dashboard de exploração por **habilidade** (Escuta, Fala, Memória, Leitura, Estrutura) com cores funcionais consistentes e mini-widgets táteis (ex.: toggle `0.85x / 1.0x`, `Formal / Real`). |
| 5 | **Anime.js** (Julian Garnier) | SOTM + SOTD (7.62) + Dev Award (7.84 · Motion 9.00) · [awwwards.com/sites/anime-js](https://www.awwwards.com/sites/anime-js) | **Paleta neutra quente** (`#DAD5D0`/`#E4E3E3` — descansada para leitura longa), *scroll scrubber* e feedback visual direto da ação. | Refinar a paleta pergaminho atual para tons neutros quentes menos saturados e criar **step scrubber tátil** para avançar frases em `Stories`/`Pronunciation`/`Flashcards`. |
| 6 | **Fine Acts** (HOLOGRAPHIK) | SOTD (7.33) + Dev Award (7.09 · Culture & Education) · [awwwards.com/sites/fine-acts](https://www.awwwards.com/sites/fine-acts) | **Sistema de filtragem combinada**, seções em **acordeão** para divulgação progressiva e arquitetura leve baseada em DOM tradicional. | Biblioteca unificada de `Stories`/`Dialogues`/`Songs`: filtros combinados rápidos (Nível + Cobertura `i+1` + Tema) e acordeões para revelar tradução/notas culturais sob demanda. |

---

### Dois Caminhos Visuais (`G1: c`)

#### Caminho A — Quick Wins Refinados (Baixo risco, preserva identidade atual)
- **Tipografia enxuta**: consolidar 6 Google Fonts em **2 famílias com papel claro** (`Inter` para UI/controles + `Lora` ou `Playfair Display` para display editorial e frases-exemplo), removendo `UnifrakturMaguntia`/`Cinzel`/`EB Garamond` não essenciais (melhora LCP e legibilidade mobile).
- **Correção de tokens e acessibilidade**: remover redeclaração antiga de `body.dark-mode` em `css/english.css`, remover `user-scalable=no` em `index.html:7`, eliminar rótulos HTML padrão em italiano (`index.html:111-120`) e garantir contraste ≥ 4.5:1 no onboarding e dark mode.
- **Mobile thumb-zone real**: reduzir barra inferior mobile de 9 botões apertados para **5 destinos ergonômicos** (`Hoje`, `Revisar`, `Praticar`, `Explorar`, `Perfil` — sendo `Explorar` um sheet/hub limpo com todas as 10 áreas, incluindo `Phrasal Verbs`).
- **Despoluição do header mobile**: reduzir de ~170 px para ≤ 56 px com apenas marca/nível, toggle `PT|EN` e streak compacto (movendo `Tema`, `Som`, `Velocidade`, `CEFR`, `Ajuda` para um drawer/Perfil ou quick-sheet).
- **Microinterações leves**: feedback de toque (`scale(0.96)` + `navigator.vibrate(10)` quando suportado) e transições suaves respeitando `prefers-reduced-motion: reduce`.

#### Caminho B — Visão Ousada Editorial / Awwwards (Reinventa a experiência mantendo o motor)
- **Nova tela âncora `"Hoje"` (VONDER + Dropbox Brand)**: hero editorial calmo com **1 único CTA principal** (*"Sessão de Hoje · ~4 min"*), seguido de um **Bento Grid modular** codificado por habilidade (Memória, Escuta/Fala, Leitura `i+1`, Gramática NMA, Phrasal Verbs).
- **Grid Suíço + Pergaminho Editorial (Grids + Anime.js)**: divisórias finas de 1px, numeração modular (`T01`, `L01`, `PV01`), paleta neutra quente refinada (claro e escuro), hierarquia serif editorial para inglês vs. sans-serif técnica para metadados e tradução.
- **Motion coreografado sem peso**: transições nativas via **View Transitions API** (`document.startViewTransition()` com fallback instantâneo e respeito a `prefers-reduced-motion`), *step scrubber* tátil nas lições/histórias e **Modo Foco Imersivo** (chrome desaparece durante Flashcards, Leitura e Shadowing).
- **Biblioteca com filtragem inteligente (Fine Acts)**: busca única e acordeões de divulgação progressiva (tradução, notas culturais, armadilhas PT→EN só abrem quando o aluno pede).

> **Recomendação estratégica:** executar **Caminho A na Onda E1** (saneamento, bugs, acessibilidade, mobile-first 5 tabs, tipografia enxuta) e evoluir para o **Caminho B na Onda E2/E3** (tela "Hoje", Bento Grid, View Transitions e Modo Foco).

---

## 4. Neurociência, SLA e Engenharia de Hábitos Aplicados ao App

| Mecanismo Científico | Dor Real que Resolve | Perfis Beneficiados | Aplicação Concreta no English Autêntico |
|---|---|---|---|
| **BJ Fogg `B = MAP` (Tiny Habits)** | "Não tenho tempo / energia hoje" — abandono nos primeiros 7 dias. | P1 (A1–A2), P2 (B1–B2) | **Modo "Dia Corrido" (2 min / 5 cards ou 1 frase)** sempre acessível em 1 toque; reduz fricção de habilidade (A) para vencer baixa motivação (M). |
| **Implementation Intentions (`Se–Então`, Gollwitzer) + Habit Stacking (Clear)** | Intenção vaga ("vou estudar todo dia") nunca dispara o hábito. | P1, P2, P3 | No onboarding e em `Notificacoes`: escolher uma **âncora diária** (*"Depois do café / No transporte / Antes de dormir, vou fazer 3 min"*), vinculando o lembrete local a esse horário real. |
| **Fresh Start Effect (Milkman) + Zeigarnik Effect** | Retorno após dias parado gera vergonha e abandono definitivo. | P1, P2 | Marcos semanais leves (*"Nova semana, folha limpa"*), barra de sessão iniciada ("faltam 2 cards para fechar o bloco") e **Reparo Compassivo de Streak** (1 micro-sessão restaura o ritmo sem culpa). |
| **Cognitive Load Theory (Sweller — Carga Extrínseca)** | Paralisia ao ver 10 abas, 6 botões no header, 76 templos e jargão técnico. | P1 (principalmente) | **Progressive Disclosure**: iniciante A1 vê 1 trilha limpa + 3 ações no "Hoje"; controles avançados (`WASM`, `IA JSON`, `Theme Studio`, estatísticas profundas) ficam em `Avançado / Laboratório`. |
| **Desirable Difficulties (Bjork — Espaçamento, Intercalação, Recuperação)** | Ilusão de competência ao revisar sempre o mesmo bloco ou só reconhecer. | P2, P3 | **Sessão Mista (Interleaving)** que combina 1 revisão FSRS + 1 `Phrasal Verb` + 1 micro-exercício de `ProductionValidator` (digitação ativa em vez de só múltipla escolha). |
| **Input Compreensível `i+1` (Krashen) + Laufer 95%** | Platô B1–B2: texto nativo cansa demais ou texto didático entedia. | P2 (principalmente), P3 | Exibir o **Índice de Cobertura (%)** do `CoverageMeter` em cada card de `Stories`/`Dialogues`/`Songs` e recomendar automaticamente conteúdos entre **92%–98%** de palavras conhecidas + **mineração em 1 toque** para Flashcards. |
| **Output Hypothesis (Swain) + Filtro Afetivo Baixo (Krashen)** | "Entendo tudo, mas travo na hora de falar ou escrever." | P2, P3 | Ponte automática **Input → Output**: após cada diálogo/história/lição, 1 micro-desafio de fala (`#pronunciation` sem julgamento) ou frase escrita avaliada pelo `ProductionValidator`. |
| **Dopamina (RPE) + Autodeterminação (SDT — Deci & Ryan) vs. Overjustification** | Gamificação rasa (XP vazio) perde efeito e faz o aluno jogar para pontos em vez de aprender. | P1, P2, P3 | Trocar XP genérico por **recompensas de competência real**: mostrar *"Você agora entende ~X% de textos B1"*, *"12 palavras saindo da zona de esquecimento"*, escolha temática (*Autonomia*) e micro-celebração sutil após concluir blocos. |
| **Consolidação Dependente do Sono & Timing Circadiano** | Esquecimento acelerado de vocabulário recém-aprendido. | P1, P2, P3 | Opção de **Ritual Noturno (3 min antes de dormir)** priorizando revisão leve das palavras vistas no dia (sem conteúdo pesado novo) + introdução de palavras novas no horário de pico escolhido pelo usuário. |
| **Proteção Anti-Avalanche FSRS** | Ficar 4 dias sem abrir gera 120 cards atrasados → usuário desiste do app. | P1, P2, P3 | Ao detectar backlog (`devidas > limite_diario`), pausar automaticamente cards novos, **dividir fila em "Meta de Hoje (10–15)" + "Backlog"** e ordenar por **retrievability decrescente** (vitórias rápidas primeiro). |

---

## 5. Arquitetura de Trilha Unificada (Como juntar A1–A2 + B1–B2 + C1–C2)

O segredo para atender **todos os perfis no mesmo app** sem virar um Frankenstein é usar **1 núcleo + 3 lentes adaptativas** (usando os motores que o app já tem: `VocabDiagnostic` + `CoverageMeter` + `i18n`):

| Dimensão | Lente P1: Iniciante (A1–A2) | Lente P2: Platô Intermediário (B1–B2) | Lente P3: Avançado (C1–C2) |
|---|---|---|---|
| **Meta principal** | Não desistir; vencer ansiedade; construir hábito de 3 min/dia. | Destravar output (fala/escrita) e entender conteúdo autêntico (`i+1`). | Manutenção de alta precisão, nuances, phrasal verbs, escrita e fluência natural. |
| **Tela "Hoje"** | Trilha linear guiada (1 CTA: *"Próximo passo de 3 min"*). Zero jargão técnico. | Misto **Input `i+1` + Output**: 1 revisão anti-avalanche + 1 texto 92–98% cobertura + 1 micro-desafio de fala/escrita. | Sessão livre/modular + foco em `Phrasal Verbs`, nuances C1–C2, histórias nativas e mineração. |
| **Idioma da UI padrão** | `PT` com traduções/apoios claros (títulos de lições traduzidos em PT!). | Híbrido progressivo (`PT` na explicação difícil, `EN` nos comandos/cards). | `EN` Immersion ativo por padrão (com troca rápida `PT\|EN`). |
| **Densidade de módulos visíveis** | 4 pilares visíveis (`Hoje`, `Revisar`, `Ouvir/Falar`, `Gramática Base`); demais em `Explorar`. | Todos os pilares em Bento Grid com destaque para `Stories i+1`, `Dialogues`, `Phrasal Verbs`, `Pronunciation`. | Acesso completo + laboratório (`IAImport`, `ThemeStudio`, estatísticas FSRS avançadas). |
| **Troca de lente** | Automática após `VocabDiagnostic` (< 3 min) ou escolha manual em 1 toque no onboarding/Perfil — **nunca tranca nenhum conteúdo**. | Idem. | Idem. |

---

## 6. Catálogo Priorizado de Melhorias (Matriz Impacto × Esforço)

### 6.1 Camada A — 100% Offline-First / Vanilla JS / Custo Zero (Núcleo)

| ID | Melhoria | Impacto | Esforço | Onda Sugerida |
|---|---|---|---|---|
| **M-01** | **Correção de Bugs Críticos & WCAG 2.2 AA**: remover `user-scalable=no`, corrigir cascata `dark-mode` (`english.css` vs `variables.css`), corrigir botão `Perfil`, rota `#templos`, `{a}/{b}`, leak `it-IT`, rótulos HTML italianos, contagem de templos (`temple-36.json` vazio + `50/51/76`), ícones duplicados e tradução de PT vazando em inglês. | **Altíssimo** | Baixo | **E1 (Fundação & Saneamento)** |
| **M-02** | **Mobile-First Thumb Zone & Header Limpo (Caminho A)**: header mobile ≤ 56 px, bottom nav ergonômica de 5 abas (com hub `Explorar` contendo todas as 10 áreas + `Phrasal Verbs`), consolidação para 2 famílias de fonte e correção do flash de hidratação. | **Altíssimo** | Médio | **E1 (Fundação & Saneamento)** |
| **M-03** | **Onboarding Comportamental (`B=MAP` + `Se–Então`) + 3 Lentes**: substituir 3 slides técnicos por fluxo de 30s: (1) Objetivo/nível ou teste `VocabDiagnostic`, (2) Tempo mínimo diário (2 / 5 / 10 min), (3) Âncora de hábito (*Se–Então*). | **Altíssimo** | Médio | **E2 (Motor de Hábito & Tela Hoje)** |
| **M-04** | **Tela Âncora "Hoje" + Ritual de 2–3 Min (Caminho B leve)**: hero editorial (VONDER) com 1 CTA único, modo "Dia Corrido", sessão mista (*Interleaving*: FSRS + Phrasal/Gramática + Output), barra de progresso de sessão (Zeigarnik) e Bento Grid por habilidade. | **Altíssimo** | Médio | **E2 (Motor de Hábito & Tela Hoje)** |
| **M-05** | **FSRS-5/6 + Proteção Anti-Avalanche + Notificações Compassivas**: atualizar algoritmo (`w17..w20` same-day review) ou alinhar UI/docs; pausa automática de novos cards em backlog; fila "Hoje vs. Atrasados"; *Streak Repair* compassivo; notificações em PT/EN ancoradas no `Se–Então` + modo "Revisão Noturna". | **Alto** | Médio | **E2 (Motor de Hábito & Tela Hoje)** |
| **M-06** | **Ponte `i+1` (Laufer 95%) & Mineração de Frases em 1 Toque**: conectar `CoverageMeter` aos cards de `Stories`/`Dialogues`/`Songs` (badge de % conhecida, ordenação A1→C2, sinopse PT, tempo estimado), e botão "Salvar frase no FSRS" em 1 toque. | **Alto** | Médio | **E3 (Quebra-Platô B1–B2)** |
| **M-07** | **Shadowing 2.0 & Output de Baixa Ansiedade**: adicionar navegação Anterior/Próxima, legenda dos 5 níveis, feedback visual não-punitivo (verde/âmbar por palavra via `SpeechRecognition`), regravação rápida e micro-desafio de `ProductionValidator` após diálogos/histórias. | **Alto** | Médio | **E3 (Quebra-Platô B1–B2)** |
| **M-08** | **Micro-lições NMA & Redesign Editorial (Caminho B completo)**: títulos A1 em PT (modo PT), fluxo passo-a-passo de 7 etapas com *step scrubber*, `View Transitions API` (com fallback + `prefers-reduced-motion`) e Modo Foco Imersivo sem chrome. | **Alto** | Alto | **E4 (Craft Awwwards & NMA)** |

### 6.2 Camada B — Híbrida Opcional (BYOK / API do Usuário — Nunca quebra o modo offline)

| ID | Melhoria Opcional | Impacto | Esforço | Onda Sugerida |
|---|---|---|---|---|
| **H-01** | **Roleplay Conversacional Contextual (BYOK opcional)**: cliente direto para chave de API opcional do usuário (guardada apenas localmente, nunca hardcoded/enviada a servidor próprio) ou fallback *prompt→colar* via `IAImport` já existente. Simula situações reais (imigração, entrevista, restaurante) com feedback suave pós-fala. | **Altíssimo** | Médio | **E5 (Expansão Híbrida Opcional)** |
| **H-02** | **Gerador Automático de Histórias/Exercícios `i+1` (BYOK opcional)**: usa as palavras marcadas/esquecidas do aluno no FSRS para gerar 1 micro-história ou diálogo focado exatamente no `+1` dele (com fallback de prompt copiável no `IAImport`). | **Alto** | Médio | **E5 (Expansão Híbrida Opcional)** |
| **H-03** | **Avaliação Fonêmica Avançada Opcional**: integração opcional de serviço de pronúncia por fonema para quem quiser detalhe além do `SpeechRecognition` nativo (mantendo modo nativo + `MediaRecorder` 100% gratuito e offline). | **Médio** | Alto | **E5 (Expansão Híbrida Opcional)** |

---

## 7. Referências e Fontes Verificadas

### Benchmark EdTech & Algoritmos
- **Duolingo (path redesign, habit loops, streaks, dark patterns)**: [blakecrosley.com](https://blakecrosley.com) · [duolingo.com](https://www.duolingo.com) · [uxdesign.cc](https://uxdesign.cc)
- **LingQ, Readlang & Migaku (`i+1`, platô B1–B2, sentence mining)**: [readlang.com](https://readlang.com) · [migaku.com](https://migaku.com)
- **ELSA Speak & Affective Filter**: [elsaspeak.com](https://elsaspeak.com) · [mindbe-education.com](https://mindbe-education.com)
- **Brilliant.org (micro-lessons & craft)**: [brilliant.org](https://brilliant.org) · [ustwo.com](https://ustwo.com) · [rive.app](https://rive.app)
- **FSRS-4.5 / FSRS-5 / FSRS-6 & Backlog Mitigation**: [open-spaced-repetition / srs-benchmark (github.com)](https://github.com) · [ankiweb.net](https://ankiweb.net)

### Neurociência, SLA e Hábitos
- **BJ Fogg Behavior Model (`B = MAP`)**: [behaviormodel.org](https://behaviormodel.org)
- **Implementation Intentions (Gollwitzer) & Habit Stacking (Clear)**: literatura consolidada resumida nas fontes da pesquisa (`mindspacex.com`, `goalsandprogress.com`)
- **Cognitive Load Theory (Sweller), Desirable Difficulties (Bjork), Output Hypothesis (Swain) & Self-Determination Theory (Deci & Ryan)**: literatura consolidada de psicologia cognitiva e SLA (`kirschnered.nl`, `education-ni.gov.uk`)
- **Dopamine / RPE & Overjustification Effect**: [nih.gov](https://nih.gov) · [brainfacts.org](https://brainfacts.org)
- **Sleep-Dependent Memory Consolidation & Circadian Timing**: [nih.gov](https://nih.gov) · [neurosciencenews.com](https://neurosciencenews.com)

### Craft & Design (Awwwards & Apple Design Awards)
- **VONDER** — [awwwards.com/sites/vonder](https://www.awwwards.com/sites/vonder) *(inspecionado ao vivo)*
- **The Content Architecture** — [awwwards.com/sites/the-content-architecture](https://www.awwwards.com/sites/the-content-architecture) *(inspecionado ao vivo)*
- **Grids (Obys)** — [awwwards.com/sites/grids-1](https://www.awwwards.com/sites/grids-1) *(inspecionado ao vivo)*
- **Dropbox Brand (Daybreak Studio)** — [awwwards.com/sites/dropbox-brand](https://www.awwwards.com/sites/dropbox-brand) *(inspecionado ao vivo)*
- **Anime.js** — [awwwards.com/sites/anime-js](https://www.awwwards.com/sites/anime-js) *(inspecionado ao vivo)*
- **Fine Acts (HOLOGRAPHIK)** — [awwwards.com/sites/fine-acts](https://www.awwwards.com/sites/fine-acts) *(inspecionado ao vivo)*
- **CapWords (Apple Design Award — Delight and Fun)**: [apple.com](https://www.apple.com)

### PWA Mobile-First & Padrões Web
- **View Transitions API & `prefers-reduced-motion`**: [web.dev](https://web.dev) · [chrome.com](https://developer.chrome.com)
