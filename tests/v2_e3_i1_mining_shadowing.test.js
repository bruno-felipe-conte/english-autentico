// ============================================================
// tests/v2_e3_i1_mining_shadowing.test.js
// Testes unitários para Onda v2-E3:
// Ponte i+1 (Laufer 95%), Sentence Mining em 1 toque & Shadowing 2.0
// ============================================================

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

const store = new Map();
global.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear()
};
global.window = global;
const elements = {};
global.document = {
  getElementById: (id) => {
    if (!elements[id]) elements[id] = { id, innerHTML: '', textContent: '', style: {}, classList: { add: () => {}, remove: () => {}, toggle: () => {} } };
    return elements[id];
  },
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {}
};
global.I18n = { idioma: 'pt', t: (k) => k };
global.App = {
  estado: {
    progresso: { palavras_conhecidas: ['hello', 'the', 'is', 'a', 'day'], total_palavras: 0 },
    vocabCache: [],
    flashcardData: {}
  },
  salvarProgresso: () => {},
  salvarFlashcards: () => {},
  atualizarStats: () => {},
  notificar: () => {}
};

delete require.cache[require.resolve('../js/coverage_meter.js')];
require('../js/coverage_meter.js');

delete require.cache[require.resolve('../js/stories/renderer.js')];
const StoriesRenderer = require('../js/stories/renderer.js');

delete require.cache[require.resolve('../js/stories/translator.js')];
const StoriesTranslator = require('../js/stories/translator.js');

describe('📖 v2-E3: Biblioteca i+1 & Ordenação CEFR', () => {
  it('_cefrRank ordena corretamente A1 -> A2 -> B1 -> B2 -> C1 -> C2', () => {
    const niveis = ['C1', 'B2', 'A2', 'C2', 'B1', 'A1'];
    const sorted = [...niveis].sort((a, b) => StoriesRenderer._cefrRank(a) - StoriesRenderer._cefrRank(b));
    assert.deepEqual(sorted, ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  });

  it('_analisarCoberturaHistoria calcula coveragePct, unlockKeys e tempoMin (string e array real)', () => {
    const sample = {
      id: 'st_test',
      nivel: 'A1',
      testo: 'Hello the day is bright and wonderful. Hello bright morning.'
    };
    const res = StoriesRenderer._analisarCoberturaHistoria(sample, new Set(['hello', 'the', 'day', 'is']));
    assert.ok(res.coveragePct > 0 && res.coveragePct <= 100);
    assert.ok(res.tempoMin >= 1);
    assert.ok(Array.isArray(res.unlockKeys) && res.unlockKeys.length > 0);

    const realStories = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'stories.json'), 'utf8')).storie;
    const realRes = StoriesRenderer._analisarCoberturaHistoria(realStories[0], new Set(['the', 'is', 'in', 'a', 'and', 'i']));
    assert.ok(realRes.totalTokens > 20, 'Deve extrair tokens reais do array s.testo');
    assert.ok(realRes.coveragePct > 0, 'Cobertura real deve ser > 0%');
    assert.equal(realRes.unlockKeys.length, 5, 'Deve retornar 5 palavras-chave');
  });
});

describe('✨ v2-E3: Sentence Mining em 1 toque', () => {
  it('mineSentence salva palavra com frase de contexto (_mined: true) no localStorage e flashcardData', () => {
    store.clear();
    global.App.estado.vocabCache = [];
    global.App.estado.flashcardData = {};

    const ok = StoriesTranslator.mineSentence({
      word: 'neighbour',
      translation: 'vizinho',
      sentence: 'The new neighbour brought warm bread yesterday.',
      ipa: '/ˈneɪ.bər/',
      source: 'story'
    });
    assert.equal(ok, true);
    const saved = JSON.parse(store.get('en_vocab_custom') || '[]');
    assert.equal(saved.length, 1);
    assert.equal(saved[0].exemplo, 'The new neighbour brought warm bread yesterday.');
    assert.equal(saved[0]._mined, true);
    assert.equal(saved[0].audio_ipa, '/ˈneɪ.bər/');
    assert.ok(Object.keys(global.App.estado.flashcardData).length === 1);

    // Idempotência: salvar de novo não duplica
    const dup = StoriesTranslator.mineSentence({ word: 'neighbour', translation: 'vizinho' });
    assert.equal(dup, false);
  });
});

describe('🗣️ v2-E3: Shadowing 2.0 (Navegação, Feedback Gentil & Wave)', () => {
  const pronSrc = fs.readFileSync(path.join(ROOT, 'js', 'pronunciation.js'), 'utf8');
  const engCss = fs.readFileSync(path.join(ROOT, 'css', 'english.css'), 'utf8');

  it('expõe prev(), botões Anterior/Próxima no HUD e feedback âmbar não-punitivo', () => {
    assert.ok(pronSrc.includes('prev()'), 'Pronunciation deve ter método prev()');
    assert.ok(pronSrc.includes('Pronunciation.prev()'), 'HUD deve ter botão Anterior');
    assert.ok(pronSrc.includes('Pronunciation.next()'), 'HUD deve ter botão Próxima');
    assert.ok(pronSrc.includes('#C88A1E'), 'Feedback deve usar âmbar gentil em vez de vermelho punitivo');
    assert.ok(pronSrc.includes('aria-hidden="true"'), '#dojo-wave deve ser acessível/aria-hidden');
    assert.ok(engCss.includes('.dojo-soundwave.active'), 'CSS deve exibir soundwave apenas quando ativa');
  });
});
