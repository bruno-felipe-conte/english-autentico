# Análise Multi-Agente (Método MiroFish) — English Autêntico PWA `v2.0.0`

**Data:** 2026-12-30  
**Método:** Simulação multi-agente em 5 etapas inspirada no **`666ghj/MiroFish`** (`Reality Seed` → 8 personas brasileiras divergentes → Rodada 1 de uso `D1→D7→D30` → Rodada 2 de debate/contágio social → `ReportAgent` de síntese estratégica).  
**Semente utilizada:** [mirofish-seed.md](file:///mnt/c/Users/bruno/Documents/english-autentico/docs/mirofish-seed.md) *(pronta para upload direto também no MiroFish oficial)*.  
**Escopo (`M2: a`):** Retenção `D1 → D7 → D30`, atritos reais de UX e comparação honesta com **Duolingo, LingQ, Anki e Speak/ELSA**.

> **Transparência metodológica:** Nenhum código de produção foi alterado. Os percentuais de retenção e NPS representam **estimativas comportamentais simuladas** pelas 8 personas sintéticas (`n = 8`), e não telemetria real de usuários em produção.

---

# Relatório Analítico MiroFish — English Autêntico PWA v2.0.0

> **Escopo & Rigor:** Síntese integral das Rodadas 1 e 2 (`n = 8` personas avaliadoras). Todos os percentuais de retenção refletem estimativas comportamentais simuladas; faixas de impacto no roadmap são hipóteses de priorização (não garantias empíricas).

---

## 1. Diagnóstico Executivo (Veredito em 5 Linhas)

1. **Força central real:** O produto entrega uma combinação rara e gratuita de rigor metodológico sem infantilização — **FSRS-5 real (19 parâmetros)**, **leitura i+1 com cobertura lexical Laufer 95% ("5 Chaves")**, **Sentence Mining em 1 toque**, **Escudo Anti-Avalanche** e o modo **`⚡ Dia Corrido (2 min)`** sem anúncios, sem "vidas" e sem culpa.
2. **Paradoxo fatal de identidade:** Ao empilhar 11 módulos, 76 templos e jargões acadêmicos em um mesmo hub, o app **assusta iniciantes (A1–A2)** logo nos primeiros 60 segundos e **entrega teto raso para avançados e power users (B2–C2)**.
3. **Maior risco de churn da v2.0.0:** **Fragilidade estrutural de persistência e hábito** — zero sincronização automática entre dispositivos (JSON manual sem merge), risco de perda silenciosa de `localStorage` e notificações mortas no iOS Safari, além de chave BYOK volátil em `sessionStorage`.
4. **Sinal de alerta das métricas:** A retenção média **cai de 60,5% (D1) → 26,1% (D7) → 10,5% (D30 R1) → 6,8% (D30 R2)**, com queda unânime de **8/8 personas** após o debate cruzado (`Δ = −3,7 pp` / `−35,2%` relativo sobre médias arredondadas; `−35,7%` sobre exatas `10,5 → 6,75`).
5. **Veredito:** Hoje a `v2.0.0` não perde por falta de funcionalidades, mas por **quebrar confiança e continuidade antes do Dia 14**; os **8/8 avaliadores terminam céticos** (`NPS médio: 5,9/10`; **NPS líquido clássico: −75**).

### Painel de Métricas Agregadas

| Métrica | Valor | Leitura Analítica |
|---|---:|---|
| **Retenção D1 média** | **60,5%** | Boa curiosidade inicial puxada por gratuidade, zero anúncios e estética adulta. |
| **Retenção D7 média** | **26,1%** | Queda de **−34,4 pp (−56,9%)** entre D1 e D7: barreira de onboarding, plataforma e falta de hábito. |
| **Retenção D30 (R1 → R2)** | **10,5% → 6,8%** | Correção de **−3,7 pp** após exposição cruzada de pontos cegos (BYOK, iOS, merge, ASR). |
| **NPS médio (0–10)** | **5,9** | Faixa crítica: nenhuma nota ≥ 8. |
| **NPS líquido (`%Prom − %Detr`)** | **−75** | `0/8` promotores (9–10), `2/8` neutros/passivos (7: Marina, Danilo), `6/8` detratores (5–6). |
| **Sentimento final (R2)** | **8/8 céticos (100%)** | `0` promotor · `0` neutro interessado · `8` cético · `0` detrator declarado no tag MiroFish. |

> **Nota metodológica:** Há diferença entre o rótulo qualitativo MiroFish (`cetico = 8`, `detrator = 0`) e o cálculo clássico de NPS (que trata notas `0–6` como detratoras, gerando `−75`). Em ambos os critérios, **não há nenhum promotor orgânico** na `v2.0.0`.

---

## 2. Curva de Retenção por Segmento

> **Regra de classificação explícita:**
> - **Por CEFR:** `A1–A2` = Camila (A1), Fernanda (A2) · `B1–B2` = Rafael (B1), Thiago (B1), Lucas (B2→C1) · `C1–C2` = Beatriz (C1), Prof. Marina (C1–C2), Danilo (C1). *(Nota de fronteira: se Lucas fosse realocado em `C1–C2`, `B1–B2` teria D30 R2 = 7,5% e `C1–C2` = 7,0%.)*
> - **Por plataforma:** `iOS Safari` = Fernanda, Thiago, Beatriz · `Android/Desktop` = Camila (Android), Rafael (Desktop + Android), Lucas (PC + celular, fora do iOS) · `Avaliadores s/ SO declarado` = Prof. Marina, Danilo.

### 2.1 Visão por Nível CEFR

| Segmento | n | D1 | D7 | D30 R1 | D30 R2 | Δ R1→R2 | NPS médio |
|---|---:|---:|---:|---:|---:|---:|---:|
| **A1–A2** *(Camila, Fernanda)* | 2 | 53,5% | 22,0% | 9,5% | **5,5%** | **−4,0 pp (−42,1%)** | 6,0 |
| **B1–B2** *(Rafael, Thiago, Lucas)* | 3 | 58,3% | 23,3% | 9,7% | **7,0%** | **−2,7 pp (−27,6%)** | 5,3 |
| **C1–C2** *(Beatriz, Marina, Danilo)* | 3 | 67,3% | 31,7% | 12,0% | **7,3%** | **−4,7 pp (−38,9%)** | 6,3 |
| **Total** | **8** | **60,5%** | **26,1%** | **10,5%** | **6,8%** | **−3,7 pp (−35,2%)** | **5,9** |

*Observação de rigor sobre `C1–C2`:* a média `7,3%` é puxada por dois perfis avaliadores (Marina `9%`, Danilo `8%`). Isolando **a única usuária final C1 multi-dispositivo (Beatriz)**, a retenção D30 R2 é de **5%** (`NPS 5`).

### 2.2 Visão por Plataforma

| Plataforma | n | D1 | D7 | D30 R1 | D30 R2 | Δ R1→R2 | NPS médio |
|---|---:|---:|---:|---:|---:|---:|---:|
| **iOS Safari** *(Fernanda, Thiago, Beatriz)* | 3 | **54,0%** | **20,7%** | **8,0%** | **5,7%** | −2,3 pp (−29,2%) | **5,3** |
| **Android / Desktop** *(Camila, Rafael, Lucas)* | 3 | 57,3% | 23,3% | 10,0% | 6,7% | −3,3 pp (−33,3%) | 5,7 |
| **Não-iOS / Misto (+ avaliadores)** | 5 | 64,4% | 29,4% | 12,0% | 7,4% | −4,6 pp (−38,3%) | 6,2 |
| **Avaliadores s/ SO fixo** *(Marina, Danilo)* | 2 | 75,0% | 38,5% | 15,0% | 8,5% | **−6,5 pp (−43,3%)** | 7,0 |

### 2.3 Dados Individuais (R1 → R2)

| Persona | Perfil / Plataforma | D1 | D7 | D30 R1 | D30 R2 | Δ (pp / %) | NPS |
|---|---|---:|---:|---:|---:|---:|---:|
| Camila (29a) | A1 absoluto · Android | 42% | 18% | 8% | **4%** | −4 pp (−50,0%) | 6 |
| Fernanda (41a) | A2 · iPhone / iOS Safari | 65% | 26% | 11% | **7%** | −4 pp (−36,4%) | 6 |
| Rafael (34a) | B1 platô · Desktop + Android | 72% | 30% | 14% | **10%** | −4 pp (−28,6%) | 6 |
| Thiago (31a) | B1 · iPhone / iOS Safari | 45% | 18% | 7% | **5%** | −2 pp (−28,6%) | 5 |
| Lucas (24a) | B2→C1 · PC + celular | 58% | 22% | 8% | **6%** | −2 pp (−25,0%) | 5 |
| Beatriz (27a) | C1 · Mac + iPhone | 52% | 18% | 6% | **5%** | −1 pp (−16,7%) | 5 |
| Prof. Marina (38a) | C1–C2 · Avaliadora SLA | 80% | 45% | 18% | **9%** | −9 pp (−50,0%) | 7 |
| Danilo (28a) | C1 · Criador EdTech | 70% | 32% | 12% | **8%** | −4 pp (−33,3%) | 7 |

### 2.4 Por que a retenção caiu em **100%** dos perfis entre R1 e R2 (zero subidas)?

- **Nenhum segmento subiu** porque o debate cruzado não revelou virtudes ocultas — revelou **falhas cumulativas de infraestrutura** que cada persona, isolada, só via parcialmente:
  - **Prof. Marina (`−9 pp`, −50,0%)** teve a maior correção por reconhecer viés acadêmico na R1: rigor teórico (`Laufer 95%`, `Abbott`, `FSRS-5`) não segura D30 quando o app dispara o filtro afetivo do A1 e quebra na persistência já na semana 1.
  - **Camila (`−4 pp`, −50,0%)** deixou de atribuir a dificuldade a "falta de jeito" ao descobrir que o BYOK some da aba, o ASR elogia pronúncia errada e até devs abandonam na semana 2.
  - **Usuários `iOS Safari` já começaram baixos (`D30 R1 = 8,0%`) e caíram para `5,7%`**, pois perceberam que além de notificações mortas existe risco de o iOS purgar `localStorage` após dias sem uso.
  - **Avaliadores/otimistas (`Marina`, `Danilo`)** convergiram para baixo (`15,0% → 8,5%`) ao constatar que o usuário abandona **entre D3 e D14**, antes sequer de chegar ao teto pedagógico de D30–D90.

---

## 3. Top 7 Atritos Emergentes (Ranqueados por Impacto em Churn)

| # | Atrito | Severidade | Quem sofre mais | Raiz no Produto Real | Evidência das Personas |
|---:|---|:-:|---|---|---|
| **1** | **Ausência de sync automático + risco real de perda de dados** | **Crítica** | Multi-dispositivo (Rafael, Beatriz, Lucas) e iOS (Fernanda, Thiago); afeta 8/8 no R2 | Persistência apenas em `localStorage`; export/import JSON manual **sem merge** (sobrescreve estado); iOS Safari pode limpar dados locais após dias inativo. | Rafael: revisões divergem entre ônibus/PC e volta ao Anki. Lucas: sobrescrita destrói o FSRS-5. Fernanda/Beatriz: risco de perda total mesmo em 1 aparelho. |
| **2** | **Crise de identidade e sobrecarga na entrada (11 módulos + jargão)** | **Crítica** | A1–A2 (Camila, Fernanda) e primeiro contato de todos | Hub "Explorar" com 11 áreas, 76 templos, 90 lições e 415 phrasal verbs; jargões (`CEFR`, `FSRS-5`, `i+1`, `Abbott`, `Laufer 95%`, `BYOK`) sem trilha guiada `aula 1 → 2 → 3`. | Camila cai direto em flashcards sem ensino prévio. Danilo/Beatriz definem como *"canivete suíço / Frankenstein"*. Prof. Marina: *"dispara o filtro afetivo"*. |
| **3** | **Lembretes mortos ("placebo UI") e fricção fora das lojas** | **Alta** | iOS Safari (Fernanda, Thiago, Beatriz) e público leigo Android (Camila) | URL `github.io` sem presença na App Store/Play Store; sem guia visual de instalação na Tela Inicial; lembrete `"21:30 Antes de dormir"` depende de aba/SW vivo que o iOS congela. | Fernanda: app some entre 30 abas e nunca apita. Beatriz: classifica o lembrete prometido como *"placebo UI"*. Thiago: link `github.io` transmite *"projeto caseiro de dev"*. |
| **4** | **IA terceirizada via BYOK volátil (`sessionStorage`) + Roleplay raso** | **Alta** | B1–C1 e leigos que esperam conversação pronta (todos exceto uso puramente lexical) | Chave de API fica em **`sessionStorage`** e some ao fechar a aba; sem chave, Roleplay oferece só **4 cenários genéricos** (`airport`, `coffee`, `interview`, `restaurant`) com match estático de keywords. | Rafael/Beatriz: perder chave ao fechar a aba quebra fluxo. Thiago: terceirizar IA via BYOK/prompt mata confiança. Camila/Fernanda: barreira técnica intransponível. |
| **5** | **Teto raso de acervo nativo (14 histórias, zero C1–C2) + sem importação fluida** | **Alta** | B1–C2 (Rafael, Lucas, Beatriz, Marina, Thiago, Danilo) | Apenas **14 histórias nativas (A1–B2, zero C1–C2)** e gramática com 10 lições C1 e **0 C2**; sem importação direta de YouTube, EPUB, `.srt` ou `.apkg`; `IAImport` exige copiar/colar prompt JSON manual. | Beatriz/Lucas: conteúdo acaba na semana 1. Marina: exposição insuficiente para aquisição real (Laufer/input extensivo). Inconsistência editorial: texto A1 mistura `"apartment in New York"` com `"neighbour"`. |
| **6** | **Falso positivo no speaking offline (risco de fossilização) + TTS desigual** | **Média-Alta** | A1 (Camila) e B1–B2 que buscam destravar fala (Rafael, Thiago); risco sinalizado por Marina | Web Speech API tolera **~70–80%** de aproximação de string sem análise acústica/fonética (exibe `"Excellent!"` indevidamente); TTS depende do SO ou exige **~28 MB de voz offline/WASM**; inviável no ônibus lotado. | Prof. Marina: alerta para fossilização de `/θ/ vs /t/`, `/iː/ vs /ɪ/`, `-ed` e redução vocálica. Camila/Rafael/Thiago/Beatriz incorporam como ponto cego grave no R2. |
| **7** | **Fricções de SRS avançado + acabamento de UI/i18n inacabado** | **Média** | Power users (Lucas, Rafael) e usuários exigentes em UX (Beatriz, Thiago) | Trava de **650 ms** entre cards; `Espaço` não marca `Good`; `Again` joga para 1 dia sem *intra-day steps*; log podado em **5 revisões** impede otimizar 19 pesos FSRS-5; teto de **15 cards/dia** no Anti-Avalanche; excesso de emojis e **sobra em italiano** (`"-- Seleziona tempio --"`) + mistura PT/EN (`"Normal"` / `"Options"`). | Lucas/Rafael: quebra ritmo de revisão no teclado e impede personalização do FSRS. Beatriz/Thiago: sobras em italiano e poluição de emojis derrubam percepção de *"craft editorial"*. |

---

## 4. Matriz Comparativa Honesta

| Dimensão | English Autêntico v2.0.0 | Duolingo | LingQ | Anki | Speak / ELSA |
|---|---|---|---|---|---|
| **Custo / Anúncios** | **🏆 Vence** (100% grátis, 0 anúncios, 0 vidas) | Perde (paywall / anúncios / vidas) | Perde (assinatura em dólar) | Empate (grátis desktop/Android; iOS pago) | Perde (assinatura cara) |
| **Filosofia adulta / zero-culpa** | **🏆 Vence** (`Dia Corrido 2 min`, Anti-Avalanche, Streak Repair) | Perde (infantil, culpa/ofensiva punitiva) | Empate (adulto) | Neutro (cru, sem acolhimento) | Empate |
| **Rigor metodológico (SRS + i+1)** | **🏆 Vence em integração nativa** (FSRS-5 + Laufer 95% + mining 1 toque) | Perde (gamificação > retenção) | Empate/Perde (forte em i+1, sem FSRS-5 integrado) | **Perde em customização** (Anki tem otimizador real, add-ons, steps intra-diários e sem lock de 650 ms) | Perde (foco em fala, não SRS lexical) |
| **Onboarding p/ iniciante A1** | Perde (jargões, 11 módulos, sem aula guiada) | **Vence** (10 s de clareza, passo a passo) | Perde (curva alta) | Perde (hostil p/ leigos) | Empate/Melhor (mais guiado) |
| **Volume de input C1–C2 / importação** | Perde (**14 histórias**, 0 C1–C2, `IAImport` manual) | Perde (raso p/ C1–C2) | **Vence** (biblioteca infinita + YouTube/web) | Empate (depende de decks externos `.apkg`) | Perde |
| **Sync multi-dispositivo & persistência** | Perde (só JSON manual sem merge; risco iOS) | **Vence** (nuvem transparente) | **Vence** (nuvem) | **Vence** (AnkiWeb gratuito) | **Vence** (nuvem) |
| **Lojas & confiabilidade de notificação** | Perde (PWA `github.io`; push morto no iOS) | **Vence** (lojas + push forte) | **Vence** (lojas + push) | Vence (nativo nas lojas) | **Vence** (lojas + push) |
| **Conversação e pronúncia (speaking)** | Perde (4 cenários estáticos; ASR 70–80% sem fonemas; BYOK) | Empate/Melhor (baixa profundidade, mas pronto) | Perde (não é foco) | Perde (não é foco) | **Vence** (feedback acústico/fonético e IA nativa) |
| **Offline-first & privacidade** | **🏆 Vence** (local-first, sem rastreamento; ~28 MB opcional) | Perde (online/telemetria) | Perde (foco online) | Empate (forte offline) | Perde (depende de nuvem) |
| **Polimento visual e i18n** | Empate/Perde (boa base `Lora+Inter` e Modo Foco, mas emojis + restos em italiano) | **Vence** (polimento mobile extremo) | Empate | Perde (UI datada) | **Vence** (UI moderna e focada) |

---

## 5. Consensos vs. Polarizações do Debate (Rodada 2)

### 5.1 Consensos (8/8 ou maioria clara)
1. **Sync automático é o gargalo nº 1 de sobrevivência** — unânime após a R2; mesmo defensores do local-first concordam que JSON manual sem merge mata o FSRS-5 cross-device e expõe dados à limpeza do Safari.
2. **A `v2.0.0` vive uma "terra de ninguém" de público** — técnica/hermética demais para A1–A2, mas rasa e frágil demais para B2–C2 e heavy users de SRS.
3. **14 histórias nativas (teto B2) não sustentam D30** — seja para C1 (Beatriz), B2 (Lucas), B1 (Rafael/Thiago) ou validação pedagógica (Prof. Marina).
4. **BYOK em `sessionStorage` é inaceitável como padrão** — perder a chave ao fechar a aba quebra tanto o leigo quanto o técnico.
5. **Falso positivo no speaking offline é um risco real não óbvio** — o alerta da Prof. Marina sobre `"Excellent!"` com ~70–80% no Web Speech API virou ponto cego reconhecido por quase toda a mesa.
6. **iOS Safari hoje é plataforma hostil ao hábito** — lembretes mortos, ausência de guia de instalação e risco de purga do `localStorage`.
7. **Acabamento editorial precisa de limpeza imediata** — consenso sobre eliminar restos em italiano (`"-- Seleziona tempio --"`) e inconsistências PT/EN/A1 (`neighbour` vs `apartment`).
8. **Força real preservada:** zero anúncios, zero vidas, FSRS-5 + Laufer 95% + mining em 1 toque e `Dia Corrido (2 min)` são unanimemente elogiados como diferenciais legítimos.

### 5.2 Polarizações (Conflitos Abertos entre Perfis)

| Eixo em Disputa | Bloco A | Bloco B | Implicação de Produto |
|---|---|---|---|
| **1. Jargões e 11 módulos vs. trilha guiada** | **Camila, Fernanda, Prof. Marina** (e Beatriz na hierarquia): esconder siglas (`FSRS-5`, `Laufer`, `Abbott`, `i+1`) e travar iniciantes em trilha única linear (`aula 1 → 2 → 3`). | **Lucas e Rafael**: expor o motor real e a transparência técnica é justamente o diferencial contra apps gamificados genéricos. | **Não escolher um lado — separar por modo.** "Modo Primeiros Passos" (A1–A2) vs. "Modo Autodidata/Completo" (B1+). |
| **2. Anti-Avalanche (15 cards) e trava de 650 ms** | **Fernanda e Prof. Marina**: ritmo lento e teto de 15 cards são o maior acerto cognitivo e emocional — revisão "metralhadora" gera reconhecimento superficial. | **Lucas (apoiado por Rafael)**: trava de 650 ms, `Again` sem *intra-day steps*, teto fixo de 15 cards e log podado em 5 revisões mutilam o SRS. | Tornar teto diário, *intra-day steps* e delay **configuráveis** (padrão acolhedor; preset "Avançado/Teclado"). |
| **3. PWA `github.io` vs. Lojas Nativas** | **Thiago, Camila, Fernanda, Danilo**: fora da App Store/Play Store perde confiança e conversão; sem push nativo o app some na rotina. | **Rafael**: PWA não é problema nem sinal de amadorismo — o que mata a confiança é falta de sync e chave volátil, não estar fora da loja. | Curto prazo: domínio próprio + guia visual + `.ics`. Médio prazo: empacotamento TWA/Capacitor nas lojas. |
| **4. Camada social / competitiva** | **Danilo**: sente falta de camada social/competitiva para reter após passar o hype da semana 2. | **Rafael, Prof. Marina, Camila, Fernanda**: ranking e ligas competitivas **destroem** a proposta zero-culpa e desviam foco de aquisição real. | Maioria **rejeita** ligas/XP competitivo; priorizar hábito gentil e lembretes confiáveis. |
| **5. Peso da fossilização vs. churn precoce** | **Prof. Marina**: fossilização de pronúncia/sintaxe em D30–D90 é risco metodológico grave. | **Danilo (e Beatriz/Thiago)**: a maioria morre entre **D3 e D14** por fricção de produto, antes de chegar à fossilização. | Corrigir persistência/onboarding primeiro, mas **remover feedback enganoso `"Excellent!"` já no quick win**. |
| **6. Offline privado vs. Nuvem/Sync** | Filosofia original do app (zero-backend, sem conta obrigatória). | Todos os 8 na R2 exigem algum grau de continuidade cross-device/backup. | Solução híbrida: **sync opt-in user-owned** (Google Drive AppData / GitHub Gist / WebDAV / E2EE). |

---

## 6. Roadmap Sugerido para Evolução v3 (Ranqueado por ROI de Retenção)

### 6.1 Quick Wins (1–2 dias) — Alto ROI imediato, baixo esforço

| Prioridade | Ação | Problema que resolve | Impacto Estimado (hipótese) | Esforço |
|---:|---|---|---|---:|
| **QW1** | **Persistência segura opcional da chave BYOK** + rótulo honesto no Roleplay offline (*"Modo offline guiado — não é IA conversacional"*). | Chave evaporando ao fechar aba e frustração de "IA falsa" (Rafael, Beatriz, Thiago, Danilo). | **D1 +3 a +5 pp · D7 +2 a +4 pp** | Muito baixo (horas) |
| **QW2** | **Limpeza i18n, editorial e visual acima da dobra:** remover `"-- Seleziona tempio --"`, padronizar PT/EN (`"Normal"` / `"Options"`), revisar `neighbour`/`apartment` no A1 e reduzir emojis excessivos no header/cards. | Quebra de confiança e ruído visual (Beatriz, Thiago). | **D1 +2 a +4 pp · NPS +0,3 a +0,5** | Baixo (1 dia) |
| **QW3** | **Desarmar "placebo UI" no iOS Safari + onboarding de ícone/lembrete:** guia visual *"Compartilhar → Adicionar à Tela Inicial"*, aviso honesto sobre limite de push no iOS e **botão de lembrete diário `.ics` (Calendário nativo)**. | Esquecimento silencioso e frustração com `"21:30 Antes de dormir"` (Fernanda, Beatriz, Thiago). | **D7 +3 a +6 pp (iOS) · D30 +1 a +2 pp** | Baixo (1–2 dias) |
| **QW4** | **Corrigir honestidade do Shadowing offline:** substituir `"Excellent!"` genérico por mensagem calibrada (*"Boa aproximação de ritmo — compare seu áudio com o modelo"*). | Risco de fossilização e perda de credibilidade com A1/SLA (Marina, Camila, Rafael). | **Qualidade/NPS +0,2 a +0,4** | Muito baixo (horas) |
| **QW5** | **Configurações SRS desbloqueáveis (sem mudar padrão acolhedor):** toggle do lock de 650 ms, `Espaço` = `Good` após virar card, opção de teto > 15 cards/dia e `Again` com passo intra-diário simples (ex.: 10 min). | Fricção dos power users (Lucas, Rafael) sem punir iniciantes (Fernanda, Camila). | **D7 +2 a +4 pp (B1–C1) · D30 +1 a +2 pp** | Baixo (1–2 dias) |

### 6.2 Estruturais (1–3 semanas) — Maiores alavancas de D7 e D30

| Prioridade | Ação | Problema que resolve | Impacto Estimado (hipótese) | Esforço |
|---:|---|---|---|---:|
| **E1** | **Sync automático opt-in *local-first* com merge determinístico** (ex.: Google Drive AppData, WebDAV ou GitHub Gist privado / relay E2EE por código) + **merge real no import/export JSON** + alerta de backup no iOS. | **Atrito #1** (8/8 personas): divergência Android↔PC, perda de histórico e integridade do FSRS-5. | **D7 +5 a +9 pp · D30 +4 a +8 pp** | Médio-Alto (2–3 sem) |
| **E2** | **"Modo Primeiros Passos" (A1–A2, 14 dias)** vs. **"Modo Completo"**: ocultar jargões (`FSRS-5`, `Abbott`, `Laufer 95%`, `i+1`, `BYOK`) e os 11 módulos extras para iniciantes; botão único *"Começar Sessão de Hoje"* → trilha guiada (*3 palavras c/ áudio → 1 frase fácil → revisão 2 min*). | **Atrito #2** (Camila, Fernanda, Marina): reduz filtro afetivo e confusão nos primeiros 60 s. | **D1 +8 a +14 pp (A1–A2) · D7 +5 a +8 pp** | Médio (1,5–2 sem) |
| **E3** | **Colagem direta de qualquer artigo/texto/legenda `.srt` + importação básica de `.apkg`** (sem fluxo manual de prompt JSON no `IAImport`) + preservação do histórico completo de revisões para permitir otimização real do FSRS-5. | Dependência manual do `IAImport`, teto rápido de leitura e FSRS não otimizável (Lucas, Beatriz, Rafael, Danilo). | **D7 +3 a +5 pp · D30 +3 a +5 pp (B1–C2)** | Médio (2 sem) |
| **E4** | **Expansão editorial de corpus graduado (+30 a 50 textos reais, incluindo C1–C2)** + **Roleplays profissionais ramificados** (ex.: *daily técnica*, reunião, entrevista real) com áudio embutido sem depender de BYOK. | Teto de 14 histórias B2 e 4 roleplays estáticos (Beatriz, Rafael, Thiago, Marina, Danilo). | **D30 +3 a +6 pp (B1–C2)** | Alto (2–3 sem + curadoria editorial) |

### 6.3 Apostas Estratégicas (> 1 mês)

| Prioridade | Ação | Racional e Impacto Esperado | Esforço |
|---:|---|---|---:|
| **A1** | **Domínio próprio + lojas oficiais (TWA Android / Capacitor iOS)** com notificações push reais. | Elimina o estigma de `github.io` e destrava push confiável (**D1 +5–10 pp · D30 +3–6 pp**). | Alto |
| **A2** | **Microdrills fonéticos direcionados a brasileiros** (`/θ/ vs /t/`, `/iː/ vs /ɪ/`, `-ed`, redução vocálica) com análise acústica dedicada. | Transforma speaking de "dessensibilização" em aquisição fonética segura (Prof. Marina). | Alto |
| **A3** | **Camada opcional de IA gerenciada (freemium/créditos) ou pack de voz neural leve**. | Quebra a última barreira para usuários não técnicos sem sacrificar o core gratuito. | Alto |

---

## 7. Sinais de Posicionamento

- **Público onde o app já é imbatível hoje:** **Autodidatas adultos de nível A2–B1 que estudam em um único dispositivo (preferencialmente Android ou desktop), odeiam anúncios, paywalls e gamificação infantil, e querem leitura guiada i+1 integrada a flashcards FSRS-5 com ritmo acolhedor de 2 minutos sem culpa.**
- **Promessa a evitar no marketing:** **Não prometa "fluência completa do zero ao C2 com tutor de IA falante e lembretes no iPhone/multi-dispositivo" enquanto não houver trilha A1 sem jargão, corpus C1–C2, conversação pronta sem BYOK, push real no iOS e sincronização automática com merge.**

---

## 8. Amostra de Posts Sociais da Rodada 1 (Feed Bruto do Enxame)

- **Camila (A1, Android):** *"Testei um app grátis de inglês sem anúncio nenhum e achei incrível não perder 'vidas' nem tomar bronca quando falto depois do plantão de 12h. Mas pra quem é zero absoluto como eu, a tela assusta um pouco com sigla técnica (CEFR, FSRS, i+1)..."*
- **Rafael (B1, TI, PC+Android):** *"Finalmente um app grátis sem a coruja infantil do Duolingo, com FSRS-5 de verdade, Shadowing e opção BYOK. O problema é que uso Android no busão + PC à noite — sem sync automático entre aparelhos, ficar exportando JSON todo dia me fez voltar pro Anki + voz do ChatGPT na semana 2."*
- **Beatriz (C1, UX, Mac+iPhone):** *"A base técnica e os 415 phrasal verbs são honestos, mas a interface sofre com excesso de emojis e sobras de texto em italiano no meio do inglês/português. Para quem já é C1 no Mac + iPhone, bater no teto de 14 histórias até B2 e não ter sync entre aparelhos mata o uso em uma semana."*
- **Lucas (B2→C1, Anki+LingQ):** *"Me surpreendi: tem FSRS-5 real com 19 parâmetros, cobertura Laufer 95% e sentence mining em 1 clique, tudo grátis e offline. Só não largo meu combo Anki + LingQ ainda porque não tem sync automático PC↔celular, as histórias nativas param no B2 e tem um lock de 650ms entre cards."*
- **Fernanda (A2, iOS Safari):** *"Amei que ele tem modo de 2 minutos e não dá sermão quando você quebra a sequência. Mas no iPhone sofre demais: não tá na App Store, se perde nas abas do Safari e o lembrete de horário simplesmente não apita se você não deixar aberto."*
- **Thiago (B1, cético, iPhone):** *"A leitura guiada i+1 com flashcards em 1 toque é bem mais séria que o Duolingo, ainda mais sendo 100% grátis. Mas no iPhone passa uma vibe forte de projeto caseiro de dev: fora da App Store, sem sync na nuvem e a conversa com IA só presta se você colar sua própria chave de API."*
- **Prof. Marina (SLA):** *"É admirável ver um projeto gratuito e offline implementar Laufer 95%, FSRS-5, teste adaptativo com pseudopalavras e validação morfológica séria. Mas com apenas 14 histórias nativas e shadowing/roleplay offline baseado em ASR genérico, o aluno esgota o input rápido demais e corre risco de fossilizar pronúncia."*
- **Danilo (EdTech):** *"A proposta é ousada: 'filho gratuito do Anki com o LingQ'. Só que na prática o público geral vai travar antes da semana 2: não está nas lojas, não sincroniza PC↔celular e a IA exige sua própria chave de API (BYOK)."*
