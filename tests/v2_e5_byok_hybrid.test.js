// =============================================================================
// tests/v2_e5_byok_hybrid.test.js — Testes v2-E5 (BYOK, Roleplay & Gerador i+1)
// =============================================================================
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function makeStorage() {
  const store = {};
  return {
    get length() { return Object.keys(store).length; },
    key(i) { return Object.keys(store)[i] || null; },
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; },
    clear() { for (const k of Object.keys(store)) delete store[k]; },
    _raw: store
  };
}

global.window = global;
global.localStorage = makeStorage();
global.sessionStorage = makeStorage();
global.document = {
  getElementById: () => null,
  createElement: () => ({ click: () => {}, setAttribute: () => {}, addEventListener: () => {} }),
  body: { appendChild: () => {} },
  addEventListener: () => {},
  removeEventListener: () => {}
};
global.URL = { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} };
global.App = {
  estado: { progresso: {}, flashcardData: {}, vocabCache: [] },
  TEMPLO_NIVEL_MINIMO: { 1: 1, 36: 7 },
  notificar: () => {},
  speak: () => {}
};
global.I18n = { idioma: 'pt', t: (k) => k };

const Sanitize = require('../js/sanitize.js');
global.Sanitize = Sanitize;
const ByokAI = require('../js/byok_ai.js');

describe('🤖 v2-E5: Camada Híbrida Opcional BYOK (Roleplay & Gerador i+1)', () => {
  beforeEach(() => {
    global.localStorage.clear();
    global.sessionStorage.clear();
  });

  it('salva chave BYOK em sessionStorage por padrão e só em localStorage sob opt-in explícito', () => {
    const fakeKey = 'test-only-dummy-value-000';
    const r1 = ByokAI.saveKey({ provider: 'gemini', apiKey: fakeKey, persist: false });
    assert.equal(r1.hasKey, true);
    assert.equal(global.sessionStorage.getItem('en_byok_key'), fakeKey);
    assert.equal(global.localStorage.getItem('en_byok_key'), null);
    assert.equal(ByokAI.getStorageMode(), 'session');
    assert.equal(ByokAI.getKey(), fakeKey);

    const cfg = JSON.parse(global.localStorage.getItem('en_byok_config'));
    assert.equal(cfg.provider, 'gemini');
    assert.equal(cfg.persist, false);
    assert.equal('apiKey' in cfg, false, 'en_byok_config nunca pode armazenar a chave');

    // Opt-in explícito para localStorage
    const r2 = ByokAI.saveKey({ provider: 'openai', apiKey: fakeKey, persist: true });
    assert.equal(r2.persist, true);
    assert.equal(global.localStorage.getItem('en_byok_key'), fakeKey);
    assert.equal(global.sessionStorage.getItem('en_byok_key'), null);
    assert.equal(ByokAI.getStorageMode(), 'local');

    // Limpeza em 1 clique
    ByokAI.clearKey();
    assert.equal(ByokAI.hasKey(), false);
    assert.equal(ByokAI.getKey(), '');
    assert.equal(global.sessionStorage.getItem('en_byok_key'), null);
    assert.equal(global.localStorage.getItem('en_byok_key'), null);
    assert.equal(global.localStorage.getItem('en_byok_config'), null);
  });

  it('Profile.exportBackup() e exportCustomContent() nunca incluem a chave BYOK', () => {
    const profileSrc = fs.readFileSync(path.join(ROOT, 'js', 'profile.js'), 'utf8');
    const expMatch = profileSrc.match(/exportBackup\(\)\s*\{[\s\S]*?URL\.revokeObjectURL/);
    assert.ok(expMatch, 'exportBackup deve existir em js/profile.js');
    assert.ok(!expMatch[0].includes('en_byok_key'), 'exportBackup nunca pode ler en_byok_key');
    assert.ok(!expMatch[0].includes('ByokAI.getKey'), 'exportBackup nunca pode chamar ByokAI.getKey');
    assert.ok(!expMatch[0].includes('en_byok_config'), 'exportBackup não deve vazar config BYOK');
    assert.ok(profileSrc.includes('ByokAI.renderProfileCard()'), 'profile.js deve renderizar o card ByokAI');
  });

  it('coletarPalavrasDificeis prioriza lapsos/erros e baixa estabilidade com fallback seguro', () => {
    assert.deepEqual(ByokAI.coletarPalavrasDificeis(null, null), []);

    const fd = {
      w1: { lapses: 0, stability: 25 },
      w2: { lapses: 3, stability: 2.1 },
      w3: { erros: 5, stability: 4.5 },
      w4: { lapses: 0, stability: 1.4 }
    };
    const vc = [
      { id: 'w1', ingles: 'hello', portugues: 'olá' },
      { id: 'w2', ingles: 'schedule', portugues: 'agenda' },
      { id: 'w3', ingles: 'through', portugues: 'através' },
      { id: 'w4', ingles: 'borrow', portugues: 'pegar emprestado' }
    ];

    const dificeis = ByokAI.coletarPalavrasDificeis(fd, vc, 5);
    assert.deepEqual(dificeis.map(w => w.english), ['through', 'schedule', 'borrow']);
  });

  it('buildIPlusOneStoryPrompt gera prompt JSON compatível com IAImport / StoriesLoader', () => {
    const prompt = ByokAI.buildIPlusOneStoryPrompt([
      { english: 'schedule', portugues: 'agenda' },
      { english: 'borrow', portugues: 'pegar emprestado' }
    ], 'B2');

    assert.ok(prompt.includes('CEFR B2'));
    assert.ok(prompt.includes('schedule (agenda)'));
    assert.ok(prompt.includes('borrow (pegar emprestado)'));
    assert.ok(prompt.includes('"testo"'));
    assert.ok(prompt.includes('"parole"'));
    assert.ok(prompt.includes('"portugues"'));
  });

  it('Roleplay preserva os 4 cenários originais (8 no total pós ADR-0010) e degrada offline sem lançar erro', async () => {
    const keys = Object.keys(ByokAI.SCENARIOS);
    assert.equal(keys.length, 8);
    for (const base of ['airport', 'coffee', 'interview', 'restaurant']) {
      assert.ok(keys.includes(base), `Cenário original ausente: ${base}`);
    }

    const p = ByokAI.buildRoleplayPrompt('airport', 'A2', 'Here is my passport.');
    assert.ok(p.includes('Check-In Agent'));
    assert.ok(p.includes('A2'));
    assert.ok(p.includes('Here is my passport.'));

    // Sem chave → modo offline educativo
    const offRes = await ByokAI.sendRoleplayTurn('coffee', 'B1', "I'd like a medium iced latte, please.");
    assert.equal(offRes.ok, true);
    assert.equal(offRes.mode, 'offline');
    assert.ok(offRes.reply.length > 5);
    assert.ok(offRes.feedbackPt.includes('Excelente'));

    // Com chave, mas rede falha → fallback gracioso sem throw
    ByokAI.saveKey({ provider: 'gemini', apiKey: 'test-only-dummy-value-000', persist: false });
    const fbRes = await ByokAI.sendRoleplayTurn('coffee', 'B1', 'I want a coffee', {
      fetchFn: async () => { throw new Error('offline'); }
    });
    assert.equal(fbRes.ok, true);
    assert.equal(fbRes.mode, 'fallback');
    assert.ok(fbRes.reply.length > 5);
  });

  it('generateIPlusOneStory com BYOK mockado sanitiza tags e salva de forma aditiva em en_stories_custom', async () => {
    ByokAI.saveKey({ provider: 'openai', apiKey: 'test-only-dummy-value-000', persist: false });
    const fakeJson = JSON.stringify({
      titulo: 'A <script>alert(1)</script>Morning',
      titulo_pt: 'Uma Manhã Especial',
      nivel: 'B1',
      descricao_pt: 'História de teste.',
      testo: [{
        english: 'I checked my schedule carefully.',
        portugues: 'Eu conferi minha agenda com cuidado.',
        parole: [{ parola: 'schedule', traduzione: 'agenda', ipa: '/ˈskɛdʒuːl/', categoria: 'noun' }]
      }]
    });

    const res = await ByokAI.generateIPlusOneStory([{ english: 'schedule', portugues: 'agenda' }], 'B1', {
      fetchFn: async () => ({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: '```json\n' + fakeJson + '\n```' } }] })
      })
    });

    assert.equal(res.ok, true);
    assert.equal(res.mode, 'byok');
    assert.ok(!res.story.titulo.includes('<script>'));

    const saved = JSON.parse(global.localStorage.getItem('en_stories_custom') || '[]');
    assert.equal(saved.length, 1);
    assert.equal(saved[0].titulo_pt, 'Uma Manhã Especial');
  });

  it('CSP em index.html autoriza apenas endpoints oficiais Gemini/OpenAI sem wildcards', () => {
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const cspMatch = indexHtml.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
    assert.ok(cspMatch, 'CSP deve existir em index.html');
    const csp = cspMatch[1];
    assert.ok(csp.includes("default-src 'self'"));
    assert.ok(!csp.includes('*'), 'CSP não pode usar wildcard *');
    assert.ok(csp.includes('https://generativelanguage.googleapis.com'));
    assert.ok(csp.includes('https://api.openai.com'));
    assert.ok(/css\/byok_ai\.css\?v=\d+/.test(indexHtml));
    assert.ok(/js\/byok_ai\.js\?v=\d+/.test(indexHtml));
  });
});
