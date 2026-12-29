// ============================================================
// tests/v2_e4_editorial_nma.test.js
// Testes unitários para Onda v2-E4:
// EditorialCraft (View Transitions + Modo Foco), NMA Step Scrubber,
// Títulos A1 em PT & Unificação Tipográfica (zero 'Cinzel')
// ============================================================

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function createMockDoc({ reduced = false, withVT = true } = {}) {
  const classes = new Set();
  const doc = {
    body: {
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        contains: (c) => classes.has(c),
        toggle: (c, f) => {
          const next = typeof f === 'boolean' ? f : !classes.has(c);
          if (next) classes.add(c); else classes.delete(c);
          return next;
        }
      },
      appendChild: () => {}
    },
    getElementById: () => null,
    createElement: () => ({ id: '', className: '', innerHTML: '', setAttribute: () => {} }),
    addEventListener: () => {}
  };
  if (withVT) {
    doc.startViewTransition = (cb) => {
      doc._vtCalls = (doc._vtCalls || 0) + 1;
      cb();
    };
  }
  global.document = doc;
  global.window = {
    matchMedia: () => ({ matches: reduced })
  };
  return doc;
}

describe('🎨 v2-E4: EditorialCraft (View Transitions & Modo Foco)', () => {
  it('transition usa startViewTransition quando disponível e sem reduced-motion', () => {
    const doc = createMockDoc({ reduced: false, withVT: true });
    delete require.cache[require.resolve('../js/editorial_craft.js')];
    const EditorialCraft = require('../js/editorial_craft.js');

    let ran = false;
    EditorialCraft.transition(() => { ran = true; });
    assert.equal(ran, true);
    assert.equal(doc._vtCalls, 1);
  });

  it('transition faz fallback síncrono sob prefers-reduced-motion: reduce', () => {
    const doc = createMockDoc({ reduced: true, withVT: true });
    delete require.cache[require.resolve('../js/editorial_craft.js')];
    const EditorialCraft = require('../js/editorial_craft.js');

    let ran = false;
    EditorialCraft.transition(() => { ran = true; });
    assert.equal(ran, true);
    assert.equal(doc._vtCalls || 0, 0);
  });

  it('toggleFocusMode e exitFocusMode alternam body.focus-mode corretamente', () => {
    createMockDoc();
    delete require.cache[require.resolve('../js/editorial_craft.js')];
    const EditorialCraft = require('../js/editorial_craft.js');

    assert.equal(EditorialCraft.isFocusMode(), false);
    assert.equal(EditorialCraft.toggleFocusMode(true), true);
    assert.equal(EditorialCraft.isFocusMode(), true);
    assert.equal(EditorialCraft.exitFocusMode(), false);
    assert.equal(EditorialCraft.isFocusMode(), false);
  });
});

describe('📚 v2-E4: NMA Step Scrubber, Títulos PT & Unificação Tipográfica', () => {
  const grammarSrc = fs.readFileSync(path.join(ROOT, 'js', 'grammar.js'), 'utf8');
  const compCss = fs.readFileSync(path.join(ROOT, 'css', 'components.css'), 'utf8');

  it('js/grammar.js possui GRAMMAR_PT_TITLES, badge Comece aqui, .nma-scrubber e parser de tabela Markdown', () => {
    assert.ok(grammarSrc.includes('GRAMMAR_PT_TITLES'), 'Deve definir traduções A1 PT');
    assert.ok(grammarSrc.includes('Comece aqui'), 'Deve destacar 1ª lição pendente');
    assert.ok(grammarSrc.includes('nma-scrubber'), 'Deve renderizar step scrubber NMA');
    assert.ok(grammarSrc.includes('_renderTabelaVisual'), 'Deve converter tabelas Markdown |---| em <table> HTML');
    assert.ok(grammarSrc.includes('EditorialCraft.toggleFocusMode'), 'Deve integrar botão Modo Foco');
  });

  it('css/components.css não possui mais fonte Cinzel hardcoded (B-09 fechado)', () => {
    assert.ok(!/['"]Cinzel['"]/.test(compCss), "css/components.css ainda contém 'Cinzel' hardcoded");
  });
});
