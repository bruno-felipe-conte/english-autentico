// =============================================================================
// tests/v4_e2_audio_ui.test.js
// Suíte unitária & de integração da Onda v4-E2 (Voice Selector & Dialogue Player)
// =============================================================================

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const AudioUI = require('../js/audio_ui.js');

describe('v4-E2: AudioUI.classifyVoice & filterVoices', () => {
  it('classifica sotaques (US, UK, AU, CA, OTHER) e tiers (Neural, Premium, Google, Sistema)', () => {
    const jenny = AudioUI.classifyVoice({ name: 'Microsoft Jenny Online (Natural)', lang: 'en-US' });
    assert.equal(jenny.accent, 'US');
    assert.equal(jenny.flag, '🇺🇸');
    assert.equal(jenny.tier, 'Neural');

    const daniel = AudioUI.classifyVoice({ name: 'Daniel (Enhanced)', lang: 'en_GB' });
    assert.equal(daniel.accent, 'UK');
    assert.equal(daniel.flag, '🇬🇧');
    assert.equal(daniel.tier, 'Premium');

    const karen = AudioUI.classifyVoice({ name: 'Google Australian English', lang: 'en-AU' });
    assert.equal(karen.accent, 'AU');
    assert.equal(karen.tier, 'Google');

    const ca = AudioUI.classifyVoice({ name: 'Voice CA', lang: 'en-CA' });
    assert.equal(ca.accent, 'CA');
    assert.equal(ca.tier, 'Sistema');

    const other = AudioUI.classifyVoice({ name: 'Rishi', lang: 'en-IN' });
    assert.equal(other.accent, 'OTHER');
  });

  it('filtra vozes por sotaque e busca textual case-insensitive', () => {
    const sample = [
      AudioUI.classifyVoice({ name: 'Microsoft Jenny Online (Natural)', lang: 'en-US' }),
      AudioUI.classifyVoice({ name: 'Microsoft Sonia Online (Natural)', lang: 'en-GB' }),
      AudioUI.classifyVoice({ name: 'Karen', lang: 'en-AU' })
    ];

    assert.equal(AudioUI.filterVoices(sample, { accent: 'ALL', query: '' }).length, 3);
    assert.equal(AudioUI.filterVoices(sample, { accent: 'UK' }).length, 1);
    assert.equal(AudioUI.filterVoices(sample, { accent: 'AU' })[0].name, 'Karen');
    assert.equal(AudioUI.filterVoices(sample, { query: 'natural' }).length, 2);
    assert.equal(AudioUI.filterVoices(sample, { accent: 'US', query: 'sonia' }).length, 0);
  });
});

describe('v4-E2: AudioUI.DialoguePlayer', () => {
  it('renderiza barra compacta em pílula com controles, contador e 3 velocidades', () => {
    const html = AudioUI.DialoguePlayer.renderBarHTML({
      totalTurns: 5,
      currentIdx: 1,
      playing: true,
      rate: 0.75,
      muted: false
    });
    assert.match(html, /id="dial-audio-player"/);
    assert.match(html, /id="ap-btn-prev"/);
    assert.match(html, /id="ap-btn-play"/);
    assert.match(html, /id="ap-btn-next"/);
    assert.match(html, /id="ap-btn-mute"/);
    assert.match(html, /2 \/ 5/);
    assert.match(html, /data-rate="0\.75"/);
    assert.match(html, /data-rate="1"/);
    assert.match(html, /data-rate="1\.25"/);
    assert.match(html, /is-playing/);
  });

  it('controla playTurn, next/prev com clamp, setRate, toggleMute, atalhos e unmount', () => {
    const store = {};
    const listeners = {};
    const prevDoc = global.document;
    const prevWin = global.window;
    const prevLS = global.localStorage;

    const makeEl = (id) => {
      const attrs = {};
      const cls = new Set();
      return {
        id,
        dataset: {},
        style: {},
        textContent: '',
        classList: {
          add: (...c) => c.forEach(x => cls.add(x)),
          remove: (...c) => c.forEach(x => cls.delete(x)),
          contains: (c) => cls.has(c)
        },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        removeAttribute: (k) => { delete attrs[k]; },
        getAttribute: (k) => attrs[k] ?? null,
        scrollIntoView: () => {}
      };
    };

    const playerBar = makeEl('dial-audio-player');
    const counter = makeEl('ap-counter');
    const fill = makeEl('ap-fill');
    const playBtn = makeEl('ap-btn-play');
    const muteBtn = makeEl('ap-btn-mute');
    const speedBtns = [0.75, 1.0, 1.25].map(r => {
      const b = makeEl(`sp-${r}`);
      b.dataset.rate = String(r);
      return b;
    });
    const turnEls = [0, 1, 2].map(i => {
      const el = makeEl(`turn-${i}`);
      el.dataset.turnoIdx = String(i);
      return el;
    });

    global.localStorage = {
      getItem: (k) => store[k] ?? null,
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    };
    global.document = {
      getElementById: (id) => ({
        'dial-audio-player': playerBar,
        'ap-counter': counter,
        'ap-fill': fill,
        'ap-btn-play': playBtn,
        'ap-btn-mute': muteBtn
      }[id] || null),
      querySelectorAll: (sel) => {
        if (sel === '#dial-audio-player .ap-speed-btn') return speedBtns;
        if (sel === '.dialogo-turno[data-turno-idx]') return turnEls;
        return [];
      },
      querySelector: (sel) => {
        const m = sel.match(/data-turno-idx="(\d+)"/);
        return m ? turnEls[parseInt(m[1], 10)] || null : null;
      },
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
      removeEventListener: (ev, fn) => { if (listeners[ev] === fn) delete listeners[ev]; }
    };
    global.window = { speechSynthesis: { cancel: () => {}, speak: () => {} } };

    try {
      AudioUI.DialoguePlayer.mount([
        { idx: 0, text: 'Hello!', speaker: 'Ana' },
        { idx: 1, text: 'Hi, how are you?', speaker: 'You' },
        { idx: 2, text: 'Doing great!', speaker: 'Ana' }
      ]);

      assert.equal(counter.textContent, '1 / 3');
      assert.equal(AudioUI.DialoguePlayer.playTurn(1, true), true);
      assert.equal(counter.textContent, '2 / 3');
      assert.equal(turnEls[1].getAttribute('data-active'), 'true');
      assert.equal(turnEls[1].getAttribute('aria-current'), 'step');
      assert.equal(turnEls[0].getAttribute('data-active'), null);

      // Next com clamp no limite superior
      AudioUI.DialoguePlayer.next();
      AudioUI.DialoguePlayer.next();
      assert.equal(counter.textContent, '3 / 3');

      // Atalho J volta turno; atalho em INPUT é ignorado
      listeners.keydown({ key: 'j', target: { tagName: 'BODY' }, preventDefault() {} });
      assert.equal(counter.textContent, '2 / 3');
      listeners.keydown({ key: 'l', target: { tagName: 'INPUT' }, preventDefault() {} });
      assert.equal(counter.textContent, '2 / 3');

      // Velocidade persiste em localStorage
      assert.equal(AudioUI.DialoguePlayer.setRate(1.25), true);
      assert.equal(store.en_audio_speed, '1.25');

      // Mudo
      assert.equal(AudioUI.DialoguePlayer.toggleMute(), true);
      assert.equal(muteBtn.textContent, '🔇');

      // Unmount remove listener
      AudioUI.DialoguePlayer.unmount();
      assert.equal(listeners.keydown, undefined);
    } finally {
      global.document = prevDoc;
      global.window = prevWin;
      global.localStorage = prevLS;
    }
  });
});

describe('v4-E2: AudioUI.VoiceSelector & Integrações', () => {
  it('escapa nomes de vozes contra XSS e fecha no Escape', () => {
    const listeners = {};
    const prevDoc = global.document;
    const prevWin = global.window;
    const prevVE = global.VoiceEngine;

    let appended = null;
    const listEl = { innerHTML: '', querySelectorAll: () => [] };
    const searchEl = { value: '', addEventListener: () => {}, focus: () => {} };
    const closeEl = { addEventListener: () => {} };
    const backdropEl = {
      id: '',
      className: '',
      innerHTML: '',
      setAttribute: () => {},
      addEventListener: () => {},
      remove: () => { appended = null; },
      querySelector: (sel) => {
        if (sel === '#vs-voice-list') return listEl;
        if (sel === '#vs-search-input') return searchEl;
        if (sel === '.vs-close') return closeEl;
        return null;
      },
      querySelectorAll: () => []
    };

    global.VoiceEngine = {
      getBestEnglishVoices: () => [
        { name: '<script>alert(1)</script> Jenny Natural', lang: 'en-US' }
      ]
    };
    global.document = {
      body: { appendChild: (el) => { appended = el; } },
      createElement: () => backdropEl,
      getElementById: () => appended,
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
      removeEventListener: (ev, fn) => { if (listeners[ev] === fn) delete listeners[ev]; }
    };
    global.window = { speechSynthesis: { getVoices: () => [], cancel: () => {}, speak: () => {} } };

    try {
      assert.equal(AudioUI.VoiceSelector.open(), true);
      assert.ok(appended);
      assert.equal(listEl.innerHTML.includes('<script>'), false);
      assert.match(listEl.innerHTML, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);

      listeners.keydown({ key: 'Escape', preventDefault() {} });
      assert.equal(appended, null);
      assert.equal(listeners.keydown, undefined);
    } finally {
      global.document = prevDoc;
      global.window = prevWin;
      global.VoiceEngine = prevVE;
    }
  });

  it('assets CSS/JS e integrações em Profile e Dialogues estão conectados', () => {
    const css = fs.readFileSync(path.join(ROOT, 'css/audio_ui.css'), 'utf8');
    assert.match(css, /body\.dark-mode/);
    assert.match(css, /prefers-reduced-motion:\s*reduce/);

    const profile = fs.readFileSync(path.join(ROOT, 'js/profile.js'), 'utf8');
    assert.match(profile, /id="btn-open-voice-selector"/);
    assert.match(profile, /AudioUI\.VoiceSelector\.open\(\)/);

    const dialogues = fs.readFileSync(path.join(ROOT, 'js/dialogues.js'), 'utf8');
    assert.match(dialogues, /AudioUI\.DialoguePlayer\.renderBarHTML/);
    assert.match(dialogues, /AudioUI\.DialoguePlayer\.mount/);
    assert.match(dialogues, /AudioUI\.DialoguePlayer\.unmount/);
  });
});
