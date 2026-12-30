// =============================================================================
// tests/v4_e1_ui_primitives.test.js
// Suíte unitária & de integração da Onda v4-E1 (UIPrimitives & Motion Easings)
// =============================================================================

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const UIPrimitives = require('../js/ui_primitives.js');
globalThis.UIPrimitives = UIPrimitives;
const CoverageMeter = require('../js/coverage_meter.js');

describe('v4-E1: Circular Progress', () => {
  it('renderiza role="progressbar", clamp seguro e tons de Laufer', () => {
    const high = UIPrimitives.renderCircularProgress({ value: 120, max: 100, size: 44, strokeWidth: 4 });
    assert.match(high, /role="progressbar"/);
    assert.match(high, /aria-valuenow="100"/);
    assert.match(high, /data-state="complete"/);
    assert.match(high, /ui-cp-green/);

    const mid = UIPrimitives.renderCircularProgress({ value: 85, max: 100 });
    assert.match(mid, /ui-cp-yellow/);
    assert.match(mid, /data-state="progressing"/);

    const low = UIPrimitives.renderCircularProgress({ value: -10, max: 100 });
    assert.match(low, /aria-valuenow="0"/);
    assert.match(low, /ui-cp-red/);
  });

  it('escapa label, sublabel e ariaLabel contra XSS', () => {
    const html = UIPrimitives.renderCircularProgress({
      value: 50,
      label: '<img src=x onerror=alert(1)>',
      sublabel: '<b>test</b>',
      ariaLabel: '" onclick="evil()'
    });
    assert.equal(html.includes('<img'), false);
    assert.equal(html.includes('<b>'), false);
    assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.match(html, /&quot; onclick=&quot;evil\(\)/);
  });
});

describe('v4-E1: Annotation Text & Correction Diff', () => {
  it('usa <mark> para underline/circle/box e <s> para strike com path determinístico', () => {
    const u1 = UIPrimitives.renderAnnotation('hello', { type: 'underline', color: 'accent' });
    const u2 = UIPrimitives.renderAnnotation('hello', { type: 'underline', color: 'accent' });
    assert.equal(u1, u2, 'Path SVG deve ser determinístico');
    assert.match(u1, /^<mark class="ui-annot ui-annot-underline ui-annot-accent">/);
    assert.match(u1, /ui-annot-svg/);

    const circle = UIPrimitives.renderAnnotation('must', { type: 'circle', color: 'gold' });
    assert.match(circle, /^<mark class="ui-annot ui-annot-circle ui-annot-gold">/);

    const box = UIPrimitives.renderAnnotation('never', { type: 'box', color: 'accent' });
    assert.match(box, /^<mark class="ui-annot ui-annot-box ui-annot-accent">/);

    const strike = UIPrimitives.renderAnnotation('dont', { type: 'strike', color: 'danger' });
    assert.match(strike, /^<s class="ui-annot ui-annot-strike ui-annot-danger">/);
  });

  it('sanitiza XSS em renderAnnotation e renderCorrectionDiff', () => {
    const diff = UIPrimitives.renderCorrectionDiff('<script>x()</script>', "don't");
    assert.equal(diff.includes('<script>'), false);
    assert.match(diff, /&lt;script&gt;x\(\)&lt;\/script&gt;/);
    assert.match(diff, /don&#039;t/);
    assert.match(diff, /ui-annot-diff/);
    assert.match(diff, /ui-annot-arrow/);
  });
});

describe('v4-E1: Toggle Tooltip Positioning & Lifecycle', () => {
  it('faz auto-flip para baixo perto do topo e clamp horizontal em mobile 390px', () => {
    const topPos = UIPrimitives.ToggleTooltip.computePosition(
      { top: 18, bottom: 40, left: 4, width: 48, height: 22 },
      { width: 280, height: 150 },
      { width: 390, height: 844 },
      10,
      10
    );
    assert.equal(topPos.placement, 'bottom');
    assert.ok(topPos.left >= 10);
    assert.ok(topPos.left + 280 <= 380);
    assert.ok(topPos.top >= 10);
    assert.ok(topPos.arrowLeft >= 18 && topPos.arrowLeft <= 262);

    const bottomPos = UIPrimitives.ToggleTooltip.computePosition(
      { top: 760, bottom: 785, left: 330, width: 50, height: 25 },
      { width: 280, height: 150 },
      { width: 390, height: 844 },
      10,
      10
    );
    assert.equal(bottomPos.placement, 'top');
    assert.ok(bottomPos.left + 280 <= 380);
    assert.ok(bottomPos.top + 150 <= 834);
  });

  it('abre, alterna (toggle), fecha por Escape, clique fora e dispara onSave com escape XSS', () => {
    const listeners = {};
    const makeEl = (tag) => {
      const attrs = {};
      const classes = new Set();
      return {
        tagName: tag.toUpperCase(),
        style: { setProperty() {} },
        dataset: {},
        innerHTML: '',
        textContent: '',
        disabled: false,
        offsetWidth: 260,
        offsetHeight: 150,
        focused: false,
        classList: {
          add: (...c) => c.forEach(x => classes.add(x)),
          remove: (...c) => c.forEach(x => classes.delete(x)),
          contains: (c) => classes.has(c)
        },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: (k) => attrs[k] ?? null,
        getBoundingClientRect: () => ({ top: 300, bottom: 324, left: 100, width: 60, height: 24 }),
        contains: (t) => t === makeEl,
        focus() { this.focused = true; },
        addEventListener: () => {},
        querySelector: () => null
      };
    };

    const popEl = makeEl('div');
    let savedPayload = null;
    const speakBtn = makeEl('button');
    const saveBtn = makeEl('button');
    const closeBtn = makeEl('button');
    const tradEl = makeEl('div');
    saveBtn.addEventListener = (ev, fn) => { if (ev === 'click') saveBtn._onclick = fn; };
    closeBtn.addEventListener = (ev, fn) => { if (ev === 'click') closeBtn._onclick = fn; };
    speakBtn.addEventListener = (ev, fn) => { if (ev === 'click') speakBtn._onclick = fn; };
    popEl.querySelector = (sel) => {
      if (sel === '.ui-tt-close') return closeBtn;
      if (sel === '.ui-tt-btn-speak') return speakBtn;
      if (sel === '.ui-tt-btn-save') return saveBtn;
      if (sel === '#ui-tt-trad-val') return tradEl;
      return null;
    };
    popEl.contains = (t) => t === popEl;

    const prevDoc = global.document;
    const prevWin = global.window;
    global.document = {
      documentElement: { clientWidth: 390, clientHeight: 844 },
      body: { appendChild: () => {} },
      getElementById: (id) => (id === 'ui-toggle-tooltip' ? popEl : null),
      createElement: () => popEl,
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
      removeEventListener: (ev, fn) => { if (listeners[ev] === fn) delete listeners[ev]; }
    };
    global.window = { innerWidth: 390, innerHeight: 844, addEventListener: () => {}, removeEventListener: () => {} };

    try {
      const anchor = makeEl('span');
      anchor.contains = (t) => t === anchor;

      const opened = UIPrimitives.ToggleTooltip.open(anchor, {
        word: '<evil>hello',
        translation: 'olá',
        onSave: (p) => { savedPayload = p; return true; }
      });
      assert.equal(opened, true);
      assert.equal(anchor.getAttribute('aria-expanded'), 'true');
      assert.equal(popEl.classList.contains('is-open'), true);
      assert.equal(popEl.innerHTML.includes('<evil>'), false);
      assert.match(popEl.innerHTML, /&lt;evil&gt;hello/);

      // Clicar em salvar
      saveBtn._onclick({ stopPropagation() {} });
      assert.ok(savedPayload && savedPayload.word === '<evil>hello');
      assert.equal(saveBtn.disabled, true);

      // Fechar por Escape restaura foco e aria-expanded
      listeners.keydown({ key: 'Escape', preventDefault() {} });
      assert.equal(popEl.classList.contains('is-open'), false);
      assert.equal(anchor.getAttribute('aria-expanded'), 'false');
      assert.equal(anchor.focused, true);

      // Reabrir e testar toggle no mesmo anchor
      assert.equal(UIPrimitives.ToggleTooltip.open(anchor, { word: 'hi' }), true);
      assert.equal(UIPrimitives.ToggleTooltip.open(anchor, { word: 'hi' }), false);
      assert.equal(popEl.classList.contains('is-open'), false);

      // Reabrir e fechar por clique fora
      assert.equal(UIPrimitives.ToggleTooltip.open(anchor, { word: 'bye' }), true);
      listeners.pointerdown({ target: makeEl('div') });
      assert.equal(popEl.classList.contains('is-open'), false);
    } finally {
      global.document = prevDoc;
      global.window = prevWin;
    }
  });
});

describe('v4-E1: Integrações e Tokens', () => {
  it('CoverageMeter integra Circular Progress e botões acessíveis nas Chaves de Desbloqueio', () => {
    const badgeHtml = CoverageMeter.renderBadgeHTML({ coveragePct: 91.5, lauferGap: 3.5, badgeColor: 'yellow' });
    assert.match(badgeHtml, /badge-cobertura-amarela/);
    assert.match(badgeHtml, /91\.5% de Cobertura/);
    assert.match(badgeHtml, /Lacuna Laufer: -3\.5%/);
    assert.match(badgeHtml, /role="progressbar"/);

    const keysHtml = CoverageMeter.renderUnlockKeysHTML([{ lemma: '<b>whisper</b>', count: 3, impactPct: 4.1 }]);
    assert.match(keysHtml, /<button type="button" class="unlock-chip"/);
    assert.equal(keysHtml.includes('<b>whisper</b>'), false);
    assert.match(keysHtml, /&lt;b&gt;whisper&lt;\/b&gt;/);
  });

  it('css/variables.css expõe tokens --ease-* e css/ui_primitives.css respeita prefers-reduced-motion', () => {
    const vars = fs.readFileSync(path.join(ROOT, 'css/variables.css'), 'utf8');
    assert.match(vars, /--ease-out-expo:/);
    assert.match(vars, /--ease-out-back:/);
    assert.match(vars, /--ease-in-out-quart:/);
    assert.match(vars, /--ease-spring-snappy:/);

    const primCss = fs.readFileSync(path.join(ROOT, 'css/ui_primitives.css'), 'utf8');
    assert.match(primCss, /prefers-reduced-motion:\s*reduce/);
    assert.match(primCss, /body\.dark-mode/);
  });

  it('StoriesTranslator registra listener Escape e aria-expanded em _openWordModal', () => {
    const src = fs.readFileSync(path.join(ROOT, 'js/stories/translator.js'), 'utf8');
    assert.match(src, /this\._escListener\s*=\s*\(e\)\s*=>/);
    assert.match(src, /document\.addEventListener\('keydown',\s*this\._escListener\)/);
    assert.match(src, /aria-expanded/);
  });

  it('index.html e js/quiz.js garantem #quiz-feedback para renderizar Correction Diff no Modo Sem Rede', () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.match(html, /id="quiz-feedback"/);
    const quizSrc = fs.readFileSync(path.join(ROOT, 'js/quiz.js'), 'utf8');
    assert.match(quizSrc, /feedback\.id\s*=\s*'quiz-feedback'/);
    assert.match(quizSrc, /renderCorrectionDiff/);
  });
});
