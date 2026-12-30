// =============================================================================
// tests/v4_e3_retention_ui.test.js
// Suíte unitária & de integração da Onda v4-E3 (RetentionUI)
// =============================================================================

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const RetentionUI = require('../js/retention_ui.js');

describe('v4-E3: RetentionUI.SurvivalTimer', () => {
  it('formata segundos com casa decimal fixa e calcula estados de limiar corretamente', () => {
    assert.equal(RetentionUI.SurvivalTimer.formatSeconds(5000), '5.0s');
    assert.equal(RetentionUI.SurvivalTimer.formatSeconds(1950), '1.9s');
    assert.equal(RetentionUI.SurvivalTimer.formatSeconds(1960), '2.0s');
    assert.equal(RetentionUI.SurvivalTimer.formatSeconds(-300), '0.0s');

    assert.equal(RetentionUI.SurvivalTimer.getThresholdState(5000, 5000), 'normal');
    assert.equal(RetentionUI.SurvivalTimer.getThresholdState(2500, 5000), 'warning');
    assert.equal(RetentionUI.SurvivalTimer.getThresholdState(1500, 5000), 'critical');
    assert.equal(RetentionUI.SurvivalTimer.getThresholdState(0, 5000), 'critical');
  });

  it('renderiza badge acessível role="timer" e atualiza elemento corretamente', () => {
    const html = RetentionUI.SurvivalTimer.renderBadgeHTML(5000, 5000);
    assert.match(html, /id="fc-survival-timer-display"/);
    assert.match(html, /role="timer"/);
    assert.match(html, /data-state="normal"/);
    assert.match(html, /5\.0s/);

    const attrs = {};
    const cls = new Set(['ret-timer-normal']);
    const valEl = { textContent: '5.0s' };
    const el = {
      setAttribute: (k, v) => { attrs[k] = v; },
      classList: {
        remove: (...c) => c.forEach(x => cls.delete(x)),
        add: (...c) => c.forEach(x => cls.add(x))
      },
      querySelector: (s) => (s === '.ret-timer-val' ? valEl : null)
    };

    const res = RetentionUI.SurvivalTimer.updateElement(el, 1200, 5000);
    assert.equal(res.state, 'critical');
    assert.equal(res.formatted, '1.2s');
    assert.equal(valEl.textContent, '1.2s');
    assert.equal(attrs['data-state'], 'critical');
    assert.equal(cls.has('ret-timer-critical'), true);
    assert.equal(cls.has('ret-timer-normal'), false);
  });
});

describe('v4-E3: RetentionUI.Confetti', () => {
  it('cria camada aria-hidden com clamp 8..36 partículas e respeita prefers-reduced-motion', () => {
    const prevDoc = global.document;
    const prevWin = global.window;
    const appended = [];

    const makeEl = () => {
      const attrs = {};
      const children = [];
      return {
        className: '',
        children,
        style: { setProperty() {} },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: (k) => attrs[k] ?? null,
        appendChild: (c) => children.push(c),
        remove: () => {}
      };
    };

    global.document = {
      documentElement: { clientWidth: 1280, clientHeight: 800 },
      body: { appendChild: (el) => appended.push(el) },
      createElement: () => makeEl()
    };
    global.window = {
      matchMedia: () => ({ matches: false })
    };

    try {
      assert.equal(RetentionUI.Confetti.burst({ count: 99, durationMs: 400 }), true);
      assert.equal(appended.length, 1);
      assert.equal(appended[0].getAttribute('aria-hidden'), 'true');
      assert.equal(appended[0].children.length, 36);

      assert.equal(RetentionUI.Confetti.burst({ count: 2, durationMs: 400 }), true);
      assert.equal(appended[1].children.length, 8);

      // Com prefers-reduced-motion ativo não deve criar partículas
      global.window.matchMedia = () => ({ matches: true });
      assert.equal(RetentionUI.Confetti.burst({ count: 20 }), false);
      assert.equal(appended.length, 2);
    } finally {
      global.document = prevDoc;
      global.window = prevWin;
    }
  });
});

describe('v4-E3: HeatmapLegend, OfflineTour & Integrações', () => {
  it('renderiza legenda do Heatmap com 5 swatches (l0..l4) em PT e EN', () => {
    const pt = RetentionUI.HeatmapLegend.renderLegendHTML(false);
    assert.match(pt, /Menos/);
    assert.match(pt, /Mais/);
    assert.equal((pt.match(/hm-legend-swatch/g) || []).length, 5);

    const en = RetentionUI.HeatmapLegend.renderLegendHTML(true);
    assert.match(en, /Less/);
    assert.match(en, /More/);
  });

  it('OfflineTour abre modal, avança passos e fecha no Escape salvando en_tour_done', () => {
    const prevDoc = global.document;
    const prevLS = global.localStorage;
    const store = {};
    const listeners = {};
    let appended = null;

    const btnSkip = { addEventListener: () => {} };
    const btnNext = { addEventListener: (ev, fn) => { if (ev === 'click') btnNext._click = fn; } };
    const backdrop = {
      id: '',
      className: '',
      innerHTML: '',
      setAttribute: () => {},
      remove: () => { appended = null; },
      querySelector: (s) => {
        if (s === '[data-tour-action="skip"]') return btnSkip;
        if (s === '[data-tour-action="next"]') return btnNext;
        return null;
      }
    };

    global.localStorage = {
      getItem: (k) => store[k] ?? null,
      setItem: (k, v) => { store[k] = String(v); }
    };
    global.document = {
      body: { appendChild: (el) => { appended = el; } },
      createElement: () => backdrop,
      getElementById: () => appended,
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
      removeEventListener: (ev, fn) => { if (listeners[ev] === fn) delete listeners[ev]; }
    };

    try {
      assert.equal(RetentionUI.OfflineTour.start(true), true);
      assert.ok(appended);
      assert.match(backdrop.innerHTML, /1 \/ 3/);

      btnNext._click();
      assert.match(backdrop.innerHTML, /2 \/ 3/);

      listeners.keydown({ key: 'Escape', preventDefault() {} });
      assert.equal(appended, null);
      assert.equal(store.en_tour_done, '1');
      assert.equal(listeners.keydown, undefined);
    } finally {
      global.document = prevDoc;
      global.localStorage = prevLS;
    }
  });

  it('CSS e integrações nos módulos estão conectados corretamente', () => {
    const css = fs.readFileSync(path.join(ROOT, 'css/retention_ui.css'), 'utf8');
    assert.match(css, /tabular-nums/);
    assert.match(css, /body\.dark-mode/);
    assert.match(css, /prefers-reduced-motion:\s*reduce/);

    const fc = fs.readFileSync(path.join(ROOT, 'js/flashcards.js'), 'utf8');
    assert.match(fc, /RetentionUI\.SurvivalTimer\.renderBadgeHTML/);
    assert.match(fc, /RetentionUI\.SurvivalTimer\.updateElement/);
    assert.match(fc, /RetentionUI\.Confetti\.burst/);

    const diag = fs.readFileSync(path.join(ROOT, 'js/diagnostico.js'), 'utf8');
    assert.match(diag, /RetentionUI\.Confetti\.burst/);

    const hm = fs.readFileSync(path.join(ROOT, 'js/heatmap.js'), 'utf8');
    assert.match(hm, /RetentionUI\.HeatmapLegend\.renderLegendHTML/);
    assert.match(hm, /tabindex="0"/);

    const tour = fs.readFileSync(path.join(ROOT, 'js/tour.js'), 'utf8');
    assert.match(tour, /RetentionUI\.OfflineTour\.start/);

    // Regressão: Survival Mode aponta para #sec-flashcards e não há legenda duplicada do Heatmap
    assert.match(fc, /getElementById\('sec-flashcards'\)/);
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.equal(html.includes('class="heatmap-legend"'), false);
  });
});
