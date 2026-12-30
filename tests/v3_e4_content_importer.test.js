// =============================================================================
// tests/v3_e4_content_importer.test.js — Testes v3-E4 (ContentImporter)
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
const ContentImporter = require('../js/content_importer.js');

describe('📥 v3-E4: Importação Fluida Direta (Artigo, .srt/.vtt, Anki .tsv)', () => {
  beforeEach(() => {
    global.localStorage.clear();
  });

  it('parsePlainArticle sanitiza HTML/scripts e estrutura parágrafos para en_stories_custom', () => {
    const raw = 'Hello <script>alert(1)</script>world.\n\nSecond paragraph with <b>bold</b> text.';
    const story = ContentImporter.parsePlainArticle(raw, { titulo: 'My Article', nivel: 'B2' });
    assert.ok(story);
    assert.equal(story.nivel, 'B2');
    assert.equal(story.testo.length, 2);
    assert.ok(!story.testo[0].ingles.includes('<script>'));
    assert.ok(!story.testo[1].ingles.includes('<b>'));
    assert.equal(ContentImporter.saveStoryToLocal(story), true);
    const saved = JSON.parse(global.localStorage.getItem('en_stories_custom'));
    assert.equal(saved.length, 1);
  });

  it('parseSubtitles limpa WEBVTT, índices, timestamps e tags HTML', () => {
    const srt = `WEBVTT\n\n1\n00:00:01.000 --> 00:00:04.000\n<i>Welcome back</i> everyone!\n\n2\n00:00:05.000 --> 00:00:08.000\nLet us learn English.\n\n3\n00:00:09.000 --> 00:00:12.000\nConsistency beats speed.\n\n4\n00:00:13.000 --> 00:00:16.000\nSee you tomorrow.\n\n5\n00:00:17.000 --> 00:00:20.000\nBye!`;
    const story = ContentImporter.parseSubtitles(srt, { titulo: 'Podcast Ep 1', nivel: 'B1' });
    assert.ok(story);
    assert.equal(story.icone, '🎬');
    assert.equal(story.testo.length, 2);
    const all = story.testo.map(p => p.ingles).join(' ');
    assert.ok(!all.includes('-->'));
    assert.ok(!all.includes('WEBVTT'));
    assert.ok(!all.includes('<i>'));
    assert.ok(all.includes('Welcome back everyone!'));
  });

  it('parseAnkiTsv converte cloze, ignora comentários # e deduplica', () => {
    const tsv = `#separator:tab\n#html:true\n{{c1::schedule::noun}}\tagenda\tCheck my <b>schedule</b>.\nschedule\tduplicado\t\nborrow;pegar emprestado;Can I borrow it?`;
    const cards = ContentImporter.parseAnkiTsv(tsv, { categoria: 'imported' });
    assert.equal(cards.length, 2);
    assert.equal(cards[0].ingles, 'schedule');
    assert.equal(cards[0].portugues, 'agenda');
    assert.ok(!cards[0].exemplo.includes('<b>'));
    assert.equal(cards[1].ingles, 'borrow');

    const added1 = ContentImporter.saveCardsToLocal(cards);
    const added2 = ContentImporter.saveCardsToLocal(cards);
    assert.equal(added1, 2);
    assert.equal(added2, 0);
  });

  it('integração UI em stories/renderer.js, index.html e sw.js', () => {
    const renderer = fs.readFileSync(path.join(ROOT, 'js', 'stories', 'renderer.js'), 'utf8');
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    assert.ok(renderer.includes('ContentImporter.openModal'));
    assert.ok(html.includes('css/content_importer.css?v=1154'));
    assert.ok(html.includes('js/content_importer.js?v=1154'));
    assert.ok(sw.includes("'./js/content_importer.js?v=1154'"));
  });
});
