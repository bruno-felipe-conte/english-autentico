// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Detector geométrico de sobreposição entre retângulos (Bounding Box AABB).
 * Tolera 0.5px de arredondamento subpixel.
 */
function findOverlaps(boxes, labelPrefix) {
  const overlaps = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const interW = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const interH = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (interW > 0.5 && interH > 0.5) {
        overlaps.push(`${labelPrefix}[${i}:${a.name}] x [${j}:${b.name}] (${interW.toFixed(1)}x${interH.toFixed(1)}px)`);
      }
    }
  }
  return overlaps;
}

test.describe('v2-E1 Dual Verification: Regressões, Thumb-Zone & Anti-Sobreposição', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('en_onboarding_done', '1');
      localStorage.setItem('en_ultimo_aviso_backup', String(Date.now()));
    });
  });

  for (const tema of ['light', 'dark']) {
    test(`Mobile 390x844 (${tema}): 5 abas sem overlap, alvos >= 44px, Explore -> Phrasal Verbs`, async ({ page }) => {
      const consoleErrors = [];
      page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
      page.on('pageerror', err => consoleErrors.push(err.message));

      await page.addInitScript((t) => { localStorage.setItem('en_tema', t); }, tema);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => !!(window.App && window.App.navegar && document.querySelectorAll('.templo-card').length > 0));
      await page.waitForTimeout(300);

      // Zero overflow horizontal
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `Overflow horizontal mobile (${tema})`).toBeLessThanOrEqual(2);

      // 5 botões na bottom-nav, alvos >= 44x44px e 0 overlaps
      const navBtns = await page.evaluate(() => {
        return [...document.querySelectorAll('#bottom-nav button')].map(el => {
          const r = el.getBoundingClientRect();
          return { name: el.getAttribute('data-section') || el.textContent.trim(), x: r.x, y: r.y, width: r.width, height: r.height };
        });
      });
      expect(navBtns.length).toBe(5);
      for (const b of navBtns) {
        expect(b.width, `Largura alvo ${b.name}`).toBeGreaterThanOrEqual(44);
        expect(b.height, `Altura alvo ${b.name}`).toBeGreaterThanOrEqual(44);
        expect(b.x, `Margem esquerda ${b.name}`).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width, `Margem direita ${b.name}`).toBeLessThanOrEqual(392);
      }
      expect(findOverlaps(navBtns, 'bottom-nav')).toEqual([]);

      // 0 overlaps entre botões de ação do header
      const headerBtns = await page.evaluate(() => {
        return [...document.querySelectorAll('.header-icons button')].map(el => {
          const r = el.getBoundingClientRect();
          return { name: el.getAttribute('aria-label') || el.id || 'btn', x: r.x, y: r.y, width: r.width, height: r.height };
        }).filter(b => b.width > 0 && b.height > 0);
      });
      expect(findOverlaps(headerBtns, 'header-icons')).toEqual([]);

      // Templo 1 sem template literal {a}/{b}
      const templesText = await page.locator('#sec-temples').innerText();
      expect(templesText).not.toContain('{a}');
      expect(templesText).not.toContain('{b}');

      // Fluxo Explore Hub -> Phrasal Verbs
      await page.locator('#bottom-nav button[data-section="explore"]').click();
      const sheet = page.locator('#mobile-explore-sheet');
      await expect(sheet).toBeVisible();
      await sheet.locator("button:has-text('Phrasal Verbs')").click();
      await expect(page.locator('#sec-phrasal')).toHaveClass(/active/);
      await expect(sheet).toBeHidden();

      expect(consoleErrors, `Erros de console (${tema})`).toEqual([]);
    });
  }

  test('Desktop 1280x800: #stories -> clicar Perfil no header, #templos, contagem 76 e sem it-IT', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('pageerror', err => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#templos', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!(window.App && window.App.navegar && document.querySelectorAll('.templo-card').length > 0));
    await expect(page.locator('#sec-temples')).toHaveClass(/active/);

    // Navega para stories e depois clica no botão Perfil do header
    await page.evaluate(() => App.navegar('stories'));
    await expect(page.locator('#sec-stories')).toHaveClass(/active/);
    await page.locator('.header-icons button[aria-label="Ir para Meu Perfil"]').click();
    await expect(page.locator('#sec-profile')).toHaveClass(/active/);

    const profileText = await page.locator('#sec-profile').innerText();
    expect(profileText).not.toContain('it-IT');
    expect(profileText).not.toContain('🎧 🎧');
    expect(profileText).not.toContain('🔊 🔊');
    expect(profileText).not.toContain('Total de sessoes');
    expect(profileText).toContain('/ 76');

    const headerTempli = await page.locator('#stat-templi').innerText();
    expect(headerTempli).toContain('/76');

    expect(consoleErrors).toEqual([]);
  });
});
