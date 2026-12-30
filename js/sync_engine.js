// =============================================================================
// js/sync_engine.js — Sync Local-First Opt-In com Merge Determinístico (v3-E3)
// API pública única: window.SyncEngine (e module.exports)
// Segredos (en_byok_key, en_byok_config, en_sync_token) NUNCA entram no snapshot!
// =============================================================================

const SyncEngine = {
  CONFIG_KEY: 'en_sync_config',
  TOKEN_KEY: 'en_sync_token',
  LAST_SYNC_KEY: 'en_sync_last_at',
  GIST_FILENAME: 'english-autentico-backup.json',
  FORBIDDEN_KEYS: new Set(['en_byok_key', 'en_byok_config', 'en_sync_token']),

  _ls() {
    try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (_) { return null; }
  },
  _ss() {
    try { return typeof sessionStorage !== 'undefined' ? sessionStorage : null; } catch (_) { return null; }
  },
  _parseJSON(raw, fallback) {
    if (!raw) return fallback;
    try { return JSON.parse(raw); } catch (_) { return fallback; }
  },
  _esc(s) {
    if (typeof Sanitize !== 'undefined' && typeof Sanitize.escapeHtml === 'function') {
      return Sanitize.escapeHtml(String(s == null ? '' : s));
    }
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },

  // ── 1. Snapshot limpo (sem chaves/tokens) ─────────────────
  collectSnapshot() {
    const ls = this._ls();
    if (!ls) return { versao: 4, data: new Date().toISOString(), progresso: {}, flashcards: {}, diario: {} };

    const get = (k, fb = null) => (this.FORBIDDEN_KEYS.has(k) ? fb : ls.getItem(k));
    const snap = {
      versao: 4,
      data: new Date().toISOString(),
      progresso: this._parseJSON(get('en_progress'), {}),
      flashcards: this._parseJSON(get('en_flashcards'), {}),
      diario: this._parseJSON(get('en_diario'), {}),
      quiz_historico: this._parseJSON(get('en_quiz_history'), []),
      storie_lidas: this._parseJSON(get('en_stories_read'), []),
      dialogues_completed: this._parseJSON(get('en_dialogues_completed'), []),
      quiz_erros: this._parseJSON(get('en_quiz_erros'), []),
      canzoni_custom: this._parseJSON(get('en_songs_custom'), []),
      dialoghi_custom: this._parseJSON(get('en_dialogues_custom'), []),
      storie_custom: this._parseJSON(get('en_stories_custom'), []),
      imitazioni_custom: this._parseJSON(get('en_pronunciation_custom'), []),
      vocab_custom: this._parseJSON(get('en_vocab_custom'), []),
      canzoni_ocultas: this._parseJSON(get('en_songs_hidden'), []),
      onboarding: get('en_onboarding_done'),
      tema: get('en_tema'),
      idioma: get('en_language') || 'pt',
      audio_speed: get('en_audio_speed') || '0.85'
    };
    return snap;
  },

  // ── 2. Merge determinístico e idempotente ─────────────────
  _unionPrimitives(a, b) {
    const arrA = Array.isArray(a) ? a : [];
    const arrB = Array.isArray(b) ? b : [];
    return [...new Set([...arrA, ...arrB])];
  },

  _unionById(a, b) {
    const out = [];
    const seen = new Set();
    for (const item of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) {
      if (!item || typeof item !== 'object') continue;
      const key = item.id != null ? String(item.id) : JSON.stringify(item);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  },

  _mergeCard(a, b) {
    if (!a) return b;
    if (!b) return a;
    const tA = Number(a.lastReview || 0);
    const tB = Number(b.lastReview || 0);
    const winner = tB > tA ? b : (tA > tB ? a : ((Number(b.reps || 0) > Number(a.reps || 0)) ? b : a));
    const histMap = new Map();
    for (const h of [...(Array.isArray(a.history) ? a.history : []), ...(Array.isArray(b.history) ? b.history : [])]) {
      if (h && h.timestamp != null) histMap.set(String(h.timestamp), h);
    }
    const mergedHistory = [...histMap.values()]
      .sort((x, y) => Number(x.timestamp || 0) - Number(y.timestamp || 0))
      .slice(-5);
    return Object.assign({}, winner, { history: mergedHistory });
  },

  mergeStates(localSnap, remoteSnap) {
    const a = localSnap && typeof localSnap === 'object' ? localSnap : {};
    const b = remoteSnap && typeof remoteSnap === 'object' ? remoteSnap : {};

    // Progresso
    const pA = a.progresso && typeof a.progresso === 'object' ? a.progresso : {};
    const pB = b.progresso && typeof b.progresso === 'object' ? b.progresso : {};
    const lastA = Number(pA.ultimo_estudo || 0);
    const lastB = Number(pB.ultimo_estudo || 0);
    const newerP = lastB >= lastA ? pB : pA;
    const olderStart = [pA.data_inicio, pB.data_inicio].filter(x => Number.isFinite(Number(x)) && Number(x) > 0);
    const progresso = Object.assign({}, pA, pB, newerP, {
      xp: Math.max(Number(pA.xp || 0), Number(pB.xp || 0)),
      nivel: Math.max(Number(pA.nivel || 1), Number(pB.nivel || 1)),
      streak: Math.max(Number(pA.streak || 0), Number(pB.streak || 0)),
      ultimo_estudo: Math.max(lastA, lastB) || undefined,
      data_inicio: olderStart.length ? Math.min(...olderStart.map(Number)) : (pA.data_inicio || pB.data_inicio),
      templos_desbloqueados: this._unionPrimitives(pA.templos_desbloqueados, pB.templos_desbloqueados),
      templos_completos: this._unionPrimitives(pA.templos_completos, pB.templos_completos),
      grammatica_completadas: this._unionPrimitives(pA.grammatica_completadas, pB.grammatica_completadas),
      conquistas: this._unionPrimitives(pA.conquistas, pB.conquistas),
      favoritos: this._unionPrimitives(pA.favoritos, pB.favoritos)
    });

    // Flashcards (carta-a-carta, mais recente vence; empate → maior reps)
    const fcA = a.flashcards && typeof a.flashcards === 'object' ? a.flashcards : {};
    const fcB = b.flashcards && typeof b.flashcards === 'object' ? b.flashcards : {};
    const flashcards = {};
    for (const id of new Set([...Object.keys(fcA), ...Object.keys(fcB)])) {
      flashcards[id] = this._mergeCard(fcA[id], fcB[id]);
    }

    // Diário (Math.max por data YYYY-MM-DD)
    const dA = a.diario && typeof a.diario === 'object' ? a.diario : {};
    const dB = b.diario && typeof b.diario === 'object' ? b.diario : {};
    const diario = {};
    for (const day of new Set([...Object.keys(dA), ...Object.keys(dB)])) {
      const eA = typeof dA[day] === 'number' ? { cards: dA[day], xp: 0 } : (dA[day] || { cards: 0, xp: 0 });
      const eB = typeof dB[day] === 'number' ? { cards: dB[day], xp: 0 } : (dB[day] || { cards: 0, xp: 0 });
      diario[day] = {
        cards: Math.max(Number(eA.cards || 0), Number(eB.cards || 0)),
        xp: Math.max(Number(eA.xp || 0), Number(eB.xp || 0))
      };
    }

    return {
      versao: 4,
      data: new Date().toISOString(),
      progresso,
      flashcards,
      diario,
      quiz_historico: this._unionById(a.quiz_historico, b.quiz_historico),
      storie_lidas: this._unionPrimitives(a.storie_lidas, b.storie_lidas),
      dialogues_completed: this._unionPrimitives(a.dialogues_completed, b.dialogues_completed),
      quiz_erros: this._unionById(a.quiz_erros, b.quiz_erros),
      canzoni_custom: this._unionById(a.canzoni_custom, b.canzoni_custom),
      dialoghi_custom: this._unionById(a.dialoghi_custom, b.dialoghi_custom),
      storie_custom: this._unionById(a.storie_custom, b.storie_custom),
      imitazioni_custom: this._unionById(a.imitazioni_custom, b.imitazioni_custom),
      vocab_custom: this._unionById(a.vocab_custom, b.vocab_custom),
      canzoni_ocultas: this._unionPrimitives(a.canzoni_ocultas, b.canzoni_ocultas),
      onboarding: a.onboarding || b.onboarding || null,
      tema: a.tema || b.tema || null,
      idioma: a.idioma || b.idioma || 'pt',
      audio_speed: a.audio_speed || b.audio_speed || '0.85'
    };
  },

  applyMergedSnapshot(merged) {
    const ls = this._ls();
    if (!ls || !merged || typeof merged !== 'object') return false;
    try {
      if (merged.progresso) ls.setItem('en_progress', JSON.stringify(merged.progresso));
      if (merged.flashcards) ls.setItem('en_flashcards', JSON.stringify(merged.flashcards));
      if (merged.diario) ls.setItem('en_diario', JSON.stringify(merged.diario));
      if (merged.quiz_historico) ls.setItem('en_quiz_history', JSON.stringify(merged.quiz_historico));
      if (merged.storie_lidas) ls.setItem('en_stories_read', JSON.stringify(merged.storie_lidas));
      if (merged.dialogues_completed) ls.setItem('en_dialogues_completed', JSON.stringify(merged.dialogues_completed));
      if (merged.quiz_erros) ls.setItem('en_quiz_erros', JSON.stringify(merged.quiz_erros));
      if (merged.canzoni_custom) ls.setItem('en_songs_custom', JSON.stringify(merged.canzoni_custom));
      if (merged.dialoghi_custom) ls.setItem('en_dialogues_custom', JSON.stringify(merged.dialoghi_custom));
      if (merged.storie_custom) ls.setItem('en_stories_custom', JSON.stringify(merged.storie_custom));
      if (merged.imitazioni_custom) ls.setItem('en_pronunciation_custom', JSON.stringify(merged.imitazioni_custom));
      if (merged.vocab_custom) ls.setItem('en_vocab_custom', JSON.stringify(merged.vocab_custom));
      if (merged.canzoni_ocultas) ls.setItem('en_songs_hidden', JSON.stringify(merged.canzoni_ocultas));
      if (merged.onboarding) ls.setItem('en_onboarding_done', String(merged.onboarding));
      ls.setItem(this.LAST_SYNC_KEY, new Date().toISOString());
      return true;
    } catch (_) {
      return false;
    }
  },

  // ── 3. Código de Transferência Rápida (100% offline) ──────
  _utf8ToB64(str) {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin);
  },

  _b64ToUtf8(b64) {
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  },

  encodeTransferCode(snap) {
    const clean = snap || this.collectSnapshot();
    const json = JSON.stringify(clean);
    return `EA3:${this._utf8ToB64(json)}`;
  },

  importTransferCode(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed.startsWith('EA3:')) {
      return { ok: false, error: 'Código inválido (deve começar com EA3:).' };
    }
    try {
      const json = this._b64ToUtf8(trimmed.slice(4));
      const remote = JSON.parse(json);
      if (!remote || typeof remote !== 'object' || !remote.progresso) {
        return { ok: false, error: 'Conteúdo do código incompleto.' };
      }
      const merged = this.mergeStates(this.collectSnapshot(), remote);
      this.applyMergedSnapshot(merged);
      return {
        ok: true,
        merged,
        cardsCount: Object.keys(merged.flashcards || {}).length,
        xp: merged.progresso.xp || 0
      };
    } catch (_) {
      return { ok: false, error: 'Não foi possível ler este código.' };
    }
  },

  // ── 4. GitHub Gist Privado (Opt-In, zero backend próprio) ─
  getGistConfig() {
    const ls = this._ls();
    const cfg = ls ? this._parseJSON(ls.getItem(this.CONFIG_KEY), {}) : {};
    return {
      gistId: String(cfg.gistId || '').trim(),
      persistToken: cfg.persistToken === true
    };
  },

  getToken() {
    const ss = this._ss();
    const ls = this._ls();
    try {
      return (ss && ss.getItem(this.TOKEN_KEY)) || (ls && ls.getItem(this.TOKEN_KEY)) || '';
    } catch (_) {
      return '';
    }
  },

  saveGistConfig({ gistId, token, persistToken } = {}) {
    const ls = this._ls();
    const ss = this._ss();
    const cleanId = String(gistId || '').trim();
    const shouldPersist = persistToken === true;
    const effToken = (typeof token === 'string' && token.trim()) ? token.trim() : this.getToken();

    if (ls) {
      try { ls.setItem(this.CONFIG_KEY, JSON.stringify({ gistId: cleanId, persistToken: shouldPersist })); } catch (_) {}
    }
    if (ss) { try { ss.removeItem(this.TOKEN_KEY); } catch (_) {} }
    if (ls) { try { ls.removeItem(this.TOKEN_KEY); } catch (_) {} }
    if (effToken) {
      const target = shouldPersist ? ls : ss;
      if (target) { try { target.setItem(this.TOKEN_KEY, effToken); } catch (_) {} }
    }
    return { gistId: cleanId, persistToken: shouldPersist, hasToken: Boolean(effToken) };
  },

  clearGistConfig() {
    const ls = this._ls();
    const ss = this._ss();
    if (ss) { try { ss.removeItem(this.TOKEN_KEY); } catch (_) {} }
    if (ls) {
      try {
        ls.removeItem(this.TOKEN_KEY);
        ls.removeItem(this.CONFIG_KEY);
      } catch (_) {}
    }
    return true;
  },

  async syncWithGist(opts = {}) {
    const token = this.getToken();
    if (!token) return { ok: false, reason: 'no_token' };
    const fetchFn = opts.fetchFn || (typeof fetch === 'function' ? fetch : null);
    if (!fetchFn) return { ok: false, reason: 'no_fetch' };

    const cfg = this.getGistConfig();
    const headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    try {
      let gistId = cfg.gistId;
      let remoteSnap = null;

      if (gistId) {
        const getRes = await fetchFn(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, { method: 'GET', headers });
        if (!getRes || !getRes.ok) return { ok: false, reason: `get_http_${getRes ? getRes.status : 'err'}` };
        const gistData = await getRes.json();
        const fileObj = gistData && gistData.files && gistData.files[this.GIST_FILENAME];
        if (fileObj && fileObj.content) {
          remoteSnap = this._parseJSON(fileObj.content, null);
        }
      }

      const merged = this.mergeStates(this.collectSnapshot(), remoteSnap || {});
      this.applyMergedSnapshot(merged);

      const body = JSON.stringify({
        description: 'English Autentico PWA — Backup/Sync Local-First (sem chaves)',
        public: false,
        files: {
          [this.GIST_FILENAME]: { content: JSON.stringify(merged) }
        }
      });

      const writeRes = gistId
        ? await fetchFn(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, { method: 'PATCH', headers, body })
        : await fetchFn('https://api.github.com/gists', { method: 'POST', headers, body });

      if (!writeRes || !writeRes.ok) return { ok: false, reason: `write_http_${writeRes ? writeRes.status : 'err'}` };
      const saved = await writeRes.json();
      if (!gistId && saved && saved.id) {
        gistId = String(saved.id);
        this.saveGistConfig({ gistId, persistToken: cfg.persistToken });
      }
      return { ok: true, gistId, merged };
    } catch (_) {
      return { ok: false, reason: 'network_error' };
    }
  },

  // ── 5. Alerta Preventivo iOS Safari ───────────────────────
  shouldShowIOSBackupBanner() {
    if (typeof navigator === 'undefined') return false;
    const ua = String(navigator.userAgent || '');
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
    if (!isIOS) return false;
    const ls = this._ls();
    const last = ls ? (ls.getItem(this.LAST_SYNC_KEY) || ls.getItem('en_ultimo_aviso_backup')) : null;
    if (!last) return true;
    const ts = Date.parse(last);
    return !Number.isFinite(ts) || (Date.now() - ts) > 3 * 86400000;
  },

  // ── 6. UI Card em #sec-profile ────────────────────────────
  renderProfileCard() {
    const ls = this._ls();
    const last = ls ? ls.getItem(this.LAST_SYNC_KEY) : null;
    const lastLabel = last ? new Date(last).toLocaleString('pt-BR') : 'Nunca sincronizado';
    const cfg = this.getGistConfig();
    const hasToken = Boolean(this.getToken());
    const iosAlert = this.shouldShowIOSBackupBanner()
      ? `<div class="sync-ios-banner">🛡️ <strong>Aviso iPhone/Safari:</strong> navegadores iOS podem limpar dados locais após dias sem uso. Gere seu código de backup ou ative o Gist privado abaixo!</div>`
      : '';

    return `
      <div class="profile-card profilo-card sync-card" id="sync-profile-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.3rem;">
          <div class="profile-card-title profilo-card-titulo" style="margin:0;">🔄 Sincronização &amp; Merge Local-First</div>
          <span class="byok-status-pill ${hasToken ? 'ativa' : ''}">${hasToken ? 'Gist conectado' : 'Offline / Manual'}</span>
        </div>
        <div class="sync-meta-row">
          <span>Último merge/sync: <strong>${this._esc(lastLabel)}</strong></span>
          <span>🔒 Chaves BYOK nunca são sincronizadas</span>
        </div>
        ${iosAlert}
        <p class="byok-desc">Alterne entre celular e PC sem sobrescrever seu progresso FSRS: importe/mescle backups JSON automaticamente, copie um código rápido entre aparelhos ou conecte um <strong>GitHub Gist privado</strong> opcional.</p>

        <div class="byok-actions-row">
          <button type="button" class="btn-primario" id="btn-sync-gen-code" onclick="SyncEngine.handleGenerateCodeUI()">📤 Gerar Código de Transferência</button>
          <button type="button" class="btn-secondario" id="btn-sync-merge-code" onclick="SyncEngine.handleImportCodeUI()">📥 Mesclar Código</button>
        </div>
        <textarea id="sync-code-box" class="sync-code-area" placeholder="O código EA3:... aparecerá aqui (ou cole um código de outro aparelho para mesclar)..."></textarea>
        <div id="sync-ui-feedback" class="byok-feedback" role="status" aria-live="polite" style="margin-top:0.35rem;"></div>

        <details class="byok-details" style="margin-top:0.65rem;">
          <summary><span>☁️ Sincronização automática via GitHub Gist privado (opt-in)</span><span aria-hidden="true">▾</span></summary>
          <div class="byok-form">
            <div>
              <label class="byok-field-label" for="sync-gist-id">Gist ID (opcional — vazio cria um privado automaticamente)</label>
              <input type="text" id="sync-gist-id" class="byok-input" value="${this._esc(cfg.gistId)}" placeholder="ex.: a1b2c3d4e5...">
            </div>
            <div>
              <label class="byok-field-label" for="sync-gist-token">Token GitHub (apenas escopo gist)</label>
              <input type="password" id="sync-gist-token" class="byok-input" autocomplete="off" placeholder="${hasToken ? '•••••••• (já configurado)' : 'ghp_... ou github_pat_...'}">
            </div>
            <label class="byok-checkbox-row">
              <input type="checkbox" id="sync-persist-token" ${cfg.persistToken ? 'checked' : ''}>
              <span>Manter token salvo neste navegador (localStorage). Desmarcado = apenas nesta aba (sessionStorage).</span>
            </label>
            <div class="byok-actions-row" style="margin-bottom:0;">
              <button type="button" class="btn-primario" onclick="SyncEngine.handleSaveAndSyncGistUI()">🔄 Salvar &amp; Sincronizar</button>
              <button type="button" class="btn-secondario" onclick="SyncEngine.handleClearGistUI()">🗑️ Limpar Token</button>
            </div>
          </div>
        </details>
      </div>`;
  },

  handleGenerateCodeUI() {
    const box = document.getElementById('sync-code-box');
    const fb = document.getElementById('sync-ui-feedback');
    const code = this.encodeTransferCode();
    if (box) { box.value = code; box.select?.(); }
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    if (fb) { fb.className = 'byok-feedback ok'; fb.textContent = '✅ Código EA3 gerado! Cole no outro aparelho e toque em "Mesclar Código".'; }
  },

  handleImportCodeUI() {
    const box = document.getElementById('sync-code-box');
    const fb = document.getElementById('sync-ui-feedback');
    const res = this.importTransferCode(box ? box.value : '');
    if (!res.ok) {
      if (fb) { fb.className = 'byok-feedback warn'; fb.textContent = `⚠️ ${res.error}`; }
      return;
    }
    if (fb) { fb.className = 'byok-feedback ok'; fb.textContent = `✅ Merge concluído! ${res.cardsCount} cards FSRS · ${res.xp} XP preservados.`; }
    if (typeof Profile !== 'undefined' && typeof Profile.render === 'function') {
      setTimeout(() => Profile.render(), 900);
    }
  },

  async handleSaveAndSyncGistUI() {
    const idEl = document.getElementById('sync-gist-id');
    const tokEl = document.getElementById('sync-gist-token');
    const perEl = document.getElementById('sync-persist-token');
    const fb = document.getElementById('sync-ui-feedback');
    this.saveGistConfig({
      gistId: idEl ? idEl.value : '',
      token: tokEl ? tokEl.value : '',
      persistToken: perEl ? perEl.checked : false
    });
    if (tokEl) tokEl.value = '';
    if (fb) { fb.className = 'byok-feedback'; fb.textContent = '⏳ Sincronizando com Gist privado...'; }
    const res = await this.syncWithGist();
    if (res.ok) {
      if (idEl && res.gistId) idEl.value = res.gistId;
      if (fb) { fb.className = 'byok-feedback ok'; fb.textContent = `✅ Sincronizado com Gist privado (${res.gistId.slice(0, 8)}...)!`; }
    } else if (fb) {
      fb.className = 'byok-feedback warn';
      fb.textContent = `⚠️ Falha ao sincronizar (${res.reason}). Seus dados locais continuam intactos.`;
    }
  },

  handleClearGistUI() {
    this.clearGistConfig();
    const idEl = document.getElementById('sync-gist-id');
    const tokEl = document.getElementById('sync-gist-token');
    const perEl = document.getElementById('sync-persist-token');
    const fb = document.getElementById('sync-ui-feedback');
    if (idEl) idEl.value = '';
    if (tokEl) tokEl.value = '';
    if (perEl) perEl.checked = false;
    if (fb) { fb.className = 'byok-feedback ok'; fb.textContent = '🧹 Token e configuração Gist removidos localmente.'; }
  }
};

if (typeof window !== 'undefined') window.SyncEngine = SyncEngine;
if (typeof module !== 'undefined' && module.exports) module.exports = SyncEngine;
