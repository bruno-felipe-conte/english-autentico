// ============================================================
// tests/v2_e2_habit_fsrs.test.js
// Testes unitários para Onda v2-E2:
// HabitEngine (3 Lentes, B=MAP + Se–Então, Anti-Avalanche,
// Streak Compassivo, Competência Real) + Upgrade FSRS-5
// ============================================================

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

// Ambiente mock mínimo antes de carregar módulos
const store = new Map();
global.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear()
};
global.window = global;
global.document = {
  body: { dataset: {} },
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {}
};
global.I18n = { idioma: 'pt', t: (k) => k };
global.App = {
  estado: {
    progresso: {
      xp: 120,
      nivel: 1,
      streak: 5,
      meta_diaria: 100,
      templos_desbloqueados: [1]
    },
    templosData: {
      1: {
        nivel: 'A1',
        palavras: [
          { id: 't1_001', ingles: 'hello' },
          { id: 't1_002', ingles: 'thanks' }
        ]
      }
    },
    flashcardData: {}
  },
  salvarProgresso: () => {},
  atualizarStats: () => {},
  notificar: () => {},
  navegar: () => {}
};

delete require.cache[require.resolve('../js/flashcards.js')];
require('../js/flashcards.js');
const FSRS = global.FSRS;

delete require.cache[require.resolve('../js/habit_engine.js')];
const HabitEngine = require('../js/habit_engine.js');

describe('🧠 v2-E2: Upgrade FSRS-5 & Same-Day Reviews', () => {
  it('expõe FSRS version 5.0 com 19 pesos (incluindo w17 e w18)', () => {
    assert.equal(FSRS.version, '5.0');
    assert.equal(FSRS.w.length, 19);
    assert.ok(Number.isFinite(FSRS.w[17]) && Number.isFinite(FSRS.w[18]));
  });

  it('sameDayStability é imune a NaN e respeita piso >= 0.1', () => {
    const sGood = FSRS.sameDayStability(2.0, 3);
    const sAgain = FSRS.sameDayStability(2.0, 1);
    const sBad = FSRS.sameDayStability(NaN, 3);
    assert.ok(Number.isFinite(sGood) && sGood >= 0.1);
    assert.ok(Number.isFinite(sAgain) && sAgain >= 0.1);
    assert.ok(Number.isFinite(sBad) && sBad >= 0.1);
    assert.ok(sGood > sAgain, 'Good deve manter estabilidade maior que Again no mesmo dia');
  });

  it('review() aplica branch same-day quando tDays < 1 sem quebrar cards legados', () => {
    const card = {
      state: 'review',
      stability: 3.5,
      difficulty: 5.0,
      reps: 2,
      lapses: 0,
      lastReview: Date.now() - 2 * 3600 * 1000, // 2h atrás
      nextReview: Date.now() - 1000
    };
    const updated = FSRS.review(card, 3);
    assert.ok(Number.isFinite(updated.stability) && updated.stability >= 0.1);
    assert.ok(updated.interval >= 1);
    assert.equal(updated.reps, 3);
    assert.equal(updated.history.length, 1);
  });
});

describe('🌱 v2-E2: HabitEngine (3 Lentes, Plano Se–Então, Anti-Avalanche, Streak & Competência)', () => {
  it('alterna corretamente as 3 lentes sem trancar módulos', () => {
    assert.equal(HabitEngine.setLens('intermediario', { silent: true }), 'intermediario');
    assert.equal(HabitEngine.getLens(), 'intermediario');
    assert.equal(global.document.body.dataset.lens, 'intermediario');
    assert.equal(HabitEngine.setLens('avancado', { silent: true }), 'avancado');
    assert.equal(HabitEngine.getLens(), 'avancado');
    assert.equal(HabitEngine.setLens('invalido', { silent: true }), 'iniciante');
  });

  it('setHabitPlan persiste lente, meta mínima e âncora Se–Então sincronizando en_notif_hora', () => {
    store.clear();
    const res = HabitEngine.setHabitPlan({ lens: 'intermediario', metaMinutos: 2, ancoraId: 'cafe', ancoraHora: '07:45' });
    assert.equal(res.lens, 'intermediario');
    assert.equal(res.metaMinutos, 2);
    assert.equal(res.ancoraHora, '07:45');
    assert.equal(global.App.estado.progresso.meta_diaria, 50);
    assert.equal(store.get('en_notif_hora'), '07:45');
    assert.ok(HabitEngine.formatAncoraPhrase().includes('depois do café'));
  });

  it('classificarFilaAntiAvalanche pausa novas e ordena por retrievability decrescente', () => {
    const agora = Date.now();
    const cards = Array.from({ length: 40 }, (_, i) => ({ id: `c_${i}` }));
    const fd = {};
    cards.forEach((c, i) => {
      // Cartas com maior estabilidade e menor tempo desde revisão = maior retrievability
      fd[c.id] = {
        state: 'review',
        stability: 1 + i,
        difficulty: 5,
        reps: 2,
        lastReview: agora - (40 - i) * 86400000,
        nextReview: agora - 86400000
      };
    });
    const res = HabitEngine.classificarFilaAntiAvalanche(cards, fd, agora, 15);
    assert.equal(res.avalancheAtiva, true);
    assert.equal(res.novasPermitidas, 0);
    assert.equal(res.filaHoje.length, 15);
    assert.equal(res.backlog.length, 25);
    // Primeiro da fila deve ter maior estabilidade/retrievability (c_39)
    assert.equal(res.filaHoje[0].id, 'c_39');
  });

  it('avaliarStreakCompassivo aplica escudo em 1 dia perdido, reparo em >=2 dias e freshStart segunda-feira', () => {
    // 2026-12-28 é segunda-feira
    const rShield = HabitEngine.avaliarStreakCompassivo(
      { streak: 10, streak_shields: 1, ultimo_estudo_data: '2026-12-26' },
      '2026-12-28'
    );
    assert.equal(rShield.status, 'shield_used');
    assert.equal(rShield.shields, 0);
    assert.equal(rShield.streak, 10);
    assert.equal(rShield.freshStart, true);

    const rRepair = HabitEngine.avaliarStreakCompassivo(
      { streak: 7, streak_shields: 0, ultimo_estudo_data: '2026-12-20' },
      '2026-12-28'
    );
    assert.equal(rRepair.status, 'repair_available');
    assert.equal(rRepair.previousStreak, 7);
  });

  it('calcularCompetenciaReal contabiliza memória longa, consolidação e cobertura A1–A2', () => {
    const todayKey = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const metrics = HabitEngine.calcularCompetenciaReal(
      {},
      {
        t1_001: { reps: 5, stability: 30, interval: 30 },
        t1_002: { reps: 3, stability: 10, interval: 10 }
      },
      {
        1: { nivel: 'A1', palavras: [{ id: 't1_001' }, { id: 't1_002' }] }
      },
      { [todayKey]: { cards: 5, xp: 40 } }
    );
    assert.equal(metrics.memoriaLonga21d, 1);
    assert.equal(metrics.emConsolidacao7d, 1);
    assert.equal(metrics.coberturaA2Pct, 100);
    assert.equal(metrics.diasAtivosSemana, 1);
  });
});
