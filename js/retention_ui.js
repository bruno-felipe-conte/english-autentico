// =============================================================================
// js/retention_ui.js --- Survival Timer, Confetti, Heatmap Legend & Offline Tour
// Onda v4-E3 • Inspirada em shadcn.io • Zero dependências • UMD (Browser + Node)
// =============================================================================

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RetentionUI = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function _escape(str) {
    if (typeof Sanitize !== 'undefined' && typeof Sanitize.escapeHtml === 'function') {
      return Sanitize.escapeHtml(String(str ?? ''));
    }
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ── 1. Survival Timer Tabular ──────────────────────────────────────────────
  const SurvivalTimer = {
    formatSeconds(ms) {
      const val = Math.max(0, Number(ms) || 0) / 1000;
      return `${val.toFixed(1)}s`;
    },

    getThresholdState(ms, limitMs = 5000) {
      const limit = Number(limitMs) > 0 ? Number(limitMs) : 5000;
      const ratio = Math.max(0, Number(ms) || 0) / limit;
      if (ratio <= 0.3) return 'critical';
      if (ratio <= 0.5) return 'warning';
      return 'normal';
    },

    renderBadgeHTML(ms = 5000, limitMs = 5000) {
      const state = this.getThresholdState(ms, limitMs);
      const formatted = this.formatSeconds(ms);
      return `<div class="ret-timer ret-timer-${state}" id="fc-survival-timer-display" role="timer" aria-live="off" data-state="${state}">`
        + `<span class="ret-timer-ico" aria-hidden="true">⏱️</span>`
        + `<span class="ret-timer-val">${formatted}</span>`
        + `</div>`;
    },

    updateElement(el, ms, limitMs = 5000) {
      if (!el) return null;
      const state = this.getThresholdState(ms, limitMs);
      const formatted = this.formatSeconds(ms);

      if (typeof el.setAttribute === 'function') {
        el.setAttribute('data-state', state);
      }
      if (el.classList) {
        el.classList.remove('ret-timer-normal', 'ret-timer-warning', 'ret-timer-critical');
        el.classList.add(`ret-timer-${state}`);
      }
      const valEl = typeof el.querySelector === 'function' ? el.querySelector('.ret-timer-val') : null;
      if (valEl) {
        valEl.textContent = formatted;
      } else {
        el.textContent = `⏱️ ${formatted}`;
      }
      return { state, formatted };
    }
  };

  // ── 2. Confetti (Microinteração leve & acessível) ──────────────────────────
  const Confetti = {
    PALETTE: ['#003E8A', '#D4A030', '#2E7D32', '#C0392B', '#60A5FA', '#F59E0B'],

    isReducedMotion() {
      try {
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
          return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        }
      } catch (_) {}
      return false;
    },

    burst({ count = 24, origin = null, durationMs = 1150 } = {}) {
      if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') {
        return false;
      }
      if (this.isReducedMotion()) return false;

      const n = Math.max(8, Math.min(36, Math.round(Number(count) || 24)));
      const dur = Math.max(400, Math.min(2500, Number(durationMs) || 1150));

      const vw = (document.documentElement && document.documentElement.clientWidth) || (typeof window !== 'undefined' && window.innerWidth) || 390;
      const vh = (document.documentElement && document.documentElement.clientHeight) || (typeof window !== 'undefined' && window.innerHeight) || 844;
      const ox = origin && Number.isFinite(origin.x) ? origin.x : vw / 2;
      const oy = origin && Number.isFinite(origin.y) ? origin.y : Math.min(vh * 0.35, 240);

      const layer = document.createElement('div');
      layer.className = 'ret-confetti-layer';
      layer.setAttribute('aria-hidden', 'true');

      for (let i = 0; i < n; i++) {
        const piece = document.createElement('span');
        piece.className = 'ret-confetti-piece';
        const angle = (Math.PI * 2 * i) / n + ((i % 3) - 1) * 0.14;
        const spread = 85 + ((i * 37) % 120);
        const dx = Math.round(Math.cos(angle) * spread);
        const dy = Math.round(Math.sin(angle) * spread * 0.65 + 110 + ((i * 23) % 90));
        const rot = ((i % 2 === 0 ? 1 : -1) * (240 + (i * 45) % 360));
        const color = this.PALETTE[i % this.PALETTE.length];

        piece.style.left = `${Math.round(ox)}px`;
        piece.style.top = `${Math.round(oy)}px`;
        piece.style.backgroundColor = color;
        if (typeof piece.style.setProperty === 'function') {
          piece.style.setProperty('--cf-dx', `${dx}px`);
          piece.style.setProperty('--cf-dy', `${dy}px`);
          piece.style.setProperty('--cf-rot', `${rot}deg`);
          piece.style.setProperty('--cf-dur', `${dur - 80}ms`);
        }
        if (typeof layer.appendChild === 'function') layer.appendChild(piece);
      }

      document.body.appendChild(layer);
      setTimeout(() => {
        if (layer && typeof layer.remove === 'function') {
          layer.remove();
        } else if (layer && layer.parentNode && typeof layer.parentNode.removeChild === 'function') {
          layer.parentNode.removeChild(layer);
        }
      }, dur);

      return true;
    }
  };

  // ── 3. Heatmap Legend Acessível ────────────────────────────────────────────
  const HeatmapLegend = {
    renderLegendHTML(isEn = false) {
      const less = isEn ? 'Less' : 'Menos';
      const more = isEn ? 'More' : 'Mais';
      const aria = isEn ? 'Study intensity scale from less to more' : 'Escala de intensidade de estudo de menos para mais';
      const swatches = [0, 1, 2, 3, 4]
        .map(lvl => `<span class="hm-cell hm-legend-swatch l${lvl}" aria-hidden="true"></span>`)
        .join('');
      return `<div class="hm-legend-row" role="note" aria-label="${_escape(aria)}">`
        + `<span>${_escape(less)}</span>`
        + swatches
        + `<span>${_escape(more)}</span>`
        + `</div>`;
    }
  };

  // ── 4. Offline Tour Fallback (3 passos rápidos sem CDN) ────────────────────
  const OfflineTour = {
    STORAGE_KEY: 'en_tour_done',
    _step: 0,
    _backdrop: null,
    _keyListener: null,

    getSteps(isEn = false) {
      if (isEn) {
        return [
          {
            title: 'Your Daily Study Hub',
            desc: 'Pick your lens (Beginner, Intermediate, or Advanced) and start a quick 2-minute session right from Today.'
          },
          {
            title: 'Smart Flashcards & Survival Mode',
            desc: 'Review cards with FSRS spaced repetition or challenge your reflexes in the 5-second Survival Mode.'
          },
          {
            title: 'The Mirror CEFR & Authentic Voices',
            desc: 'Check your vocabulary level, track 95% Laufer coverage in stories/songs, and preview US/UK/AU voices in Profile.'
          }
        ];
      }
      return [
        {
          title: 'Seu Painel Diário "Hoje"',
          desc: 'Escolha sua lente (Iniciante, Intermediário ou Avançado) e comece uma sessão rápida de 2 minutos direto da tela inicial.'
        },
        {
          title: 'Flashcards FSRS & Modo Sobrevivência',
          desc: 'Revise com repetição espaçada inteligente ou teste seus reflexos no Modo Sobrevivência com timer de 5 segundos.'
        },
        {
          title: 'O Espelho CEFR & Vozes Autênticas',
          desc: 'Meça seu nível real, acompanhe a cobertura de 95% nas histórias/canções e teste vozes US/UK/AU no Perfil.'
        }
      ];
    },

    start(forcar = false) {
      if (typeof document === 'undefined' || !document.body) return false;
      try {
        if (!forcar && typeof localStorage !== 'undefined' && localStorage.getItem(this.STORAGE_KEY)) {
          return false;
        }
      } catch (_) {}

      this.close(false);
      this._step = 0;

      const backdrop = document.createElement('div');
      backdrop.id = 'ret-offline-tour-modal';
      backdrop.className = 'ret-tour-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      this._backdrop = backdrop;

      document.body.appendChild(backdrop);
      this._render();

      this._keyListener = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.close(true);
        }
      };
      document.addEventListener('keydown', this._keyListener);
      return true;
    },

    _render() {
      const backdrop = this._backdrop;
      if (!backdrop) return;
      const isEn = typeof I18n !== 'undefined' && I18n.idioma === 'en';
      const steps = this.getSteps(isEn);
      const cur = steps[this._step] || steps[0];
      const isLast = this._step >= steps.length - 1;

      const dots = steps.map((_, idx) =>
        `<span class="ret-tour-dot${idx === this._step ? ' ativo' : ''}" aria-hidden="true"></span>`
      ).join('');

      backdrop.innerHTML = `
        <div class="ret-tour-card">
          <span class="ret-tour-step-badge">${this._step + 1} / ${steps.length}</span>
          <h3 class="ret-tour-title">${_escape(cur.title)}</h3>
          <p class="ret-tour-desc">${_escape(cur.desc)}</p>
          <div class="ret-tour-footer">
            <div class="ret-tour-dots">${dots}</div>
            <div class="ret-tour-actions">
              <button type="button" class="btn-secondario" data-tour-action="skip">${isEn ? 'Skip' : 'Pular'}</button>
              <button type="button" class="btn-primario" data-tour-action="next">${isLast ? (isEn ? 'Got it!' : 'Vamos lá!') : (isEn ? 'Next →' : 'Próximo →')}</button>
            </div>
          </div>
        </div>
      `;

      const skipBtn = typeof backdrop.querySelector === 'function' ? backdrop.querySelector('[data-tour-action="skip"]') : null;
      const nextBtn = typeof backdrop.querySelector === 'function' ? backdrop.querySelector('[data-tour-action="next"]') : null;

      if (skipBtn) skipBtn.addEventListener('click', () => this.close(true));
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (isLast) this.close(true);
          else {
            this._step++;
            this._render();
          }
        });
      }
    },

    close(markDone = true) {
      if (markDone) {
        try {
          if (typeof localStorage !== 'undefined') localStorage.setItem(this.STORAGE_KEY, '1');
        } catch (_) {}
      }
      if (this._keyListener && typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('keydown', this._keyListener);
      }
      this._keyListener = null;

      if (this._backdrop && typeof this._backdrop.remove === 'function') {
        this._backdrop.remove();
      } else if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
        const el = document.getElementById('ret-offline-tour-modal');
        if (el && typeof el.remove === 'function') el.remove();
      }
      this._backdrop = null;
    }
  };

  return {
    SurvivalTimer,
    Confetti,
    HeatmapLegend,
    OfflineTour,
    _escape
  };
});
