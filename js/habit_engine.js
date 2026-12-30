// ============================================================
// js/habit_engine.js — Motor de Hábito, 3 Lentes, Anti-Avalanche
// & Telemetria de Competência Real (v2-E2)
// API pública única: window.HabitEngine (e module.exports)
// ============================================================

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    window.HabitEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {

  const LENSES = ['iniciante', 'intermediario', 'avancado'];

  const ANCORAS = {
    cafe:   { hora: '08:00', pt: 'depois do café',    en: 'after coffee',   emoji: '☕' },
    almoco: { hora: '12:30', pt: 'no almoço',         en: 'at lunch',       emoji: '🚌' },
    noite:  { hora: '21:30', pt: 'antes de dormir',   en: 'before bed',     emoji: '🌙' },
    custom: { hora: '20:00', pt: 'no meu horário',    en: 'at my time',     emoji: '⏰' }
  };

  const META_XP_BY_MIN = { 2: 50, 5: 100, 10: 200 };

  function _isEn() {
    return typeof I18n !== 'undefined' && I18n.idioma === 'en';
  }

  function _localDateISO(ts = Date.now()) {
    const d = new Date(ts);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function _getStorage(k) {
    try { return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null; }
    catch (_) { return null; }
  }

  function _setStorage(k, v) {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(k, String(v)); }
    catch (_) {}
  }

  function _getProgresso() {
    return (typeof App !== 'undefined' && App.estado && App.estado.progresso) || null;
  }

  function _salvarProgresso() {
    if (typeof App !== 'undefined' && typeof App.salvarProgresso === 'function') {
      App.salvarProgresso();
    }
  }

  const HabitEngine = {
    LENSES,
    ANCORAS,
    DEFAULT_DAILY_LIMIT: 15,

    // ── 1. Três Lentes Adaptativas (RF-05) ───────────────────
    getLens() {
      const p = _getProgresso();
      const raw = (p && p.perfil_lente) || _getStorage('en_perfil_lente') || 'iniciante';
      return LENSES.includes(raw) ? raw : 'iniciante';
    },

    setLens(lens, opts = {}) {
      const safe = LENSES.includes(lens) ? lens : 'iniciante';
      const p = _getProgresso();
      if (p) {
        p.perfil_lente = safe;
        _salvarProgresso();
      }
      _setStorage('en_perfil_lente', safe);
      if (typeof document !== 'undefined' && document.body && document.body.dataset) {
        document.body.dataset.lens = safe;
      }
      if (!opts.silent) {
        this.renderTodayHero();
        if (typeof App !== 'undefined' && typeof App.notificar === 'function') {
          const labels = _isEn()
            ? { iniciante: 'Starter track (A1–A2)', intermediario: 'Plateau breaker (B1–B2)', avancado: 'Fluency lab (C1–C2)' }
            : { iniciante: 'Trilha Iniciante (A1–A2)', intermediario: 'Quebra-Platô (B1–B2)', avancado: 'Fluência Fina (C1–C2)' };
          App.notificar(`🎯 ${labels[safe]}`, 'sucesso');
        }
      }
      return safe;
    },

    // ── 2. Plano de Hábito B=MAP + Se–Então (RF-03, RF-07) ──
    setHabitPlan({ lens, metaMinutos, ancoraId, ancoraHora } = {}) {
      const p = _getProgresso();
      const safeLens = LENSES.includes(lens) ? lens : this.getLens();
      const safeMin = [2, 5, 10].includes(Number(metaMinutos)) ? Number(metaMinutos) : 5;
      const safeAncoraId = ANCORAS[ancoraId] ? ancoraId : 'noite';
      const safeHora = (ancoraHora && /^\d{2}:\d{2}$/.test(ancoraHora))
        ? ancoraHora
        : ANCORAS[safeAncoraId].hora;

      if (p) {
        p.perfil_lente = safeLens;
        p.meta_minutos = safeMin;
        p.meta_diaria = META_XP_BY_MIN[safeMin] || 100;
        p.ancora_habito = { id: safeAncoraId, hora: safeHora };
        _salvarProgresso();
      }
      _setStorage('en_perfil_lente', safeLens);
      _setStorage('en_meta_minutos', safeMin);
      _setStorage('en_ancora_habito', JSON.stringify({ id: safeAncoraId, hora: safeHora }));
      _setStorage('en_notif_hora', safeHora);

      if (typeof document !== 'undefined' && document.body && document.body.dataset) {
        document.body.dataset.lens = safeLens;
      }
      if (typeof App !== 'undefined' && typeof App.atualizarStats === 'function') {
        App.atualizarStats();
      }
      this.renderTodayHero();
      return { lens: safeLens, metaMinutos: safeMin, ancoraId: safeAncoraId, ancoraHora: safeHora };
    },

    getAncora() {
      const p = _getProgresso();
      if (p && p.ancora_habito && p.ancora_habito.id) return p.ancora_habito;
      try {
        const raw = _getStorage('en_ancora_habito');
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return null;
    },

    getMetaMinutos() {
      const p = _getProgresso();
      const m = Number((p && p.meta_minutos) || _getStorage('en_meta_minutos') || 5);
      return [2, 5, 10].includes(m) ? m : 5;
    },

    formatAncoraPhrase(ancora) {
      const a = ancora || this.getAncora();
      if (!a || !ANCORAS[a.id]) return '';
      const def = ANCORAS[a.id];
      return `${def.emoji} ${_isEn() ? def.en : def.pt}`;
    },

    // ── 3. Escudos, Reparo Compassivo & Fresh Start (RF-07) ─
    avaliarStreakCompassivo(progresso, hojeISO) {
      const p = progresso || _getProgresso() || {};
      const refHoje = hojeISO || _localDateISO();
      const hojeDate = new Date(refHoje + 'T12:00:00');
      const isFreshStart = hojeDate.getDay() === 1; // Segunda-feira

      const streak = Number(p.streak) || 0;
      const shieldsBase = Number.isFinite(p.streak_shields)
        ? Math.max(0, Math.min(2, p.streak_shields))
        : Math.min(2, Math.floor(streak / 5));

      const ultimoTs = Number(p.ultimo_estudo) || 0;
      const ultimoISO = p.ultimo_estudo_data || (ultimoTs ? _localDateISO(ultimoTs) : null);

      if (!ultimoISO) {
        return { status: 'new', streak: 0, shields: shieldsBase, freshStart: isFreshStart, previousStreak: 0 };
      }

      const diffDays = Math.round(
        (new Date(refHoje + 'T12:00:00').getTime() - new Date(ultimoISO + 'T12:00:00').getTime()) / 86400000
      );

      if (diffDays <= 1) {
        return { status: 'active', streak, shields: shieldsBase, freshStart: isFreshStart, previousStreak: streak };
      }

      if (diffDays === 2 && streak > 0 && shieldsBase > 0) {
        return {
          status: 'shield_used',
          streak,
          shields: shieldsBase - 1,
          freshStart: isFreshStart,
          previousStreak: streak
        };
      }

      if (diffDays >= 2 && (streak > 0 || Number(p.streak_broken_repairable) > 0)) {
        return {
          status: 'repair_available',
          streak: 0,
          shields: shieldsBase,
          freshStart: isFreshStart,
          previousStreak: Math.max(streak, Number(p.streak_broken_repairable) || 0)
        };
      }

      return { status: 'idle', streak: 0, shields: shieldsBase, freshStart: isFreshStart, previousStreak: 0 };
    },

    repararStreak() {
      const p = _getProgresso();
      if (!p) return false;
      const evalRes = this.avaliarStreakCompassivo(p);
      const restore = Math.max(1, evalRes.previousStreak || Number(p.streak_broken_repairable) || 1);
      p.streak = restore;
      p.streak_broken_repairable = 0;
      p.ultimo_estudo = Date.now();
      p.ultimo_estudo_data = _localDateISO();
      _salvarProgresso();
      if (typeof App !== 'undefined' && typeof App.atualizarStats === 'function') App.atualizarStats();
      this.iniciarDiaCorrido();
      return true;
    },

    // ── 4. Escudo Anti-Avalanche FSRS (RF-06) ────────────────
    classificarFilaAntiAvalanche(cardsList, flashcardData, agora = Date.now(), limiteDiario = 15) {
      const list = Array.isArray(cardsList) ? cardsList : [];
      const fd = flashcardData || {};
      const novas = [];
      const devidas = [];
      const futuras = [];

      const fsrsEngine = (typeof FSRS !== 'undefined' && typeof FSRS.retrievability === 'function')
        ? FSRS
        : null;

      for (const card of list) {
        const meta = fd[card.id];
        if (!meta || meta.state === 'new' || (!meta.lastReview && !meta.reps)) {
          novas.push(card);
          continue;
        }
        const nextRev = Number(meta.nextReview) || 0;
        if (nextRev <= agora) {
          const tDays = meta.lastReview ? Math.max(0, (agora - meta.lastReview) / 86400000) : 0;
          const s = Number.isFinite(meta.stability) && meta.stability > 0 ? meta.stability : 1;
          const r = fsrsEngine
            ? fsrsEngine.retrievability(tDays, s)
            : Math.pow(1 + (19 / 81) * tDays / s, -0.5);
          devidas.push({ card, retrievability: Number.isFinite(r) ? r : 0 });
        } else {
          futuras.push(card);
        }
      }

      // Ordena devidas por retrievability DECRESCENTE (vitórias rápidas primeiro)
      devidas.sort((a, b) => b.retrievability - a.retrievability);
      const devidasCards = devidas.map(x => x.card);

      const numLimit = Number(limiteDiario);
      const isUnlimited = limiteDiario === 0 || numLimit === 0;
      const safeLimit = isUnlimited ? Infinity : Math.max(1, numLimit || this.DEFAULT_DAILY_LIMIT);
      const avalancheAtiva = !isUnlimited && devidasCards.length > safeLimit;

      return {
        avalancheAtiva,
        totalDevidas: devidasCards.length,
        totalNovas: novas.length,
        novasPermitidas: avalancheAtiva ? 0 : Math.min(10, novas.length),
        filaHoje: avalancheAtiva ? devidasCards.slice(0, safeLimit) : devidasCards,
        backlog: avalancheAtiva ? devidasCards.slice(safeLimit) : [],
        novas,
        futuras
      };
    },

    // ── 5. Telemetria de Competência Real (RF-15) ────────────
    calcularCompetenciaReal(progresso, flashcardData, templosData, diario) {
      const fd = flashcardData || (typeof App !== 'undefined' && App.estado && App.estado.flashcardData) || {};
      const td = templosData || (typeof App !== 'undefined' && App.estado && App.estado.templosData) || {};
      const dObj = diario || (() => {
        try { return JSON.parse(_getStorage('en_diario') || '{}'); }
        catch (_) { return {}; }
      })();

      let memoriaLonga21d = 0;
      let emConsolidacao7d = 0;
      let totalRevisadas = 0;
      const dominadasIds = new Set();

      for (const id in fd) {
        const sm = fd[id];
        if (!sm) continue;
        const reps = Number(sm.reps || sm.repeticoes || 0);
        const s = Number(sm.stability || 0);
        if (reps > 0) totalRevisadas++;
        if (s >= 21 || Number(sm.interval || 0) >= 21) {
          memoriaLonga21d++;
          dominadasIds.add(id);
        } else if (s >= 7 || reps >= 3) {
          emConsolidacao7d++;
          dominadasIds.add(id);
        }
      }

      let a2Total = 0, a2Done = 0, b1Total = 0, b1Done = 0;
      for (const num in td) {
        const t = td[num];
        if (!t || !Array.isArray(t.palavras)) continue;
        const niv = String(t.nivel || '').toUpperCase();
        if (niv === 'A1' || niv === 'A2') {
          a2Total += t.palavras.length;
          a2Done += t.palavras.filter(w => dominadasIds.has(w.id)).length;
        } else if (niv === 'B1') {
          b1Total += t.palavras.length;
          b1Done += t.palavras.filter(w => dominadasIds.has(w.id)).length;
        }
      }

      let diasAtivosSemana = 0;
      const hoje = new Date();
      for (let i = 0; i < 7; i++) {
        const d = new Date(hoje);
        d.setDate(d.getDate() - i);
        const k = _localDateISO(d.getTime());
        const entry = dObj[k];
        const cards = typeof entry === 'number' ? entry : (entry && entry.cards) || 0;
        const xp = (entry && entry.xp) || 0;
        if (cards > 0 || xp > 0) diasAtivosSemana++;
      }

      const ancora = this.getAncora();
      return {
        memoriaLonga21d,
        emConsolidacao7d,
        totalRevisadas,
        diasAtivosSemana,
        coberturaA2Pct: a2Total > 0 ? Math.round((a2Done / a2Total) * 100) : 0,
        coberturaB1Pct: b1Total > 0 ? Math.round((b1Done / b1Total) * 100) : 0,
        metaMinutos: this.getMetaMinutos(),
        ancoraLabel: ancora ? this.formatAncoraPhrase(ancora) : ''
      };
    },

    renderCompetenciaCard() {
      const m = this.calcularCompetenciaReal();
      const lens = this.getLens();
      const isEn = _isEn();
      return `
        <div class="profile-card profilo-card competencia-card" id="perfil-competencia-card">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;">
            <div class="profile-card-title profilo-card-titulo" style="margin:0;">
              ${isEn ? '🧠 Real Competence (beyond XP)' : '🧠 Competência Real (além de XP)'}
            </div>
            <div class="lens-pills" role="group" aria-label="${isEn ? 'Learning track' : 'Lente de estudo'}">
              <button type="button" class="lens-pill ${lens === 'iniciante' ? 'ativa' : ''}" onclick="HabitEngine.setLens('iniciante');if(typeof Profile!=='undefined')Profile.render();">A1–A2</button>
              <button type="button" class="lens-pill ${lens === 'intermediario' ? 'ativa' : ''}" onclick="HabitEngine.setLens('intermediario');if(typeof Profile!=='undefined')Profile.render();">B1–B2</button>
              <button type="button" class="lens-pill ${lens === 'avancado' ? 'ativa' : ''}" onclick="HabitEngine.setLens('avancado');if(typeof Profile!=='undefined')Profile.render();">C1–C2</button>
            </div>
          </div>
          <div class="competencia-metrics">
            <div class="comp-metric-box">
              <div class="comp-metric-val">${m.memoriaLonga21d}</div>
              <div class="comp-metric-lbl">${isEn ? 'Long-term memory (≥21d)' : 'Memória longa (≥21 dias)'}</div>
            </div>
            <div class="comp-metric-box">
              <div class="comp-metric-val">${m.emConsolidacao7d}</div>
              <div class="comp-metric-lbl">${isEn ? 'Consolidating (≥7d)' : 'Em consolidação (≥7 dias)'}</div>
            </div>
            <div class="comp-metric-box">
              <div class="comp-metric-val">${m.diasAtivosSemana}/7</div>
              <div class="comp-metric-lbl">${isEn ? 'Weekly consistency' : 'Consistência na semana'}</div>
            </div>
            <div class="comp-metric-box">
              <div class="comp-metric-val">${m.coberturaA2Pct}%</div>
              <div class="comp-metric-lbl">${isEn ? 'A1–A2 core mastered' : 'Base A1–A2 dominada'}</div>
            </div>
          </div>
        </div>
      `;
    },

    // ── 6. Ações do Hero "Hoje" (RF-04) ──────────────────────
    _coletarCartasDesbloqueadas() {
      const p = _getProgresso();
      const td = (typeof App !== 'undefined' && App.estado && App.estado.templosData) || {};
      const unlocked = (p && Array.isArray(p.templos_desbloqueados) && p.templos_desbloqueados.length)
        ? p.templos_desbloqueados
        : [1];
      const all = [];
      unlocked.forEach(num => {
        const d = td[num];
        if (d && Array.isArray(d.palavras)) {
          d.palavras.forEach(w => all.push({ ...w, templo_num: num }));
        }
      });
      return all;
    },

    iniciarSessaoHoje() {
      const lens = this.getLens();
      if (typeof App === 'undefined' || typeof App.navegar !== 'function') return;
      if (lens === 'iniciante') {
        App.navegar('flashcards');
        if (typeof Flashcards !== 'undefined' && typeof Flashcards.initRevisaoGeral === 'function') {
          Flashcards.initRevisaoGeral();
        }
      } else if (lens === 'intermediario') {
        const all = this._coletarCartasDesbloqueadas();
        const fd = (App.estado && App.estado.flashcardData) || {};
        const q = this.classificarFilaAntiAvalanche(all, fd);
        if (q.totalDevidas > 0 && typeof Flashcards !== 'undefined' && typeof Flashcards.initRevisaoGeral === 'function') {
          App.navegar('flashcards');
          Flashcards.initRevisaoGeral();
        } else {
          App.navegar('stories');
        }
      } else {
        App.navegar('phrasal');
      }
    },

    iniciarDiaCorrido() {
      if (typeof App === 'undefined' || typeof App.navegar !== 'function') return;
      App.navegar('flashcards');
      if (typeof Flashcards !== 'undefined' && typeof Flashcards.iniciarDiaCorrido === 'function') {
        Flashcards.iniciarDiaCorrido();
      } else if (typeof Flashcards !== 'undefined' && typeof Flashcards.initRevisaoGeral === 'function') {
        Flashcards.initRevisaoGeral();
      }
    },

    iniciarPreSono() {
      if (typeof App === 'undefined' || typeof App.navegar !== 'function') return;
      App.navegar('flashcards');
      if (typeof Flashcards !== 'undefined' && typeof Flashcards.iniciarRevisaoPreSono === 'function') {
        Flashcards.iniciarRevisaoPreSono();
      } else {
        this.iniciarDiaCorrido();
      }
    },

    // ── 7. Renderização do Hero Editorial "Hoje" (RF-04) ────
    _renderWeekDots() {
      const diario = (() => {
        try { return JSON.parse(_getStorage('en_diario') || '{}'); }
        catch (_) { return {}; }
      })();
      const isEn = _isEn();
      const dayNames = isEn
        ? ['S', 'M', 'T', 'W', 'T', 'F', 'S']
        : ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
      const hoje = new Date();
      let ativos = 0;
      const dots = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(hoje);
        d.setDate(d.getDate() - i);
        const k = _localDateISO(d.getTime());
        const entry = diario[k];
        const cards = typeof entry === 'number' ? entry : (entry && entry.cards) || 0;
        const xp = (entry && entry.xp) || 0;
        const active = cards > 0 || xp > 0;
        if (active) ativos++;
        dots.push(`
          <div class="week-dot-wrap">
            <span class="week-dot ${active ? 'ativo' : ''} ${i === 0 ? 'hoje' : ''}" aria-label="${k}: ${active ? 'ativo' : 'pendente'}">${active ? '✓' : ''}</span>
            <span class="week-dot-lbl">${dayNames[d.getDay()]}</span>
          </div>
        `);
      }
      return `
        <div class="week-dots">
          ${dots.join('')}
          <span class="week-summary-pill">${ativos}/7 ${isEn ? 'days' : 'dias'}</span>
        </div>
      `;
    },

    renderTodayHero() {
      if (typeof document === 'undefined') return;
      const slot = document.getElementById('today-hero-slot');
      if (!slot) return;

      const isEn = _isEn();
      const lens = this.getLens();
      const metaMin = this.getMetaMinutos();
      const p = _getProgresso() || {};
      const fd = (typeof App !== 'undefined' && App.estado && App.estado.flashcardData) || {};
      const allCards = this._coletarCartasDesbloqueadas();
      const q = this.classificarFilaAntiAvalanche(allCards, fd, Date.now(), this.DEFAULT_DAILY_LIMIT);
      const streakEval = this.avaliarStreakCompassivo(p);
      const horaAtual = new Date().getHours();
      const ancora = this.getAncora();

      if (document.body && document.body.dataset) {
        document.body.dataset.lens = lens;
      }

      const greetingByLens = isEn
        ? {
            iniciante: 'Your next 3 minutes',
            intermediario: 'Break the B1–B2 plateau',
            avancado: 'Keep your English sharp'
          }
        : {
            iniciante: 'Seus próximos 3 minutos',
            intermediario: 'Quebre o platô B1–B2',
            avancado: 'Afie sua fluência real'
          };

      const ctaLabel = isEn
        ? `Start Today's Session (~${metaMin} min)`
        : `Começar Sessão de Hoje (~${metaMin} min)`;

      const quickLabel = isEn ? '⚡ Busy Day (2 min)' : '⚡ Dia Corrido (2 min)';
      const subText = ancora
        ? (isEn
            ? `Habit anchor: ${this.formatAncoraPhrase(ancora)} (${ancora.hora})`
            : `Gatilho de hábito: ${this.formatAncoraPhrase(ancora)} (${ancora.hora})`)
        : (isEn
            ? 'One clear step per day beats intense cramming.'
            : 'Um passo claro por dia vence qualquer maratona.');

      let alertHtml = '';
      if (streakEval.status === 'repair_available') {
        alertHtml += `
          <div class="habit-alert-banner repair">
            <span>${isEn
              ? `💚 Welcome back! Restore your ${streakEval.previousStreak}-day rhythm with 2 minutes.`
              : `💚 Bom te ver de volta! Retome seu ritmo de ${streakEval.previousStreak} dias com 2 minutos.`}</span>
            <button type="button" class="habit-alert-btn" onclick="HabitEngine.repararStreak()">${isEn ? 'Restore rhythm' : 'Retomar ritmo'}</button>
          </div>`;
      } else if (streakEval.status === 'shield_used') {
        alertHtml += `
          <div class="habit-alert-banner repair">
            <span>${isEn
              ? `🛡️ Streak shield protected your ${streakEval.streak}-day streak!`
              : `🛡️ Escudo protegeu sua sequência de ${streakEval.streak} dias!`}</span>
          </div>`;
      } else if (streakEval.freshStart) {
        alertHtml += `
          <div class="habit-alert-banner">
            <span>${isEn
              ? '🌱 New week, clean slate. Start light today.'
              : '🌱 Nova semana, folha em branco. Comece leve hoje.'}</span>
          </div>`;
      }

      if (q.avalancheAtiva) {
        alertHtml += `
          <div class="habit-alert-banner avalanche">
            <span>${isEn
              ? `🛡️ Anti-Avalanche active: ${q.totalDevidas} due cards split into ${q.filaHoje.length} for today (new cards paused).`
              : `🛡️ Escudo Anti-Avalanche ativo: ${q.totalDevidas} revisões divididas em ${q.filaHoje.length} para hoje (novos cards pausados).`}</span>
          </div>`;
      }

      if (horaAtual >= 19) {
        alertHtml += `
          <div class="habit-alert-banner">
            <span>${isEn
              ? '🌙 Pre-sleep consolidation: review today’s words lightly before bed.'
              : '🌙 Consolidação pré-sono: revise leve as palavras de hoje antes de dormir.'}</span>
            <button type="button" class="habit-alert-btn" onclick="HabitEngine.iniciarPreSono()">${isEn ? '2-min night review' : 'Revisão noturna'}</button>
          </div>`;
      }

      const memMeta = q.totalDevidas > 0
        ? (isEn ? `${q.filaHoje.length} today${q.avalancheAtiva ? ' (shield)' : ''}` : `${q.filaHoje.length} hoje${q.avalancheAtiva ? ' (escudo)' : ''}`)
        : (isEn ? `${q.totalNovas} new ready` : `${q.totalNovas} novas prontas`);

      slot.innerHTML = `
        <div class="today-hero">
          <div class="today-hero-top">
            <div>
              <h2 class="today-greeting">${greetingByLens[lens]}</h2>
              <p class="today-sub">${subText}</p>
            </div>
            <div class="lens-pills" role="group" aria-label="${isEn ? 'Level track' : 'Lente de nível'}">
              <button type="button" class="lens-pill ${lens === 'iniciante' ? 'ativa' : ''}" onclick="HabitEngine.setLens('iniciante')">A1–A2</button>
              <button type="button" class="lens-pill ${lens === 'intermediario' ? 'ativa' : ''}" onclick="HabitEngine.setLens('intermediario')">B1–B2</button>
              <button type="button" class="lens-pill ${lens === 'avancado' ? 'ativa' : ''}" onclick="HabitEngine.setLens('avancado')">C1–C2</button>
            </div>
          </div>

          ${this._renderWeekDots()}

          <div class="today-cta-row">
            <button type="button" class="today-cta-primary" id="today-cta-primary" onclick="HabitEngine.iniciarSessaoHoje()">
              ${ctaLabel} →
            </button>
            <button type="button" class="today-cta-quick" id="today-cta-quick" onclick="HabitEngine.iniciarDiaCorrido()">
              ${quickLabel}
            </button>
          </div>

          ${alertHtml}

          <div class="today-bento">
            <button type="button" class="bento-tile" onclick="App.navegar('flashcards')">
              <span class="bento-tile-title">🃏 ${isEn ? 'Memory (FSRS-5)' : 'Memória (FSRS-5)'}</span>
              <span class="bento-tile-meta">${memMeta}</span>
            </button>
            <button type="button" class="bento-tile fala" onclick="App.navegar('pronunciation')">
              <span class="bento-tile-title">🗣️ ${isEn ? 'Speaking' : 'Fala'}</span>
              <span class="bento-tile-meta">${isEn ? 'Shadowing & rhythm' : 'Shadowing e ritmo'}</span>
            </button>
            <button type="button" class="bento-tile leitura" onclick="App.navegar('stories')">
              <span class="bento-tile-title">📜 ${isEn ? 'Reading i+1' : 'Leitura i+1'}</span>
              <span class="bento-tile-meta">${isEn ? '14 stories' : '14 histórias'}</span>
            </button>
            <button type="button" class="bento-tile estrutura" onclick="App.navegar('phrasal')">
              <span class="bento-tile-title">🧩 Phrasal &amp; ${isEn ? 'Grammar' : 'Gram.'}</span>
              <span class="bento-tile-meta">${isEn ? '415 verbs · 90 lessons' : '415 verbos · 90 lições'}</span>
            </button>
          </div>
        </div>
      `;
    }
  };

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('i18n:changed', () => {
      if (typeof HabitEngine.renderTodayHero === 'function') {
        HabitEngine.renderTodayHero();
      }
    });
  }

  return HabitEngine;
});
