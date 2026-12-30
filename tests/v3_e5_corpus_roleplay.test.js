// =============================================================================
// tests/v3_e5_corpus_roleplay.test.js — Testes v3-E5 (Corpus 32 + Roleplay 8)
// =============================================================================
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

global.window = global;
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.sessionStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ByokAI = require('../js/byok_ai.js');

describe('📚 v3-E5: Corpus Editorial A1→C2 (32 histórias) & Roleplay Ramificado (8 cenários)', () => {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'stories.json'), 'utf8'));
  const loaderSrc = fs.readFileSync(path.join(ROOT, 'js', 'stories', 'loader.js'), 'utf8');

  it('RF-24: data/stories.json contém 32 histórias válidas cobrindo A1..C2 (incluindo C1 e C2)', () => {
    assert.equal(data.storie.length, 32);
    const counts = {};
    const ids = new Set();
    for (const s of data.storie) {
      assert.ok(s.id && !ids.has(s.id), `ID duplicado/ausente: ${s.id}`);
      ids.add(s.id);
      assert.ok(s.titulo && s.titulo_pt && s.descricao_pt && Array.isArray(s.testo) && s.testo.length >= 4);
      counts[s.nivel] = (counts[s.nivel] || 0) + 1;
      for (const p of s.testo) {
        assert.ok(p.ingles && p.portugues && Array.isArray(p.vocabulario));
      }
    }
    assert.equal(counts.A1, 6);
    assert.equal(counts.A2, 6);
    assert.equal(counts.B1, 6);
    assert.equal(counts.B2, 6);
    assert.equal(counts.C1, 4);
    assert.equal(counts.C2, 4);
    assert.ok(!JSON.stringify(data.storie.slice(14)).toLowerCase().includes('neighbour'), 'Novas histórias devem usar en-US');
    assert.ok(loaderSrc.includes('en_swr_stories_v4'), 'StoriesLoader deve invalidar cache antigo para v4');
  });

  it('RF-25: ByokAI possui 8 cenários e os 4 profissionais fazem branching offline real', async () => {
    const pro = ['daily_standup', 'client_meeting', 'salary_negotiation', 'tech_presentation'];
    assert.equal(Object.keys(ByokAI.SCENARIOS).length, 8);
    for (const id of pro) {
      assert.ok(ByokAI.SCENARIOS[id], `Cenário ausente: ${id}`);
      assert.ok(Array.isArray(ByokAI.SCENARIOS[id].branches) && ByokAI.SCENARIOS[id].branches.length >= 2);
    }

    const r1 = await ByokAI.sendRoleplayTurn('daily_standup', 'B1', 'I am blocked waiting for a code review');
    assert.equal(r1.mode, 'offline');
    assert.ok(r1.reply.includes('PR'), 'Branch de blocker deve responder contextualizado sobre PR');

    const r2 = await ByokAI.sendRoleplayTurn('tech_presentation', 'B2', 'I will follow up with the exact chart');
    assert.equal(r2.mode, 'offline');
    assert.ok(r2.reply.toLowerCase().includes('chart'), 'Branch de follow up deve responder contextualizado');
  });
});
