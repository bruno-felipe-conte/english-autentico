const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

/**
 * Extrai referências locais de scripts e stylesheets/ícones de um HTML.
 */
function extractHtmlLocalAssets(html) {
  const scripts = [...html.matchAll(/<script[^>]+src=['"]([^'"]+)['"]/g)].map(m => m[1]);
  const links = [...html.matchAll(/<link[^>]+href=['"]([^'"]+)['"]/g)]
    .map(m => m[1])
    .filter(h => /\.(?:css|webmanifest|ico|svg|png)(?:\?|$)/i.test(h));

  return [...scripts, ...links]
    .filter(u => !/^https?:\/\//i.test(u))
    .map(u => u.replace(/^\.\//, ''));
}

describe('🛡️ PWA & Asset Integrity', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));

  const htmlAssets = extractHtmlLocalAssets(indexHtml);
  const swAssets = [...swJs.matchAll(/['"](\.\/[^'"]+)['"]/g)]
    .map(m => m[1].replace(/^\.\//, ''));
  const swAssetSet = new Set(swAssets);

  it('todos os assets locais referenciados em index.html existem no disco', () => {
    const missing = htmlAssets.filter(a => !fs.existsSync(path.join(ROOT, a.split('?')[0])));
    assert.deepEqual(missing, [], `Assets ausentes no disco: ${missing.join(', ')}`);
  });

  it('todos os assets estáticos listados em sw.js existem no disco', () => {
    const missing = swAssets.filter(a => !fs.existsSync(path.join(ROOT, a.split('?')[0])));
    assert.deepEqual(missing, [], `Assets de sw.js ausentes no disco: ${missing.join(', ')}`);
  });

  it('todo JS e CSS local carregado em index.html está pré-cacheado em sw.js', () => {
    const critical = htmlAssets.filter(a => /\.(?:js|css)(?:\?|$)/i.test(a));
    const uncached = critical.filter(a => !swAssetSet.has(a));
    assert.deepEqual(uncached, [], `Assets de index.html fora do sw.js: ${uncached.join(', ')}`);
  });

  it('todos os ícones de manifest.webmanifest existem no disco', () => {
    const missing = (manifest.icons || [])
      .map(i => i.src.replace(/^\.\//, ''))
      .filter(src => !fs.existsSync(path.join(ROOT, src)));
    assert.deepEqual(missing, [], `Ícones ausentes: ${missing.join(', ')}`);
  });
});

