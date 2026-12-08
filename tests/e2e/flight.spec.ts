import { expect, test } from '@playwright/test';

test('B1: flight input, full viewport, overlay thresholds and resize continuity', async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');

  const canvas = page.getByTestId('world-canvas');
  const notice = page.getByTestId('viewport-notice');
  await expect(canvas).toBeVisible();
  await expect(notice).toBeHidden();
  const canvasHandle = await canvas.elementHandle();
  expect(canvasHandle).not.toBeNull();
  await canvas.focus();
  const shipRegion = { x: 600, y: 320, width: 80, height: 80 };
  const originalShipImage = await page.screenshot({ clip: shipRegion });

  await page.evaluate(() => {
    window.addEventListener('keydown', (event) => {
      if (event.code === 'ArrowUp') document.documentElement.dataset.arrowPrevented = String(event.defaultPrevented);
    }, { once: true });
  });
  await page.keyboard.down('ArrowUp');
  await expect.poll(() => page.locator('html').getAttribute('data-arrow-prevented')).toBe('true');
  await page.keyboard.up('ArrowUp');

  // The camera follows the ship, so translation keeps the ship centered.
  // Rotation is visible in the sprite and gives the browser test a stable signal.
  await page.keyboard.down('KeyD');
  await expect.poll(async () => Buffer.compare(await page.screenshot({ clip: shipRegion }), originalShipImage)).not.toBe(0);
  await page.keyboard.press('KeyF');

  const field = await page.evaluateHandle(() => {
    const input = document.createElement('input');
    input.id = 'flight-input-test-field';
    input.setAttribute('aria-label', 'Testeingabefeld');
    input.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0';
    document.body.append(input);
    input.focus();
    return input;
  });
  await page.evaluate(() => {
    window.addEventListener('keydown', (event) => {
      if (event.code === 'ArrowUp') document.documentElement.dataset.fieldArrowPrevented = String(event.defaultPrevented);
    }, { once: true });
  });
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('html')).toHaveAttribute('data-field-arrow-prevented', 'false');
  await field.evaluate((element) => element.remove());

  await page.setViewportSize({ width: 1600, height: 900 });
  await expect.poll(() => canvas.boundingBox()).toMatchObject({ x: 0, y: 0, width: 1600, height: 900 });
  expect(await page.evaluate((element) => document.querySelector('[data-testid="world-canvas"]') === element, canvasHandle)).toBe(true);
  await expect(notice).toBeHidden();
  const resizedShipRegion = { x: 760, y: 410, width: 80, height: 80 };
  const resizedShipImage = await page.screenshot({ clip: resizedShipRegion });
  await expect.poll(async () => Buffer.compare(await page.screenshot({ clip: resizedShipRegion }), resizedShipImage)).not.toBe(0);
  await page.keyboard.up('KeyD');

  for (const viewport of [
    { width: 1279, height: 720 },
    { width: 1280, height: 719 },
    { width: 1279, height: 719 },
  ]) {
    await page.setViewportSize(viewport);
    await expect(notice).toBeVisible();
    await expect.poll(() => canvas.boundingBox()).toMatchObject({ x: 0, y: 0, width: viewport.width, height: viewport.height });
    expect(await page.evaluate((element) => document.querySelector('[data-testid="world-canvas"]') === element, canvasHandle)).toBe(true);
    if (viewport.width === 1279 && viewport.height === 720) {
      const overlayScreenshot = testInfo.outputPath('f001-browser-b1-overlay.png');
      await page.screenshot({ path: overlayScreenshot });
      await testInfo.attach('F-001 Chromium B1 overlay', { path: overlayScreenshot, contentType: 'image/png' });
    }
    await page.keyboard.down('ArrowUp');
    await page.keyboard.up('ArrowUp');
  }

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(notice).toBeHidden();
  await expect(canvas).toBeVisible();
  expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();
  expect(await page.evaluate((element) => document.querySelector('[data-testid="world-canvas"]') === element, canvasHandle)).toBe(true);
  expect(pageErrors).toEqual([]);

  const screenshotPath = testInfo.outputPath('f001-browser-b1.png');
  await page.screenshot({ path: screenshotPath });
  await testInfo.attach('F-001 Chromium B1', { path: screenshotPath, contentType: 'image/png' });
});
