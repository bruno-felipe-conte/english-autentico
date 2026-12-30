// =============================================================================
// js/byok_ai.js — Camada Híbrida Opcional BYOK (Roleplay & Gerador i+1)
// Etapa v2-E5 | 100% opcional, fallback offline completo, chave apenas local
// =============================================================================

const ByokAI = {
  STORAGE_CONFIG_KEY: 'en_byok_config',
  STORAGE_SECRET_KEY: 'en_byok_key',

  PROVIDERS: {
    gemini: {
      id: 'gemini',
      label: 'Google Gemini (Flash)',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      placeholder: 'AIza...'
    },
    openai: {
      id: 'openai',
      label: 'OpenAI (GPT-4o mini)',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      placeholder: 'sk-...'
    }
  },

  SCENARIOS: {
    airport: {
      id: 'airport',
      icone: '✈️',
      titulo: 'Airport Check-In',
      titulo_pt: 'Aeroporto (Check-In)',
      persona: 'Check-In Agent',
      contexto_pt: 'Você está despachando sua mala para um voo internacional em Nova York.',
      falaInicial: 'Good afternoon! May I see your passport and boarding pass, please?',
      dica_pt: 'Dica: responda com educação usando "Sure, here you go" ou "Here is my passport".',
      keywords: ['passport', 'bag', 'luggage', 'window', 'aisle', 'flight', 'seat', 'here', 'ticket', 'please'],
      sugestoes: [
        'Sure, here is my passport. I have one bag to check.',
        'Here you go! Can I have a window seat, please?',
        'Good afternoon! Where is gate B12?'
      ],
      followUps: [
        'Thank you! Are you checking any bags today, or just carry-on?',
        'Got it! Would you prefer a window seat or an aisle seat?',
        'Great, you are all set! Boarding starts at Gate B12 in 40 minutes. Have a safe flight!'
      ]
    },
    coffee: {
      id: 'coffee',
      icone: '☕',
      titulo: 'Coffee Shop',
      titulo_pt: 'Cafeteria',
      persona: 'Barista',
      contexto_pt: 'Você quer pedir um café e perguntar sobre tamanhos ou opções de leite.',
      falaInicial: 'Hi there! Welcome in. What can I get started for you today?',
      dica_pt: 'Dica: use "I\'d like..." ou "Can I get..." — soa muito mais natural que "I want".',
      keywords: ['latte', 'coffee', 'tea', 'iced', 'hot', 'small', 'medium', 'large', 'milk', 'please', 'like', 'get'],
      sugestoes: [
        "Hi! I'd like a medium iced latte, please.",
        'Can I get a black coffee and a croissant?',
        'Do you have oat milk options?'
      ],
      followUps: [
        'Sure thing! Small, medium, or large?',
        'Nice choice! Anything else to eat, or is that for here or to go?',
        "Awesome! Your total is $5.50. We'll call your name at the bar in a minute!"
      ]
    },
    interview: {
      id: 'interview',
      icone: '💼',
      titulo: 'Job Interview',
      titulo_pt: 'Entrevista de Emprego',
      persona: 'Hiring Manager',
      contexto_pt: 'Primeira pergunta de uma entrevista para vaga remota em inglês.',
      falaInicial: 'Thanks for joining us today! Could you tell me a little bit about yourself and your experience?',
      dica_pt: 'Dica: siga a fórmula Present → Past → Future (o que você faz hoje, uma experiência forte e seu objetivo).',
      keywords: ['experience', 'work', 'project', 'team', 'years', 'role', 'goal', 'excited', 'skills', 'problem'],
      sugestoes: [
        'I have three years of experience working with digital products and agile teams.',
        'I enjoy solving practical problems and collaborating with international teams.',
        "I'm excited about this role because I want to grow in a global environment."
      ],
      followUps: [
        'That sounds great! What is one project or challenge you are most proud of?',
        'Nice approach! How do you usually organize your priorities on a busy week?',
        'Thank you for sharing! Do you have any questions about our team or the next steps?'
      ]
    },
    restaurant: {
      id: 'restaurant',
      icone: '🍽️',
      titulo: 'Restaurant',
      titulo_pt: 'Restaurante',
      persona: 'Server',
      contexto_pt: 'Você acabou de sentar em um restaurante americano e o garçom trouxe o cardápio.',
      falaInicial: 'Welcome! Would you like to start with something to drink while you look at the menu?',
      dica_pt: 'Dica: "Could I have..." e "I\'ll have..." são as formas mais naturais para fazer pedidos.',
      keywords: ['water', 'drink', 'menu', 'order', 'check', 'bill', 'please', 'have', 'like', 'recommend', 'table'],
      sugestoes: [
        'Just a glass of water for now, please. What do you recommend?',
        "I'll have the grilled chicken salad and iced tea.",
        'Could we get the check whenever you have a moment?'
      ],
      followUps: [
        'Of course! Our chef recommends the salmon or the classic burger. Are you ready to order?',
        'Great choice! Would you like any side dish or sauce with that?',
        'Right away! I will bring that out shortly. Enjoy your meal!'
      ]
    },
    daily_standup: {
      id: 'daily_standup',
      icone: '💻',
      titulo: 'Daily Standup',
      titulo_pt: 'Daily Técnica',
      persona: 'Tech Lead',
      contexto_pt: 'Reunião diária curta de 10 minutos com equipe internacional remota.',
      falaInicial: 'Morning everyone! Ready to share your update — what did you wrap up yesterday and any blockers today?',
      dica_pt: 'Dica: estruture em 3 partes curtas: Yesterday → Today → Blockers.',
      keywords: ['yesterday', 'today', 'blocker', 'blocked', 'review', 'deploy', 'api', 'bug', 'finished', 'help'],
      sugestoes: [
        'Yesterday I finished the login fix; today I am testing the API and no blockers.',
        'I am blocked waiting for a code review on the payment branch — could someone take a look?',
        'I wrapped up the database migration and will pair with Ana on the release today.'
      ],
      branches: [
        { match: ['block', 'wait', 'stuck', 'review'], reply: 'Thanks for flagging that early! I can review your PR right after standup so you are unblocked before lunch.', feedbackPt: 'Ótimo uso de "flag/blocked"! Comunicar impedimentos cedo é padrão ouro em times globais.' },
        { match: ['deploy', 'release', 'migration', 'prod'], reply: 'Sounds solid. Do we have a rollback plan ready if anything looks off after the release?', feedbackPt: 'Excelente foco em entrega! Que tal praticar responder sobre monitoramento ou rollback?' },
        { match: ['finish', 'wrap', 'done', 'yesterday'], reply: 'Nice momentum! Anything you need from the team to hit your goal for today?', feedbackPt: 'Estrutura clara! Usar "wrapped up" soa muito mais natural que "I did finished".' }
      ],
      followUps: [
        'Got it, thanks for the clear update! Anyone else have a quick dependency to sync on?',
        'Great progress. Let us keep the ticket updated and reconnect if anything changes.'
      ]
    },
    client_meeting: {
      id: 'client_meeting',
      icone: '🤝',
      titulo: 'Client Meeting',
      titulo_pt: 'Reunião Cliente',
      persona: 'Product Director',
      contexto_pt: 'Alinhamento de escopo e prazo com um cliente dos EUA.',
      falaInicial: 'Thanks for making time today. Before we dive in, could you walk us through the timeline and any risks?',
      dica_pt: 'Dica: em reuniões com clientes use tom diplomático ("trade-off", "to be transparent", "by Friday").',
      keywords: ['timeline', 'risk', 'deadline', 'scope', 'friday', 'phase', 'deliver', 'transparent', 'trade-off', 'budget'],
      sugestoes: [
        'To be transparent, we can hit Friday if we keep the scope focused on Phase 1.',
        'The main risk is third-party API latency, so we built a fallback to protect the deadline.',
        'Would you prefer delivering all features next week or shipping the core flow this Friday?'
      ],
      branches: [
        { match: ['scope', 'phase', 'core', 'trade-off'], reply: 'That makes sense. Shipping Phase 1 first gives our stakeholders confidence without risking quality.', feedbackPt: 'Excelente negociação de escopo! Propor opções ("Would you prefer...") demonstra senioridade.' },
        { match: ['risk', 'delay', 'latency', 'fallback'], reply: 'I appreciate the transparency. Please send a short summary email with the mitigation plan.', feedbackPt: 'Muito profissional! Antecipar riscos com plano de mitigação gera alta confiança.' }
      ],
      followUps: [
        'That is really clear. Let us align on the next milestone and confirm via email.',
        'Great, thanks for walking us through the options.'
      ]
    },
    salary_negotiation: {
      id: 'salary_negotiation',
      icone: '📈',
      titulo: 'Compensation & Feedback',
      titulo_pt: 'Negociação',
      persona: 'VP of Engineering',
      contexto_pt: 'Conversa anual de feedback e revisão de remuneração em dólar.',
      falaInicial: 'We really value your impact this year. How are you feeling about your growth and what expectations do you have?',
      dica_pt: 'Dica: ancore em resultados concretos ("led", "reduced", "impact") antes de citar faixa salarial.',
      keywords: ['impact', 'growth', 'range', 'market', 'results', 'reduced', 'led', 'compensation', 'expect', 'excited'],
      sugestoes: [
        'I am excited to keep growing here — given the latency reduction I led, I would like to align closer to market range.',
        'Could you share what milestones would position me for a senior adjustment next quarter?',
        'Based on recent benchmarks for this scope, I had a slightly higher range in mind.'
      ],
      branches: [
        { match: ['market', 'range', 'benchmark', 'compensation'], reply: 'Fair point — I will review the benchmarks with HR and come back with concrete numbers by Tuesday.', feedbackPt: 'Tom assertivo e respeitoso! Citar benchmarks de mercado evita soar pessoal ou defensivo.' },
        { match: ['milestone', 'quarter', 'growth', 'senior'], reply: 'I love that proactive mindset. Leading the Q1 architecture review would be a strong signal for the panel.', feedbackPt: 'Ótima pergunta estratégica! Transforma o "não agora" em plano claro de promoção.' }
      ],
      followUps: [
        'Thanks for being candid. Let us revisit this with clear goals written down.',
        'I appreciate the way you framed your contributions.'
      ]
    },
    tech_presentation: {
      id: 'tech_presentation',
      icone: '🎤',
      titulo: 'Presentation & Q&A',
      titulo_pt: 'Apresentação Q&A',
      persona: 'Audience Member',
      contexto_pt: 'Você acabou de apresentar um projeto e abriu espaço para perguntas.',
      falaInicial: 'Great talk! One quick question — how does this scale if traffic doubles during peak hours?',
      dica_pt: 'Dica: ganhe tempo com elegância ("That is a great question — in short...").',
      keywords: ['scale', 'cache', 'traffic', 'offline', 'question', 'short', 'load', 'test', 'metric', 'follow up'],
      sugestoes: [
        'That is a great question — in short, static caching handles the spike without extra servers.',
        'We benchmarked twice our peak load last week, and latency stayed under 120ms.',
        'I do not have the exact figure handy, so I will follow up with the chart after the session.'
      ],
      branches: [
        { match: ['follow up', 'exact', 'chart', 'not have'], reply: 'No worries at all — I appreciate your honesty! Looking forward to checking that chart.', feedbackPt: 'Naturalíssimo! Dizer "I will follow up" passa muito mais confiança do que chutar um número.' },
        { match: ['cache', 'benchmark', 'load', 'metric'], reply: 'Nice engineering choice! That keeps both cost and complexity predictable.', feedbackPt: 'Resposta objetiva e convincente! O conector "in short" segura a atenção da plateia.' }
      ],
      followUps: [
        'Makes total sense — thanks for breaking that down so clearly!',
        'Awesome, thanks again for the presentation.'
      ]
    }
  },

  _roleplayState: {
    scenarioId: 'coffee',
    level: 'B1',
    turns: []
  },
  _escHandler: null,

  // ── Utilitário seguro de escape HTML ──────────────────────
  _esc(str) {
    if (typeof Sanitize !== 'undefined' && typeof Sanitize.escapeHtml === 'function') {
      return Sanitize.escapeHtml(String(str == null ? '' : str));
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  _getStorage(kind) {
    try {
      if (kind === 'session' && typeof sessionStorage !== 'undefined') return sessionStorage;
      if (kind === 'local' && typeof localStorage !== 'undefined') return localStorage;
    } catch (_) {}
    return null;
  },

  // ── Gestão segura de chave BYOK (nunca loga, nunca exporta em backup) ──
  getConfig() {
    const ls = this._getStorage('local');
    if (!ls) return { provider: 'gemini', persist: false };
    try {
      const parsed = JSON.parse(ls.getItem(this.STORAGE_CONFIG_KEY) || '{}');
      const provider = this.PROVIDERS[parsed.provider] ? parsed.provider : 'gemini';
      return {
        provider,
        persist: parsed.persist === true
      };
    } catch (_) {
      return { provider: 'gemini', persist: false };
    }
  },

  saveKey({ provider, apiKey, persist } = {}) {
    const cleanProvider = this.PROVIDERS[provider] ? provider : 'gemini';
    const cleanKey = typeof apiKey === 'string' ? apiKey.trim() : '';
    const shouldPersist = persist === true;

    const ls = this._getStorage('local');
    const ss = this._getStorage('session');

    if (ls) {
      try {
        ls.setItem(this.STORAGE_CONFIG_KEY, JSON.stringify({
          provider: cleanProvider,
          persist: shouldPersist
        }));
      } catch (_) {}
    }

    // Se nenhuma chave nova foi enviada, mantém o que já existe apenas alterando provider/persistência
    const effectiveKey = cleanKey || this.getKey() || '';

    // Limpa ambos antes de gravar no destino escolhido
    if (ss) { try { ss.removeItem(this.STORAGE_SECRET_KEY); } catch (_) {} }
    if (ls) { try { ls.removeItem(this.STORAGE_SECRET_KEY); } catch (_) {} }

    if (effectiveKey) {
      const target = shouldPersist ? ls : ss;
      if (target) {
        try { target.setItem(this.STORAGE_SECRET_KEY, effectiveKey); } catch (_) {}
      }
    }

    return {
      provider: cleanProvider,
      persist: shouldPersist,
      hasKey: Boolean(effectiveKey)
    };
  },

  getKey() {
    const ss = this._getStorage('session');
    const ls = this._getStorage('local');
    try {
      const fromSession = ss ? ss.getItem(this.STORAGE_SECRET_KEY) : null;
      if (fromSession && fromSession.trim()) return fromSession.trim();
      const fromLocal = ls ? ls.getItem(this.STORAGE_SECRET_KEY) : null;
      if (fromLocal && fromLocal.trim()) return fromLocal.trim();
    } catch (_) {}
    return '';
  },

  hasKey() {
    return Boolean(this.getKey());
  },

  getStorageMode() {
    const ss = this._getStorage('session');
    const ls = this._getStorage('local');
    try {
      if (ss && ss.getItem(this.STORAGE_SECRET_KEY)) return 'session';
      if (ls && ls.getItem(this.STORAGE_SECRET_KEY)) return 'local';
    } catch (_) {}
    return 'none';
  },

  clearKey() {
    const ss = this._getStorage('session');
    const ls = this._getStorage('local');
    if (ss) { try { ss.removeItem(this.STORAGE_SECRET_KEY); } catch (_) {} }
    if (ls) {
      try {
        ls.removeItem(this.STORAGE_SECRET_KEY);
        ls.removeItem(this.STORAGE_CONFIG_KEY);
      } catch (_) {}
    }
    return true;
  },

  // ── Chamada opcional ao provedor BYOK (sem chave na URL, timeout 15s) ──
  async _callProvider(promptText, opts = {}) {
    const apiKey = this.getKey();
    if (!apiKey) {
      return { ok: false, reason: 'no_key', text: '' };
    }
    const fetchFn = opts.fetchFn || (typeof fetch === 'function' ? fetch : null);
    if (!fetchFn) {
      return { ok: false, reason: 'no_fetch', text: '' };
    }

    const cfg = this.getConfig();
    const provider = this.PROVIDERS[opts.provider] ? opts.provider : cfg.provider;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), opts.timeoutMs || 15000) : null;

    try {
      let res;
      if (provider === 'openai') {
        res = await fetchFn(this.PROVIDERS.openai.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.6
          }),
          signal: controller ? controller.signal : undefined
        });
      } else {
        // Gemini: chave enviada no header x-goog-api-key (nunca na query string)
        res = await fetchFn(this.PROVIDERS.gemini.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: { temperature: 0.6 }
          }),
          signal: controller ? controller.signal : undefined
        });
      }

      if (!res || !res.ok) {
        return { ok: false, reason: `http_${res ? res.status : 'error'}`, text: '' };
      }

      const data = await res.json();
      let text = '';
      if (provider === 'openai') {
        text = data?.choices?.[0]?.message?.content || '';
      } else {
        text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      }
      if (!text.trim()) {
        return { ok: false, reason: 'empty_response', text: '' };
      }
      return { ok: true, provider, text: text.trim() };
    } catch (_) {
      return { ok: false, reason: 'network_error', text: '' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  },

  // ── Roleplay Situacional (RF-13) ──────────────────────────
  getScenario(scenarioId) {
    return this.SCENARIOS[scenarioId] || this.SCENARIOS.coffee;
  },

  buildRoleplayPrompt(scenarioId, level = 'B1', userReply = '') {
    const s = this.getScenario(scenarioId);
    const cleanLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(level) ? level : 'B1';
    const cleanReply = String(userReply || '').trim().slice(0, 500);

    return [
      `You are playing the role of "${s.persona}" in a realistic "${s.titulo}" scenario for a Brazilian student learning English at CEFR level ${cleanLevel}.`,
      `Opening line was: "${s.falaInicial}".`,
      cleanReply ? `The student just replied: "${cleanReply}".` : 'Start the conversation warmly in 1-2 short natural sentences.',
      'Respond STRICTLY in JSON format with two fields:',
      '{ "reply": "natural next line in English (1-2 sentences)", "feedback_pt": "gentle, encouraging 1-sentence tip in Brazilian Portuguese on grammar or natural phrasing" }',
      'Return ONLY the JSON.'
    ].join('\n');
  },

  _avaliarRespostaLocal(scenario, userReply, turnIndex = 0) {
    const clean = String(userReply || '').trim();
    const lower = clean.toLowerCase();
    const palavras = clean.split(/\s+/).filter(Boolean);
    const hits = (scenario.keywords || []).filter(k => lower.includes(k));
    const polido = /\b(please|thank|thanks|could|would|excuse me|sure)\b/i.test(clean);

    let feedbackPt = '';
    if (palavras.length < 3) {
      feedbackPt = 'Boa tentativa! Tente expandir para uma frase completa (ex.: sujeito + verbo + complemento) para ganhar fluência.';
    } else if (hits.length > 0 && polido) {
      feedbackPt = `Excelente resposta! Você usou vocabulário do cenário (${hits.slice(0, 2).join(', ')}) e manteve o tom educado natural.`;
    } else if (hits.length > 0) {
      feedbackPt = `Muito bom! Você acertou o vocabulário-chave (${hits.slice(0, 2).join(', ')}). Dica extra: adicionar "please" ou "could I" deixa ainda mais natural.`;
    } else if (polido) {
      feedbackPt = 'Ótimo tom educado! Experimente incluir uma das palavras-chave do cenário para ser ainda mais específico.';
    } else {
      feedbackPt = scenario.dica_pt;
    }

    let reply = '';
    let matchedBranch = null;
    if (Array.isArray(scenario.branches)) {
      matchedBranch = scenario.branches.find(br =>
        Array.isArray(br.match) && br.match.some(m => lower.includes(m))
      ) || null;
    }

    if (matchedBranch) {
      reply = matchedBranch.reply;
      feedbackPt = matchedBranch.feedbackPt || feedbackPt;
    } else {
      const followUps = scenario.followUps || [scenario.falaInicial];
      reply = followUps[turnIndex % followUps.length];
    }

    return { reply, feedbackPt, branched: Boolean(matchedBranch) };
  },

  async sendRoleplayTurn(scenarioId, level = 'B1', userReply = '', opts = {}) {
    const scenario = this.getScenario(scenarioId);
    const cleanReply = String(userReply || '').trim();
    const prompt = this.buildRoleplayPrompt(scenario.id, level, cleanReply);

    if (!cleanReply) {
      return {
        ok: true,
        mode: 'offline',
        reply: scenario.falaInicial,
        feedbackPt: scenario.dica_pt,
        suggestions: scenario.sugestoes,
        prompt
      };
    }

    if (this.hasKey()) {
      const apiRes = await this._callProvider(prompt, opts);
      if (apiRes.ok) {
        const parsed = this._parseJsonSafe(apiRes.text);
        if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim()) {
          return {
            ok: true,
            mode: 'byok',
            reply: parsed.reply.trim().slice(0, 600),
            feedbackPt: String(parsed.feedback_pt || scenario.dica_pt).trim().slice(0, 400),
            suggestions: scenario.sugestoes,
            prompt
          };
        }
        return {
          ok: true,
          mode: 'byok',
          reply: apiRes.text.slice(0, 600),
          feedbackPt: 'Resposta gerada via sua chave BYOK local.',
          suggestions: scenario.sugestoes,
          prompt
        };
      }
      // Degradação graciosa se falhar rede/quota/chave
      const offlineFb = this._avaliarRespostaLocal(scenario, cleanReply, opts.turnIndex || 0);
      return {
        ok: true,
        mode: 'fallback',
        reason: apiRes.reason,
        reply: offlineFb.reply,
        feedbackPt: `${offlineFb.feedbackPt} (Modo offline ativo: API indisponível no momento.)`,
        suggestions: scenario.sugestoes,
        prompt
      };
    }

    const local = this._avaliarRespostaLocal(scenario, cleanReply, opts.turnIndex || 0);
    return {
      ok: true,
      mode: 'offline',
      reply: local.reply,
      feedbackPt: local.feedbackPt,
      suggestions: scenario.sugestoes,
      prompt
    };
  },

  // ── Gerador Pessoal i+1 (RF-14) ───────────────────────────
  coletarPalavrasDificeis(flashcardData = null, vocabCache = null, limit = 8) {
    const fd = flashcardData || (typeof App !== 'undefined' && App.estado ? App.estado.flashcardData : {}) || {};
    const vc = Array.isArray(vocabCache)
      ? vocabCache
      : ((typeof App !== 'undefined' && App.estado && Array.isArray(App.estado.vocabCache)) ? App.estado.vocabCache : []);

    const byId = new Map();
    for (const item of vc) {
      if (item && item.id != null) byId.set(String(item.id), item);
    }

    const candidatas = [];
    for (const [id, sm] of Object.entries(fd)) {
      if (!sm || typeof sm !== 'object') continue;
      const erros = Number(sm.lapses || sm.erros || 0) || 0;
      const stability = Number.isFinite(sm.stability) ? Number(sm.stability) : 999;
      if (erros <= 0 && stability >= 5) continue;

      const meta = byId.get(String(id)) || {};
      const english = String(meta.ingles || meta.english || meta.parola || meta.word || sm.ingles || sm.english || '').trim();
      const portugues = String(meta.portugues || meta.traducao || meta.traduzione || sm.portugues || '').trim();
      if (!english) continue;

      candidatas.push({ id: String(id), english, portugues, erros, stability });
    }

    candidatas.sort((a, b) => {
      if (b.erros !== a.erros) return b.erros - a.erros;
      return a.stability - b.stability;
    });

    const seen = new Set();
    const result = [];
    for (const c of candidatas) {
      const norm = c.english.toLowerCase();
      if (seen.has(norm)) continue;
      seen.add(norm);
      result.push(c);
      if (result.length >= limit) break;
    }
    return result;
  },

  buildIPlusOneStoryPrompt(palavras = [], nivel = 'B1') {
    const cleanLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(nivel) ? nivel : 'B1';
    const lista = Array.isArray(palavras) ? palavras : [];
    const palavrasFmt = lista.length > 0
      ? lista.map(p => (typeof p === 'string' ? p : `${p.english}${p.portugues ? ` (${p.portugues})` : ''}`)).join(', ')
      : 'daily routines, coffee, travel, friend, learn, morning';

    const idBase = `stor_byok_${Date.now()}`;
    return `Create a short graded reading story in natural American English (CEFR ${cleanLevel}) for a Brazilian Portuguese learner.
Goal (i+1): naturally weave ALL of these target words into the story: ${palavrasFmt}.

Return ONLY valid JSON compatible with English Autêntico IAImport (no markdown backticks, no intro text):
{
  "id": "${idBase}",
  "titulo": "Short Engaging Title",
  "titulo_pt": "Título em Português",
  "nivel": "${cleanLevel}",
  "icone": "✨",
  "autor": "English Autentico i+1",
  "tema": "personal review",
  "descricao": "One sentence summary in English.",
  "descricao_pt": "Resumo de uma frase em português.",
  "xp_recompensa": 80,
  "testo": [
    {
      "id": "${idBase}_p1",
      "english": "Paragraph in natural English using target words.",
      "portugues": "Tradução completa em português brasileiro.",
      "parole": [
        { "parola": "word", "traduzione": "palavra", "ipa": "/wɜːrd/", "categoria": "noun" }
      ]
    }
  ]
}

Rules: include 4 short paragraphs, translate every paragraph naturally to pt-BR, and include the key/target words inside "parole".`;
  },

  _parseJsonSafe(text) {
    if (typeof text !== 'string') return null;
    const cleaned = text
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        try { return JSON.parse(cleaned.slice(start, end + 1)); } catch (_) {}
      }
      return null;
    }
  },

  _sanitizeStoryObject(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.testo) || raw.testo.length === 0) {
      return null;
    }
    const stripTags = (s) => String(s == null ? '' : s).replace(/[<>]/g, '').trim();
    const id = `stor_byok_${Date.now()}`;
    const nivel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(raw.nivel) ? raw.nivel : 'B1';

    const testo = raw.testo.slice(0, 8).map((p, idx) => {
      const en = stripTags(p.english || p.ingles || '');
      const pt = stripTags(p.portugues || p.traducao || '');
      if (!en) return null;
      const parole = Array.isArray(p.parole || p.vocabulario)
        ? (p.parole || p.vocabulario).slice(0, 40).map(w => ({
            parola: stripTags(w.parola || w.english || w.word || ''),
            traduzione: stripTags(w.traduzione || w.portugues || w.traducao || ''),
            ipa: stripTags(w.ipa || ''),
            categoria: stripTags(w.categoria || '')
          })).filter(w => w.parola)
        : [];
      return { id: `${id}_p${idx + 1}`, english: en, portugues: pt, parole };
    }).filter(Boolean);

    if (!testo.length) return null;

    return {
      id,
      titulo: stripTags(raw.titulo || 'Custom i+1 Story').slice(0, 90),
      titulo_pt: stripTags(raw.titulo_pt || raw.titulo || 'História Personalizada i+1').slice(0, 90),
      nivel,
      icone: '✨',
      autor: 'English Autentico i+1',
      tema: 'personal review',
      descricao: stripTags(raw.descricao || '').slice(0, 220),
      descricao_pt: stripTags(raw.descricao_pt || raw.descricao || 'Gerada com foco nas suas palavras difíceis.').slice(0, 220),
      xp_recompensa: 80,
      testo
    };
  },

  async generateIPlusOneStory(palavras = [], nivel = 'B1', opts = {}) {
    const prompt = this.buildIPlusOneStoryPrompt(palavras, nivel);
    if (!this.hasKey()) {
      return { ok: true, mode: 'offline', prompt, story: null };
    }

    const apiRes = await this._callProvider(prompt, opts);
    if (!apiRes.ok) {
      return { ok: false, mode: 'fallback', reason: apiRes.reason, prompt, story: null };
    }

    const parsed = this._parseJsonSafe(apiRes.text);
    const story = this._sanitizeStoryObject(parsed);
    if (!story) {
      return { ok: false, mode: 'fallback', reason: 'invalid_json', prompt, story: null };
    }

    // Persistência aditiva em en_stories_custom (mesmo formato do IAImport)
    const ls = this._getStorage('local');
    if (ls) {
      try {
        const list = JSON.parse(ls.getItem('en_stories_custom') || '[]');
        list.unshift(story);
        ls.setItem('en_stories_custom', JSON.stringify(list));
      } catch (_) {}
    }

    return { ok: true, mode: 'byok', prompt, story };
  },

  // ── UI: Card do Perfil (isolado em #sec-profile) ──────────
  renderProfileCard() {
    const cfg = this.getConfig();
    const storageMode = this.getStorageMode();
    const hasKey = storageMode !== 'none';
    const isEn = typeof I18n !== 'undefined' && I18n.idioma === 'en';

    const statusText = hasKey
      ? (storageMode === 'local'
          ? (isEn ? 'Key saved locally (opt-in)' : 'Chave salva localmente (opt-in)')
          : (isEn ? 'Key active in this session' : 'Chave ativa nesta sessão'))
      : (isEn ? '100% offline mode (no key)' : 'Modo 100% offline (sem chave)');

    return `
      <div class="profile-card profilo-card byok-card" id="byok-profile-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.3rem;">
          <div class="profile-card-title profilo-card-titulo" style="margin:0;">
            ${isEn ? '🤖 Practice Lab • Roleplay & i+1 Generator' : '🤖 Laboratório Opcional • Roleplay & Gerador i+1'}
          </div>
          <span class="byok-status-pill ${hasKey ? 'ativa' : ''}" id="byok-status-pill">${this._esc(statusText)}</span>
        </div>

        <div class="byok-privacy-badge">
          🔒 ${isEn
            ? '100% local · API key never enters backups, logs or servers'
            : '100% local · sua chave nunca vai para backup, logs ou servidores'}
        </div>

        <p class="byok-desc">
          ${isEn
            ? 'Works completely offline with guided scenarios and copyable prompts for IAImport. Optionally add your own API key (BYOK) for live replies.'
            : 'Funciona 100% offline com cenários guiados e prompts prontos para o IAImport. Se quiser respostas ao vivo, conecte sua própria chave (BYOK) — opcional e removível em 1 clique.'}
        </p>

        <div class="byok-actions-row">
          <button type="button" class="btn-primario" id="btn-byok-roleplay" onclick="ByokAI.openRoleplayModal()">
            ${isEn ? '🎭 Open Roleplay' : '🎭 Abrir Roleplay'}
          </button>
          <button type="button" class="btn-secondario" id="btn-byok-generator" onclick="ByokAI.openGeneratorModal()">
            ${isEn ? '✨ i+1 Generator (Hard Words)' : '✨ Gerador i+1 (Palavras Difíceis)'}
          </button>
        </div>

        <details class="byok-details">
          <summary>
            <span>⚙️ ${isEn ? 'Optional BYOK Key Settings (Gemini / OpenAI)' : 'Configurar chave BYOK opcional (Gemini / OpenAI)'}</span>
            <span aria-hidden="true">▾</span>
          </summary>
          <div class="byok-form">
            <div>
              <label class="byok-field-label" for="byok-provider-select">${isEn ? 'Provider' : 'Provedor'}</label>
              <select id="byok-provider-select" class="byok-select">
                <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini (Flash)</option>
                <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI (GPT-4o mini)</option>
              </select>
            </div>
            <div>
              <label class="byok-field-label" for="byok-key-input">${isEn ? 'Your API Key (never displayed again)' : 'Sua chave de API (nunca exibida novamente)'}</label>
              <input type="password" id="byok-key-input" class="byok-input" autocomplete="off" spellcheck="false"
                placeholder="${hasKey ? (isEn ? '•••••••• (key already configured)' : '•••••••• (chave já configurada)') : this.PROVIDERS[cfg.provider].placeholder}">
            </div>
            <label class="byok-checkbox-row">
              <input type="checkbox" id="byok-persist-check" ${cfg.persist ? 'checked' : ''}>
              <span>${isEn
                ? 'Keep key saved in this browser (localStorage). Leave unchecked to keep only until you close this tab (sessionStorage).'
                : 'Manter chave salva neste navegador (localStorage). Deixe desmarcado para manter apenas nesta aba (sessionStorage — mais seguro).'}</span>
            </label>
            <div class="byok-actions-row" style="margin-bottom:0;">
              <button type="button" class="btn-primario" onclick="ByokAI.handleSaveKeyFromUI()">
                💾 ${isEn ? 'Save Key Locally' : 'Salvar Chave Localmente'}
              </button>
              <button type="button" class="btn-secondario" onclick="ByokAI.handleClearKeyFromUI()">
                🗑️ ${isEn ? 'Delete Key (1 click)' : 'Apagar Chave (1 clique)'}
              </button>
            </div>
            <div id="byok-ui-feedback" class="byok-feedback" role="status" aria-live="polite"></div>
          </div>
        </details>
      </div>`;
  },

  handleSaveKeyFromUI() {
    const provEl = document.getElementById('byok-provider-select');
    const keyEl = document.getElementById('byok-key-input');
    const persistEl = document.getElementById('byok-persist-check');
    const fbEl = document.getElementById('byok-ui-feedback');

    const res = this.saveKey({
      provider: provEl ? provEl.value : 'gemini',
      apiKey: keyEl ? keyEl.value : '',
      persist: persistEl ? persistEl.checked : false
    });

    if (keyEl) keyEl.value = '';
    const pill = document.getElementById('byok-status-pill');
    if (pill) {
      pill.textContent = res.hasKey
        ? (res.persist ? 'Chave salva localmente (opt-in)' : 'Chave ativa nesta sessão')
        : 'Modo 100% offline (sem chave)';
      pill.classList.toggle('ativa', res.hasKey);
    }
    if (fbEl) {
      fbEl.className = `byok-feedback ${res.hasKey ? 'ok' : 'warn'}`;
      fbEl.textContent = res.hasKey
        ? `✅ Configuração salva (${res.persist ? 'localStorage' : 'sessionStorage'}). Nenhum dado foi enviado a servidores.`
        : 'ℹ️ Nenhuma chave informada — o app segue no modo 100% offline.';
    }
  },

  handleClearKeyFromUI() {
    this.clearKey();
    const keyEl = document.getElementById('byok-key-input');
    const persistEl = document.getElementById('byok-persist-check');
    const pill = document.getElementById('byok-status-pill');
    const fbEl = document.getElementById('byok-ui-feedback');

    if (keyEl) {
      keyEl.value = '';
      keyEl.placeholder = 'AIza...';
    }
    if (persistEl) persistEl.checked = false;
    if (pill) {
      pill.textContent = 'Modo 100% offline (sem chave)';
      pill.classList.remove('ativa');
    }
    if (fbEl) {
      fbEl.className = 'byok-feedback ok';
      fbEl.textContent = '🧹 Chave removida da sessão e do armazenamento local.';
    }
  },

  // ── UI: Modais (Roleplay & Gerador i+1) ───────────────────
  _ensureModalHost(id) {
    if (typeof document === 'undefined') return null;
    let host = document.getElementById(id);
    if (!host) {
      host = document.createElement('div');
      host.id = id;
      host.className = 'byok-modal-overlay';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      host.addEventListener('click', (e) => {
        if (e.target === host) this.closeModals();
      });
      document.body.appendChild(host);
    }
    this._bindEsc();
    return host;
  },

  _bindEsc() {
    if (typeof document === 'undefined' || this._escHandler) return;
    this._escHandler = (e) => {
      if (e.key === 'Escape') this.closeModals();
    };
    document.addEventListener('keydown', this._escHandler);
  },

  closeModals() {
    if (typeof document === 'undefined') return;
    ['byok-roleplay-modal', 'byok-generator-modal'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    if (this._escHandler) {
      document.removeEventListener('keydown', this._escHandler);
      this._escHandler = null;
    }
  },

  _copiarTexto(text, fbId) {
    const okMsg = '📋 Prompt copiado! Cole no seu ChatGPT/Claude ou no IAImport.';
    const failMsg = 'Selecione e copie o texto acima manualmente.';
    const fb = fbId ? document.getElementById(fbId) : null;

    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (fb) { fb.className = 'byok-feedback ok'; fb.textContent = okMsg; }
        if (typeof App !== 'undefined' && typeof App.notificar === 'function') {
          App.notificar(okMsg, 'sucesso');
        }
      }).catch(() => {
        if (fb) { fb.className = 'byok-feedback warn'; fb.textContent = failMsg; }
      });
    } else if (fb) {
      fb.className = 'byok-feedback warn';
      fb.textContent = failMsg;
    }
  },

  openRoleplayModal(scenarioId) {
    const chosen = this.getScenario(scenarioId || this._roleplayState.scenarioId);
    const defaultLevel = (typeof App !== 'undefined' && App.estado?.progresso?.perfil_lente === 'iniciante') ? 'A2'
      : (typeof App !== 'undefined' && App.estado?.progresso?.perfil_lente === 'avancado') ? 'C1' : 'B1';

    this._roleplayState = {
      scenarioId: chosen.id,
      level: this._roleplayState.level || defaultLevel,
      turns: [{ role: 'npc', text: chosen.falaInicial, feedbackPt: chosen.dica_pt }]
    };

    const host = this._ensureModalHost('byok-roleplay-modal');
    if (!host) return;
    this._renderRoleplayModal(host);
  },

  _renderRoleplayModal(host) {
    const s = this.getScenario(this._roleplayState.scenarioId);
    const hasKey = this.hasKey();

    const scenarioBtns = Object.values(this.SCENARIOS).map(sc => `
      <button type="button" class="byok-scenario-btn ${sc.id === s.id ? 'ativo' : ''}"
        data-scenario="${this._esc(sc.id)}"
        onclick="ByokAI.openRoleplayModal('${this._esc(sc.id)}')">
        <span style="font-size:1.15rem">${sc.icone}</span>
        <span>${this._esc(sc.titulo_pt)}</span>
      </button>
    `).join('');

    const msgsHtml = this._roleplayState.turns.map((t, idx) => {
      if (t.role === 'user') {
        return `<div class="byok-msg user">
          <div class="byok-msg-meta"><span>Você</span></div>
          <div>${this._esc(t.text)}</div>
        </div>`;
      }
      return `<div class="byok-msg npc">
        <div class="byok-msg-meta">
          <span>${s.icone} ${this._esc(s.persona)}</span>
          <button type="button" class="byok-speak-btn" aria-label="Ouvir frase" onclick="ByokAI.speakTurn(${idx})">🔊 Ouvir</button>
        </div>
        <div>${this._esc(t.text)}</div>
        ${t.feedbackPt ? `<div class="byok-msg-feedback">💡 ${this._esc(t.feedbackPt)}</div>` : ''}
      </div>`;
    }).join('');

    const chipsHtml = (s.sugestoes || []).map((sug, i) => `
      <button type="button" class="byok-chip" onclick="ByokAI.useSuggestion(${i})">${this._esc(sug)}</button>
    `).join('');

    host.innerHTML = `
      <div class="byok-modal-box">
        <div class="byok-modal-header">
          <div>
            <h2 class="byok-modal-title">🎭 Roleplay Situacional</h2>
            <div style="font-size:0.78rem;color:var(--cor-pietra);margin-top:0.15rem;">
              ${this._esc(s.contexto_pt)}
            </div>
            <div style="margin-top:0.35rem;display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;">
              <span class="byok-status-pill ${hasKey ? 'ativa' : ''}" style="font-size:0.71rem;">
                ${hasKey ? '⚡ BYOK ativo (respostas ao vivo)' : '🧭 Modo offline guiado · respostas pré-programadas (não é IA conversacional)'}
              </span>
              ${!hasKey ? `<button type="button" class="byok-chip" style="font-size:0.71rem;padding:0.15rem 0.55rem;" onclick="ByokAI.closeModals();if(typeof App!=='undefined'&&App.navegar)App.navegar('profile');">⚙️ Conectar chave BYOK</button>` : ''}
            </div>
          </div>
          <button type="button" class="byok-modal-close" aria-label="Fechar Roleplay" onclick="ByokAI.closeModals()">×</button>
        </div>

        <div class="byok-scenarios-grid">${scenarioBtns}</div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.55rem;flex-wrap:wrap;">
          <label style="font-size:0.78rem;font-weight:700;" for="byok-rp-level">Nível CEFR:</label>
          <select id="byok-rp-level" class="byok-select" style="width:auto;min-width:90px;padding:0.3rem 0.5rem;"
            onchange="ByokAI._roleplayState.level = this.value">
            ${['A1', 'A2', 'B1', 'B2', 'C1'].map(lv => `<option value="${lv}" ${lv === this._roleplayState.level ? 'selected' : ''}>${lv}</option>`).join('')}
          </select>
          <button type="button" class="btn-secondario" style="margin-left:auto;font-size:0.76rem;padding:0.3rem 0.65rem;" onclick="ByokAI.copyRoleplayPrompt()">
            📋 Copiar prompt (IAImport)
          </button>
        </div>

        <div class="byok-chat-log" id="byok-rp-log">${msgsHtml}</div>

        <div style="font-size:0.74rem;color:var(--cor-pietra);margin-bottom:0.3rem;">Respostas rápidas para começar:</div>
        <div class="byok-quick-replies">${chipsHtml}</div>

        <div style="display:flex;gap:0.5rem;align-items:stretch;">
          <input type="text" id="byok-rp-input" class="byok-input" placeholder="Digite sua resposta em inglês..."
            onkeydown="if(event.key==='Enter'){ByokAI.submitRoleplayTurn();}">
          <button type="button" class="btn-primario" id="byok-rp-send" onclick="ByokAI.submitRoleplayTurn()">Enviar</button>
        </div>
        <div id="byok-rp-feedback" class="byok-feedback" role="status" aria-live="polite" style="margin-top:0.45rem;"></div>
      </div>`;

    const logEl = document.getElementById('byok-rp-log');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  },

  speakTurn(idx) {
    const turn = this._roleplayState.turns[idx];
    if (turn && turn.text && typeof App !== 'undefined' && typeof App.speak === 'function') {
      App.speak(turn.text);
    }
  },

  useSuggestion(idx) {
    const s = this.getScenario(this._roleplayState.scenarioId);
    const input = document.getElementById('byok-rp-input');
    if (input && s.sugestoes[idx]) {
      input.value = s.sugestoes[idx];
      input.focus();
    }
  },

  copyRoleplayPrompt() {
    const input = document.getElementById('byok-rp-input');
    const lastUser = [...this._roleplayState.turns].reverse().find(t => t.role === 'user');
    const txt = (input && input.value.trim()) || (lastUser ? lastUser.text : '');
    const prompt = this.buildRoleplayPrompt(this._roleplayState.scenarioId, this._roleplayState.level, txt);
    this._copiarTexto(prompt, 'byok-rp-feedback');
  },

  async submitRoleplayTurn() {
    const input = document.getElementById('byok-rp-input');
    const btn = document.getElementById('byok-rp-send');
    const fb = document.getElementById('byok-rp-feedback');
    if (!input) return;

    const reply = input.value.trim();
    if (!reply) {
      if (fb) { fb.className = 'byok-feedback warn'; fb.textContent = 'Escreva uma frase em inglês (ou toque em uma resposta rápida).'; }
      return;
    }

    const userTurnsCount = this._roleplayState.turns.filter(t => t.role === 'user').length;
    this._roleplayState.turns.push({ role: 'user', text: reply });
    input.value = '';

    const host = document.getElementById('byok-roleplay-modal');
    if (host) this._renderRoleplayModal(host);
    if (btn) btn.disabled = true;

    const res = await this.sendRoleplayTurn(
      this._roleplayState.scenarioId,
      this._roleplayState.level,
      reply,
      { turnIndex: userTurnsCount }
    );

    this._roleplayState.turns.push({
      role: 'npc',
      text: res.reply,
      feedbackPt: res.feedbackPt
    });
    if (host) this._renderRoleplayModal(host);

    if (typeof App !== 'undefined' && typeof App.speak === 'function') {
      try { App.speak(res.reply); } catch (_) {}
    }
  },

  // ── UI: Modal Gerador i+1 ─────────────────────────────────
  openGeneratorModal() {
    const host = this._ensureModalHost('byok-generator-modal');
    if (!host) return;
    const nivel = (typeof App !== 'undefined' && App.estado?.progresso?.vocab_diagnostico?.nivel_cefr) || 'B1';
    this._renderGeneratorModal(host, nivel);
  },

  _renderGeneratorModal(host, nivel = 'B1') {
    const palavras = this.coletarPalavrasDificeis();
    const prompt = this.buildIPlusOneStoryPrompt(palavras, nivel);
    const hasKey = this.hasKey();

    const chips = palavras.length > 0
      ? palavras.map(w => `<span class="byok-word-pill">${this._esc(w.english)}${w.portugues ? ` · ${this._esc(w.portugues)}` : ''}</span>`).join('')
      : `<div style="font-size:0.8rem;color:var(--cor-pietra);">Você ainda não tem palavras com lapsos no FSRS. O prompt usará vocabulário essencial do nível <strong>${this._esc(nivel)}</strong>.</div>`;

    host.innerHTML = `
      <div class="byok-modal-box">
        <div class="byok-modal-header">
          <div>
            <h2 class="byok-modal-title">✨ Gerador i+1 (Palavras Difíceis)</h2>
            <div style="font-size:0.78rem;color:var(--cor-pietra);margin-top:0.15rem;">
              Cria micro-histórias sob medida com as palavras que você mais errou no FSRS.
            </div>
          </div>
          <button type="button" class="byok-modal-close" aria-label="Fechar Gerador i+1" onclick="ByokAI.closeModals()">×</button>
        </div>

        <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.5rem;">
          <label style="font-size:0.8rem;font-weight:700;" for="byok-gen-level">Nível alvo:</label>
          <select id="byok-gen-level" class="byok-select" style="width:auto;min-width:92px;padding:0.3rem 0.5rem;"
            onchange="ByokAI._renderGeneratorModal(document.getElementById('byok-generator-modal'), this.value)">
            ${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(lv => `<option value="${lv}" ${lv === nivel ? 'selected' : ''}>${lv}</option>`).join('')}
          </select>
        </div>

        <div class="byok-words-chips">${chips}</div>

        <pre class="byok-prompt-pre" id="byok-gen-prompt">${this._esc(prompt)}</pre>

        <div class="byok-actions-row" style="margin-bottom:0.45rem;">
          <button type="button" class="btn-primario" onclick="ByokAI.copyGeneratorPrompt()">📋 Copiar Prompt</button>
          ${typeof IAImport !== 'undefined' ? `<button type="button" class="btn-secondario" onclick="ByokAI.closeModals();IAImport.abrir('storia');">📥 Importar JSON (IAImport)</button>` : ''}
          ${hasKey ? `<button type="button" class="btn-secondario" id="byok-gen-live-btn" onclick="ByokAI.handleGenerateLive()">⚡ Gerar agora (BYOK)</button>` : ''}
        </div>
        <div id="byok-gen-feedback" class="byok-feedback" role="status" aria-live="polite"></div>
      </div>`;
  },

  copyGeneratorPrompt() {
    const pre = document.getElementById('byok-gen-prompt');
    if (pre) this._copiarTexto(pre.textContent || '', 'byok-gen-feedback');
  },

  async handleGenerateLive() {
    const lvEl = document.getElementById('byok-gen-level');
    const fb = document.getElementById('byok-gen-feedback');
    const btn = document.getElementById('byok-gen-live-btn');
    const nivel = lvEl ? lvEl.value : 'B1';
    const palavras = this.coletarPalavrasDificeis();

    if (btn) btn.disabled = true;
    if (fb) { fb.className = 'byok-feedback'; fb.textContent = '⏳ Gerando micro-história personalizada...'; }

    const res = await this.generateIPlusOneStory(palavras, nivel);
    if (btn) btn.disabled = false;

    if (res.ok && res.story) {
      if (fb) {
        fb.className = 'byok-feedback ok';
        fb.textContent = `✅ História "${res.story.titulo_pt}" salva em Leituras!`;
      }
      if (typeof Stories !== 'undefined' && typeof Stories.carregar === 'function') {
        try { await Stories.carregar(); } catch (_) {}
      }
    } else if (fb) {
      fb.className = 'byok-feedback warn';
      fb.textContent = '⚠️ Não foi possível gerar agora (verifique rede/chave). Use "Copiar Prompt" + IAImport offline!';
    }
  }
};

if (typeof window !== 'undefined') {
  window.ByokAI = ByokAI;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ByokAI;
}
