// =============================================================================
// tests/v3_e1_quickwins.test.js — Testes v3-E1 (Quick Wins Pós-MiroFish)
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

global.window = global;
global.localStorage = makeStorage();
global.sessionStorage = makeStorage();
global.document = {
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({ click: () => {}, remove: () => {}, setAttribute: () => {}, addEventListener: () => {} }),
  body: { appendChild: () => {} },
  addEventListener: () => {},
  removeEventListener: () => {}
};
global.I18n = { idioma: 'pt', t: (k) => k };
global.App = {
  estado: { progresso: { templos_desbloqueados: [1] }, templosData: {}, flashcardData: {}, vocabCache: [] },
  notificar: () => {},
  speak: () => {},
  salvarProgresso: () => {},
  atualizarStats: () => {}
};
global.Progressao = { ganhar: () => {}, temploDesbloqueado: () => true };

describe('⚡ v3-E1: Quick Wins Editorial, iOS .ics, Fonética, Roleplay & SRS Avançado', () => {
  beforeEach(() => {
    global.localStorage.clear();
    global.sessionStorage.clear();
  });

  it('RF-16: remove sobras italianas/EN em index.html e grafia britânica em stor_001', () => {
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const stories = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'stories.json'), 'utf8'));
    const stor1 = stories.storie.find(s => s.id === 'stor_001');

    assert.ok(!indexHtml.includes('Seleziona tempio'), 'Seleziona tempio deve ser removido');
    assert.ok(!indexHtml.includes('title="Reverso: PT→IT"'), 'PT→IT deve ser PT→EN');
    assert.ok(!indexHtml.includes('<span>⚙️ Options</span>'), 'Options fixo deve usar data-i18n fc_opcoes');
    assert.ok(indexHtml.includes('data-i18n="fc_selecionar_templo"'));
    assert.ok(!JSON.stringify(stor1).toLowerCase().includes('neighbour'), 'stor_001 deve usar neighbor/neighborhood (en-US)');
    assert.equal(stor1.titulo, 'The New Neighbor');
  });

  it('RF-17: Notificacoes.gerarICS gera RFC 5545 válido e renderiza guia mesmo sem Notification API', () => {
    const notifSrc = fs.readFileSync(path.join(ROOT, 'js', 'notificacoes.js'), 'utf8');
    const profileSrc = fs.readFileSync(path.join(ROOT, 'js', 'profile.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    const Notificacoes = new Function(`${notifSrc}\nreturn Notificacoes;`)();
    const ics = Notificacoes.gerarICS('08:30');
    assert.ok(ics.includes('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('RRULE:FREQ=DAILY'));
    assert.ok(ics.includes('T083000'));
    assert.ok(ics.includes('BEGIN:VALARM'));
    assert.ok(ics.includes('END:VCALENDAR'));

    const cardHtml = Notificacoes.renderizarCard();
    assert.ok(cardHtml.includes('baixarLembreteICS'), 'renderizarCard deve exibir botão .ics mesmo sem Notification API');
    assert.ok(!profileSrc.includes("'Notification' in window"), 'profile.js não deve esconder card no iOS Safari');
  });

  it('RF-18: Pronunciation remove Excellent! enganoso e inclui 4 microdrills brasileiros', () => {
    const pronSrc = fs.readFileSync(path.join(ROOT, 'js', 'pronunciation.js'), 'utf8');
    assert.ok(!pronSrc.includes("'Excellent! 🌟'"), 'Feedback absoluto Excellent! deve ser calibrado');
    assert.ok(pronSrc.includes('PHONETIC_DRILLS'));
    assert.ok(pronSrc.includes('abrirMicrodrills'));
    assert.ok(pronSrc.includes('th_vs_t'));
    assert.ok(pronSrc.includes('ee_vs_i'));
    assert.ok(pronSrc.includes('ed_ending'));
    assert.ok(pronSrc.includes('schwa'));
  });

  it('RF-19: ByokAI exibe transparência explícita no modal Roleplay offline', () => {
    const byokSrc = fs.readFileSync(path.join(ROOT, 'js', 'byok_ai.js'), 'utf8');
    assert.ok(byokSrc.includes('não é IA conversacional'));
    assert.ok(byokSrc.includes('Conectar chave BYOK'));
  });

  it('RF-20: Flashcards preset avançado respeita fastMode, dailyLimit=0 e preserva card.history <= 5', () => {
    delete require.cache[require.resolve('../js/flashcards.js')];
    const Flashcards = require('../js/flashcards.js');
    delete require.cache[require.resolve('../js/habit_engine.js')];
    const HabitEngine = require('../js/habit_engine.js');

    const defaults = Flashcards.getAdvancedSettings();
    assert.deepEqual(defaults, { fastMode: false, dailyLimit: 15, intraDayAgain: true });

    Flashcards.setAdvancedSettings({ fastMode: true, dailyLimit: 0, intraDayAgain: true });
    assert.deepEqual(Flashcards.getAdvancedSettings(), { fastMode: true, dailyLimit: 0, intraDayAgain: true });

    const cards = Array.from({ length: 25 }, (_, i) => ({ id: `c${i}` }));
    const fd = {};
    cards.forEach(c => { fd[c.id] = { state: 'review', stability: 2, lastReview: Date.now() - 86400000 * 3, nextReview: Date.now() - 1000 }; });
    const q = HabitEngine.classificarFilaAntiAvalanche(cards, fd, Date.now(), 0);
    assert.equal(q.avalancheAtiva, false, 'dailyLimit=0 deve desativar teto');
    assert.equal(q.filaHoje.length, 25);

    const flashSrc = fs.readFileSync(path.join(ROOT, 'js', 'flashcards.js'), 'utf8');
    assert.ok(flashSrc.includes('en_fsrs_revlog'), 'Deve registrar revlog compacto separado');
    assert.ok(flashSrc.includes('.slice(-5)'), 'Deve manter card.history podado em 5');
  });
});
