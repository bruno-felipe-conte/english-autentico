// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');

const ARTIFACT_DIR = '/home/bruno/.gemini/antigravity/brain/5cb0a274-0748-481b-84eb-9e6f8ee671a6';

test.describe('Computer Use — E2E Visual & Functional Automated Testing', () => {
  test.use({ serviceWorkers: 'block' });

  test('3. English Autêntico — Seletor Retrátil Inteligente e Zero-Scroll nos Flashcards', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => {
      localStorage.setItem('en_onboarding_done', 'true');
      localStorage.setItem('en_onboarding_visto', 'true');
      localStorage.setItem('en_sidebar_pinned', 'false');
      localStorage.setItem('en_ultimo_aviso_backup', String(Date.now()));
    });

    await page.goto('http://127.0.0.1:8089/#flashcards');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(600);

    // Selecionar Templo 1 para colapsar seletor e exibir barra compacta
    const templeSelect = page.locator('#flashcard-temple-select');
    await templeSelect.selectOption('1');
    await page.waitForTimeout(500);

    const compactBar = page.locator('#fc-compact-bar');
    await expect(compactBar).toBeVisible();

    const fcPath = path.join(ARTIFACT_DIR, 'en-zero-scroll-fc.png');
    await page.screenshot({ path: fcPath, fullPage: false });
  });

  test('4. English Autêntico — Quiz com Transição In-Place e Vocabulário com Gaveta Retrátil', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => {
      localStorage.setItem('en_onboarding_done', 'true');
      localStorage.setItem('en_onboarding_visto', 'true');
      localStorage.setItem('en_sidebar_pinned', 'false');
      localStorage.setItem('en_ultimo_aviso_backup', String(Date.now()));
    });

    // --- Quiz In-Place ---
    await page.goto('http://127.0.0.1:8089/#quiz');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(500);

    const firstTemple = page.locator('.quiz-templo-btn:not(.bloqueado)').first();
    await firstTemple.click();
    await page.waitForTimeout(400);

    const optionBtn = page.locator('#opcoes-grid .opcao-btn').first();
    await optionBtn.click();
    await page.waitForTimeout(400);

    const quizPath = path.join(ARTIFACT_DIR, 'en-quiz-inplace.png');
    await page.screenshot({ path: quizPath, fullPage: false });

    // --- Vocabulário Drawer ---
    await page.goto('http://127.0.0.1:8089/#vocab');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(500);

    const toggleFiltros = page.locator('#vocab-btn-toggle-filtros');
    await toggleFiltros.click();
    await page.waitForTimeout(300);

    const drawer = page.locator('#vocab-filtros-drawer');
    await expect(drawer).not.toHaveClass(/recolhido/);

    const vocabPath = path.join(ARTIFACT_DIR, 'en-vocab-drawer.png');
    await page.screenshot({ path: vocabPath, fullPage: false });
  });
});
