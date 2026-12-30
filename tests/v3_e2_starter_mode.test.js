// =============================================================================
// tests/v3_e2_starter_mode.test.js — Testes v3-E2 (Modo Primeiros Passos)
// =============================================================================
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function makeStorage() {
  const s = {};
  return {
    getItem(k) { return Object.prototype.hasOwnProperty.call(s, k) ? s[k] : null; },
    setItem(k, v) { s[k] = String(v); },
    removeItem(k) { delete s[k]; },
    clear() { for (const k of Object.keys(s)) delete s[k]; }
  };
}

const slotMock = { innerHTML: '' };
const classes = new Set();
global.window = global;
global.localStorage = makeStorage();
global.document = {
  getElementById: (id) => (id === 'today-hero-slot' ? slotMock : null),
  body: {
    dataset: {},
    classList: {
      toggle: (cls, force) => {
        if (force === true) classes.add(cls);
        else if (force === false) classes.delete(cls);
        else if (classes.has(cls)) classes.delete(cls);
        else classes.add(cls);
      },
      contains: (cls) => classes.has(cls)
    }
  },
  addEventListener: () => {}
};
global.I18n = { idioma: 'pt', t: (k) => k };
global.App = {
  estado: { progresso: { perfil_lente: 'iniciante', templos_desbloqueados: [1] }, templosData: {}, flashcardData: {} },
  salvarProgresso: () => {},
  atualizarStats: () => {},
  notificar: () => {},
  navegar: () => {},
  speak: () => {}
};

delete require.cache[require.resolve('../js/habit_engine.js')];
const HabitEngine = require('../js/habit_engine.js');

describe('🌱 v3-E2: Modo Primeiros Passos (14 dias sem jargão) vs. Modo Completo', () => {
  beforeEach(() => {
    global.localStorage.clear();
    classes.clear();
    slotMock.innerHTML = '';
    global.App.estado.progresso = { perfil_lente: 'iniciante', templos_desbloqueados: [1] };
  });

  it('ativa starter-mode por padrão para iniciante e oculta jargões técnicos no Hero', () => {
    assert.equal(HabitEngine.isStarterMode(), true);
    HabitEngine.renderTodayHero();
    assert.equal(classes.has('starter-mode'), true);
    for (const jargon of ['FSRS-5', 'Laufer', 'Abbott', 'i+1', 'BYOK', 'CEFR']) {
      assert.ok(!slotMock.innerHTML.includes(jargon), `Hero iniciante não deve exibir jargão: ${jargon}`);
    }
    assert.ok(slotMock.innerHTML.includes('Primeiros Passos · Dia 1 de 14'));
    assert.ok(slotMock.innerHTML.includes('Ver todos os 76 templos e módulos'));
  });

  it('setStarterMode(false) alterna instantaneamente para Modo Completo sem trancar conteúdo', () => {
    HabitEngine.setStarterMode(false);
    assert.equal(HabitEngine.isStarterMode(), false);
    assert.equal(classes.has('starter-mode'), false);
    assert.ok(slotMock.innerHTML.includes('FSRS-5'), 'Modo Completo exibe metadados completos');
    assert.ok(slotMock.innerHTML.includes('btn-toggle-starter-mode'));
  });

  it('possui trilha guiada de 5+ dias com 3 palavras e frase fácil', () => {
    assert.ok(HabitEngine.STARTER_DAYS.length >= 5);
    for (const d of HabitEngine.STARTER_DAYS) {
      assert.equal(d.words.length, 3);
      assert.ok(d.sentence && d.sentence.answer && d.sentence.options.includes(d.sentence.answer));
    }
    const css = fs.readFileSync(path.join(ROOT, 'css', 'habit_engine.css'), 'utf8');
    assert.ok(css.includes('body.starter-mode #banner-diagnostico-cefr'));
    assert.ok(css.includes('body.starter-mode #temples-grid'));
  });
});
