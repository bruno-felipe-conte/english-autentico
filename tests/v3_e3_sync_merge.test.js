// =============================================================================
// tests/v3_e3_sync_merge.test.js — Testes v3-E3 (Sync Local-First & Merge)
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
const SyncEngine = require('../js/sync_engine.js');

describe('🔄 v3-E3: Sync Local-First Opt-In com Merge Determinístico', () => {
  beforeEach(() => {
    global.localStorage.clear();
    global.sessionStorage.clear();
  });

  it('RF-22: mergeStates mescla progresso, flashcards FSRS, diário e listas sem sobrescrever', () => {
    const local = {
      progresso: { xp: 120, nivel: 2, streak: 3, ultimo_estudo: 1000, data_inicio: 500, templos_desbloqueados: [1, 2], conquistas: ['a'] },
      flashcards: {
        w1: { lastReview: 2000, reps: 4, stability: 12, history: [{ timestamp: 100 }, { timestamp: 200 }] },
        w2: { lastReview: 1500, reps: 2, stability: 4, history: [{ timestamp: 150 }] }
      },
      diario: { '2026-12-28': { cards: 10, xp: 80 }, '2026-12-29': 5 },
      storie_lidas: ['stor_001'],
      storie_custom: [{ id: 'c1', titulo: 'Local' }]
    };
    const remote = {
      progresso: { xp: 250, nivel: 3, streak: 5, ultimo_estudo: 2000, data_inicio: 300, templos_desbloqueados: [1, 3], conquistas: ['b'] },
      flashcards: {
        w1: { lastReview: 1000, reps: 2, stability: 5, history: [{ timestamp: 100 }] },
        w2: { lastReview: 3000, reps: 5, stability: 15, history: [{ timestamp: 300 }] },
        w3: { lastReview: 1200, reps: 1, stability: 2, history: [] }
      },
      diario: { '2026-12-28': { cards: 6, xp: 100 }, '2026-12-30': { cards: 8, xp: 60 } },
      storie_lidas: ['stor_002'],
      storie_custom: [{ id: 'c2', titulo: 'Remote' }, { id: 'c1', titulo: 'Dup' }]
    };

    const m = SyncEngine.mergeStates(local, remote);
    assert.equal(m.progresso.xp, 250);
    assert.equal(m.progresso.nivel, 3);
    assert.equal(m.progresso.data_inicio, 300);
    assert.deepEqual(m.progresso.templos_desbloqueados.sort(), [1, 2, 3]);
    assert.deepEqual(m.progresso.conquistas.sort(), ['a', 'b']);

    // w1 local mais recente vence; w2 remoto mais recente vence; w3 adicionado
    assert.equal(m.flashcards.w1.stability, 12);
    assert.equal(m.flashcards.w2.stability, 15);
    assert.equal(m.flashcards.w3.stability, 2);
    assert.equal(m.flashcards.w2.history.length, 2);

    assert.equal(m.diario['2026-12-28'].cards, 10);
    assert.equal(m.diario['2026-12-28'].xp, 100);
    assert.equal(m.diario['2026-12-29'].cards, 5);
    assert.equal(m.diario['2026-12-30'].cards, 8);
    assert.deepEqual(m.storie_lidas.sort(), ['stor_001', 'stor_002']);
    assert.equal(m.storie_custom.length, 2);

    // Idempotência
    const m2 = SyncEngine.mergeStates(m, remote);
    assert.equal(m2.progresso.xp, m.progresso.xp);
    assert.equal(Object.keys(m2.flashcards).length, 3);
  });

  it('RNF-10: collectSnapshot e código EA3 nunca expõem chaves BYOK nem token Gist', () => {
    global.localStorage.setItem('en_progress', JSON.stringify({ xp: 90, nivel: 1 }));
    global.localStorage.setItem('en_byok_key', 'dummy-secret-byok');
    global.localStorage.setItem('en_byok_config', '{"provider":"gemini"}');
    global.sessionStorage.setItem('en_sync_token', 'dummy-secret-gh');

    const snap = SyncEngine.collectSnapshot();
    const raw = JSON.stringify(snap);
    assert.ok(!raw.includes('dummy-secret-byok'));
    assert.ok(!raw.includes('dummy-secret-gh'));
    assert.ok(!raw.includes('en_byok_config'));

    const code = SyncEngine.encodeTransferCode(snap);
    assert.ok(code.startsWith('EA3:'));
    global.localStorage.setItem('en_progress', JSON.stringify({ xp: 40, nivel: 1 }));
    const imported = SyncEngine.importTransferCode(code);
    assert.equal(imported.ok, true);
    assert.equal(imported.xp, 90);
  });

  it('RF-22: syncWithGist executa pull→merge→push privado sem vazar token', async () => {
    global.localStorage.setItem('en_progress', JSON.stringify({ xp: 100, nivel: 2 }));
    SyncEngine.saveGistConfig({ gistId: '', token: 'dummy-gh-token', persistToken: false });
    assert.equal(global.sessionStorage.getItem('en_sync_token'), 'dummy-gh-token');
    assert.equal(global.localStorage.getItem('en_sync_token'), null);

    let capturedBody = '';
    const res = await SyncEngine.syncWithGist({
      fetchFn: async (_url, opts) => {
        capturedBody = opts.body || '';
        return { ok: true, status: 201, json: async () => ({ id: 'gist123' }) };
      }
    });
    assert.equal(res.ok, true);
    assert.equal(res.gistId, 'gist123');
    assert.ok(capturedBody.includes('"public":false'));
    assert.ok(!capturedBody.includes('dummy-gh-token'));
    SyncEngine.clearGistConfig();
    assert.equal(SyncEngine.getToken(), '');
  });

  it('RNF-11: CSP em index.html autoriza apenas api.github.com sem wildcards', () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const m = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
    assert.ok(m);
    assert.ok(m[1].includes('https://api.github.com'));
    assert.ok(!m[1].includes('*'));
  });
});
