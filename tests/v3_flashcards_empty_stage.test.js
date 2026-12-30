// =============================================================================
// tests/v3_flashcards_empty_stage.test.js — Palco vazio & alinhamento Flashcards
// =============================================================================
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function makeEl(id) {
  const classes = new Set();
  return {
    id,
    style: { display: '' },
    textContent: '',
    innerHTML: '',
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      toggle: (c, f) => {
        if (f === true) classes.add(c);
        else if (f === false) classes.delete(c);
        else if (classes.has(c)) classes.delete(c);
        else classes.add(c);
      },
      contains: (c) => classes.has(c)
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    setAttribute: () => {},
    focus: () => {}
  };
}

let els = {};
global.window = global;
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = {
  getElementById: (id) => els[id] || null,
  querySelector: (sel) => {
    if (sel === '#sec-flashcards .fc-toolbelt') return els['toolbelt'] || null;
    if (sel === '#sec-flashcards .fc-studio-stage') return els['stage'] || null;
    return null;
  },
  querySelectorAll: () => [],
  createElement: () => ({ className: '', style: { cssText: '' }, remove: () => {} }),
  body: { appendChild: () => {} },
  addEventListener: () => {}
};
global.I18n = { idioma: 'pt', t: (k) => k };
global.App = {
  estado: { flashcardData: {}, templosData: {}, vocabCache: [], progresso: { templos_desbloqueados: [1] } },
  notificar: () => {},
  ehFavorito: () => false
};

delete require.cache[require.resolve('../js/flashcards.js')];
const Flashcards = require('../js/flashcards.js');

describe('🃏 Flashcards: Troca de Palco Limpa Pós-Sessão & Alinhamento de Topo', () => {
  beforeEach(() => {
    els = {
      'flashcard': makeEl('flashcard'),
      'flashcard-deck-stack': makeEl('flashcard-deck-stack'),
      'toolbelt': makeEl('toolbelt'),
      'stage': makeEl('stage'),
      'card-actions': makeEl('card-actions'),
      'flashcard-vazio': makeEl('flashcard-vazio'),
      'flashcard-resumo': makeEl('flashcard-resumo'),
      'card-info': makeEl('card-info')
    };
  });

  it('mostrarVazio() oculta #flashcard-deck-stack e .fc-toolbelt e ativa fc-stage-finished', () => {
    Flashcards.sessaoStats = { again: 0, hard: 0, good: 5, easy: 0, novas: [], xp: 50, streak: 5 };
    Flashcards.mostrarVazio();
    assert.equal(els['flashcard'].style.display, 'none');
    assert.equal(els['flashcard-deck-stack'].style.display, 'none');
    assert.equal(els['toolbelt'].style.display, 'none');
    assert.equal(els['stage'].classList.contains('fc-stage-finished'), true);
  });

  it('mostrarCarta() restaura #flashcard-deck-stack e .fc-toolbelt e remove fc-stage-finished', () => {
    els['flashcard-deck-stack'].style.display = 'none';
    els['toolbelt'].style.display = 'none';
    els['stage'].classList.add('fc-stage-finished');

    Flashcards.cartasDisponiveis = [{ id: 'w1', ingles: 'hello', portugues: 'olá', categoria: 'saudacao' }];
    Flashcards.indiceAtual = 0;
    Flashcards.mostrarCarta();

    assert.equal(els['flashcard'].style.display, '');
    assert.equal(els['flashcard-deck-stack'].style.display, '');
    assert.equal(els['toolbelt'].style.display, '');
    assert.equal(els['stage'].classList.contains('fc-stage-finished'), false);
    assert.equal(els['flashcard-resumo'].style.display, 'none');
    assert.equal(els['flashcard-vazio'].style.display, 'none');
  });

  it('CSS e HTML garantem alinhamento de topo e botões Anki/IA em linha', () => {
    const css = fs.readFileSync(path.join(ROOT, 'css', 'english.css'), 'utf8');
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.ok(css.includes('.fc-studio-stage.fc-stage-finished'));
    assert.ok(css.includes('.fc-import-actions'));
    assert.ok(html.includes('class="fc-import-actions"'));
    const selectBlock = css.match(/\.fc-studio-sidebar\s+\.card-selecao-templo\s+select\s*\{[^}]+\}/);
    assert.ok(selectBlock && selectBlock[0].includes('var(--fonte-titulo)'), "Select de templos deve usar var(--fonte-titulo)");
  });
});
