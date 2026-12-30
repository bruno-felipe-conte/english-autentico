// =============================================================================
// js/ui_primitives.js --- Primitivas UI offline-first (v4-E1)
// Inspiradas em shadcn.io: Circular Progress, Annotation Text & Toggle Tooltip
// Zero dependências externas • UMD (Browser + CommonJS)
// =============================================================================

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.UIPrimitives = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VALID_ANNOT_TYPES = new Set(['underline', 'circle', 'box', 'strike']);
  const VALID_ANNOT_COLORS = new Set(['accent', 'success', 'danger', 'gold']);
  const VALID_TONES = new Set(['auto', 'green', 'yellow', 'red', 'navy']);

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

  function _hashSeed(str) {
    const s = String(str || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  /**
   * Renderiza um anel SVG de progresso circular acessível.
   */
  function renderCircularProgress(opts = {}) {
    const size = Math.max(20, Number(opts.size) || 48);
    const strokeWidth = Math.max(2, Math.min(size / 4, Number(opts.strokeWidth) || 4.5));
    const safeMax = Number(opts.max) > 0 ? Number(opts.max) : 100;
    const rawVal = Number(opts.value);
    const clamped = Math.max(0, Math.min(safeMax, Number.isFinite(rawVal) ? rawVal : 0));
    const ratio = clamped / safeMax;
    const pct = Math.round(ratio * 100);

    let tone = VALID_TONES.has(opts.tone) ? opts.tone : 'auto';
    if (tone === 'auto') {
      tone = pct >= 95 ? 'green' : pct >= 80 ? 'yellow' : 'red';
    }

    const r = (size - strokeWidth) / 2;
    const cx = size / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - ratio);

    const valNow = Math.round(clamped * 10) / 10;
    const labelText = opts.label !== null && opts.label !== undefined ? String(opts.label) : `${pct}%`;
    const sublabelText = opts.sublabel ? String(opts.sublabel) : '';
    const ariaLabel = opts.ariaLabel ? String(opts.ariaLabel) : `Progresso: ${pct}%`;
    const state = pct >= 100 ? 'complete' : 'progressing';

    return `<span class="ui-cp ui-cp-${tone}" role="progressbar" aria-valuenow="${valNow}" aria-valuemin="0" aria-valuemax="${safeMax}" aria-label="${_escape(ariaLabel)}" data-state="${state}" style="--cp-size:${size}px;">`
      + `<svg class="ui-cp-svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">`
      + `<circle class="ui-cp-track" cx="${cx}" cy="${cx}" r="${r.toFixed(2)}" stroke-width="${strokeWidth}"></circle>`
      + `<circle class="ui-cp-bar" cx="${cx}" cy="${cx}" r="${r.toFixed(2)}" stroke-width="${strokeWidth}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>`
      + `</svg>`
      + `<span class="ui-cp-center" aria-hidden="true">`
      + `<span class="ui-cp-label">${_escape(labelText)}</span>`
      + (sublabelText ? `<span class="ui-cp-sublabel">${_escape(sublabelText)}</span>` : '')
      + `</span>`
      + `</span>`;
  }

  /**
   * Gera um path SVG determinístico ("traço feito à mão") com leve organicidade.
   */
  function _buildAnnotationPath(type, seed) {
    const wobble = ((seed % 5) - 2) * 0.45; // -0.9 a +0.9
    if (type === 'strike') {
      const y1 = (16 + wobble).toFixed(1);
      const y2 = (14.5 - wobble).toFixed(1);
      const y3 = (15.5 + wobble * 0.6).toFixed(1);
      return `M 1 ${y1} Q 50 ${y2} 99 ${y3}`;
    }
    if (type === 'circle') {
      return `M 8 15 C 6 4, 92 2, 95 16 C 97 29, 10 31, 6 17 C 5 11, 14 7, 22 6`;
    }
    if (type === 'box') {
      const d = wobble.toFixed(1);
      return `M 2 ${3 + Number(d)} L 98 2 L ${98 + Number(d) * 0.5} 29 L 2 ${29 - Number(d)} Z`;
    }
    // underline (default)
    const yc = (5 + wobble * 0.8).toFixed(1);
    const ye = (6.2 - wobble * 0.5).toFixed(1);
    return `M 1 6.5 Q 50 ${yc} 99 ${ye}`;
  }

  /**
   * Renderiza texto com anotação vetorial animada em CSS puro (<mark> ou <s>).
   */
  function renderAnnotation(text, opts = {}) {
    const safeText = String(text ?? '');
    const type = VALID_ANNOT_TYPES.has(opts.type) ? opts.type : 'underline';
    const color = VALID_ANNOT_COLORS.has(opts.color) ? opts.color : 'accent';
    const delayMs = Math.max(0, Number(opts.delayMs) || 0);
    const tag = type === 'strike' ? 's' : 'mark';
    const viewBox = type === 'underline' ? '0 0 100 10' : '0 0 100 32';
    const pathD = _buildAnnotationPath(type, _hashSeed(`${type}:${safeText}`));

    return `<${tag} class="ui-annot ui-annot-${type} ui-annot-${color}">`
      + `${_escape(safeText)}`
      + `<svg class="ui-annot-svg" viewBox="${viewBox}" preserveAspectRatio="none" aria-hidden="true">`
      + `<path class="ui-annot-path" d="${pathD}" style="animation-delay:${delayMs}ms"></path>`
      + `</svg>`
      + `</${tag}>`;
  }

  /**
   * Renderiza comparação visual de correção (digitado riscado → esperado sublinhado).
   */
  function renderCorrectionDiff(typed, expected) {
    return `<span class="ui-annot-diff">`
      + renderAnnotation(typed, { type: 'strike', color: 'danger' })
      + `<span class="ui-annot-arrow" aria-hidden="true">→</span>`
      + renderAnnotation(expected, { type: 'underline', color: 'success', delayMs: 140 })
      + `</span>`;
  }

  /**
   * Toggle Tooltip — popover não-modal acionado por toque/clique.
   */
  const ToggleTooltip = {
    _popover: null,
    _activeAnchor: null,
    _activeWord: '',
    _escListener: null,
    _outsideListener: null,
    _resizeListener: null,
    _currentOpts: null,

    /**
     * Calcula posição segura dentro da viewport com auto-flip e seta alinhada.
     */
    computePosition(anchorRect, popoverSize, viewport, pad = 10, gap = 10) {
      const a = anchorRect || { top: 0, bottom: 0, left: 0, width: 0, height: 0 };
      const pW = Math.max(120, Number(popoverSize?.width) || 260);
      const pH = Math.max(80, Number(popoverSize?.height) || 160);
      const vW = Math.max(pW + pad * 2, Number(viewport?.width) || 390);
      const vH = Math.max(pH + pad * 2, Number(viewport?.height) || 844);

      const anchorCX = a.left + a.width / 2;
      let left = anchorCX - pW / 2;
      if (left < pad) left = pad;
      if (left + pW > vW - pad) left = vW - pW - pad;

      const minArrow = 18;
      const maxArrow = Math.max(minArrow, pW - 18);
      const arrowLeft = Math.min(Math.max(anchorCX - left, minArrow), maxArrow);

      let placement = 'top';
      let top = a.top - pH - gap;
      if (top < pad) {
        placement = 'bottom';
        top = a.bottom + gap;
      }

      if (top + pH > vH - pad) top = vH - pH - pad;
      if (top < pad) top = pad;

      return {
        top: Math.round(top),
        left: Math.round(left),
        placement,
        arrowLeft: Math.round(arrowLeft)
      };
    },

    _ensurePopover() {
      if (typeof document === 'undefined') return null;
      let pop = document.getElementById('ui-toggle-tooltip');
      if (!pop) {
        pop = document.createElement('div');
        pop.id = 'ui-toggle-tooltip';
        pop.className = 'ui-tt-popover';
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-modal', 'false');
        document.body.appendChild(pop);
      }
      this._popover = pop;
      return pop;
    },

    _positionNow() {
      const pop = this._popover;
      const anchor = this._activeAnchor;
      if (!pop || !anchor || typeof anchor.getBoundingClientRect !== 'function') return;

      const anchorRect = anchor.getBoundingClientRect();
      const popRect = {
        width: pop.offsetWidth || 260,
        height: pop.offsetHeight || 160
      };
      const viewport = {
        width: (typeof document !== 'undefined' && document.documentElement?.clientWidth) || (typeof window !== 'undefined' && window.innerWidth) || 390,
        height: (typeof document !== 'undefined' && document.documentElement?.clientHeight) || (typeof window !== 'undefined' && window.innerHeight) || 844
      };

      const pos = this.computePosition(anchorRect, popRect, viewport, 10, 10);
      pop.classList.remove('tt-pos-top', 'tt-pos-bottom');
      pop.classList.add(pos.placement === 'top' ? 'tt-pos-top' : 'tt-pos-bottom');
      pop.style.left = `${pos.left}px`;
      pop.style.top = `${pos.top}px`;
      pop.style.setProperty('--tt-arrow-x', `${pos.arrowLeft}px`);
    },

    open(anchorEl, opts = {}) {
      if (typeof document === 'undefined' || !anchorEl) return false;

      // Comportamento toggle no mesmo elemento
      if (this._activeAnchor === anchorEl && this._popover && this._popover.classList.contains('is-open')) {
        this.close(false);
        return false;
      }

      this.close(false);

      const pop = this._ensurePopover();
      if (!pop) return false;

      const word = String(opts.word || '').trim();
      const ipa = String(opts.ipa || '').trim();
      const sentence = String(opts.sentence || '').trim();
      const initialTrad = String(opts.translation || '').trim();
      const isSaved = Boolean(opts.isSaved);
      const isEn = typeof I18n !== 'undefined' && I18n.idioma === 'en';

      this._activeAnchor = anchorEl;
      this._activeWord = word;
      this._currentOpts = opts;
      if (typeof anchorEl.setAttribute === 'function') {
        anchorEl.setAttribute('aria-expanded', 'true');
      }

      pop.setAttribute('aria-label', word ? `${word}` : (isEn ? 'Word details' : 'Detalhes da palavra'));

      const tradContent = initialTrad
        ? _escape(initialTrad)
        : (typeof opts.fetchTranslation === 'function'
            ? `<span class="ui-tt-trad-muted">${isEn ? 'Translating…' : 'Traduzindo…'}</span>`
            : `<span class="ui-tt-trad-muted">${isEn ? 'Tap Listen or save to FSRS.' : 'Toque em Ouvir ou salve no FSRS.'}</span>`);

      pop.innerHTML = `<span class="ui-tt-arrow" aria-hidden="true"></span>`
        + `<div class="ui-tt-header">`
        + `<span class="ui-tt-word">${_escape(word)}</span>`
        + `<button type="button" class="ui-tt-close" aria-label="${isEn ? 'Close' : 'Fechar'}">×</button>`
        + `</div>`
        + (ipa ? `<div class="ui-tt-ipa">${_escape(ipa)}</div>` : '')
        + `<div class="ui-tt-trad" id="ui-tt-trad-val">${tradContent}</div>`
        + (sentence ? `<div class="ui-tt-sentence">${_escape(sentence.slice(0, 180))}</div>` : '')
        + `<div class="ui-tt-actions">`
        + `<button type="button" class="ui-tt-btn-speak">🔊 ${isEn ? 'Listen' : 'Ouvir'}</button>`
        + `<button type="button" class="ui-tt-btn-save${isSaved ? ' is-saved' : ''}"${isSaved ? ' disabled' : ''}>`
        + `${isSaved ? (isEn ? '✅ Saved' : '✅ Já salva') : (isEn ? '✨ + Save to FSRS' : '✨ + Salvar no FSRS')}`
        + `</button>`
        + `</div>`;

      const closeBtn = pop.querySelector('.ui-tt-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.close(true);
        });
      }

      const speakBtn = pop.querySelector('.ui-tt-btn-speak');
      if (speakBtn) {
        speakBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof opts.onSpeak === 'function') opts.onSpeak(word);
        });
      }

      const saveBtn = pop.querySelector('.ui-tt-btn-save');
      if (saveBtn) {
        saveBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (saveBtn.disabled) return;
          if (typeof opts.onSave === 'function') {
            const tradEl = pop.querySelector('#ui-tt-trad-val');
            const currentTrad = opts.translation || (tradEl && !tradEl.querySelector('.ui-tt-trad-muted') ? tradEl.textContent.trim() : '');
            const ok = opts.onSave({ word, translation: currentTrad, ipa, sentence });
            if (ok !== false) {
              saveBtn.disabled = true;
              saveBtn.classList.add('is-saved');
              saveBtn.textContent = isEn ? '✅ Saved' : '✅ Já salva';
            }
          }
        });
      }

      pop.classList.add('is-open');
      this._positionNow();

      // Re-posiciona após paint caso fonte/dimensão ajuste
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
          if (this._activeAnchor === anchorEl) this._positionNow();
        });
      }

      this._escListener = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.close(true);
        }
      };

      this._outsideListener = (e) => {
        const target = e.target;
        if (!target) return;
        const insidePop = pop && typeof pop.contains === 'function' && pop.contains(target);
        const insideAnchor = anchorEl && typeof anchorEl.contains === 'function' && anchorEl.contains(target);
        if (!insidePop && !insideAnchor) {
          this.close(false);
        }
      };

      this._resizeListener = () => {
        if (this._activeAnchor === anchorEl) this._positionNow();
      };

      document.addEventListener('keydown', this._escListener);
      document.addEventListener('pointerdown', this._outsideListener);
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', this._resizeListener);
      }

      // Busca assíncrona de tradução (sem sobrescrever se usuário já fechou/trocou)
      if (!initialTrad && typeof opts.fetchTranslation === 'function') {
        Promise.resolve(opts.fetchTranslation(word)).then((fetched) => {
          if (this._activeAnchor !== anchorEl || this._activeWord !== word) return;
          const tradEl = pop.querySelector('#ui-tt-trad-val');
          if (!tradEl) return;
          const clean = String(fetched || '').trim();
          if (clean) {
            opts.translation = clean;
            tradEl.textContent = clean;
            this._positionNow();
          } else {
            tradEl.innerHTML = `<span class="ui-tt-trad-muted">${isEn ? 'Translation unavailable offline.' : 'Tradução indisponível offline.'}</span>`;
          }
        }).catch(() => {
          if (this._activeAnchor !== anchorEl || this._activeWord !== word) return;
          const tradEl = pop.querySelector('#ui-tt-trad-val');
          if (tradEl) {
            tradEl.innerHTML = `<span class="ui-tt-trad-muted">${isEn ? 'Translation unavailable offline.' : 'Tradução indisponível offline.'}</span>`;
          }
        });
      }

      return true;
    },

    close(restoreFocus = false) {
      const anchor = this._activeAnchor;
      if (anchor && typeof anchor.setAttribute === 'function') {
        anchor.setAttribute('aria-expanded', 'false');
      }
      if (this._popover) {
        this._popover.classList.remove('is-open');
      }
      if (typeof document !== 'undefined') {
        if (this._escListener) document.removeEventListener('keydown', this._escListener);
        if (this._outsideListener) document.removeEventListener('pointerdown', this._outsideListener);
      }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        if (this._resizeListener) window.removeEventListener('resize', this._resizeListener);
      }
      this._escListener = null;
      this._outsideListener = null;
      this._resizeListener = null;
      this._activeAnchor = null;
      this._activeWord = '';
      this._currentOpts = null;

      if (restoreFocus && anchor && typeof anchor.focus === 'function') {
        try { anchor.focus(); } catch (_) {}
      }
    },

    /**
     * Helper integrado para inspecionar uma palavra em inglês em Canções ou Chaves de Desbloqueio.
     */
    inspectWord(anchorEl, { word = '', sentence = '', translation = '', ipa = '', source = 'song' } = {}) {
      const cleanWord = String(word || '')
        .trim()
        .replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '');
      if (!cleanWord) return false;

      let localTrad = String(translation || '').trim();
      let localIpa = String(ipa || '').trim();

      // Lookup offline primeiro no vocabCache
      if (typeof App !== 'undefined' && Array.isArray(App.estado?.vocabCache)) {
        const lower = cleanWord.toLowerCase();
        const found = App.estado.vocabCache.find(v =>
          String(v.english || v.word || v.ingles || '').toLowerCase() === lower
        );
        if (found) {
          localTrad = localTrad || found.portugues || found.traducao || '';
          localIpa = localIpa || found.audio_ipa || found.ipa || '';
        }
      }

      const isSaved = (typeof StoriesTranslator !== 'undefined' && typeof StoriesTranslator._verificarSalva === 'function')
        ? StoriesTranslator._verificarSalva(cleanWord)
        : (typeof App !== 'undefined' && Array.isArray(App.estado?.vocabCache)
            ? App.estado.vocabCache.some(v => String(v.english || v.word || v.ingles || '').toLowerCase() === cleanWord.toLowerCase())
            : false);

      const canFetchOnline = typeof StoriesTranslator !== 'undefined' && typeof StoriesTranslator._buscarTradAPI === 'function';

      return this.open(anchorEl, {
        word: cleanWord,
        ipa: localIpa,
        translation: localTrad,
        sentence,
        isSaved,
        fetchTranslation: (!localTrad && canFetchOnline)
          ? (w) => StoriesTranslator._buscarTradAPI(w)
          : null,
        onSpeak: (w) => {
          if (typeof App !== 'undefined' && typeof App.speak === 'function') {
            App.speak(w);
          }
        },
        onSave: (payload) => {
          if (typeof StoriesTranslator !== 'undefined' && typeof StoriesTranslator.mineSentence === 'function') {
            return StoriesTranslator.mineSentence({
              word: payload.word,
              translation: payload.translation,
              sentence: payload.sentence,
              ipa: payload.ipa,
              source
            });
          }
          return false;
        }
      });
    }
  };

  return {
    renderCircularProgress,
    renderAnnotation,
    renderCorrectionDiff,
    ToggleTooltip,
    _escape
  };
});
