const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

describe('🧹 v2-E1: Saneamento Crítico, WCAG 2.2 AA & Mobile-First', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const englishCss = fs.readFileSync(path.join(ROOT, 'css', 'english.css'), 'utf8');
  const variablesCss = fs.readFileSync(path.join(ROOT, 'css', 'variables.css'), 'utf8');
  const componentsCss = fs.readFileSync(path.join(ROOT, 'css', 'components.css'), 'utf8');
  const profileJs = fs.readFileSync(path.join(ROOT, 'js', 'profile.js'), 'utf8');
  const templosJs = fs.readFileSync(path.join(ROOT, 'js', 'app', 'templos.js'), 'utf8');
  const navigationJs = fs.readFileSync(path.join(ROOT, 'js', 'app', 'navigation.js'), 'utf8');
  const i18nJs = fs.readFileSync(path.join(ROOT, 'js', 'i18n.js'), 'utf8');
  const ptBR = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'locales', 'pt-BR.json'), 'utf8'));
  const temple36 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'temple-36.json'), 'utf8'));

  it('viewport não bloqueia zoom mobile (WCAG 2.2 AA)', () => {
    const vpMatch = indexHtml.match(/<meta\s+name="viewport"\s+content="([^"]+)"/i);
    assert.ok(vpMatch, 'meta viewport deve existir');
    assert.ok(!/user-scalable\s*=\s*no/i.test(vpMatch[1]), 'user-scalable=no proibido');
    assert.ok(!/maximum-scale\s*=\s*1(\.0)?/i.test(vpMatch[1]), 'maximum-scale=1.0 proibido');
  });

  it('consolida Google Fonts para exatamente 2 famílias (Inter e Lora)', () => {
    const fontLinks = [...indexHtml.matchAll(/https:\/\/fonts\.googleapis\.com\/css2\?[^"']+/g)].map(m => m[0]);
    assert.equal(fontLinks.length, 1, 'Deve haver apenas 1 link de Google Fonts css2');
    const families = [...fontLinks[0].matchAll(/family=([^:&]+)/g)].map(m => m[1]);
    assert.deepEqual(families.sort(), ['Inter', 'Lora']);
  });

  it('css/english.css não sobrescreve tokens de dark-mode de css/variables.css', () => {
    assert.ok(!englishCss.includes('--cor-pietra:           #5A4D40'), 'english.css não pode rebaixar --cor-pietra no dark-mode');
    assert.ok(variablesCss.includes('--cor-pietra:           #A8988B'), 'variables.css deve manter --cor-pietra WCAG AA no dark-mode');
    assert.ok(variablesCss.includes("--fonte-titulo:   'Lora'"), 'token --fonte-titulo deve usar Lora');
    assert.ok(variablesCss.includes("--fonte-ui:       'Inter'"), 'token --fonte-ui deve usar Inter');
  });

  it('título do onboarding não usa vermelho (--cor-toscano) sobre fundo azul escuro', () => {
    const h3Block = componentsCss.match(/\.onb-card h3\s*\{[^}]+\}/);
    assert.ok(h3Block, '.onb-card h3 deve existir');
    assert.ok(!h3Block[0].includes('var(--cor-toscano)'), '.onb-card h3 não pode usar var(--cor-toscano)');
    assert.ok(h3Block[0].includes('#FAF7F2'), '.onb-card h3 deve usar cor clara #FAF7F2');
  });

  it('remove rótulos italianos residuais na nav lateral e no modal ia-box-livro', () => {
    const navMatch = indexHtml.match(/<nav class="nav-tabs"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(navMatch, 'nav-tabs deve existir');
    for (const leaked of ['>Templi<', '>Dialoghi<', '>Canzoni<', '>Imitazione<', '>Vocabolario<', '>Grammatica<', '>Storie<']) {
      assert.ok(!navMatch[1].includes(leaked), `Rótulo italiano encontrado em nav-tabs: ${leaked}`);
    }
    assert.ok(!indexHtml.includes('Le Avventure di Pinocchio'), 'Exemplo italiano residual encontrado em ia-box-livro');
    assert.ok(!indexHtml.includes('capítulos em italiano'), 'Texto italiano residual encontrado em ia-box-livro');
  });

  it('bottom-nav mobile possui exatamente 5 botões e hub Explorar inclui Phrasal Verbs', () => {
    const bnMatch = indexHtml.match(/<nav class="bottom-nav" id="bottom-nav"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(bnMatch, '#bottom-nav deve existir');
    const btns = bnMatch[1].match(/<button\b/g) || [];
    assert.equal(btns.length, 5, 'bottom-nav deve ter exatamente 5 botões');

    const sheetMatch = indexHtml.match(/<div id="mobile-explore-sheet"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/);
    assert.ok(sheetMatch, '#mobile-explore-sheet deve existir');
    assert.ok(sheetMatch[0].includes("App.navegar('phrasal')"), 'hub Explorar deve expor acesso a Phrasal Verbs');
  });

  it('data/temple-36.json está populado com 20 palavras B2 válidas e desativação 99 removida', () => {
    assert.equal(temple36.templo, 36);
    assert.equal(temple36.nivel, 'B2');
    assert.equal(temple36.palavras.length, 20);
    for (const p of temple36.palavras) {
      assert.ok(p.id && p.ingles && p.portugues && p.exemplo && p.exemplo_pt && p.audio_ipa, `Palavra inválida: ${JSON.stringify(p)}`);
    }
    assert.ok(!templosJs.includes('36:99'), 'TEMPLO_NIVEL_MINIMO[36] não deve ser 99');
    assert.ok(templosJs.includes('36:7'), 'TEMPLO_NIVEL_MINIMO[36] deve ser 7');
  });

  it('remove vazamentos it-IT, / 50 hardcoded e erro de grafia Total de sessoes', () => {
    assert.ok(!profileJs.includes('it-IT'), 'profile.js não pode conter it-IT');
    assert.ok(!profileJs.includes('/ 50'), 'profile.js não pode conter / 50 hardcoded');
    assert.ok(!i18nJs.includes('Total de sessoes'), 'i18n.js deve usar Total de sessões');
    assert.equal(ptBR.prof_tot_sessoes, 'Total de sessões');
    assert.ok(templosJs.includes("replace('{a}', dominadas).replace('{b}', totalPalavras)"), 'templos.js deve interpolar {a}/{b}');
  });

  it('AppNavigation mapeia aliases PT (#templos, #perfil, #leituras, #hoje)', () => {
    for (const alias of ["'templos': 'temples'", "'perfil': 'profile'", "'leituras': 'stories'", "'hoje': 'temples'"]) {
      assert.ok(navigationJs.includes(alias), `Alias ausente em navigation.js: ${alias}`);
    }
    assert.ok(navigationJs.includes('toggleExploreHub'), 'AppNavigation deve expor toggleExploreHub');
  });
});
