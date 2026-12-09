import { expect, test } from '@playwright/test';

test('B2: failed WebGL initialization is cleaned up and Retry starts one session', async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    const state = window as unknown as { __f001FailContexts: boolean; __f001FailureTriggered: boolean; __f001ContextTypes: string[] };
    state.__f001FailContexts = true;
    state.__f001FailureTriggered = false;
    state.__f001ContextTypes = [];
    document.addEventListener('click', (event) => {
      if ((event.target as Element | null)?.closest('[data-testid="retry-start"]')) state.__f001FailContexts = false;
    });

    const intercept = (prototype: { getContext: (...args: unknown[]) => unknown }): void => {
      const original = prototype.getContext;
      prototype.getContext = function (this: unknown, type: string, ...args: unknown[]) {
        state.__f001ContextTypes.push(String(type));
        if (state.__f001FailContexts && (type.startsWith('webgl') || type === 'webgpu' || type === '2d')) {
          state.__f001FailureTriggered = true;
          return null;
        }
        return Reflect.apply(original, this, [type, ...args]);
      } as (...args: unknown[]) => unknown;
    };
    intercept(HTMLCanvasElement.prototype as unknown as { getContext: (...args: unknown[]) => unknown });
    if ('OffscreenCanvas' in window) {
      intercept(OffscreenCanvas.prototype as unknown as { getContext: (...args: unknown[]) => unknown });
    }
  });

  await page.goto('/');
  const retry = page.getByTestId('retry-start');
  await expect(page.getByTestId('startup-error')).toBeVisible();
  const failureState = await page.evaluate(() => {
    const state = window as unknown as { __f001FailureTriggered: boolean; __f001ContextTypes: string[] };
    return { triggered: state.__f001FailureTriggered, types: state.__f001ContextTypes };
  });
  expect(failureState.triggered).toBe(true);
  expect(failureState.types.some((type) => type.startsWith('webgl'))).toBe(true);
  await expect(retry).toBeEnabled();
  await expect(page.getByTestId('world-canvas')).toHaveCount(0);
  const failureScreenshot = testInfo.outputPath('f001-browser-b2-failure.png');
  await page.screenshot({ path: failureScreenshot });
  await testInfo.attach('F-001 Chromium B2 startup error', { path: failureScreenshot, contentType: 'image/png' });

  await retry.click();
  const canvas = page.getByTestId('world-canvas');
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveCount(1);
  await expect(page.getByTestId('startup-error')).toBeHidden();
  expect(pageErrors).toEqual([]);

  const screenshotPath = testInfo.outputPath('f001-browser-b2.png');
  await page.screenshot({ path: screenshotPath });
  await testInfo.attach('F-001 Chromium B2', { path: screenshotPath, contentType: 'image/png' });
});
