// =============================================================================
// js/content_importer.js — Importação Fluida Direta (Artigo, .srt/.vtt, Anki)
// Etapa v3-E4 | 100% offline, sanitizado, compatível com Stories & Vocab
// =============================================================================

const ContentImporter = {
  _tab: 'texto',

  _stripHtml(str) {
    return String(str == null ? '' : str)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[<>]/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#039;|&apos;/gi, "'")
      .replace(/\s+/g, ' ')
      .trim();
  },

  _esc(str) {
    if (typeof Sanitize !== 'undefined' && typeof Sanitize.escapeHtml === 'function') {
      return Sanitize.escapeHtml(String(str == null ? '' : str));
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },

  _estimateCoverage(text) {
    const tokens = (typeof TextNormalizer !== 'undefined' && typeof TextNormalizer.tokenize === 'function')
      ? TextNormalizer.tokenize(text)
      : (String(text || '').match(/[A-Za-z']+/g) || []);
    const tempoMin = Math.max(1, Math.round(tokens.length / 130));
    if (typeof CoverageMeter !== 'undefined' && typeof CoverageMeter.calculate === 'function') {
      const known = (typeof CoverageMeter.getUserKnownLemmas === 'function')
        ? CoverageMeter.getUserKnownLemmas()
        : new Set();
      const cov = CoverageMeter.calculate(tokens, known);
      return { ...cov, tempoMin, totalTokens: tokens.length };
    }
    return { coveragePct: 0, unlockKeys: [], tempoMin, totalTokens: tokens.length };
  },

  // ── 1. Parser de Artigo / Texto Livre ─────────────────────
  parsePlainArticle(rawText, opts = {}) {
    const cleanRaw = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!cleanRaw) return null;

    const paragraphs = cleanRaw
      .split(/\n{2,}/)
      .map(p => this._stripHtml(p))
      .filter(Boolean);

    if (!paragraphs.length) return null;

    const id = `stor_imp_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const nivel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(opts.nivel) ? opts.nivel : 'B1';
    const titulo = this._stripHtml(opts.titulo || paragraphs[0].slice(0, 48)).slice(0, 90) || 'Imported Article';
    const autor = this._stripHtml(opts.autor || 'Importado pelo Usuário').slice(0, 60);
    const fullText = paragraphs.join(' ');
    const cov = this._estimateCoverage(fullText);

    return {
      id,
      titulo,
      titulo_pt: titulo,
      nivel,
      icone: '📄',
      autor,
      tema: 'imported article',
      descricao: `Imported reading (${cov.totalTokens} words, ~${cov.tempoMin} min).`,
      descricao_pt: `Leitura importada (${cov.totalTokens} palavras, ~${cov.tempoMin} min).`,
      xp_recompensa: 60,
      _custom: true,
      testo: paragraphs.slice(0, 60).map((en, idx) => ({
        id: `${id}_p${idx + 1}`,
        ingles: en,
        english: en,
        portugues: '',
        vocabulario: []
      }))
    };
  },

  // ── 2. Parser de Legendas .srt / .vtt ─────────────────────
  parseSubtitles(rawSub, opts = {}) {
    const lines = String(rawSub || '')
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n');

    const speechLines = [];
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (/^WEBVTT/i.test(line)) continue;
      if (/^(NOTE|STYLE|REGION)\b/i.test(line)) continue;
      if (/^\d+$/.test(line)) continue;
      if (line.includes('-->')) continue;
      if (/^\d{1,2}:\d{2}(:\d{2})?[.,]\d{3}/.test(line)) continue;

      const cleaned = this._stripHtml(line.replace(/\{\\[^}]*\}/g, ''));
      if (cleaned) speechLines.push(cleaned);
    }

    if (!speechLines.length) return null;

    // Agrupa ~4 falas em parágrafos fluidos para leitura agradável
    const groupSize = Math.max(1, Number(opts.groupSize) || 4);
    const paragraphs = [];
    for (let i = 0; i < speechLines.length; i += groupSize) {
      paragraphs.push(speechLines.slice(i, i + groupSize).join(' '));
    }

    const story = this.parsePlainArticle(paragraphs.join('\n\n'), {
      titulo: opts.titulo || 'Imported Subtitles',
      nivel: opts.nivel || 'B1',
      autor: opts.autor || 'Legenda Importada'
    });
    if (!story) return null;
    story.icone = '🎬';
    story.tema = 'imported video';
    story.descricao_pt = `Legenda importada (${speechLines.length} falas, ${story.testo.length} blocos).`;
    return story;
  },

  // ── 3. Parser Anki .tsv / .txt (Cloze + HTML limpo) ───────
  parseAnkiTsv(rawTsv, opts = {}) {
    const lines = String(rawTsv || '')
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n');

    const categoria = this._stripHtml(opts.categoria || 'anki').slice(0, 40) || 'anki';
    const cards = [];
    const seen = new Set();

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const sep = line.includes('\t') ? '\t' : (line.includes(';') ? ';' : null);
      if (!sep) continue;
      const cols = line.split(sep);
      if (cols.length < 2) continue;

      const frontRaw = String(cols[0] || '').replace(/\{\{c\d+::([^}:]+)(?:::[^}]*)?\}\}/gi, '$1');
      const backRaw = String(cols[1] || '').replace(/\{\{c\d+::([^}:]+)(?:::[^}]*)?\}\}/gi, '$1');
      const front = this._stripHtml(frontRaw).slice(0, 140);
      const back = this._stripHtml(backRaw).slice(0, 200);
      const exemplo = cols[2] ? this._stripHtml(cols[2]).slice(0, 240) : '';
      if (!front || !back) continue;

      const normKey = front.toLowerCase();
      if (seen.has(normKey)) continue;
      seen.add(normKey);

      cards.push({
        id: `anki_${Date.now()}_${cards.length}`,
        ingles: front,
        english: front,
        portugues: back,
        exemplo,
        exemplo_pt: '',
        categoria,
        dificuldade: 'medio',
        audio_ipa: '',
        _custom: true
      });
    }
    return cards;
  },

  // ── Persistência Aditiva ──────────────────────────────────
  saveStoryToLocal(story) {
    if (!story) return false;
    try {
      const list = JSON.parse(localStorage.getItem('en_stories_custom') || '[]');
      list.unshift(story);
      localStorage.setItem('en_stories_custom', JSON.stringify(list));
      return true;
    } catch (_) {
      return false;
    }
  },

  saveCardsToLocal(cards) {
    if (!Array.isArray(cards) || !cards.length) return 0;
    try {
      const exist = JSON.parse(localStorage.getItem('en_vocab_custom') || '[]');
      const seen = new Set(exist.map(w => String(w.ingles || w.english || '').toLowerCase()));
      const added = cards.filter(c => !seen.has(String(c.ingles || '').toLowerCase()));
      if (added.length) {
        localStorage.setItem('en_vocab_custom', JSON.stringify([...added, ...exist]));
      }
      return added.length;
    } catch (_) {
      return 0;
    }
  },

  // ── UI Modal 3 Abas ───────────────────────────────────────
  openModal(tab = 'texto') {
    if (typeof document === 'undefined') return;
    this._tab = ['texto', 'srt', 'anki'].includes(tab) ? tab : 'texto';
    let host = document.getElementById('content-importer-modal');
    if (!host) {
      host = document.createElement('div');
      host.id = 'content-importer-modal';
      host.className = 'byok-modal-overlay';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      host.addEventListener('click', (e) => { if (e.target === host) host.remove(); });
      document.body.appendChild(host);
    }
    this._renderModal(host);
  },

  _renderModal(host) {
    const t = this._tab;
    const isStory = t === 'texto' || t === 'srt';
    const placeholder = t === 'srt'
      ? '1\n00:00:01,000 --> 00:00:04,000\nHello everyone, welcome back!\n\n2\n00:00:04,500 --> 00:00:08,000\nToday we talk about habits.'
      : (t === 'anki'
          ? 'schedule\tagenda\tI checked my schedule.\nborrow\tpegar emprestado\tCan I borrow a pen?'
          : 'Cole aqui qualquer artigo, notícia ou capítulo em inglês (parágrafos separados por linha em branco)...');

    host.innerHTML = `
      <div class="byok-modal-box">
        <div class="byok-modal-header">
          <div>
            <h2 class="byok-modal-title">📥 Importar Conteúdo Direto (Offline)</h2>
            <div style="font-size:0.78rem;color:var(--cor-pietra);margin-top:0.15rem;">Sem precisar de prompt ou JSON — tudo é limpo e salvo localmente no seu aparelho.</div>
          </div>
          <button type="button" class="byok-modal-close" aria-label="Fechar importador" onclick="document.getElementById('content-importer-modal')?.remove()">×</button>
        </div>

        <div class="ci-tabs" role="tablist">
          <button type="button" class="ci-tab-btn ${t === 'texto' ? 'ativa' : ''}" onclick="ContentImporter.openModal('texto')">📄 Artigo / Texto</button>
          <button type="button" class="ci-tab-btn ${t === 'srt' ? 'ativa' : ''}" onclick="ContentImporter.openModal('srt')">🎬 Legenda .srt/.vtt</button>
          <button type="button" class="ci-tab-btn ${t === 'anki' ? 'ativa' : ''}" onclick="ContentImporter.openModal('anki')">🃏 Anki .tsv/.txt</button>
        </div>

        <div class="ci-file-row">
          ${isStory ? `
            <input type="text" id="ci-title" class="byok-input" style="flex:2;min-width:160px;" placeholder="Título da leitura">
            <select id="ci-level" class="byok-select" style="flex:0 0 88px;">
              ${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(lv => `<option value="${lv}" ${lv === 'B1' ? 'selected' : ''}>${lv}</option>`).join('')}
            </select>
          ` : `
            <input type="text" id="ci-category" class="byok-input" style="flex:1;" value="anki" placeholder="Nome da categoria/deck (ex.: anki)">
          `}
        </div>

        <div class="ci-file-row">
          <span>Ou carregue um arquivo local:</span>
          <input type="file" id="ci-file-input" accept="${t === 'srt' ? '.srt,.vtt,.txt' : (t === 'anki' ? '.tsv,.txt,.csv' : '.txt,.md')}" onchange="ContentImporter.handleFileLoad(event)">
        </div>

        <textarea id="ci-input" class="byok-textarea" style="min-height:150px;" placeholder="${placeholder}" oninput="ContentImporter.updatePreview()"></textarea>

        <div id="ci-preview" class="ci-preview-box">Cole ou carregue um conteúdo acima para ver a prévia instantânea.</div>

        <div class="byok-actions-row" style="margin-bottom:0;">
          <button type="button" class="btn-primario" id="btn-ci-import" onclick="ContentImporter.handleConfirmImport()">✅ Importar agora</button>
          <button type="button" class="btn-secondario" onclick="document.getElementById('content-importer-modal')?.remove()">Cancelar</button>
        </div>
        <div id="ci-feedback" class="byok-feedback" role="status" aria-live="polite" style="margin-top:0.45rem;"></div>
      </div>
    `;
  },

  handleFileLoad(event) {
    const file = event?.target?.files?.[0];
    if (!file || typeof FileReader === 'undefined') return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const inp = document.getElementById('ci-input');
      const tit = document.getElementById('ci-title');
      if (inp) inp.value = String(e.target.result || '');
      if (tit && !tit.value.trim()) tit.value = file.name.replace(/\.[^.]+$/, '');
      this.updatePreview();
    };
    reader.readAsText(file);
  },

  updatePreview() {
    const inp = document.getElementById('ci-input');
    const prev = document.getElementById('ci-preview');
    if (!inp || !prev) return;
    const raw = inp.value;
    if (!raw.trim()) {
      prev.textContent = 'Cole ou carregue um conteúdo acima para ver a prévia instantânea.';
      return;
    }
    if (this._tab === 'anki') {
      const cards = this.parseAnkiTsv(raw);
      prev.innerHTML = cards.length
        ? `🃏 <strong>${cards.length}</strong> card(s) pronto(s) para importar (ex.: <em>${this._esc(cards[0].ingles)}</em> → <em>${this._esc(cards[0].portugues)}</em>).`
        : '⚠️ Nenhum par encontrado. Separe frente e verso com Tab ou ponto e vírgula (;).';
      return;
    }
    const obj = this._tab === 'srt' ? this.parseSubtitles(raw) : this.parsePlainArticle(raw);
    if (!obj) {
      prev.textContent = '⚠️ Não foi possível extrair texto válido.';
      return;
    }
    const fullText = obj.testo.map(p => p.ingles).join(' ');
    const cov = this._estimateCoverage(fullText);
    prev.innerHTML = `📚 <strong>${obj.testo.length}</strong> parágrafo(s) · <strong>${cov.totalTokens}</strong> palavras (~${cov.tempoMin} min) · Cobertura estimada: <strong>${cov.coveragePct}%</strong>`;
  },

  async handleConfirmImport() {
    const inp = document.getElementById('ci-input');
    const fb = document.getElementById('ci-feedback');
    const raw = inp ? inp.value : '';

    if (this._tab === 'anki') {
      const catEl = document.getElementById('ci-category');
      const cards = this.parseAnkiTsv(raw, { categoria: catEl ? catEl.value : 'anki' });
      const added = this.saveCardsToLocal(cards);
      if (added > 0) {
        if (fb) { fb.className = 'byok-feedback ok'; fb.textContent = `✅ ${added} card(s) importado(s) para Vocabulário Custom!`; }
        if (typeof App !== 'undefined' && typeof App.notificar === 'function') App.notificar(`✅ ${added} cards importados!`, 'sucesso');
      } else if (fb) {
        fb.className = 'byok-feedback warn';
        fb.textContent = '⚠️ Nenhum card novo encontrado (verifique separador Tab / ;).';
      }
      return;
    }

    const titEl = document.getElementById('ci-title');
    const lvEl = document.getElementById('ci-level');
    const opts = {
      titulo: titEl ? titEl.value : '',
      nivel: lvEl ? lvEl.value : 'B1'
    };
    const story = this._tab === 'srt' ? this.parseSubtitles(raw, opts) : this.parsePlainArticle(raw, opts);
    if (!story) {
      if (fb) { fb.className = 'byok-feedback warn'; fb.textContent = '⚠️ Cole um texto ou legenda válida antes de importar.'; }
      return;
    }
    this.saveStoryToLocal(story);
    if (fb) { fb.className = 'byok-feedback ok'; fb.textContent = `✅ "${story.titulo}" salvo em Leituras!`; }
    if (typeof Stories !== 'undefined' && typeof Stories.renderSelector === 'function') {
      try { await Stories.renderSelector(); } catch (_) {}
    }
  }
};

if (typeof window !== 'undefined') window.ContentImporter = ContentImporter;
if (typeof module !== 'undefined' && module.exports) module.exports = ContentImporter;
