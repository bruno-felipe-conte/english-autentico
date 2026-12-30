// =============================================================================
// js/audio_ui.js --- Voice Selector, Audio Player Compacto & Synced Transcript
// Onda v4-E2 • Inspirada em shadcn.io • Zero dependências • UMD (Browser + Node)
// =============================================================================

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AudioUI = factory();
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

  function _isEditableTarget(target) {
    if (!target) return false;
    const tag = (target.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target.isContentEditable);
  }

  /**
   * Classifica uma voz TTS em sotaque e tier de qualidade.
   */
  function classifyVoice(voice = {}) {
    const name = String(voice.name || '');
    const rawLang = String(voice.lang || '').replace(/_/g, '-');
    const langLower = rawLang.toLowerCase();
    const nameLower = name.toLowerCase();

    let accent = 'OTHER';
    let flag = '🌐';
    if (langLower.startsWith('en-us')) {
      accent = 'US';
      flag = '🇺🇸';
    } else if (langLower.startsWith('en-gb')) {
      accent = 'UK';
      flag = '🇬🇧';
    } else if (langLower.startsWith('en-au')) {
      accent = 'AU';
      flag = '🇦🇺';
    } else if (langLower.startsWith('en-ca')) {
      accent = 'CA';
      flag = '🇨🇦';
    }

    let tier = 'Sistema';
    if (nameLower.includes('natural') || nameLower.includes('online') || nameLower.includes('neural')) {
      tier = 'Neural';
    } else if (nameLower.includes('premium') || nameLower.includes('enhanced')) {
      tier = 'Premium';
    } else if (nameLower.includes('google')) {
      tier = 'Google';
    }

    return {
      name,
      lang: rawLang || 'en',
      voiceURI: String(voice.voiceURI || name),
      accent,
      flag,
      tier,
      searchKey: `${name} ${rawLang} ${accent} ${tier}`.toLowerCase(),
      raw: voice
    };
  }

  /**
   * Filtra vozes já classificadas por sotaque e busca textual.
   */
  function filterVoices(voices = [], { accent = 'ALL', query = '' } = {}) {
    const list = Array.isArray(voices) ? voices : [];
    const targetAccent = String(accent || 'ALL').toUpperCase();
    const q = String(query || '').trim().toLowerCase();

    return list.filter(v => {
      if (targetAccent !== 'ALL' && v.accent !== targetAccent) return false;
      if (q && !String(v.searchKey || '').includes(q)) return false;
      return true;
    });
  }

  // ── 1. Voice Selector Modal ────────────────────────────────────────────────
  const VoiceSelector = {
    _isOpen: false,
    _accentFilter: 'ALL',
    _query: '',
    _visibleVoices: [],
    _keyListener: null,
    _backdrop: null,

    getVoices() {
      let raw = [];
      if (typeof VoiceEngine !== 'undefined' && typeof VoiceEngine.getBestEnglishVoices === 'function') {
        raw = VoiceEngine.getBestEnglishVoices() || [];
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          raw = (window.speechSynthesis.getVoices() || []).filter(v => /^en/i.test(v.lang || ''));
        } catch (_) {
          raw = [];
        }
      }
      return raw.map(classifyVoice);
    },

    _getSavedVoiceName() {
      try {
        if (typeof localStorage !== 'undefined') {
          return localStorage.getItem('en_preferred_voice') || 'auto';
        }
      } catch (_) {}
      return 'auto';
    },

    open() {
      if (typeof document === 'undefined') return false;
      this.close();

      this._isOpen = true;
      this._accentFilter = 'ALL';
      this._query = '';

      const isEn = typeof I18n !== 'undefined' && I18n.idioma === 'en';
      const backdrop = document.createElement('div');
      backdrop.id = 'ui-voice-selector-modal';
      backdrop.className = 'vs-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-label', isEn ? 'English Voice Selector' : 'Seletor de Vozes em Inglês');

      backdrop.innerHTML = `
        <div class="vs-modal">
          <div class="vs-header">
            <h3 class="vs-title">🎙️ ${isEn ? 'Choose & Preview English Voice' : 'Explorar e Testar Vozes em Inglês'}</h3>
            <button type="button" class="vs-close" aria-label="${isEn ? 'Close' : 'Fechar'}">×</button>
          </div>
          <div class="vs-search-wrap">
            <label for="vs-search-input" class="sr-only">${isEn ? 'Search voice by name or accent' : 'Buscar voz por nome ou sotaque'}</label>
            <input type="search" id="vs-search-input" class="vs-search" placeholder="${isEn ? 'Search (e.g. Jenny, UK, Neural, Daniel)...' : 'Buscar (ex.: Jenny, UK, Neural, Daniel)...'}" autocomplete="off" />
          </div>
          <div class="vs-filters" role="group" aria-label="${isEn ? 'Accent filters' : 'Filtros de sotaque'}">
            <button type="button" class="vs-filter-pill ativo" data-accent="ALL">${isEn ? 'All' : 'Todas'}</button>
            <button type="button" class="vs-filter-pill" data-accent="US">🇺🇸 US</button>
            <button type="button" class="vs-filter-pill" data-accent="UK">🇬🇧 UK</button>
            <button type="button" class="vs-filter-pill" data-accent="AU">🇦🇺 AU</button>
          </div>
          <div class="vs-list" id="vs-voice-list"></div>
          <div class="vs-footer-hint">
            ${isEn ? 'Shortcuts: Alt+1–4 quick-pick · Esc to close' : 'Atalhos: Alt+1–4 seleção rápida · Esc para fechar'}
          </div>
        </div>
      `;

      document.body.appendChild(backdrop);
      this._backdrop = backdrop;

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) this.close();
      });

      const closeBtn = backdrop.querySelector('.vs-close');
      if (closeBtn) closeBtn.addEventListener('click', () => this.close());

      const searchInput = backdrop.querySelector('#vs-search-input');
      if (searchInput) {
        searchInput.addEventListener('input', () => {
          this._query = searchInput.value || '';
          this._renderList();
        });
      }

      backdrop.querySelectorAll('.vs-filter-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          this._accentFilter = btn.dataset.accent || 'ALL';
          backdrop.querySelectorAll('.vs-filter-pill').forEach(b => b.classList.remove('ativo'));
          btn.classList.add('ativo');
          this._renderList();
        });
      });

      this._renderList();

      this._keyListener = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.close();
          return;
        }
        if (e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
          const idx = parseInt(e.key, 10) - 1;
          const v = this._visibleVoices[idx];
          if (v) {
            e.preventDefault();
            this.selectVoice(v.name);
          }
        }
      };
      document.addEventListener('keydown', this._keyListener);

      if (searchInput && typeof searchInput.focus === 'function') {
        try { searchInput.focus(); } catch (_) {}
      }
      return true;
    },

    _renderList() {
      const listEl = this._backdrop ? this._backdrop.querySelector('#vs-voice-list') : null;
      if (!listEl) return;

      const isEn = typeof I18n !== 'undefined' && I18n.idioma === 'en';
      const saved = this._getSavedVoiceName();
      const all = this.getVoices();
      const filtered = filterVoices(all, { accent: this._accentFilter, query: this._query });
      this._visibleVoices = filtered;

      if (!filtered.length) {
        listEl.innerHTML = `<div class="vs-empty">${
          all.length === 0
            ? (isEn ? 'No English TTS voices reported by this browser yet. Using system default.' : 'Nenhuma voz inglesa reportada por este navegador ainda. O app usará a voz padrão do sistema.')
            : (isEn ? 'No voices match your filter.' : 'Nenhuma voz encontrada para este filtro.')
        }</div>`;
        return;
      }

      listEl.innerHTML = filtered.map((v, idx) => {
        const isSelected = saved === v.name;
        const safeName = _escape(v.name);
        const safeLang = _escape(v.lang);
        const shortcutHtml = idx < 4 ? `<span class="vs-kbd">Alt+${idx + 1}</span>` : '';
        return `
          <div class="vs-item${isSelected ? ' is-selected' : ''}" data-voice-idx="${idx}">
            <div class="vs-item-info">
              <div class="vs-item-name">${safeName}</div>
              <div class="vs-badges">
                <span class="vs-badge vs-badge-accent">${v.flag} ${v.accent === 'OTHER' ? safeLang : v.accent}</span>
                <span class="vs-badge vs-badge-tier">${_escape(v.tier)}</span>
                ${shortcutHtml}
              </div>
            </div>
            <div class="vs-item-actions">
              <button type="button" class="vs-btn-preview" data-action="preview" data-voice-idx="${idx}" aria-label="${isEn ? 'Preview' : 'Ouvir'} ${safeName}">▶ ${isEn ? 'Preview' : 'Ouvir'}</button>
              <button type="button" class="vs-btn-use${isSelected ? ' is-active' : ''}" data-action="select" data-voice-idx="${idx}"${isSelected ? ' disabled' : ''}>${isSelected ? (isEn ? '✅ Active' : '✅ Ativa') : (isEn ? '⭐ Use' : '⭐ Usar')}</button>
            </div>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('[data-action="preview"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const v = this._visibleVoices[parseInt(btn.dataset.voiceIdx, 10)];
          if (v) this.previewVoice(v.name);
        });
      });

      listEl.querySelectorAll('[data-action="select"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const v = this._visibleVoices[parseInt(btn.dataset.voiceIdx, 10)];
          if (v) this.selectVoice(v.name);
        });
      });
    },

    previewVoice(voiceName) {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
      try {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices() || [];
        const match = voices.find(v => v.name === voiceName || v.voiceURI === voiceName) || null;
        const speed = Math.max(0.5, Math.min(2.0, parseFloat(typeof localStorage !== 'undefined' ? localStorage.getItem('en_audio_speed') : '0.85') || 0.85));
        const u = new SpeechSynthesisUtterance("Hello! Welcome to English Autêntico. Let's practice natural pronunciation.");
        u.lang = match?.lang || 'en-US';
        u.rate = speed;
        if (match) u.voice = match;
        window.speechSynthesis.speak(u);
        return true;
      } catch (_) {
        return false;
      }
    },

    selectVoice(voiceName) {
      if (!voiceName) return false;
      if (typeof Profile !== 'undefined' && typeof Profile.savePreferredVoice === 'function') {
        Profile.savePreferredVoice(voiceName);
      } else {
        try {
          if (typeof localStorage !== 'undefined') localStorage.setItem('en_preferred_voice', voiceName);
        } catch (_) {}
      }

      if (typeof document !== 'undefined') {
        const sel = document.getElementById('select-english-voice');
        if (sel) sel.value = voiceName;
      }
      if (this._isOpen) this._renderList();
      return true;
    },

    close() {
      this._isOpen = false;
      if (this._keyListener && typeof document !== 'undefined') {
        document.removeEventListener('keydown', this._keyListener);
      }
      this._keyListener = null;
      if (this._backdrop && typeof this._backdrop.remove === 'function') {
        this._backdrop.remove();
      } else if (typeof document !== 'undefined') {
        const el = document.getElementById('ui-voice-selector-modal');
        if (el && typeof el.remove === 'function') el.remove();
      }
      this._backdrop = null;
    }
  };

  // ── 2. Compact Audio Player & Synced Transcript (Diálogos) ────────────────
  const DialoguePlayer = {
    SPEEDS: [0.75, 1.0, 1.25],
    _turns: [],
    _currentIdx: 0,
    _playing: false,
    _muted: false,
    _rate: 1.0,
    _keyListener: null,
    _sessionToken: 0,

    _loadRate() {
      try {
        if (typeof localStorage !== 'undefined') {
          const saved = parseFloat(localStorage.getItem('en_audio_speed'));
          if (Number.isFinite(saved) && saved >= 0.5 && saved <= 2.0) return saved;
        }
      } catch (_) {}
      return 1.0;
    },

    renderBarHTML({ totalTurns = 0, currentIdx = 0, playing = false, rate = 1.0, muted = false } = {}) {
      const isEn = typeof I18n !== 'undefined' && I18n.idioma === 'en';
      const safeTotal = Math.max(0, Number(totalTurns) || 0);
      const safeIdx = safeTotal > 0 ? Math.max(0, Math.min(safeTotal - 1, Number(currentIdx) || 0)) : 0;
      const pct = safeTotal > 0 ? Math.round(((safeIdx + 1) / safeTotal) * 100) : 0;

      const speedButtons = this.SPEEDS.map(sp => {
        const ativo = Math.abs(Number(rate) - sp) < 0.06;
        return `<button type="button" class="ap-speed-btn${ativo ? ' ativo' : ''}" data-rate="${sp}" onclick="if(typeof AudioUI!=='undefined')AudioUI.DialoguePlayer.setRate(${sp})" aria-pressed="${ativo ? 'true' : 'false'}">${sp}x</button>`;
      }).join('');

      return `
        <div id="dial-audio-player" class="ap-bar" role="region" aria-label="${isEn ? 'Dialogue audio player' : 'Player de áudio do diálogo'}">
          <div class="ap-controls">
            <button type="button" id="ap-btn-prev" class="ap-btn" onclick="if(typeof AudioUI!=='undefined')AudioUI.DialoguePlayer.prev()" title="${isEn ? 'Previous turn (J)' : 'Turno anterior (J)'}" aria-label="${isEn ? 'Previous turn' : 'Turno anterior'}">⏮</button>
            <button type="button" id="ap-btn-play" class="ap-btn ap-btn-play${playing ? ' is-playing' : ''}" onclick="if(typeof AudioUI!=='undefined')AudioUI.DialoguePlayer.togglePlay()" title="${isEn ? 'Play/Pause (K)' : 'Reproduzir/Pausar (K)'}" aria-label="${playing ? (isEn ? 'Pause' : 'Pausar') : (isEn ? 'Play dialogue' : 'Ouvir diálogo')}" aria-pressed="${playing ? 'true' : 'false'}">${playing ? '⏸' : '▶'}</button>
            <button type="button" id="ap-btn-next" class="ap-btn" onclick="if(typeof AudioUI!=='undefined')AudioUI.DialoguePlayer.next()" title="${isEn ? 'Next turn (L)' : 'Próximo turno (L)'}" aria-label="${isEn ? 'Next turn' : 'Próximo turno'}">⏭</button>
          </div>
          <div class="ap-progress-wrap">
            <div class="ap-progress-meta">
              <span>${isEn ? 'Synced transcript' : 'Transcrição sincronizada'}</span>
              <span id="ap-counter" class="ap-counter">${safeTotal ? `${safeIdx + 1} / ${safeTotal}` : '0 / 0'}</span>
            </div>
            <div class="ap-track" aria-hidden="true">
              <div id="ap-fill" class="ap-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="ap-right">
            <div class="ap-speed-group" role="group" aria-label="${isEn ? 'Playback speed' : 'Velocidade de reprodução'}">
              ${speedButtons}
            </div>
            <button type="button" id="ap-btn-mute" class="ap-btn" onclick="if(typeof AudioUI!=='undefined')AudioUI.DialoguePlayer.toggleMute()" title="${isEn ? 'Mute/Unmute (M)' : 'Silenciar/Ativar som (M)'}" aria-label="${muted ? (isEn ? 'Unmute' : 'Ativar som') : (isEn ? 'Mute' : 'Silenciar')}" aria-pressed="${muted ? 'true' : 'false'}">${muted ? '🔇' : '🔊'}</button>
          </div>
          <div class="ap-shortcuts-hint">
            ${isEn ? 'Shortcuts: K Play/Pause · J/L Prev/Next · M Mute · Tap any line to jump' : 'Atalhos: K Play/Pausa · J/L Anterior/Próximo · M Mudo · Toque em uma fala para saltar'}
          </div>
        </div>
      `;
    },

    mount(turns = []) {
      this.unmount();
      this._turns = Array.isArray(turns) ? turns.slice() : [];
      this._currentIdx = 0;
      this._playing = false;
      this._rate = this._loadRate();
      this._syncDOM();

      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        this._keyListener = (e) => {
          if (_isEditableTarget(e.target)) return;
          if (!document.getElementById('dial-audio-player')) return;
          if (e.metaKey || e.ctrlKey || e.altKey) return;

          const key = String(e.key || '').toLowerCase();
          if (key === 'k') {
            e.preventDefault();
            this.togglePlay();
          } else if (key === 'j') {
            e.preventDefault();
            this.prev();
          } else if (key === 'l') {
            e.preventDefault();
            this.next();
          } else if (key === 'm') {
            e.preventDefault();
            this.toggleMute();
          }
        };
        document.addEventListener('keydown', this._keyListener);
      }
    },

    _cancelSpeech() {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    },

    _syncDOM() {
      if (typeof document === 'undefined') return;
      const total = this._turns.length;
      const counter = document.getElementById('ap-counter');
      if (counter) {
        counter.textContent = total ? `${this._currentIdx + 1} / ${total}` : '0 / 0';
      }

      const fill = document.getElementById('ap-fill');
      if (fill) {
        fill.style.width = total ? `${Math.round(((this._currentIdx + 1) / total) * 100)}%` : '0%';
      }

      const playBtn = document.getElementById('ap-btn-play');
      if (playBtn) {
        playBtn.textContent = this._playing ? '⏸' : '▶';
        playBtn.setAttribute('aria-pressed', this._playing ? 'true' : 'false');
        if (this._playing) playBtn.classList.add('is-playing');
        else playBtn.classList.remove('is-playing');
      }

      const muteBtn = document.getElementById('ap-btn-mute');
      if (muteBtn) {
        muteBtn.textContent = this._muted ? '🔇' : '🔊';
        muteBtn.setAttribute('aria-pressed', this._muted ? 'true' : 'false');
      }

      document.querySelectorAll('#dial-audio-player .ap-speed-btn').forEach(btn => {
        const sp = parseFloat(btn.dataset.rate);
        const ativo = Math.abs(this._rate - sp) < 0.06;
        if (ativo) btn.classList.add('ativo');
        else btn.classList.remove('ativo');
        btn.setAttribute('aria-pressed', ativo ? 'true' : 'false');
      });

      document.querySelectorAll('.dialogo-turno[data-turno-idx]').forEach(el => {
        const idx = parseInt(el.dataset.turnoIdx, 10);
        if (idx === this._currentIdx && (this._playing || el.dataset.active === 'true' || this._currentIdx > 0)) {
          el.classList.add('dial-turno-speaking');
          el.setAttribute('data-active', 'true');
          el.setAttribute('aria-current', 'step');
        } else if (idx !== this._currentIdx) {
          el.classList.remove('dial-turno-speaking');
          el.removeAttribute('data-active');
          el.removeAttribute('aria-current');
        }
      });
    },

    playTurn(idx, autoAdvance = true) {
      if (!this._turns.length) return false;
      const safeIdx = Math.max(0, Math.min(this._turns.length - 1, Number(idx) || 0));
      this._currentIdx = safeIdx;
      this._playing = true;
      const token = ++this._sessionToken;

      this._cancelSpeech();
      this._syncDOM();

      if (typeof document !== 'undefined') {
        const activeEl = document.querySelector(`.dialogo-turno[data-turno-idx="${safeIdx}"]`);
        if (activeEl) {
          activeEl.classList.add('dial-turno-speaking');
          activeEl.setAttribute('data-active', 'true');
          activeEl.setAttribute('aria-current', 'step');
          if (typeof activeEl.scrollIntoView === 'function') {
            try { activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
          }
        }
      }

      if (this._muted) return true;

      const turn = this._turns[safeIdx];
      const text = turn ? String(turn.text || '').trim() : '';
      if (!text) return true;

      if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        try {
          const u = new SpeechSynthesisUtterance(text);
          const voice = (typeof VoiceEngine !== 'undefined' && typeof VoiceEngine.getSelectedVoice === 'function')
            ? VoiceEngine.getSelectedVoice()
            : null;
          u.lang = voice?.lang || 'en-US';
          if (voice) u.voice = voice;
          u.rate = Math.max(0.5, Math.min(2.0, this._rate));

          u.onend = () => {
            if (token !== this._sessionToken || !this._playing) return;
            if (autoAdvance && this._currentIdx + 1 < this._turns.length) {
              this.playTurn(this._currentIdx + 1, true);
            } else {
              this.pause();
            }
          };
          u.onerror = () => {
            if (token === this._sessionToken) this.pause();
          };
          window.speechSynthesis.speak(u);
        } catch (_) {}
      }
      return true;
    },

    togglePlay() {
      if (this._playing) {
        this.pause();
        return false;
      }
      return this.playTurn(this._currentIdx, true);
    },

    pause() {
      this._sessionToken++;
      this._playing = false;
      this._cancelSpeech();
      this._syncDOM();
    },

    stop() {
      this._sessionToken++;
      this._playing = false;
      this._currentIdx = 0;
      this._cancelSpeech();
      if (typeof document !== 'undefined') {
        document.querySelectorAll('.dialogo-turno[data-turno-idx]').forEach(el => {
          el.classList.remove('dial-turno-speaking');
          el.removeAttribute('data-active');
          el.removeAttribute('aria-current');
        });
      }
      this._syncDOM();
    },

    next() {
      if (!this._turns.length) return false;
      const target = Math.min(this._turns.length - 1, this._currentIdx + 1);
      if (this._playing) return this.playTurn(target, true);
      this._currentIdx = target;
      this._syncDOM();
      return true;
    },

    prev() {
      if (!this._turns.length) return false;
      const target = Math.max(0, this._currentIdx - 1);
      if (this._playing) return this.playTurn(target, true);
      this._currentIdx = target;
      this._syncDOM();
      return true;
    },

    setRate(rate) {
      const r = Number(rate);
      if (!Number.isFinite(r) || r < 0.5 || r > 2.0) return false;
      this._rate = r;
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem('en_audio_speed', String(r));
      } catch (_) {}
      if (typeof App !== 'undefined' && typeof App.atualizarAudioSpeedUI === 'function') {
        App.atualizarAudioSpeedUI();
      }
      this._syncDOM();
      if (this._playing) {
        this.playTurn(this._currentIdx, true);
      }
      return true;
    },

    toggleMute() {
      this._muted = !this._muted;
      if (this._muted) this._cancelSpeech();
      this._syncDOM();
      return this._muted;
    },

    unmount() {
      this.stop();
      if (this._keyListener && typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('keydown', this._keyListener);
      }
      this._keyListener = null;
      this._turns = [];
    }
  };

  return {
    classifyVoice,
    filterVoices,
    VoiceSelector,
    DialoguePlayer,
    _escape
  };
});
