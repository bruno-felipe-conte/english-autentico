// ============================================================
// flashcards.js — FSRS-5 spaced repetition engine
// Free Spaced Repetition Scheduler (with same-day review weights)
// ============================================================

// ── FSRS-5 core algorithm ────────────────────────────────────
const FSRS = {
  version: '5.0',
  // Default weights from FSRS-5 paper (19 parameters incl. w17/w18 same-day review)
  w: [0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0589,
      1.9395, 0.11,   0.29,   2.9898,  0.51,   0.34,   1.3436, 0.0762, 2.9898,
      0.51,   0.29],

  // Power forgetting curve: R(t) = (1 + FACTOR × t/S)^DECAY
  // DECAY=-0.5, FACTOR=19/81 → R=0.9 when t=S (stability in days)
  DECAY: -0.5,
  FACTOR: 19 / 81,
  TARGET_R: 0.9,

  // Current retrievability given elapsed time t (days) and stability S
  retrievability(t, s) {
    if (!Number.isFinite(s) || s <= 0 || !Number.isFinite(t) || t < 0) return 1;
    const r = Math.pow(1 + this.FACTOR * t / s, this.DECAY);
    return Number.isFinite(r) ? r : 1;
  },

  // Days until retrievability drops to TARGET_R
  nextInterval(s) {
    const validS = Number.isFinite(s) && s > 0 ? s : 0.1;
    const t = validS * (Math.pow(this.TARGET_R, 1 / this.DECAY) - 1) / this.FACTOR;
    return Math.max(Math.round(Number.isFinite(t) ? t : 1), 1);
  },

  // Initial stability after first review (rating 1-4)
  initStability(rating) {
    const r = (Number.isFinite(rating) && rating >= 1 && rating <= 4) ? Math.round(rating) : 3;
    const val = this.w[r - 1];
    return Math.max(Number.isFinite(val) ? val : 0.1, 0.1);
  },

  // Initial difficulty after first review (rating 1-4)
  initDifficulty(rating) {
    const r = (Number.isFinite(rating) && rating >= 1 && rating <= 4) ? Math.round(rating) : 3;
    const d = this.w[4] - Math.exp(this.w[5] * (r - 1)) + 1;
    const res = Math.min(Math.max(d, 1), 10);
    return Number.isFinite(res) ? res : 5;
  },

  // Difficulty after subsequent reviews (with mean reversion toward Easy baseline)
  nextDifficulty(d, rating) {
    const validD = (Number.isFinite(d) && d >= 1 && d <= 10) ? d : this.initDifficulty(rating);
    const r = (Number.isFinite(rating) && rating >= 1 && rating <= 4) ? Math.round(rating) : 3;
    const d0easy = this.initDifficulty(4); // ~3.28 — Easy baseline
    const delta  = -this.w[6] * (r - 3);
    const raw    = validD + delta;
    // w[7]=0.0589 pulls ~6% toward the easy baseline each review
    const next   = this.w[7] * d0easy + (1 - this.w[7]) * raw;
    const res    = Math.min(Math.max(next, 1), 10);
    return Number.isFinite(res) ? res : 5;
  },

  // Stability after a successful recall (rating 2/3/4)
  nextRecallStability(d, s, r, rating) {
    if (!Number.isFinite(s) || s <= 0) return this.initStability(rating); // guard: treat degenerate cards as new
    const validD = (Number.isFinite(d) && d >= 1 && d <= 10) ? d : this.initDifficulty(rating);
    const validR = Number.isFinite(r) ? Math.min(Math.max(r, 0), 1) : 1;
    const hardPenalty = rating === 2 ? this.w[15] : 1;
    const easyBonus   = rating === 4 ? this.w[16] : 1;
    const increment   = Math.exp(this.w[8]) *
                        (11 - validD) *
                        Math.pow(s, -this.w[9]) *
                        (Math.exp(this.w[10] * (1 - validR)) - 1) *
                        hardPenalty * easyBonus;
    const res = s * (increment + 1);
    return (Number.isFinite(res) && res > 0) ? res : this.initStability(rating);
  },

  // Stability after forgetting (rating 1 — Again)
  nextForgetStability(d, s, r) {
    const validD = (Number.isFinite(d) && d >= 1 && d <= 10) ? d : 5;
    const validS = (Number.isFinite(s) && s > 0) ? s : 0.1;
    const validR = Number.isFinite(r) ? Math.min(Math.max(r, 0), 1) : 1;
    const res = this.w[11] *
           Math.pow(validD, -this.w[12]) *
           (Math.pow(validS + 1, this.w[13]) - 1) *
           Math.exp(this.w[14] * (1 - validR));
    return (Number.isFinite(res) && res > 0) ? Math.max(res, 0.1) : 0.1;
  },

  // Stability update for same-day reviews (FSRS-5 short-term memory)
  sameDayStability(s, rating) {
    const validS = Number.isFinite(s) && s > 0 ? s : this.initStability(rating);
    const r = (Number.isFinite(rating) && rating >= 1 && rating <= 4) ? Math.round(rating) : 3;
    const w17 = Number.isFinite(this.w[17]) ? this.w[17] : 0.51;
    const w18 = Number.isFinite(this.w[18]) ? this.w[18] : 0.29;
    const factor = Math.exp(w17 * (r - 3 + w18));
    const res = validS * factor;
    return (Number.isFinite(res) && res > 0) ? Math.max(res, 0.1) : validS;
  },

  // ── Review a card, return updated card state ───────────────
  review(card, rating) {
    const now   = Date.now();
    const tDays = (card && card.lastReview && Number.isFinite(card.lastReview))
      ? Math.max(0, (now - card.lastReview) / 86400000)
      : 0;

    let lapses = Number.isFinite(card?.lapses) ? card.lapses : 0;
    let reps   = Number.isFinite(card?.reps) ? card.reps : 0;
    const state = card?.state || 'new';

    // Strict validation as mandated by FSRS integrity
    const rawS = card?.stability;
    const rawD = card?.difficulty;
    const s = Number.isFinite(rawS) && rawS > 0 ? rawS : this.initStability(rating);
    const d = Number.isFinite(rawD) && rawD >= 1 && rawD <= 10 ? rawD : this.initDifficulty(rating);

    const r = (s > 0) ? this.retrievability(tDays, s) : 1;

    let newD, newS;

    if (state === 'new') {
      newD = this.initDifficulty(rating);
      newS = this.initStability(rating);
    } else if (card?.lastReview && tDays < 1) {
      // FSRS-5 same-day review stability adjustment
      if (rating === 1) lapses++;
      newD = this.nextDifficulty(d, rating);
      newS = this.sameDayStability(s, rating);
    } else if (rating === 1) {
      // Again — forgot
      lapses++;
      newD = this.nextDifficulty(d, rating);
      newS = Math.max(this.nextForgetStability(d, s, r), 0.1);
    } else {
      // Hard / Good / Easy — remembered
      newD = this.nextDifficulty(d, rating);
      newS = Math.max(this.nextRecallStability(d, s, r, rating), 0.1);
    }

    // Ensure newD and newS are strictly finite numbers
    if (!Number.isFinite(newD) || newD < 1 || newD > 10) newD = this.initDifficulty(rating);
    if (!Number.isFinite(newS) || newS <= 0) newS = this.initStability(rating);

    reps++;
    const newState    = rating === 1 ? 'learning' : 'review';
    const intervalDay = rating === 1 ? 1 : this.nextInterval(newS);
    const safeInterval = Number.isFinite(intervalDay) && intervalDay >= 1 ? intervalDay : 1;

    const previousHistory = Array.isArray(card?.history) ? card.history : [];
    const reviewRecord = {
      timestamp: now,
      rating: rating,
      stabilityBefore: Number(Number.isFinite(s) ? s.toFixed(2) : 1),
      stabilityAfter: Number(newS.toFixed(2)),
      retrievabilityBefore: Number(Number.isFinite(r) ? r.toFixed(3) : 1),
      targetPeak: rating === 1 ? 0.85 : 1.0,
      intervalDays: safeInterval
    };

    // Prune history to keep at most the last 5 review records to avoid unbounded array growth
    const updatedHistory = [...previousHistory, reviewRecord].slice(-5);

    return {
      ...card,
      state:          newState,
      difficulty:     newD,
      stability:      newS,
      retrievability: r,
      lapses,
      reps,
      lastReview:     now,
      interval:       safeInterval,
      nextReview:     now + safeInterval * 86400000,
      history:        updatedHistory
    };
  },

  // ── Preview intervals for each rating without committing ───
  previewIntervals(card) {
    const now   = Date.now();
    const tDays = (card && card.lastReview && Number.isFinite(card.lastReview))
      ? Math.max(0, (now - card.lastReview) / 86400000)
      : 0;
    const rawS = card?.stability;
    const rawD = card?.difficulty;
    const s = Number.isFinite(rawS) && rawS > 0 ? rawS : 1;
    const d = Number.isFinite(rawD) && rawD >= 1 && rawD <= 10 ? rawD : 5;
    const state = card?.state || 'new';
    const r = (s > 0) ? this.retrievability(tDays, s) : 1;

    return [1, 2, 3, 4].map(rating => {
      if (state === 'new') {
        return rating === 1 ? 1 : this.nextInterval(this.initStability(rating));
      }
      if (rating === 1) return 1;
      const newS = Math.max(this.nextRecallStability(d, s, r, rating), 0.1);
      return this.nextInterval(newS);
    });
  },

  // ── Migrate a legacy SM-2 record to FSRS schema ───────────
  migrateSM2(sm2) {
    // Estimate stability from SM-2 interval
    const s = Math.max(sm2.intervalo || 1, 0.1);
    // Estimate difficulty: ease=2.5 → D=5, ease=1.3 → D=9, ease=3.0 → D=3
    const ease = sm2.facilidade || 2.5;
    const d = Math.min(Math.max(10 - (ease - 1.3) * (9 / 1.7), 1), 10);
    return {
      state:          sm2.repeticoes > 0 ? 'review' : 'new',
      difficulty:     d,
      stability:      s,
      retrievability: 1,
      lapses:         0,
      reps:           sm2.repeticoes || 0,
      lastReview:     sm2.ultima_revisao || null,
      interval:       sm2.intervalo || 0,
      nextReview:     sm2.proxima_revisao || null,
    };
  },

  // Format interval as human-readable string
  formatInterval(days) {
    if (days <= 0) return 'today';
    if (days === 1) return '1 day';
    if (days < 31) return `${days} days`;
    const months = Math.round(days / 30);
    return months === 1 ? '1 month' : `${months} months`;
  },
};


// ── Flashcard UI module ────────────────────────────────────────
const Flashcards = {
  temploAtual:      null,
  cartasDisponiveis: [],
  cartaAtual:       null,
  indiceAtual:      0,
  virada:           false,
  praticandoTodas:  false,
  modoReverso:       false,
  modoEscrita:       false,
  modoContexto:      false,
  modoEscuta:        false,
  nivelDica:         0,      // 0=none, 1=first letter, 2=more letters, 3=flipped
  dicaUsada:         false,  // penalises Good/Easy when true
  sessaoStats:       null,
  gravando:          false,
  _recognition:      null,
  _swipeInitialized: false,
  _swipeStartX:      0,
  _swipeStartY:      0,
  seletorRecolhido:  false,

  // ── Smart Retractable Selector Bar (Zero-Scroll UX) ────────
  toggleGaveta(forcarEstado) {
    return this.toggleSeletor(forcarEstado);
  },

  recolherGaveta() {
    this.toggleSeletor(true);
  },

  abrirGaveta() {
    this.toggleSeletor(false);
  },

  toggleSeletor(forcarEstado) {
    if (typeof forcarEstado === 'boolean') {
      this.seletorRecolhido = forcarEstado;
    } else {
      this.seletorRecolhido = !this.seletorRecolhido;
    }
    this._sincronizarBarraCompacta();
  },

  _sincronizarBarraCompacta() {
    const layout  = document.getElementById('fc-studio-layout') || document.querySelector('.fc-studio-layout');
    const sidebar = document.getElementById('fc-studio-sidebar') || document.querySelector('.fc-studio-sidebar');
    const bar     = document.getElementById('fc-compact-bar');
    const drawer  = document.getElementById('fc-seletor-drawer');
    if (!bar || !sidebar) return;

    const temSessaoAtiva = this.cartasDisponiveis && this.cartasDisponiveis.length > 0 && this.indiceAtual < this.cartasDisponiveis.length;

    if (!temSessaoAtiva) {
      bar.style.display = 'none';
      sidebar.classList.remove('recolhido');
      if (drawer) drawer.classList.remove('recolhido');
      if (layout) layout.classList.remove('seletor-recolhido');
      return;
    }

    bar.style.display = 'flex';
    sidebar.classList.toggle('recolhido', !!this.seletorRecolhido);
    if (drawer) drawer.classList.toggle('recolhido', !!this.seletorRecolhido);
    if (layout) layout.classList.toggle('seletor-recolhido', !!this.seletorRecolhido);

    // Label de origem
    const elOrigem = document.getElementById('fc-compact-origem');
    if (elOrigem) {
      let labelOrigem = '🌍 Revisão Geral';
      if (this.temploAtual === 'phrasal') {
        labelOrigem = '🧩 Phrasal Verbs';
      } else if (this.temploAtual === 'custom') {
        labelOrigem = '🤖 Minhas Palavras';
      } else if (this.temploAtual) {
        const tData = App.estado?.templosData?.[this.temploAtual];
        const tNome = tData?.nome || `Temple ${this.temploAtual}`;
        labelOrigem = `🏛️ T${this.temploAtual} · ${tNome}`;
      }
      elOrigem.textContent = labelOrigem;
    }

    // Label de modo ativo
    const elModo = document.getElementById('fc-compact-modo');
    if (elModo) {
      let modoTxt = '🎴 Normal';
      if (this.modoReverso)  modoTxt = '🔄 Reverso';
      if (this.modoContexto) modoTxt = '📖 Contexto';
      if (this.modoEscuta)   modoTxt = '🎧 Escuta';
      if (this.modoEscrita)  modoTxt = '✍️ Escrita';
      elModo.textContent = modoTxt;
    }

    // Contador
    const elCount = document.getElementById('fc-compact-count');
    if (elCount) {
      elCount.textContent = `${this.indiceAtual + 1}/${this.cartasDisponiveis.length}`;
    }

    // Botão de alternar
    const btnToggle = document.getElementById('fc-compact-toggle-btn');
    if (btnToggle) {
      btnToggle.setAttribute('aria-expanded', String(!this.seletorRecolhido));
      btnToggle.innerHTML = this.seletorRecolhido
        ? '<span>⚙️ Opções</span><span class="fc-compact-chevron" id="fc-compact-chevron">▾</span>'
        : '<span>✕ Fechar</span><span class="fc-compact-chevron" id="fc-compact-chevron">▴</span>';
    }
  },

  // ── Initialize for a specific temple ──────────────────────
  init(templo) {
    if (!templo) return;
    const ehEspecial = templo === 'custom' || templo === 'phrasal';
    if (!ehEspecial) {
      if (isNaN(templo)) return;
      if (!Progressao.temploDesbloqueado(templo)) {
        App.notificar('notif_fc_bloqueado', 'erro');
        return;
      }
      if (!App.estado.templosData[templo]) {
        App.notificar('notif_fc_vocab_nao_carregado', 'erro');
        return;
      }
    }
    this.temploAtual     = templo;
    this.praticandoTodas = false;
    this.sessaoStats     = { again: 0, hard: 0, good: 0, easy: 0,
      firstTryCorrect: 0, xp: 0, novas: [], streak: 0, streakAtual: 0 };
    if (!this._swipeInitialized) { this._iniciarSwipe(); this._swipeInitialized = true; }
    this._metricasIniciarSessao();
    // Registrar dia de estudo para streak
    try {
      const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      const today = hoje;
      const lastDate = localStorage.getItem('en_fc_streak_date') || '';
      if (lastDate !== today) {
        const prev = new Date(lastDate);
        const now = new Date(today);
        const diffDays = Math.round((now - prev) / 86400000);
        let streak = parseInt(localStorage.getItem('en_fc_streak') || '0');
        if (diffDays === 1) { streak++; }
        else if (diffDays > 1 || !lastDate) { streak = 1; }
        localStorage.setItem('en_fc_streak', String(streak));
        localStorage.setItem('en_fc_streak_date', today);
      }
    } catch(e) {}
    this.carregarCartas();
    this.indiceAtual = 0;
    this.virada      = false;
    this.seletorRecolhido = true;

    const vazio   = document.getElementById('flashcard-vazio');
    const cardEl  = document.getElementById('flashcard');
    const actions = document.getElementById('card-actions');
    if (vazio)   vazio.style.display   = 'none';
    const metaUI = document.getElementById('meta-calibration');
    if (metaUI) metaUI.style.display = '';
    if (cardEl)  cardEl.style.display  = '';
    if (actions) actions.style.display = 'none';

    if (this.cartasDisponiveis.length === 0) {
      this.mostrarVazio();
    } else {
      this.mostrarCarta();
    }
    
    // Check speech API support
    const btnGravar = document.getElementById('btn-gravar');
    if (btnGravar) {
      const suporta = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
      btnGravar.style.display = suporta ? '' : 'none';
    }
  },

  // ── Load and sort cards due for review ────────────────────
  carregarCartas() {
    let listaPalavras = [];
    if (this.temploAtual === 'phrasal') {
      const phrasals = App.estado?.phrasalVerbsData || (window.PhrasalVerbs && window.PhrasalVerbs.dados) || [];
      listaPalavras = phrasals.map(v => ({
        id: v.id,
        ingles: v.phrasal_verb,
        portugues: v.significado_pt,
        exemplo: v.exemplo + (v.exemplo_pt ? ' — ' + v.exemplo_pt : ''),
        audio_ipa: v.audio_ipa,
        categoria: 'phrasal_verb',
        nivel: v.nivel || 'B1'
      }));
    } else if (this.temploAtual === 'custom') {
      const todos = App.estado?.vocabCache || [];
      listaPalavras = todos.filter(p => p._custom || p.templo_num === 0 || p.id?.startsWith('w_custom_') || p.id?.startsWith('vocab_custom_'));
    } else {
      const data = App.estado.templosData[this.temploAtual];
      listaPalavras = data?.palavras || [];
    }

    if (!listaPalavras.length) { this.cartasDisponiveis = []; return; }

    const agora   = Date.now();
    const novas   = [];
    const devidas = [];

    listaPalavras.forEach(palavra => {
      let fsrs = App.estado.flashcardData[palavra.id];

      // Migrate SM-2 records automatically
      if (fsrs && fsrs.repeticoes !== undefined && fsrs.stability === undefined) {
        fsrs = FSRS.migrateSM2(fsrs);
        App.estado.flashcardData[palavra.id] = fsrs;
      }

      if (!fsrs || fsrs.state === 'new') {
        novas.push(palavra);
      } else if ((fsrs.nextReview || 0) <= agora) {
        devidas.push({ ...palavra, _nextReview: fsrs.nextReview || 0 });
      }
    });

    devidas.sort((a, b) => a._nextReview - b._nextReview);
    this.cartasDisponiveis = [...novas, ...devidas].slice(0, 20);
  },

  _limparEscritaCanvas() {
    const wrap = document.getElementById('fc-handwriting-wrap');
    if (wrap) wrap.remove();
  },

  limparEscrita() {
    const canvas = document.getElementById('fc-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  },

  _iniciarCanvasEscrita() {
    const canvas = document.getElementById('fc-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Escalar para densidade da tela (Retina / High-DPI)
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.scale(dpr, dpr);

    const isDark = document.body.classList.contains('dark-mode') || document.documentElement.getAttribute('data-tema') === 'dark';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isDark ? '#93C5FD' : '#003E8A';

    let desenhando = false;
    let lastX = 0;
    let lastY = 0;

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      return { x: clientX - r.left, y: clientY - r.top };
    };

    canvas.onpointerdown = (e) => {
      e.stopPropagation();
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      desenhando = true;
      const pos = getPos(e);
      lastX = pos.x;
      lastY = pos.y;
      ctx.beginPath();
      ctx.arc(lastX, lastY, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    };

    canvas.onpointermove = (e) => {
      if (!desenhando) return;
      e.stopPropagation();
      const pos = getPos(e);
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      lastX = pos.x;
      lastY = pos.y;
    };

    const stopDrawing = (e) => {
      if (desenhando && e) {
        try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      desenhando = false;
    };

    canvas.onpointerup = stopDrawing;
    canvas.onpointercancel = stopDrawing;
  },

  _limparReversoInput() {
    const wraps = document.querySelectorAll('#fc-reverso-input-wrap, #fc-reverso-feedback');
    wraps.forEach(el => el.remove());
  },

  // ── Render current card ────────────────────────────────────
  mostrarCarta() {
    this._limparReversoInput();

    if (this.indiceAtual >= this.cartasDisponiveis.length) {
      this.mostrarVazio();
      return;
    }

    this.cartaAtual  = this.cartasDisponiveis[this.indiceAtual];
    this.virada      = false;
    this.nivelDica   = 0;
    this.dicaUsada   = false;

    // Reset dica button appearance
    const btnDica = document.getElementById('btn-dica');
    if (btnDica) { btnDica.classList.remove('ativo'); btnDica.title = 'Show hint (level 1)'; }

    const cardEl = document.getElementById('flashcard');
    if (cardEl) { cardEl.classList.remove('virado'); cardEl.style.display = ''; }
    const deckStack = document.getElementById('flashcard-deck-stack');
    if (deckStack) deckStack.style.display = '';
    const toolbelt = document.querySelector ? document.querySelector('#sec-flashcards .fc-toolbelt') : null;
    if (toolbelt) toolbelt.style.display = '';
    const stageEl = document.querySelector ? document.querySelector('#sec-flashcards .fc-studio-stage') : null;
    if (stageEl && stageEl.classList) stageEl.classList.remove('fc-stage-finished');
    const resumoHide = document.getElementById('flashcard-resumo');
    if (resumoHide) resumoHide.style.display = 'none';
    const vazioHide = document.getElementById('flashcard-vazio');
    if (vazioHide) vazioHide.style.display = 'none';

    const actions = document.getElementById('card-actions');
    if (actions) actions.style.display = 'none';

    const elIt   = (document.getElementById('card-ingles') || document.getElementById('card-italiano'));
    const elCat  = document.getElementById('card-categoria');
    const elDica = document.getElementById('card-dica');
    const elHelp = document.getElementById('selector-helper');
    const elTrad = document.getElementById('card-traducao');
    const elEx   = document.getElementById('card-exemplo');
    const elIpa  = document.getElementById('card-ipa');
    if (elHelp) elHelp.style.display = 'none';

    // Apply mode classes to card for CSS theming
    const cardEl2 = document.getElementById('flashcard');
    if (cardEl2) {
      cardEl2.classList.toggle('modo-reverso',  this.modoReverso  && !this.modoContexto && !this.modoEscuta);
      cardEl2.classList.toggle('modo-contexto', this.modoContexto);
      cardEl2.classList.toggle('modo-escuta',   this.modoEscuta);
    }

    if (this.modoEscuta) {
      // 👂 Listening: hide word on front, click card reveals it normally
      if (elIt)  elIt.textContent  = '🎧';
      if (elCat) elCat.textContent = '';
      if (elDica) elDica.textContent = I18n.t('fc_dica_revelar');
      if (elTrad) elTrad.textContent = this.cartaAtual.ingles || '—';
    } else if (this.modoContexto) {
      // 📖 Context: show example sentence with blank
      const ex = this.cartaAtual.exemplo || '';
      const mascarada = ex ? this._mascarar(this.cartaAtual.ingles, ex) : null;
      if (mascarada) {
        if (elIt) elIt.textContent = mascarada;
        if (elDica) elDica.textContent = I18n.t('fc_dica_palavra_falta');
      } else {
        // Example not available — show explicit notice instead of silent degradation
        if (elIt) elIt.textContent = I18n.t('fc_contexto_sem_exemplo');
        if (elDica) elDica.textContent = I18n.t('fc_contexto_sem_exemplo_hint');
      }
      if (elCat) elCat.textContent = this.cartaAtual.categoria || '';
      if (elTrad) elTrad.textContent = this.cartaAtual.ingles || '—';
    } else if (this.modoEscrita) {
      if (elIt)  elIt.textContent  = this.cartaAtual.portugues || '—';
      if (elCat) elCat.textContent = this.cartaAtual.categoria || '';
      if (elDica) elDica.textContent = '✍️ Escreva a palavra em inglês e toque para conferir';
      if (elTrad) elTrad.textContent = this.cartaAtual.ingles || '—';

      // Injeta o canvas de caligrafia / escrita à mão na frente
      this._limparEscritaCanvas();
      const front = document.querySelector('.card-frente');
      if (front) {
        const wrap = document.createElement('div');
        wrap.id = 'fc-handwriting-wrap';
        wrap.className = 'fc-handwriting-wrap';
        wrap.setAttribute('onclick', 'event.stopPropagation()');
        wrap.innerHTML = `
          <div class="fc-canvas-header">
            <span class="fc-canvas-label">✍️ Escreva à mão:</span>
            <button type="button" class="fc-canvas-clear-btn" onclick="event.stopPropagation();Flashcards.limparEscrita()">🧹 Limpar</button>
          </div>
          <div class="fc-canvas-box">
            <canvas id="fc-canvas"></canvas>
            <div class="fc-canvas-baseline"></div>
          </div>
        `;
        const tapPrompt = front.querySelector('.card-tap-prompt');
        if (tapPrompt) {
          front.insertBefore(wrap, tapPrompt);
        } else {
          front.appendChild(wrap);
        }
        setTimeout(() => this._iniciarCanvasEscrita(), 50);
      }
    } else if (this.modoReverso) {
      // 🔄 Reverse: PT front, IT back
      if (elIt)  elIt.textContent  = this.cartaAtual.portugues || '—';
      if (elCat) elCat.textContent = this.cartaAtual.categoria || '';
      if (elDica) elDica.textContent = I18n.t('fc_dica_revelar');
      if (elTrad) elTrad.textContent = this.cartaAtual.ingles || '—';
    } else {
      // Normal: IT front, PT back
      if (elIt)  elIt.textContent  = this.cartaAtual.ingles || '—';
      if (elCat) elCat.textContent = this.cartaAtual.categoria || '';
      if (elDica) elDica.textContent = I18n.t('fc_dica_revelar');
      if (elTrad) elTrad.textContent = this.cartaAtual.portugues || '—';
    }

    if (elEx) {
      const f   = this.cartaAtual.exemplo    || '';
      const fPt = this.cartaAtual.exemplo_pt ? ` — ${this.cartaAtual.exemplo_pt}` : '';
      elEx.textContent = f ? `"${f}"${fPt}` : '';
    }
    if (elIpa) {
      const raw = this.cartaAtual.audio_ipa || '';
      elIpa.textContent = raw ? (raw.startsWith('/') ? raw : `/${raw}/`) : '';
    }

    // Verso word header
    const elVersoIt = document.getElementById('card-verso-it');
    if (elVersoIt) elVersoIt.textContent = this.cartaAtual.ingles || this.cartaAtual.italiano || '';

    // Deck stacking physical depth
    const restantes = this.cartasDisponiveis.length - this.indiceAtual;
    const layer1 = document.getElementById('deck-layer-1');
    const layer2 = document.getElementById('deck-layer-2');
    if (layer1) layer1.style.display = restantes >= 2 ? 'block' : 'none';
    if (layer2) layer2.style.display = restantes >= 3 ? 'block' : 'none';

    // Progressive hint pearls
    const elPearls = document.getElementById('dica-pearls');
    if (elPearls) {
      elPearls.textContent = this.nivelDica === 1 ? '● ○ ○' : (this.nivelDica === 2 ? '● ● ○' : (this.nivelDica >= 3 ? '● ● ●' : '○ ○ ○'));
    }

    // Mode pills update
    const isNormal = !this.modoReverso && !this.modoContexto && !this.modoEscuta;
    const btnNormal = document.getElementById('btn-modo-normal');
    if (btnNormal) btnNormal.classList.toggle('ativo', isNormal);
    const btnRev = document.getElementById('btn-reverso');
    if (btnRev) btnRev.classList.toggle('ativo', !!this.modoReverso);
    const btnCtx = document.getElementById('btn-contexto');
    if (btnCtx) btnCtx.classList.toggle('ativo', !!this.modoContexto);
    const btnEsc = document.getElementById('btn-escuta');
    if (btnEsc) btnEsc.classList.toggle('ativo', !!this.modoEscuta);

    this.atualizarContador();
    // Update favorite button state preserving label
    const btnFav = document.getElementById('btn-favorito');
    if (btnFav) {
      const ico = btnFav.querySelector('.btn-tool-icon');
      const ehFav = App.ehFavorito(this.cartaAtual.id);
      if (ico) ico.textContent = ehFav ? '❤️' : '🤍';
      else btnFav.textContent = ehFav ? '❤️' : '🤍';
    }

    const vazio = document.getElementById('flashcard-vazio');
    if (vazio) vazio.style.display = 'none';

    this.atualizarEbbinghaus();
    this._sincronizarBarraCompacta();
  },

  // ── Update progress counter with retrievability ───────────
  atualizarContador() {
    const elInfo = document.getElementById('card-info');
    if (!elInfo) return;

    const total = this.cartasDisponiveis.length;
    const atual = this.indiceAtual + 1;

    // Show current card's retrievability if it has a history
    let rStr = '';
    if (this.cartaAtual) {
      const fsrs = App.estado.flashcardData[this.cartaAtual.id];
      if (fsrs && fsrs.stability > 0 && fsrs.lastReview) {
        const tDays = (Date.now() - fsrs.lastReview) / 86400000;
        const r     = FSRS.retrievability(tDays, fsrs.stability);
        rStr        = ` · R ${Math.round(r * 100)}%`;
      }
    }

    const novosCount   = this.cartasDisponiveis.filter(c => !App.estado.flashcardData[c.id] || App.estado.flashcardData[c.id].state === 'new').length;
    const revisaoCount = total - novosCount;
    const partes       = [];
    if (novosCount   > 0) partes.push(`${novosCount} ${I18n.t('fc_novas')}`);
    if (revisaoCount > 0) partes.push(`${revisaoCount} ${I18n.t('fc_revisao')}`);

    elInfo.innerHTML = `<strong>${atual}</strong> / ${total}${partes.length ? ' &nbsp;·&nbsp; ' + partes.join(', ') : ''}${rStr}`;
  },

  // ── Atualiza a Curva de Esquecimento de Ebbinghaus (FSRS) ──
  atualizarEbbinghaus() {
    const container = document.getElementById('ebbinghaus-container');
    if (!container) return;
    container.style.display = 'block';
    if (typeof renderEbbinghausCurve !== 'function') return;
    const cardDataMap = (typeof App !== 'undefined' && App.estado && App.estado.flashcardData) ? App.estado.flashcardData : {};
    
    // Se o card atual ainda não tem histórico de revisões gravadas, usa estado inicial para desenhar a curva
    const fsrsCard = (this.cartaAtual && cardDataMap[this.cartaAtual.id])
      ? cardDataMap[this.cartaAtual.id]
      : (this.cartaAtual ? { id: this.cartaAtual.id, stability: 1.0, difficulty: 5.0, state: 'new' } : null);
    const allCards = Object.values(cardDataMap);
    if (allCards.length === 0 && fsrsCard) {
      allCards.push(fsrsCard);
    }
    renderEbbinghausCurve(container, allCards, fsrsCard || null, {
      desiredRetention: 0.90,
      locale: (typeof I18n !== 'undefined' ? I18n.currentLang : 'pt') || 'pt',
      curveMode: 'fsrs-power'
    });
  },

  // ── Streak badge update during session ───────────────────
  _atualizarStreakBadge() {
    const el = document.getElementById('fc-streak-badge');
    if (!el || !this.sessaoStats) return;
    const s = this.sessaoStats.streakAtual;
    if (s >= 3) {
      el.textContent = `🔥 ${s}`;
      el.style.display = 'inline-block';
    } else {
      el.style.display = 'none';
    }
  },

  // ── Show XP bonus badge after rating in context/listen mode ─
  _mostrarXpBonus(xpBonus) {
    if (xpBonus <= 0) return;
    const modeKey = this.modoContexto ? 'fc_xp_bonus_contexto' : 'fc_xp_bonus_escuta';
    App.notificar(I18n.t(modeKey).replace('{n}', xpBonus), 'sucesso');
  },

  // ── Flip card to reveal answer ─────────────────────────────
  virar() {
    if (this.virada || !this.cartaAtual) return;
    this.virada = true;
    if (typeof SomFeedback !== 'undefined') SomFeedback.virar();

    const cardEl = document.getElementById('flashcard');
    if (cardEl) cardEl.classList.add('virado');

    // Show action buttons with interval previews
    const actions = document.getElementById('card-actions');
    if (actions) {
      actions.style.display = 'grid';
      this._atualizarBotoesIntervalo();
      if (this.dicaUsada) this._aplicarPenalidadeDica();
    }

    // Modo Reverso: inject optional typing field before answer
    if (this.modoReverso) {
      this._limparReversoInput();
      const elTrad = document.getElementById('card-traducao');
      if (elTrad) {
        const wrapper = document.createElement('div');
        wrapper.id = 'fc-reverso-input-wrap';
        wrapper.style.cssText = 'margin:0.5rem 0;display:flex;flex-direction:column;gap:0.4rem;align-items:stretch;width:100%;';
        wrapper.setAttribute('onclick', 'event.stopPropagation()');
        wrapper.innerHTML = `
          <div style="display:flex;gap:0.4rem;width:100%;align-items:center;">
            <input id="fc-reverso-input" type="text"
              placeholder="${I18n.t('fc_reverso_placeholder')}"
              style="flex:1;padding:0.35rem 0.6rem;border-radius:6px;border:1px solid var(--cor-borda, #ccc);font-size:0.9rem;"
              onclick="event.stopPropagation()"
              onkeydown="event.stopPropagation();if(event.key==='Enter')Flashcards._verificarReversoInput()">
            <button type="button" onclick="event.stopPropagation();Flashcards._verificarReversoInput()"
              style="padding:0.35rem 0.7rem;border-radius:6px;background:var(--cor-primaria,#4a90d9);color:#fff;border:none;cursor:pointer;font-size:0.85rem;">
              ${I18n.t('fc_reverso_verificar')}
            </button>
          </div>
          <div id="fc-reverso-feedback" style="font-size:0.85rem;margin-top:0.15rem;text-align:left;"></div>`;
        elTrad.parentNode.insertBefore(wrapper, elTrad);
        setTimeout(() => document.getElementById('fc-reverso-input')?.focus(), 50);
      }
    }
  },

  _verificarReversoInput() {
    const input = document.getElementById('fc-reverso-input');
    const fb = document.getElementById('fc-reverso-feedback');
    if (!input || !this.cartaAtual) return;
    const digitado = input.value.trim().toLowerCase().replace(/[.,!?;:]/g, '');
    const alvo = (this.cartaAtual.ingles || this.cartaAtual.italiano || '').toLowerCase().replace(/[.,!?;:]/g, '');
    const acertou = digitado === alvo || (alvo.includes(digitado) && digitado.length >= alvo.length * 0.8);
    if (acertou) {
      input.disabled = true;
      input.style.borderColor = 'var(--cor-sucesso, #2ecc71)';
      if (fb) fb.innerHTML = `<span style="color:var(--cor-sucesso,#2ecc71);font-weight:bold;">✅ ${I18n.t('fc_reverso_acerto')} +3 XP</span>`;
      // Grant bonus XP for verified production
      if (typeof Progressao !== 'undefined') Progressao.ganhar(3);
    } else {
      input.style.borderColor = 'var(--cor-erro, #e74c3c)';
      if (fb) fb.innerHTML = `<span style="color:var(--cor-erro,#e74c3c);">❌ ${I18n.t('fc_reverso_erro').replace('{alvo}', this.cartaAtual.ingles || this.cartaAtual.italiano)}</span>`;
    }
  },

  // ── Progressive hints ─────────────────────────────────────
  mostrarDica() {
    if (this.virada || !this.cartaAtual) return;
    this.nivelDica++;
    this.dicaUsada = true;

    // Mark dica button
    const btnDica = document.getElementById('btn-dica');
    if (btnDica) btnDica.classList.add('ativo');
    const elPearls = document.getElementById('dica-pearls');
    if (elPearls) {
      elPearls.textContent = this.nivelDica === 1 ? '● ○ ○' : (this.nivelDica === 2 ? '● ● ○' : '● ● ●');
    }

    // In reverse mode the target word is Italian; in context mode the user
    // must guess the Italian word (fill the blank); in normal mode it's Portuguese.
    const alvo = (this.modoReverso || this.modoContexto)
      ? this.cartaAtual.ingles
      : this.cartaAtual.portugues;
    const elDica = document.getElementById('card-dica');

    if (this.nivelDica === 1) {
      // Level 1: first letter + blanks
      const hint = alvo.charAt(0).toUpperCase() + '_'.repeat(Math.max(1, alvo.length - 1));
      if (elDica) elDica.textContent = `💡 ${hint}`;
      if (btnDica) btnDica.title = 'Show hint (level 2)';
    } else if (this.nivelDica === 2) {
      // Level 2: first third of letters revealed
      const revealed = Math.max(2, Math.ceil(alvo.length / 3));
      const hint = alvo.substring(0, revealed) + '_'.repeat(Math.max(1, alvo.length - revealed));
      if (elDica) elDica.textContent = `💡💡 ${hint}`;
      if (btnDica) btnDica.title = 'Show hint (reveal)';
    } else {
      // Level 3: just flip the card.
      // virar() will call _aplicarPenalidadeDica() because dicaUsada===true,
      // so we must NOT call it again here to avoid double application.
      if (elDica) elDica.textContent = `💡💡💡 Revealed`;
      this.virar();
    }
  },

  _aplicarPenalidadeDica() {
    ['btn-good', 'btn-easy'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.classList.add('dica-penalizado');
    });
  },

  // ── Update button interval previews ───────────────────────
  _atualizarBotoesIntervalo() {
    if (!this.cartaAtual) return;
    let fsrs = App.estado.flashcardData[this.cartaAtual.id];
    if (fsrs && fsrs.repeticoes !== undefined && fsrs.stability === undefined) {
      fsrs = FSRS.migrateSM2(fsrs);
    }
    const card     = fsrs || { state: 'new', difficulty: 5, stability: 0, lastReview: null };
    const previews = FSRS.previewIntervals(card);

    const labels = ['btn-again', 'btn-hard', 'btn-good', 'btn-easy'];
    labels.forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      const sub = el.querySelector('.btn-intervalo');
      if (sub) sub.textContent = FSRS.formatInterval(previews[i]);
    });
  },

  // ── Rate the card (FSRS 4-button model) ───────────────────
  // rating: 1=Again, 2=Hard, 3=Good, 4=Easy
  avaliar(rating) {
    if (!this.cartaAtual) return;
    try {
      const carta = this.cartaAtual;

      let fsrs = App.estado.flashcardData[carta.id];
      if (fsrs && fsrs.repeticoes !== undefined && fsrs.stability === undefined) {
        fsrs = FSRS.migrateSM2(fsrs);
      }
      if (!fsrs) {
        fsrs = { state: 'new', difficulty: 5, stability: 0, retrievability: 1,
                 lapses: 0, reps: 0, lastReview: null, interval: 0, nextReview: null };
      }

      const wasNew = !fsrs || fsrs.state === 'new';
      const updated = FSRS.review(fsrs, rating);

      // Track error count for "Parole Difficili" feature
      // FSRS.review spreads ...card so 'erros' is preserved; we update it here
      const errosAnteriores = updated.erros || 0;
      if (rating === 1)      updated.erros = errosAnteriores + 1;
      else if (rating >= 3)  updated.erros = Math.max(0, errosAnteriores - 1);
      // rating === 2 (Hard): erros unchanged

      App.estado.flashcardData[carta.id] = updated;
      App.salvarFlashcards();

      // XP: Again=0, Hard=5, Good=10, Easy=15; +5 bonus in context/listen modes
      const xpMap = [0, 0, 5, 10, 15];
      const xpBonus = (this.modoContexto || this.modoEscuta) ? 5 : 0;
      const xpGanho = (xpMap[rating] || 0) + xpBonus;
      if (xpGanho > 0) {
        // Route through Progressao.ganhar() so xp_hoje, level-up and
        // temple-unlock checks all fire correctly from flashcard reviews.
        if (typeof Progressao !== 'undefined') {
          Progressao.ganhar(xpGanho);
        } else {
          App.estado.progresso.xp += xpGanho;
          App.salvarProgresso();
          App.atualizarStats();
        }
        if (xpBonus > 0) this._mostrarXpBonus(xpBonus);
      }

      // Track session stats
      if (this.sessaoStats) {
        const rNames = ['', 'again', 'hard', 'good', 'easy'];
        const rKey = rNames[rating];
        if (rKey) this.sessaoStats[rKey]++;
        this.sessaoStats.xp += xpGanho;
        if (wasNew && updated.state === 'review') {
          if (!Array.isArray(this.sessaoStats.novas)) this.sessaoStats.novas = [];
          this.sessaoStats.novas.push(carta);
        }
        // Streak: increments on Good/Easy, resets on Again/Hard
        if (rating >= 3) {
          this.sessaoStats.streakAtual++;
          if (this.sessaoStats.streakAtual > this.sessaoStats.streak) {
            this.sessaoStats.streak = this.sessaoStats.streakAtual;
          }
        } else {
          this.sessaoStats.streakAtual = 0;
        }
        this._atualizarStreakBadge();
      }

      // Human feedback when user presses Again (zero XP shouldn't feel like rejection)
      if (rating === 1) {
        if (typeof App !== 'undefined' && typeof App.notificar === 'function') {
          const msg = (typeof I18n !== 'undefined' && typeof I18n.t === 'function') ? I18n.t('fc_again_mensagem') : 'Review again';
          App.notificar(msg, 'alerta');
        }
      }

      // Metrics
      this._metricasRegistrarAvaliacao(rating, this.modoContexto, this.modoEscuta);

      // Log to heatmap diary
      if (typeof Calor !== 'undefined' && typeof Calor.registrar === 'function') Calor.registrar(1);

      if (typeof Progressao !== 'undefined' && typeof Progressao.temploConcluido === 'function' && Progressao.temploConcluido(this.temploAtual)) {
        if (typeof Progressao.marcarTemploConcluido === 'function') Progressao.marcarTemploConcluido(this.temploAtual);
      }

      // Check achievements after each review
      if (typeof Conquistas !== 'undefined' && typeof Conquistas.verificar === 'function') Conquistas.verificar();

      // Log compacto em chave separada en_fsrs_revlog (preserva card.history.slice(-5)!)
      try {
        if (typeof localStorage !== 'undefined') {
          const rawLog = JSON.parse(localStorage.getItem('en_fsrs_revlog') || '[]');
          const revlog = Array.isArray(rawLog) ? rawLog : [];
          revlog.push({ id: carta.id, ts: Date.now(), r: rating, s: Number((updated.stability || 0).toFixed(2)), d: Number((updated.difficulty || 0).toFixed(2)) });
          if (revlog.length > 2000) revlog.splice(0, revlog.length - 2000);
          localStorage.setItem('en_fsrs_revlog', JSON.stringify(revlog));
        }
      } catch (_) {}

      // Passo intra-diário no "Errei" (rating 1): recoloca a carta ao final da sessão (máx. 2x)
      const adv = (typeof this.getAdvancedSettings === 'function')
        ? this.getAdvancedSettings()
        : { fastMode: false, dailyLimit: 15, intraDayAgain: true };
      if (rating === 1 && adv.intraDayAgain !== false && Array.isArray(this.cartasDisponiveis)) {
        const retries = Number(carta._intradayRetries || 0);
        if (retries < 2) {
          const requeued = Object.assign({}, carta, { _intradayRetries: retries + 1 });
          this.cartasDisponiveis.push(requeued);
        }
      }

      // ── Animação imediata da Curva Ebbinghaus (Seta subindo até 100% ou 85%) ──
      this.atualizarEbbinghaus();
      const delayMs = adv.fastMode ? 0 : 650;
      if (delayMs === 0) {
        this._bloqueioAvaliacao = false;
        this.proxima();
      } else {
        this._bloqueioAvaliacao = true;
        const botoesAvaliar = document.querySelectorAll('.fc-btn-fsrs, .fc-action-btn, #btn-again, #btn-hard, #btn-good, #btn-easy');
        botoesAvaliar.forEach(b => { if (b) b.disabled = true; });

        // Micro-pausa de 650ms para absorção cognitiva visual da retenção restaurada
        setTimeout(() => {
          this._bloqueioAvaliacao = false;
          botoesAvaliar.forEach(b => { if (b) b.disabled = false; });
          this.proxima();
        }, delayMs);
      }
    } catch (err) {
      console.error('[FSRS] avaliar() error:', err);
      if (typeof App !== 'undefined' && typeof App.notificar === 'function') {
        App.notificar('notif_fc_erro_resposta', 'erro');
      }
      this._bloqueioAvaliacao = false;
      this.proxima(); // advance anyway so user isn't stuck
    }
  },

  // ── Advance to next card ───────────────────────────────────
  proxima() {
    this.indiceAtual++;
    this.virada = false;
    if (this.indiceAtual >= this.cartasDisponiveis.length) {
      this.mostrarVazio();
    } else {
      this.mostrarCarta();
    }
  },

  // ── Empty / all-done state ────────────────────────────────
  mostrarVazio() {
    this._limparReversoInput();
    const cardEl    = document.getElementById('flashcard');
    const deckStack = document.getElementById('flashcard-deck-stack');
    const toolbelt  = document.querySelector ? document.querySelector('#sec-flashcards .fc-toolbelt') : null;
    const stageEl   = document.querySelector ? document.querySelector('#sec-flashcards .fc-studio-stage') : null;
    const actions   = document.getElementById('card-actions');
    const vazio     = document.getElementById('flashcard-vazio');
    const resumo    = document.getElementById('flashcard-resumo');
    const info      = document.getElementById('card-info');

    if (cardEl)    cardEl.style.display    = 'none';
    if (deckStack) deckStack.style.display = 'none';
    if (toolbelt)  toolbelt.style.display  = 'none';
    if (stageEl && stageEl.classList) stageEl.classList.add('fc-stage-finished');
    if (actions)   actions.style.display   = 'none';
    if (info)      info.textContent        = '';

    const total = this.sessaoStats
      ? (this.sessaoStats.again + this.sessaoStats.hard + this.sessaoStats.good + this.sessaoStats.easy)
      : 0;

    if (total > 0 && resumo) {
      if (vazio) vazio.style.display = 'none';
      this.mostrarResumo();
    } else {
      if (resumo) resumo.style.display = 'none';
      if (vazio) {
        // Inject temporal anchor: tell the user when their next card returns
        const proxEl = vazio.querySelector('.fc-vazio-proximo');
        if (proxEl) {
          let proxLabel = null;
          const agora = Date.now();
          const todasFcData = Object.values(App.estado.flashcardData || {});
          const futuras = todasFcData
            .filter(f => f && f.nextReview && f.nextReview > agora)
            .map(f => f.nextReview)
            .sort((a, b) => a - b);
          if (futuras.length > 0) {
            const diffMs = futuras[0] - agora;
            const diffH  = Math.round(diffMs / 3600000);
            const diffD  = Math.round(diffMs / 86400000);
            proxLabel = diffD >= 1
              ? I18n.t(diffD > 1 ? 'fc_resumo_em_dias_plural' : 'fc_resumo_em_dias').replace('{n}', diffD)
              : I18n.t('fc_resumo_em_horas').replace('{n}', diffH || 1);
          }
          proxEl.textContent = proxLabel
            ? I18n.t('fc_vazio_retorno').replace('{quando}', proxLabel)
            : I18n.t('fc_vazio_sem_agendamento');
          proxEl.style.display = 'block';
        }
        vazio.style.display = 'block';
      }
    }
    this.cartaAtual = null;
    this.seletorRecolhido = false;
    this._sincronizarBarraCompacta();
    this.atualizarEbbinghaus();
  },

  // ── Session summary screen ─────────────────────────────────
  mostrarResumo() {
    const metaUI = document.getElementById('meta-calibration');
    if (metaUI) metaUI.style.display = 'none';

    const s = Object.assign({ again: 0, hard: 0, good: 0, easy: 0, novas: [], xp: 0, streak: 0 }, this.sessaoStats || {});
    const total = s.again + s.hard + s.good + s.easy;
    const acertos = s.good + s.easy;
    const acc = total > 0 ? Math.round((acertos / total) * 100) : 0;
    
    // Confetti Celebration
    if (acc >= 80) {
      for(let i=0; i<30; i++){
        const c = document.createElement('div');
        c.className = 'levelup-confetti';
        c.style.left = (Math.random()*100) + 'vw';
        c.style.backgroundColor = ['#f1c40f','#e74c3c','#3498db','#2ecc71'][Math.floor(Math.random()*4)];
        c.style.animationDuration = (1 + Math.random()) + 's';
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 2000);
      }
    }

    // Achievements Check
    if (this.modoEstudo === 'escuta' && acc > 50) {
      App.estado.progresso.fsrs_listen_sessions = (App.estado.progresso.fsrs_listen_sessions || 0) + 1;
      App.salvarProgresso();
    }
    if (this.sessaoStats && this.sessaoStats.firstTryCorrect >= 10) {
      App.estado.progresso.fsrs_bullseye_ganha = true;
      App.salvarProgresso();
    }
    // O achievement de Memory Master (R>95%) é verificado dinamicamente no conquistas.js
    // O achievement de Templo Master (R>90%) é verificado se o Templo atual tiver boas métricas.
    
    if (typeof App.checarConquistasFSRS === 'function') App.checarConquistasFSRS();

    const resumo = document.getElementById('flashcard-resumo');
    if (!resumo || !this.sessaoStats) return;
    const pct = acc;

    let emoji = '🎉';
    let titulo = I18n.t('fc_resumo_sessao_concluida');
    if (pct >= 80) { emoji = '🏆'; titulo = I18n.t('fc_resumo_excelente'); }
    else if (pct >= 60) { emoji = '👏'; titulo = I18n.t('fc_resumo_muito_bom'); }
    else if (pct < 40) { emoji = '💪'; titulo = I18n.t('fc_resumo_continua'); }

    // Next due card
    let proxLabel = I18n.t('fc_resumo_sem_agendamento');
    if (this.temploAtual) {
      const data = App.estado.templosData[this.temploAtual];
      if (data && data.palavras) {
        const agora = Date.now();
        const proximas = data.palavras
          .map(p => App.estado.flashcardData[p.id])
          .filter(f => f && f.nextReview && f.nextReview > agora)
          .map(f => f.nextReview)
          .sort((a, b) => a - b);
        if (proximas.length > 0) {
          const diffMs = proximas[0] - agora;
          const diffH  = Math.round(diffMs / 3600000);
          const diffD  = Math.round(diffMs / 86400000);
          proxLabel = diffD >= 1
            ? I18n.t(diffD > 1 ? 'fc_resumo_em_dias_plural' : 'fc_resumo_em_dias').replace('{n}', diffD)
            : I18n.t('fc_resumo_em_horas').replace('{n}', diffH);
        }
      }
    }

    const novCount = (s.novas && Array.isArray(s.novas)) ? s.novas.length : 0;


    resumo.setAttribute('aria-live', 'polite');
    resumo.setAttribute('role', 'status');
    resumo.setAttribute('aria-atomic', 'true');
    resumo.innerHTML = `
      <div class="resumo-card">
        <div class="resumo-emoji">${emoji}</div>
        <div class="resumo-titulo">${titulo}</div>
        <div class="resumo-stats-grid">
          <div class="resumo-stat">
            <span class="resumo-num">${total}</span>
            <span class="resumo-lab">${I18n.t('fc_resumo_cartas')}</span>
          </div>
          <div class="resumo-stat">
            <span class="resumo-num">${pct}%</span>
            <span class="resumo-lab">${I18n.t('fc_resumo_acertos')}</span>
          </div>
          ${s.xp > 0 ? `<div class="resumo-stat"><span class="resumo-num">+${s.xp}</span><span class="resumo-lab">XP</span></div>` : ''}
        </div>
        <div class="resumo-ratings">
          ${s.again > 0 ? `<span class="rr rr-again">❌ ${s.again}</span>` : ''}
          ${s.hard  > 0 ? `<span class="rr rr-hard">⚡ ${s.hard}</span>` : ''}
          ${s.good  > 0 ? `<span class="rr rr-good">✅ ${s.good}</span>` : ''}
          ${s.easy  > 0 ? `<span class="rr rr-easy">⭐ ${s.easy}</span>` : ''}
        </div>
        ${novCount > 0 ? `<p class="resumo-novas">${I18n.t(novCount > 1 ? 'fc_resumo_novas_plural' : 'fc_resumo_novas').replace('{n}', novCount)}</p>` : ''}
        ${s.streak > 0 ? `<p class="resumo-streak">🔥 ${I18n.t('fc_resumo_streak').replace('{n}', s.streak)}</p>` : ''}
        ${acertos > 0 ? `<p class="resumo-dominio">${I18n.t('fc_resumo_dominio').replace('{n}', acertos)}</p>` : ''}
        <p class="resumo-proxima">${I18n.t('fc_resumo_proxima')} <strong>${proxLabel}</strong></p>
        <div class="resumo-acoes">
          <button class="btn-secondario" onclick="App.navegar('home')">${I18n.t('fc_resumo_inicio')}</button>
          <button class="btn-primario" onclick="Flashcards.praticaTodas()">${I18n.t('fc_resumo_praticar')}</button>
          <button class="btn-secondario" onclick="Flashcards._proximoTemploDisponivel()">${I18n.t('fc_resumo_proximo_templo')}</button>
        </div>
      </div>
    `;
    resumo.style.display = 'block';
    this._metricasConcluirSessao();
    // Atualizar streak diário de flashcards
    try {
      const offsetMs = new Date().getTimezoneOffset() * 60000;
      const today = new Date(Date.now() - offsetMs).toISOString().slice(0, 10);
      const lastDate = localStorage.getItem('en_fc_streak_date') || '';
      const prev = new Date(lastDate);
      const now = new Date(today);
      const diffDays = Math.round((now - prev) / 86400000);
      let streak = parseInt(localStorage.getItem('en_fc_streak') || '0');
      if (diffDays === 1) { streak++; }
      else if (diffDays > 1 || lastDate === '') { streak = 1; }
      localStorage.setItem('en_fc_streak', String(streak));
      localStorage.setItem('en_fc_streak_date', today);
      // Bônus XP por streak
      if (streak >= 3 && streak % 5 === 0) {
        if (typeof Progressao !== 'undefined') Progressao.ganhar(25);
        App.notificar('🔥 Streak de ' + streak + ' dias! +25 XP bônus', 'sucesso');
      }
    } catch(e) {}
  },

  // ── Toggle favorite for current card ─────────────────────
  toggleFavorito() {
    if (!this.cartaAtual) return;
    const adicionado = App.toggleFavorito(this.cartaAtual.id);
    const btn = document.getElementById('btn-favorito');
    if (btn) {
      const ico = btn.querySelector('.btn-tool-icon');
      if (ico) ico.textContent = adicionado ? '❤️' : '🤍';
      else btn.textContent = adicionado ? '❤️' : '🤍';
    }
    App.notificar(adicionado ? 'notif_fc_favorito_add' : 'notif_fc_favorito_rem', 'alerta');
  },

  // ── Study favorite words ──────────────────────────────────
  estudarFavoritos() {
    const favIds = (App.estado.progresso || {}).favoritos || [];
    if (favIds.length === 0) {
      App.notificar('notif_fc_sem_favoritos', 'alerta');
      return;
    }
    // Busca em todos os templos carregados via vocabCache (inclui T11-T50)
    const favPalavras = (App.estado.vocabCache || []).filter(p => favIds.includes(p.id));
    if (favPalavras.length === 0) {
      App.notificar('notif_fc_favoritos_nao_enc', 'erro');
      return;
    }
    this.temploAtual      = null;
    this.praticandoTodas  = false;
    this.sessaoStats      = { again: 0, hard: 0, good: 0, easy: 0, xp: 0, novas: [], streak: 0, streakAtual: 0 };
    this.cartasDisponiveis = favPalavras;
    this.indiceAtual      = 0;
    this.virada           = false;
    const vazio = document.getElementById('flashcard-vazio');
    const resumo = document.getElementById('flashcard-resumo');
    const cardEl = document.getElementById('flashcard');
    const actions = document.getElementById('card-actions');
    if (vazio)   vazio.style.display  = 'none';
    if (resumo)  resumo.style.display = 'none';
    if (cardEl)  cardEl.style.display = '';
    if (actions) actions.style.display = 'none';
    App.navegar('flashcard');
    App.notificar(I18n.t('notif_fc_favoritos_revisar').replace('{n}', favPalavras.length), 'alerta');
    this.mostrarCarta();
  },

  // ── Study difficult words (erros >= 3) across all templos ─
  estudarDificeis() {
    const dificeis = [];
    const desbloqueados = App.estado.progresso ? App.estado.progresso.templos_desbloqueados : [1];
    desbloqueados.forEach(num => {
      const data = App.estado.templosData[num];
      if (!data || !data.palavras) return;
      data.palavras.forEach(p => {
        const fsrs = App.estado.flashcardData[p.id];
        if (fsrs && (fsrs.erros || 0) >= 3) dificeis.push(p);
      });
    });

    if (dificeis.length === 0) {
      App.notificar('notif_fc_sem_dificeis', 'sucesso');
      return;
    }

    // Sort by most errors first
    dificeis.sort((a, b) => {
      const ea = (App.estado.flashcardData[a.id] || {}).erros || 0;
      const eb = (App.estado.flashcardData[b.id] || {}).erros || 0;
      return eb - ea;
    });

    this.temploAtual    = null;
    this.praticandoTodas = false;
    this.sessaoStats    = { again: 0, hard: 0, good: 0, easy: 0, xp: 0, novas: [], streak: 0, streakAtual: 0 };
    this.cartasDisponiveis = dificeis.slice(0, 20);
    this.indiceAtual   = 0;
    this.virada        = false;

    const vazio   = document.getElementById('flashcard-vazio');
    const resumo  = document.getElementById('flashcard-resumo');
    const cardEl  = document.getElementById('flashcard');
    const actions = document.getElementById('card-actions');
    if (vazio)   vazio.style.display   = 'none';
    const metaUI = document.getElementById('meta-calibration');
    if (metaUI) metaUI.style.display = '';
    if (resumo)  resumo.style.display  = 'none';
    if (cardEl)  cardEl.style.display  = '';
    if (actions) actions.style.display = 'none';

    App.navegar('flashcard');
    App.notificar(I18n.t('notif_fc_dificeis_revisar').replace('{n}', dificeis.length), 'alerta');
    this.mostrarCarta();
  },

  // ── Mode toggles (mutually exclusive) ────────────────────
  _limparModos() {
    this._limparReversoInput();
    this.modoReverso  = false;
    this.modoContexto = false;
    this.modoEscuta   = false;
    this.modoEscrita  = false;
    ['btn-modo-normal', 'btn-reverso', 'btn-contexto', 'btn-escuta', 'btn-escrita'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.classList.remove('ativo');
    });
    const btnNormal = document.getElementById('btn-modo-normal');
    if (btnNormal) btnNormal.classList.add('ativo');
  },

  _onboardingModo(chave, msgKey) {
    const storageKey = `fc_onboarding_${chave}`;
    if (!localStorage.getItem(storageKey)) {
      localStorage.setItem(storageKey, '1');
      App.notificar(I18n.t(msgKey), 'info');
    }
  },

  toggleReverso() {
    const novoValor = !this.modoReverso;
    this._limparModos();
    this.modoReverso = novoValor;
    const btn = document.getElementById('btn-reverso');
    if (btn) btn.classList.toggle('ativo', this.modoReverso);
    if (this.modoReverso) this._onboardingModo('reverso', 'fc_onboarding_reverso');
    if (this.cartaAtual) this.mostrarCarta();
  },

  toggleContexto() {
    const novoValor = !this.modoContexto;
    this._limparModos();
    this.modoContexto = novoValor;
    const btn = document.getElementById('btn-contexto');
    if (btn) btn.classList.toggle('ativo', this.modoContexto);
    if (this.modoContexto) this._onboardingModo('contexto', 'fc_onboarding_contexto');
    if (this.cartaAtual) this.mostrarCarta();
  },

  toggleEscrita() {
    const novoValor = !this.modoEscrita;
    this._limparModos();
    this.modoEscrita = novoValor;
    const btn = document.getElementById('btn-escrita');
    if (btn) btn.classList.toggle('ativo', this.modoEscrita);
    const btnNormal = document.getElementById('btn-modo-normal');
    if (btnNormal && this.modoEscrita) btnNormal.classList.remove('ativo');
    if (this.modoEscrita) this._onboardingModo('escrita', 'fc_onboarding_escrita');
    if (this.cartaAtual) this.mostrarCarta();
  },

  toggleEscuta() {
    const novoValor = !this.modoEscuta;
    this._limparModos();
    this.modoEscuta = novoValor;
    const btn = document.getElementById('btn-escuta');
    if (btn) btn.classList.toggle('ativo', this.modoEscuta);
    if (this.modoEscuta) this._onboardingModo('escuta', 'fc_onboarding_escuta');
    if (this.cartaAtual) {
      this.mostrarCarta();
      // Pronunciar imediatamente dentro do gesto do usuário (evita bloqueio mobile)
      if (this.modoEscuta) {
        if (!this.cartaAtual) { App.notificar('fc_escuta_aguarde', 'alerta'); return; }
        this.pronunciar();
      }
    }
  },

  // ── Mask English word in example sentence ─────────────────
  // Handles: accented chars, short words (≤4 chars), inflected forms.
  _mascarar(ingles, exemplo) {
    if (!ingles || !exemplo) return exemplo || '';

    const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // 1. Exact case-insensitive match (handles most cases)
    const r1 = exemplo.replace(new RegExp(escape(ingles), 'gi'), '___');
    if (r1 !== exemplo) return r1;

    // 2. Diacritic-insensitive: strip combining marks, find position, replace in original
    const stripped = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    const exStripped = stripped(exemplo);
    const itStripped = stripped(ingles);
    const idx = exStripped.toLowerCase().indexOf(itStripped.toLowerCase());
    if (idx !== -1) {
      return exemplo.slice(0, idx) + '___' + exemplo.slice(idx + ingles.length);
    }

    // 3. Prefix match on first 4 chars (covers inflected forms, e.g. "caffè" → "caff")
    if (ingles.length >= 3) {
      const prefix = escape(stripped(ingles).slice(0, Math.min(4, ingles.length)));
      const r3 = exStripped.replace(new RegExp(prefix + '\\S*', 'gi'), '___');
      if (r3 !== exStripped) {
        // Apply the same replacement to the original text
        return exemplo.replace(new RegExp(escape(ingles.slice(0, Math.min(4, ingles.length))) + '\\S*', 'gi'), '___');
      }
    }

    // 4. No match found — show placeholder so the answer is never accidentally revealed
    return `___ (${ingles.length} letters)`;
  },

  // ── Swipe-to-rate (touch devices) ─────────────────────────
  _iniciarSwipe() {
    const arena = document.querySelector('.flashcard-arena');
    if (!arena) return;

    arena.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      this._swipeStartX = t.clientX;
      this._swipeStartY = t.clientY;
    }, { passive: true });

    arena.addEventListener('touchmove', (e) => {
      if (!this.virada || !this.cartaAtual) return;
      const dx = e.touches[0].clientX - this._swipeStartX;
      const inner = document.querySelector('#flashcard .card-inner');
      if (inner) {
        const tilt = Math.max(-7, Math.min(7, dx * 0.04));
        const slide = dx * 0.12;
        inner.style.transform = `rotateY(180deg) rotate(${tilt}deg) translateX(${-slide}px)`;
      }
      this._mostrarSwipeHint(dx);
    }, { passive: true });

    arena.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0];
      const dx = t.clientX - this._swipeStartX;
      const dy = t.clientY - this._swipeStartY;

      // Reset tilt
      const inner = document.querySelector('#flashcard .card-inner');
      if (inner) inner.style.transform = '';
      this._esconderSwipeHints();

      const absDx = Math.abs(dx), absDy = Math.abs(dy);

      if (!this.virada) {
        // Swipe down → pronunciar
        if (absDy > 55 && dy > 0 && absDy > absDx * 1.5) this.pronunciar();
        return;
      }
      // Rating swipes — require minimum 55px
      if (absDx < 55) return;
      if      (dx < -110) this.avaliar(1); // strong left → Again
      else if (dx <  -55) this.avaliar(2); // mild left  → Hard
      else if (dx >  110) this.avaliar(4); // strong right → Easy
      else if (dx >   55) this.avaliar(3); // mild right  → Good
    }, { passive: true });
  },

  _mostrarSwipeHint(dx) {
    const left  = document.getElementById('swipe-hint-left');
    const right = document.getElementById('swipe-hint-right');
    const absDx = Math.abs(dx);
    const opacity = Math.min(0.95, absDx / 70);
    if (dx < 0) {
      if (left)  { left.style.opacity  = opacity; left.textContent  = dx < -110 ? '❌ Again' : '⚡ Hard'; }
      if (right) right.style.opacity = 0;
    } else {
      if (right) { right.style.opacity = opacity; right.textContent = dx > 110 ? '⭐ Easy' : '✅ Good'; }
      if (left)  left.style.opacity  = 0;
    }
  },

  _esconderSwipeHints() {
    ['swipe-hint-left','swipe-hint-right'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.opacity = 0;
    });
  },

  // ── Revisão Geral: all due cards across ALL unlocked temples ─
  initRevisaoGeral() {
    const p = App.estado.progresso;
    if (!p) return;
    const agora = Date.now();
    const novas = [], devidas = [];

    const allCards = [];
    p.templos_desbloqueados.forEach(num => {
      const data = App.estado.templosData[num];
      if (!data || !data.palavras) return;
      data.palavras.forEach(palavra => {
        let fsrs = App.estado.flashcardData[palavra.id];
        if (fsrs && fsrs.repeticoes !== undefined && fsrs.stability === undefined) {
          fsrs = FSRS.migrateSM2(fsrs);
          App.estado.flashcardData[palavra.id] = fsrs;
        }
        allCards.push(palavra);
        if (!fsrs || fsrs.state === 'new') {
          novas.push(palavra);
        } else if ((fsrs.nextReview || 0) <= agora) {
          devidas.push({ ...palavra, _nextReview: fsrs.nextReview || 0 });
        }
      });
    });

    let queueHoje, novasLimitadas, avalancheInfo = null;
    const advLimit = (typeof this.getAdvancedSettings === 'function')
      ? this.getAdvancedSettings().dailyLimit
      : 15;
    if (typeof HabitEngine !== 'undefined' && typeof HabitEngine.classificarFilaAntiAvalanche === 'function') {
      avalancheInfo = HabitEngine.classificarFilaAntiAvalanche(allCards, App.estado.flashcardData, agora, advLimit);
      queueHoje = avalancheInfo.filaHoje;
      novasLimitadas = avalancheInfo.novas.slice(0, avalancheInfo.novasPermitidas);
    } else {
      devidas.sort((a, b) => a._nextReview - b._nextReview);
      queueHoje = devidas;
      novasLimitadas = novas.slice(0, 5);
    }
    const total = [...queueHoje, ...novasLimitadas];

    if (total.length === 0) {
      App.notificar('🎉 No cards due today!', 'sucesso');
      return;
    }

    // Keep FSRS priority order

    this.temploAtual       = null; // cross-temple mode
    this.praticandoTodas   = false;
    this.sessaoStats       = { again: 0, hard: 0, good: 0, easy: 0, xp: 0, novas: [], streak: 0, streakAtual: 0 };
    this.cartasDisponiveis = total.slice(0, 30); // cap at 30
    this.indiceAtual       = 0;
    this.virada            = false;
    this.seletorRecolhido  = true;
    if (!this._swipeInitialized) { this._iniciarSwipe(); this._swipeInitialized = true; }

    const vazio   = document.getElementById('flashcard-vazio');
    const cardEl  = document.getElementById('flashcard');
    const actions = document.getElementById('card-actions');
    if (vazio)   vazio.style.display   = 'none';
    const metaUI = document.getElementById('meta-calibration');
    if (metaUI) metaUI.style.display = '';
    if (cardEl)  cardEl.style.display  = '';
    if (actions) actions.style.display = 'none';

    const total_devidas = queueHoje.length;
    if (avalancheInfo && avalancheInfo.avalancheAtiva) {
      App.notificar(`🛡️ Escudo Anti-Avalanche: ${total_devidas} hoje (${avalancheInfo.backlog.length} no backlog)`, 'alerta');
    } else {
      App.notificar(`🌍 ${total_devidas} card${total_devidas !== 1 ? 's' : ''} due + ${novasLimitadas.length} new`, 'alerta');
    }
    this.mostrarCarta();
  },

  // ── Dia Corrido (2 min / até 5 cards prioritários) ─────────
  iniciarDiaCorrido() {
    const p = (typeof App !== 'undefined' && App.estado && App.estado.progresso) || null;
    if (!p) return;
    const allCards = [];
    (p.templos_desbloqueados || [1]).forEach(num => {
      const data = App.estado.templosData[num];
      if (data && Array.isArray(data.palavras)) allCards.push(...data.palavras);
    });
    if (!allCards.length) return;
    let chosen;
    if (typeof HabitEngine !== 'undefined') {
      const q = HabitEngine.classificarFilaAntiAvalanche(allCards, App.estado.flashcardData, Date.now(), 5);
      chosen = [...q.filaHoje, ...q.novas].slice(0, 5);
    } else {
      chosen = allCards.slice(0, 5);
    }
    this.iniciarComPalavrasCustom(chosen, '⚡ Dia Corrido (2 min)');
  },

  // ── Revisão Pré-Sono (apenas palavras vistas hoje) ─────────
  iniciarRevisaoPreSono() {
    const p = (typeof App !== 'undefined' && App.estado && App.estado.progresso) || null;
    if (!p) return;
    const now = new Date();
    const hojeISO = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const vistasHoje = [];
    (p.templos_desbloqueados || [1]).forEach(num => {
      const data = App.estado.templosData[num];
      if (!data || !Array.isArray(data.palavras)) return;
      data.palavras.forEach(w => {
        const sm = App.estado.flashcardData[w.id];
        if (!sm || !sm.lastReview) return;
        const d = new Date(sm.lastReview);
        const iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        if (iso === hojeISO) vistasHoje.push(w);
      });
    });
    if (!vistasHoje.length) {
      this.iniciarDiaCorrido();
      return;
    }
    this.iniciarComPalavrasCustom(vistasHoje.slice(0, 8), '🌙 Revisão Pré-Sono');
  },

  // ── Start session with custom word list (e.g. from Dialogues) ──
  iniciarComPalavrasCustom(palavras, titulo) {
    if (!palavras || palavras.length === 0) {
      App.notificar('No vocabulary to practice!', 'alerta');
      return;
    }
    this.temploAtual     = null;
    this.praticandoTodas = false;
    this.sessaoStats     = { again: 0, hard: 0, good: 0, easy: 0, xp: 0, novas: [], streak: 0, streakAtual: 0 };
    this.cartasDisponiveis = palavras.slice(0, 20);
    this.indiceAtual     = 0;
    this.virada          = false;
    this.seletorRecolhido = true;
    if (!this._swipeInitialized) { this._iniciarSwipe(); this._swipeInitialized = true; }

    const vazio   = document.getElementById('flashcard-vazio');
    const cardEl  = document.getElementById('flashcard');
    const actions = document.getElementById('card-actions');
    if (vazio)   vazio.style.display   = 'none';
    const metaUI = document.getElementById('meta-calibration');
    if (metaUI) metaUI.style.display = '';
    if (cardEl)  cardEl.style.display  = '';
    if (actions) actions.style.display = 'none';

    const n = palavras.length;
    App.notificar(`📚 ${n} word${n !== 1 ? 's' : ''} from "${titulo}"`, 'alerta');
    this.mostrarCarta();
  },

  // ── Practice all cards regardless of schedule ─────────────
  praticaTodas() {
    let palavrasTemplo = [];
    if (this.temploAtual === 'phrasal') {
      const phrasals = App.estado?.phrasalVerbsData || (window.PhrasalVerbs && window.PhrasalVerbs.dados) || [];
      palavrasTemplo = phrasals.map(v => ({
        id: v.id,
        ingles: v.phrasal_verb,
        portugues: v.significado_pt,
        exemplo: v.exemplo + (v.exemplo_pt ? ' — ' + v.exemplo_pt : ''),
        audio_ipa: v.audio_ipa,
        categoria: 'phrasal_verb',
        nivel: v.nivel || 'B1'
      }));
    } else if (this.temploAtual === 'custom') {
      palavrasTemplo = (App.estado?.vocabCache || []).filter(p => p._custom || p.templo_num === 0 || p.id?.startsWith('w_custom_') || p.id?.startsWith('vocab_custom_'));
    } else {
      const data = App.estado.templosData[this.temploAtual];
      palavrasTemplo = data?.palavras || [];
    }
    if (!palavrasTemplo || palavrasTemplo.length === 0) return;
    this.praticandoTodas  = true;
    this.sessaoStats      = { again: 0, hard: 0, good: 0, easy: 0, xp: 0, novas: [], streak: 0, streakAtual: 0 };
    this.cartasDisponiveis = [...palavrasTemplo];
    this.indiceAtual      = 0;
    this.virada           = false;
    this.seletorRecolhido = true;

    const vazio   = document.getElementById('flashcard-vazio');
    const cardEl  = document.getElementById('flashcard');
    const actions = document.getElementById('card-actions');
    if (vazio)   vazio.style.display   = 'none';
    const metaUI = document.getElementById('meta-calibration');
    if (metaUI) metaUI.style.display = '';
    if (cardEl)  cardEl.style.display  = '';
    if (actions) actions.style.display = 'none';

    this.mostrarCarta();
  },

  // ── Metrics (localStorage, no backend) ───────────────────
  _metricasIniciarSessao() {
    const stats = this._metricasLer();
    stats.sessoesIniciadas = (stats.sessoesIniciadas || 0) + 1;
    stats.ultimaAbertura = Date.now();
    if (!stats.primeiraAbertura) stats.primeiraAbertura = Date.now();
    this._metricasSalvar(stats);
    this._sessaoTimestamp = Date.now();
  },

  _metricasRegistrarAvaliacao(rating, modoContexto, modoEscuta) {
    const stats = this._metricasLer();
    const dist = stats.distribuicaoAvaliacoes || { again: 0, hard: 0, good: 0, easy: 0 };
    const rNames = ['', 'again', 'hard', 'good', 'easy'];
    const rKey = rNames[rating];
    if (rKey) dist[rKey] = (dist[rKey] || 0) + 1;
    stats.distribuicaoAvaliacoes = dist;
    if (modoContexto) stats.sessoesComContexto = (stats.sessoesComContexto || 0) + 1;
    if (modoEscuta)   stats.sessoesComEscuta   = (stats.sessoesComEscuta   || 0) + 1;
    this._metricasSalvar(stats);
  },

  _metricasConcluirSessao() {
    const stats = this._metricasLer();
    stats.sessoesConcluidas = (stats.sessoesConcluidas || 0) + 1;
    if (this._sessaoTimestamp) {
      const duracaoMs = Date.now() - this._sessaoTimestamp;
      const duracoes = stats.duracoesSessao || [];
      duracoes.push(duracaoMs);
      if (duracoes.length > 50) duracoes.shift(); // keep last 50
      stats.duracoesSessao = duracoes;
    }
    this._metricasSalvar(stats);
  },

  _metricasLer() {
    try { return JSON.parse(localStorage.getItem('englishAutenticoStats') || '{}'); }
    catch { return {}; }
  },

  _metricasSalvar(stats) {
    try { localStorage.setItem('englishAutenticoStats', JSON.stringify(stats)); } catch {}
  },

  // ── Navigate to next available temple after session ──────
  _proximoTemploDisponivel() {
    const templos = Object.keys(App.estado.templosData || {});
    if (templos.length === 0) { App.navegar('home'); return; }
    const idx = templos.indexOf(String(this.temploAtual));
    const proximo = templos[idx + 1] ? parseInt(templos[idx + 1]) : null;
    if (proximo && App.estado.templosData[proximo]) {
      Flashcards.init(proximo);
    } else {
      App.navegar('home');
    }
  },

  // ── Pronounce the current word ────────────────────────────
  pronunciar() {
    if (this.cartaAtual && this.cartaAtual.ingles) {
      App.speak(this.cartaAtual.ingles);
    }
  },

  pronunciarLento() {
    if (this.cartaAtual && this.cartaAtual.ingles) {
      App.speak(this.cartaAtual.ingles, 0.72);
    }
  },

  // ── Populate temple selector ──────────────────────────────
  atualizarSelectTemplo() {
    const sel = document.getElementById('flashcard-temple-select') || document.getElementById('flashcard-templo-select');
    if (!sel) return;
    const anterior = sel.value;
    sel.innerHTML  = `<option value="">${I18n.t('fc_selecionar_templo')}</option>`;
    const desbloqueados = App.estado.progresso ? App.estado.progresso.templos_desbloqueados : [1];
    desbloqueados.forEach(num => {
      const data = App.estado.templosData[num];
      if (!data) return;
      const opt        = document.createElement('option');
      opt.value        = num;
      const nomeTemplo = data.nome || (App.TEMPLO_NOMES && App.TEMPLO_NOMES[num]) || `Temple ${num}`;
      opt.textContent  = `${num}. ${nomeTemplo} (${data.cidade})`;
      sel.appendChild(opt);
    });

    // Adiciona opção de Phrasal Verbs
    const optPhrasal = document.createElement('option');
    optPhrasal.value = 'phrasal';
    optPhrasal.textContent = '🧩 Phrasal Verbs (415 Verbos)';
    optPhrasal.style.fontWeight = 'bold';
    optPhrasal.style.color = '#003E8A';
    sel.appendChild(optPhrasal);

    // Adiciona opção de deck customizado se houver palavras adicionadas via IA
    const customVocab = (App.estado?.vocabCache || []).filter(p => p._custom || p.templo_num === 0 || p.id?.startsWith('w_custom_') || p.id?.startsWith('vocab_custom_'));
    if (customVocab.length > 0) {
      const optCustom = document.createElement('option');
      optCustom.value = 'custom';
      optCustom.textContent = `🤖 Palavras Adicionadas (${customVocab.length})`;
      optCustom.style.fontWeight = 'bold';
      optCustom.style.color = '#7B68A0';
      sel.appendChild(optCustom);
    }

    if (anterior && sel.querySelector(`option[value="${anterior}"]`)) {
      sel.value = anterior;
    }
  },

  // ── Speech Recognition (Modo Imitação) ──────────────────────
  _iniciarReconhecimento() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    try {
      const r = new SR();
      r.lang = 'en-US';
      r.continuous = false;
      r.interimResults = false;
      r.maxAlternatives = 1;
      return r;
    } catch (_) {
      return null;
    }
  },

  _resetBtnGravar() {
    this.gravando = false;
    const btnGravar = document.getElementById('btn-gravar');
    if (btnGravar) {
      const lbl = btnGravar.querySelector('.btn-tool-label');
      if (lbl) lbl.textContent = I18n.t('fc_gravar_imitar') || 'Imitar';
      else btnGravar.textContent = I18n.t('fc_gravar_imitar') || 'Imitar';
      btnGravar.style.background = '';
      btnGravar.style.color = '';
    }
  },

  toggleGravar() {
    if (!this.cartaAtual) return;

    const host = (typeof window !== 'undefined' && window.location && window.location.hostname) || (typeof location !== 'undefined' ? location.hostname : '');
    if (typeof window !== 'undefined' && window.isSecureContext === false && !['localhost', '127.0.0.1'].includes(host)) {
      App.notificar('🔒 Microfone requer HTTPS no celular. Acesse via GitHub Pages.', 'alerta');
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { App.notificar('notif_fc_sem_voz', 'alerta'); return; }

    if (this.gravando) {
      if (this._recognition) {
        try { this._recognition.stop(); } catch (_) {}
      }
      this._resetBtnGravar();
      return;
    }

    // Aborta qualquer sessão anterior pendente para evitar InvalidStateError
    if (this._recognition) {
      try { this._recognition.abort(); } catch (_) {}
      this._recognition = null;
    }

    this._recognition = this._iniciarReconhecimento();
    if (!this._recognition) {
      App.notificar('notif_fc_sem_voz', 'alerta');
      return;
    }

    this.gravando = true;
    const btnGravar = document.getElementById('btn-gravar');
    if (btnGravar) {
      const lbl = btnGravar.querySelector('.btn-tool-label');
      if (lbl) lbl.textContent = I18n.t('fc_gravar_parar') || 'Parar';
      else btnGravar.textContent = I18n.t('fc_gravar_parar') || 'Parar';
      btnGravar.style.background = '#C0392B';
      btnGravar.style.color = '#fff';
    }

    this._recognition.onresult = (e) => {
      if (e.results && e.results[0] && e.results[0][0]) {
        const texto = e.results[0][0].transcript.toLowerCase();
        const alvo = (this.cartaAtual.ingles || '').toLowerCase();

        const textoNormalize = texto.replace(/[.,!?;:]/g, '').trim();
        const alvoNormalize = alvo.replace(/[.,!?;:]/g, '').trim();

        const reconheceu = textoNormalize.includes(alvoNormalize) || alvoNormalize.includes(textoNormalize.split(' ')[0]);
        this._mostrarFeedbackPronuncia(texto, reconheceu);
      }
    };

    this._recognition.onerror = (e) => {
      this._resetBtnGravar();
      const err = e?.error;
      if (err === 'not-allowed') {
        App.notificar('🔒 Permissão de microfone negada no navegador.', 'alerta');
      } else if (err === 'service-not-allowed') {
        App.notificar('⚠️ Ditado desativado no sistema (verifique Ajustes > Geral > Teclado).', 'alerta');
      } else if (err === 'audio-capture') {
        App.notificar('🎙️ Microfone indisponível ou em uso.', 'alerta');
      } else if (err === 'network') {
        App.notificar('🌐 Erro de rede ao conectar ao serviço de voz.', 'alerta');
      } else if (err === 'no-speech') {
        App.notificar('notif_fc_nao_ouviu', 'alerta');
      } else {
        App.notificar('notif_fc_nao_ouviu', 'alerta');
      }
    };

    this._recognition.onend = () => {
      this._resetBtnGravar();
    };

    try {
      this._recognition.start();
    } catch (err) {
      console.warn('Erro síncrono ao iniciar reconhecimento em Flashcards:', err);
      this._resetBtnGravar();
      App.notificar('notif_fc_sem_voz', 'alerta');
    }
  },

  _mostrarFeedbackPronuncia(texto, reconheceu) {
    const fb = document.getElementById('imitacao-feedback');
    if (!fb) return;
    const textoSeguro = String(texto || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    if (reconheceu) {
      fb.innerHTML = `<span style="color:#27AE60">✅ Perfect! We heard: "${textoSeguro}"</span>`;
      if (typeof Progressao !== 'undefined') Progressao.ganhar(3);
      else if (typeof App !== 'undefined') App.ganharXP(3);
    } else {
      fb.innerHTML = `<span style="color:#E67E22">🔄 We heard: "${textoSeguro}" — try again!</span>`;
    }
    fb.style.display = 'block';
    setTimeout(() => { if(fb) fb.style.display = 'none'; }, 4000);
  },

  // ── High-Tension Survival Challenge Mode ────────────────────
  iniciarSobrevivencia() {
    const flashData = (typeof App !== 'undefined' && App.estado && App.estado.flashcardData)
      ? App.estado.flashcardData
      : {};
    
    // 1. Filtragem estrita de cartas dominadas (reps >= 3 ou estabilidade > 7)
    const dominadasIds = Object.entries(flashData)
      .filter(([_, sm]) => sm && (sm.reps >= 3 || sm.repeticoes >= 3 || sm.stability > 7))
      .map(([id]) => id);

    const appPool = (typeof App !== 'undefined' && App.estado) ? [
      ...(App.estado.topFlashcards || []),
      ...(App.estado.vocabCache || []),
      ...Object.values(App.estado.templosData || {}).flatMap(t => (t && t.palavras) || [])
    ] : [];

    const templosPool = (typeof TEMPLOS !== 'undefined' && Array.isArray(TEMPLOS))
      ? TEMPLOS.flatMap(t => (t && t.palavras) || [])
      : [];

    const poolGeral = [...appPool, ...templosPool];

    let cartasElegiveis = poolGeral.filter(p => p && p.id && dominadasIds.includes(p.id));
    let cartasUnicas = Array.from(new Map(cartasElegiveis.map(c => [c.id, c])).values());

    if (cartasUnicas.length < 3) {
      // Fallback gracioso para cartas atualmente carregadas na sessão ou pool geral
      const fallbackPool = (this.cartasDisponiveis && this.cartasDisponiveis.length >= 3)
        ? this.cartasDisponiveis
        : poolGeral;
      cartasElegiveis = fallbackPool.filter(p => p && p.id);
      cartasUnicas = Array.from(new Map(cartasElegiveis.map(c => [c.id, c])).values());
    }

    if (cartasUnicas.length < 3) {
      if (typeof App !== 'undefined' && App.notificar) {
        App.notificar('Você precisa de pelo menos 3 cartas disponíveis para o Modo Sobrevivência. Continue explorando!', 'aviso');
      } else if (typeof alert === 'function') {
        alert('Você precisa de pelo menos 3 cartas disponíveis para o Modo Sobrevivência. Continue explorando!');
      }
      return;
    }

    const embaralhadas = [...cartasUnicas].sort(() => Math.random() - 0.5);

    this.limparTimersSobrevivencia();
    this.modoSobrevivencia = true;
    this.sobrevivencia = {
      ativo: true,
      vidas: 3,
      maxVidas: 3,
      tempoLimiteMs: 5000,
      tempoRestanteMs: 5000,
      timerInterval: null,
      cartas: embaralhadas,
      indiceAtual: 0,
      cartaAtual: null,
      pontos: 0,
      combo: 0,
      maiorCombo: 0,
      cartasSobrevividas: 0,
      inicioPerguntaTimestamp: Date.now(),
      lapsosPressao: []
    };

    // Atualiza pills de modo
    ['btn-modo-normal', 'btn-reverso', 'btn-contexto', 'btn-escuta', 'btn-escrita'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.classList.remove('ativo');
    });
    const btnSob = document.getElementById('btn-modo-sobrevivencia');
    if (btnSob) btnSob.classList.add('ativo');

    this._renderizarArenaSobrevivencia();
    this._apresentarCartaSobrevivencia();
  },

  _renderizarArenaSobrevivencia() {
    if (typeof document === 'undefined') return;
    const palco = document.getElementById('sec-flashcards') || document.getElementById('sec-flashcard');
    if (!palco) return;

    const layoutPadrao = document.getElementById('fc-studio-layout');
    const barraCompacta = document.getElementById('fc-compact-bar');
    const drawer = document.getElementById('fc-seletor-drawer');
    if (layoutPadrao) layoutPadrao.style.display = 'none';
    if (barraCompacta) barraCompacta.style.display = 'none';
    if (drawer) drawer.style.display = 'none';

    const arenaAntiga = document.getElementById('fc-survival-arena');
    if (arenaAntiga) arenaAntiga.remove();

    const arena = document.createElement('div');
    arena.id = 'fc-survival-arena';
    arena.className = 'fc-survival-arena';
    arena.setAttribute('role', 'region');
    arena.setAttribute('aria-label', 'Modo Sobrevivência de Alta Tensão');
    arena.innerHTML = `
      <div class="fc-survival-topbar">
        <div class="fc-survival-vidas" id="fc-survival-vidas" aria-label="Vidas restantes">❤️❤️❤️</div>
        ${typeof RetentionUI !== 'undefined' && RetentionUI.SurvivalTimer ? RetentionUI.SurvivalTimer.renderBadgeHTML(5000, 5000) : ''}
        <div class="fc-survival-combo-badge" id="fc-survival-combo">Combo: 0</div>
        <div class="fc-survival-score" id="fc-survival-score">Score: 0</div>
        <button type="button" class="fc-survival-sair-btn" onclick="Flashcards.encerrarSobrevivencia()">✖ Exit</button>
      </div>

      <div class="fc-survival-timer-track" aria-hidden="true">
        <div class="fc-survival-timer-bar" id="fc-survival-timer-bar" style="width: 100%;"></div>
      </div>

      <div class="fc-survival-card-box">
        <div class="fc-survival-termo" id="fc-survival-termo">—</div>
        <div class="fc-survival-prompt">Qual a tradução correta? (5 segundos!)</div>
        <div class="fc-survival-opcoes-grid" id="fc-survival-opcoes-grid"></div>
      </div>
    `;

    palco.appendChild(arena);
  },

  _apresentarCartaSobrevivencia() {
    if (!this.sobrevivencia || !this.sobrevivencia.ativo) return;
    if (typeof document === 'undefined') return;

    const s = this.sobrevivencia;
    if (s.indiceAtual >= s.cartas.length) {
      s.cartas.sort(() => Math.random() - 0.5);
      s.indiceAtual = 0;
    }

    const carta = s.cartas[s.indiceAtual];
    s.cartaAtual = carta;
    s.tempoRestanteMs = s.tempoLimiteMs;
    s.inicioPerguntaTimestamp = Date.now();

    const elVidas = document.getElementById('fc-survival-vidas');
    const elCombo = document.getElementById('fc-survival-combo');
    const elScore = document.getElementById('fc-survival-score');
    const elTermo = document.getElementById('fc-survival-termo');
    const elBar = document.getElementById('fc-survival-timer-bar');
    const elTimer = document.getElementById('fc-survival-timer-display');

    if (elVidas) elVidas.innerHTML = '❤️'.repeat(Math.max(0, s.vidas)) + '🖤'.repeat(Math.max(0, 3 - s.vidas));
    if (elCombo) {
      elCombo.textContent = `Combo: ${s.combo}x`;
      elCombo.classList.toggle('combo-fogo', s.combo >= 3);
    }
    if (elScore) elScore.textContent = `Score: ${s.pontos}`;
    if (elTermo) elTermo.textContent = carta.ingles || carta.italiano || '—';
    if (elBar) {
      elBar.style.width = '100%';
      elBar.classList.remove('urgencia-tempo');
    }
    if (elTimer && typeof RetentionUI !== 'undefined' && RetentionUI.SurvivalTimer) {
      RetentionUI.SurvivalTimer.updateElement(elTimer, s.tempoRestanteMs, s.tempoLimiteMs);
    }

    const distratores = s.cartas
      .filter(c => c.id !== carta.id && c.portugues !== carta.portugues)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(c => c.portugues);

    const opcoes = [carta.portugues, ...distratores].sort(() => Math.random() - 0.5);

    const grid = document.getElementById('fc-survival-opcoes-grid');
    if (grid) {
      grid.innerHTML = '';
      opcoes.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'fc-survival-opcao';
        btn.setAttribute('data-idx', String(idx + 1));
        btn.innerHTML = `<span class="fc-opt-badge">${idx + 1}</span><span class="fc-opt-text">${opt}</span>`;
        btn.onclick = () => Flashcards.responderSobrevivencia(opt);
        grid.appendChild(btn);
      });
    }

    this.limparTimersSobrevivencia();
    s.timerInterval = setInterval(() => {
      s.tempoRestanteMs -= 50;
      const pct = Math.max(0, (s.tempoRestanteMs / s.tempoLimiteMs) * 100);
      if (elBar) {
        elBar.style.width = `${pct}%`;
        if (s.tempoRestanteMs <= 2000) {
          elBar.classList.add('urgencia-tempo');
        }
      }
      if (elTimer && typeof RetentionUI !== 'undefined' && RetentionUI.SurvivalTimer) {
        RetentionUI.SurvivalTimer.updateElement(elTimer, s.tempoRestanteMs, s.tempoLimiteMs);
      }

      if (s.tempoRestanteMs <= 0) {
        clearInterval(s.timerInterval);
        Flashcards._processarTimeoutSobrevivencia();
      }
    }, 50);
  },

  responderSobrevivencia(opcaoEscolhida) {
    if (!this.sobrevivencia || !this.sobrevivencia.ativo) return;
    this.limparTimersSobrevivencia();

    const s = this.sobrevivencia;
    const carta = s.cartaAtual;
    const deltaMs = Date.now() - s.inicioPerguntaTimestamp;
    const acertou = carta && (opcaoEscolhida === carta.portugues);

    if (acertou) {
      s.combo++;
      if (s.combo > s.maiorCombo) s.maiorCombo = s.combo;
      s.cartasSobrevividas++;

      const multiplicador = s.combo >= 3 ? 2.0 : 1.0;
      const bonusLatencia = deltaMs < 800 ? 5 : 0;
      s.pontos += Math.round((10 * multiplicador) + bonusLatencia);

      s.indiceAtual++;
      this._apresentarCartaSobrevivencia();
    } else {
      this._processarFalhaSobrevivencia(carta);
    }
  },

  _processarTimeoutSobrevivencia() {
    const carta = this.sobrevivencia?.cartaAtual;
    this._processarFalhaSobrevivencia(carta);
  },

  _processarFalhaSobrevivencia(carta) {
    const s = this.sobrevivencia;
    if (!s) return;
    s.vidas--;
    s.combo = 0;

    if (carta && carta.id && typeof App !== 'undefined' && App.estado && App.estado.flashcardData) {
      s.lapsosPressao.push(carta);
      let fsrs = App.estado.flashcardData[carta.id];
      if (fsrs) {
        fsrs.lapses = (fsrs.lapses || 0) + 1;
        fsrs.stability = Math.max(0.1, Number(((fsrs.stability || 2.0) * 0.7).toFixed(1)));
        fsrs.nextReview = Date.now();
        App.estado.flashcardData[carta.id] = fsrs;
      }
    }

    if (s.vidas <= 0) {
      this.finalizarSobrevivencia();
    } else {
      s.indiceAtual++;
      setTimeout(() => {
        this._apresentarCartaSobrevivencia();
      }, 400);
    }
  },

  finalizarSobrevivencia() {
    this.limparTimersSobrevivencia();
    const s = this.sobrevivencia;
    if (!s) return;
    s.ativo = false;

    if (typeof App !== 'undefined' && App.estado && App.estado.progresso) {
      const recordes = App.estado.progresso.survival_recordes || { maior_sequencia: 0, cartas_sobrevividas: 0 };
      const novoRecorde = {
        maior_sequencia: Math.max(recordes.maior_sequencia || 0, s.maiorCombo),
        cartas_sobrevividas: Math.max(recordes.cartas_sobrevividas || 0, s.cartasSobrevividas)
      };
      App.estado.progresso.survival_recordes = novoRecorde;
      if (typeof App.salvarProgresso === 'function') App.salvarProgresso();
      if (typeof App.salvarFlashcards === 'function') App.salvarFlashcards();
    }

    if (s.pontos > 0) {
      if (typeof App !== 'undefined' && typeof App.ganharXP === 'function') {
        App.ganharXP(Math.round(s.pontos / 2));
      } else if (typeof Progressao !== 'undefined' && typeof Progressao.ganhar === 'function') {
        Progressao.ganhar(Math.round(s.pontos / 2));
      }
    }

    const arena = document.getElementById('fc-survival-arena');
    if ((s.cartasSobrevividas >= 3 || s.pontos >= 30) && typeof RetentionUI !== 'undefined' && RetentionUI.Confetti) {
      RetentionUI.Confetti.burst({ count: 28 });
    }
    if (arena) {
      let htmlLapsos = '';
      if (s.lapsosPressao.length > 0) {
        htmlLapsos = `
          <div class="fc-survival-lapsos">
            <h4>⚠️ Lapsos sob Pressão (${s.lapsosPressao.length}):</h4>
            <p class="fc-lapsos-desc">Termos que você conhecia, mas falhou sob o limite de 5s:</p>
            <ul>
              ${s.lapsosPressao.map(c => `<li><strong>${c.ingles || c.italiano || ''}</strong>: ${c.portugues || ''}</li>`).join('')}
            </ul>
          </div>`;
      }

      arena.innerHTML = `
        <div class="fc-survival-gameover-card">
          <div class="fc-gameover-icon">🏁</div>
          <h3 class="fc-gameover-title">Partida Encerrada!</h3>
          <div class="fc-gameover-stats">
            <div class="fc-stat-col"><span class="fc-stat-val">${s.cartasSobrevividas}</span><span class="fc-stat-lbl">Cartas</span></div>
            <div class="fc-stat-col"><span class="fc-stat-val">${s.maiorCombo}x</span><span class="fc-stat-lbl">Maior Combo</span></div>
            <div class="fc-stat-col"><span class="fc-stat-val">${s.pontos}</span><span class="fc-stat-lbl">Pontuação</span></div>
          </div>
          ${htmlLapsos}
          <div class="fc-gameover-actions">
            <button type="button" class="btn-primario" onclick="Flashcards.iniciarSobrevivencia()">🔁 Jogar Novamente</button>
            <button type="button" class="btn-secondario" onclick="Flashcards.encerrarSobrevivencia()">‹ Voltar ao Estúdio</button>
          </div>
        </div>
      `;
    }
  },

  limparTimersSobrevivencia() {
    if (this.sobrevivencia && this.sobrevivencia.timerInterval) {
      clearInterval(this.sobrevivencia.timerInterval);
      this.sobrevivencia.timerInterval = null;
    }
  },

  encerrarSobrevivencia() {
    this.limparTimersSobrevivencia();
    this.modoSobrevivencia = false;
    if (this.sobrevivencia) this.sobrevivencia.ativo = false;

    if (typeof document === 'undefined') return;

    const arena = document.getElementById('fc-survival-arena');
    if (arena) arena.remove();

    const layoutPadrao = document.getElementById('fc-studio-layout');
    const barraCompacta = document.getElementById('fc-compact-bar');
    const drawer = document.getElementById('fc-seletor-drawer');
    if (layoutPadrao) layoutPadrao.style.display = '';
    if (barraCompacta) barraCompacta.style.display = '';
    if (drawer) drawer.style.display = '';

    ['btn-modo-normal', 'btn-reverso', 'btn-contexto', 'btn-escuta', 'btn-escrita', 'btn-modo-sobrevivencia'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.classList.remove('ativo');
    });
    const btnNorm = document.getElementById('btn-modo-normal');
    if (btnNorm) btnNorm.classList.add('ativo');

    this.mostrarCarta();
  }
};

// ── Keyboard Shortcuts ──
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => {
    if (typeof Flashcards !== 'undefined' && Flashcards.modoSobrevivencia && Flashcards.sobrevivencia?.ativo) {
      if (e.key === 'Escape') {
        e.preventDefault();
        Flashcards.encerrarSobrevivencia();
        return;
      }
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const btn = document.querySelector(`.fc-survival-opcao[data-idx="${e.key}"]`);
        if (btn) btn.click();
        return;
      }
    }
    if (!document.getElementById('flashcard')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (typeof Flashcards !== 'undefined' && Flashcards._bloqueioAvaliacao) return;
    const isVirado = document.getElementById('flashcard')?.classList.contains('virado');
    switch(e.key) {
      case '1': case 'ArrowLeft':
        if (isVirado) {
          if ('vibrate' in navigator) { try { navigator.vibrate(15); } catch(_) {} }
          e.preventDefault();
          Flashcards.avaliar(1);
        }
        break;
      case '2': case 'ArrowUp':
        if (isVirado) {
          if ('vibrate' in navigator) { try { navigator.vibrate(15); } catch(_) {} }
          e.preventDefault();
          Flashcards.avaliar(2);
        }
        break;
      case '3': case 'ArrowDown':
        if (isVirado) {
          if ('vibrate' in navigator) { try { navigator.vibrate(15); } catch(_) {} }
          e.preventDefault();
          Flashcards.avaliar(3);
        }
        break;
      case '4': case 'ArrowRight':
        if (isVirado) {
          if ('vibrate' in navigator) { try { navigator.vibrate(15); } catch(_) {} }
          e.preventDefault();
          Flashcards.avaliar(4);
        }
        break;
      case ' ': case 'Enter': {
        const secFc = document.getElementById('sec-flashcards');
        const isFcActive = !secFc || secFc.classList.contains('active');
        const modalOpen = document.querySelector('.modal.ativo, .modal.active, dialog[open]');
        if (isFcActive && !modalOpen) {
          if (!isVirado) {
            if ('vibrate' in navigator) { try { navigator.vibrate(15); } catch(_) {} }
            if (e.target.tagName !== 'BUTTON') {
              e.preventDefault();
            }
            Flashcards.virar();
          } else if (e.key === ' ' && typeof Flashcards.getAdvancedSettings === 'function' && Flashcards.getAdvancedSettings().fastMode) {
            e.preventDefault();
            Flashcards.avaliar(3);
          }
        }
        break;
      }
      case 'h': case 'H':
        e.preventDefault(); Flashcards.mostrarDica(); break;
      case 'r': case 'R':
        e.preventDefault(); Flashcards.pronunciar(); break;
      case 'f': case 'F':
        e.preventDefault(); Flashcards.toggleFavorito(); break;
    }
  });

  document.addEventListener('i18n:changed', () => {
    if (!document.getElementById('flashcard')) return;
    const vazio  = document.getElementById('flashcard-vazio');
    const resumo = document.getElementById('flashcard-resumo');

    if (resumo && resumo.style.display !== 'none') {
      Flashcards.mostrarResumo();
    } else if (vazio && vazio.style.display !== 'none') {
      Flashcards.mostrarVazio();
    } else if (Flashcards.cartaAtual) {
      Flashcards.mostrarCarta();
    }
    Flashcards.atualizarEbbinghaus();
  });
}


// Haptic integration (F20)
if (typeof Flashcards !== 'undefined') {
  const _resolveNavigator = () => {
    if (typeof window !== 'undefined' && window && window.navigator) return window.navigator;
    if (typeof navigator !== 'undefined') return navigator;
    return null;
  };
  if (typeof Flashcards.virar === 'function') {
    const _fcOrigVirar = Flashcards.virar;
    Flashcards.virar = function() {
      const nav = _resolveNavigator();
      if (nav && typeof nav.vibrate === 'function') { try { nav.vibrate(15); } catch(_) {} }
      return _fcOrigVirar.apply(this, arguments);
    };
  }
  if (typeof Flashcards.avaliar === 'function') {
    const _fcOrigAvaliar = Flashcards.avaliar;
    Flashcards.avaliar = function(rating) {
      const nav = _resolveNavigator();
      if (nav && typeof nav.vibrate === 'function') { try { nav.vibrate(15); } catch(_) {} }
      return _fcOrigAvaliar.apply(this, arguments);
    };
  }
}

// Preset Avançado de SRS (v3-E1 / QW5) — padrão acolhedor preservado
if (typeof Flashcards !== 'undefined') {
  Flashcards.ADV_SETTINGS_KEY = 'en_fc_adv_settings';
  Flashcards.getAdvancedSettings = function() {
    const defaults = { fastMode: false, dailyLimit: 15, intraDayAgain: true };
    try {
      if (typeof localStorage === 'undefined') return defaults;
      const saved = JSON.parse(localStorage.getItem(this.ADV_SETTINGS_KEY) || '{}');
      const lim = Number(saved.dailyLimit);
      return {
        fastMode: saved.fastMode === true,
        dailyLimit: Number.isFinite(lim) && lim >= 0 ? lim : 15,
        intraDayAgain: saved.intraDayAgain !== false
      };
    } catch (_) {
      return defaults;
    }
  };
  Flashcards.setAdvancedSettings = function(partial = {}) {
    const merged = Object.assign({}, this.getAdvancedSettings(), partial);
    const lim = Number(merged.dailyLimit);
    const clean = {
      fastMode: merged.fastMode === true,
      dailyLimit: Number.isFinite(lim) && lim >= 0 ? lim : 15,
      intraDayAgain: merged.intraDayAgain !== false
    };
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.ADV_SETTINGS_KEY, JSON.stringify(clean));
      }
    } catch (_) {}
    return clean;
  };
  Flashcards.updateAdvSettingsFromUI = function() {
    const fastEl = document.getElementById('fc-adv-fastmode');
    const intraEl = document.getElementById('fc-adv-intraday');
    const limEl = document.getElementById('fc-adv-limit');
    const next = this.setAdvancedSettings({
      fastMode: fastEl ? fastEl.checked : false,
      intraDayAgain: intraEl ? intraEl.checked : true,
      dailyLimit: limEl ? Number(limEl.value) : 15
    });
    if (typeof App !== 'undefined' && typeof App.notificar === 'function') {
      App.notificar(`⚡ Ritmo SRS atualizado (${next.fastMode ? '0ms' : '650ms'} · limite ${next.dailyLimit === 0 ? 'ilimitado' : next.dailyLimit})`, 'sucesso');
    }
    return next;
  };
}

if (typeof window !== 'undefined') {
  window.Flashcards = Flashcards;
  window.FSRS = FSRS;
}
if (typeof globalThis !== 'undefined') {
  globalThis.Flashcards = Flashcards;
  globalThis.FSRS = FSRS;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Flashcards;
  module.exports.Flashcards = Flashcards;
  module.exports.FSRS = FSRS;
}
