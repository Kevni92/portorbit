import { expect, test, type Page, type TestInfo } from '@playwright/test';

interface Snapshot {
  sessions: number;
  id: string;
  time: number;
  angle: number;
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  angularVelocity: number;
  fuel: number;
  controls: { throttle: number; turn: number; strafe: number; brake: boolean; flightAssist: boolean };
  propulsion: { main: number; thrusters: Record<string, number> };
  camera: { x: number; y: number; width: number; height: number };
  shipIds: string[];
  canvasCount: number;
}

async function snapshot(page: Page): Promise<Snapshot | null> {
  return page.evaluate(() => {
    const probe = (window as unknown as { __f001Review?: { sessions: Array<any> } }).__f001Review;
    const session = probe?.sessions.at(-1);
    if (!session) return null;
    const state = session.controller.state;
    return {
      sessions: probe.sessions.length,
      id: session.controller.id,
      time: state.time,
      angle: state.angle,
      position: { ...state.position },
      velocity: { ...state.velocity },
      angularVelocity: state.angularVelocity,
      fuel: state.fuel,
      controls: { ...state.controls },
      propulsion: { main: state.propulsion.main, thrusters: { ...state.propulsion.thrusters } },
      camera: {
        x: session.view.camera.x,
        y: session.view.camera.y,
        width: session.view.camera.width,
        height: session.view.camera.height,
      },
      shipIds: session.view.shipRenderer.ids(),
      canvasCount: document.querySelectorAll('[data-testid="world-canvas"]').length,
    };
  });
}

async function waitForSession(page: Page): Promise<Snapshot> {
  await expect.poll(async () => (await snapshot(page))?.sessions ?? 0).toBeGreaterThan(0);
  const result = await snapshot(page);
  expect(result).not.toBeNull();
  return result!;
}

async function saveEvidence(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  if (testInfo.project.name !== 'chrome') return;
  const path = testInfo.outputPath(`f001-tr-b01-${name}.png`);
  await page.screenshot({ path });
  await testInfo.attach(`TR-B01 ${name}`, { path, contentType: 'image/png' });
}

test('B1/TR-B01: real input state, camera, resize and live minimum-size overlay', async ({ page, browser }, testInfo) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');

  const canvas = page.getByTestId('world-canvas');
  const notice = page.getByTestId('viewport-notice');
  await expect(canvas).toBeVisible();
  await expect(notice).toBeHidden();
  const initial = await waitForSession(page);
  expect(browser.browserType().name()).toBe(testInfo.project.name === 'firefox' ? 'firefox' : 'chromium');
  console.log(`TR-B01 ${testInfo.project.name}: Playwright ${requireVersion()}, browser ${browser.version()}, platform ${process.platform}`);
  expect(initial.sessions).toBe(1);
  expect(initial.id).toBe('spieler');
  expect(initial.shipIds).toEqual(['spieler']);
  expect(initial.canvasCount).toBe(1);
  expect(initial.angle).toBeCloseTo(-Math.PI / 2, 5);
  expect(initial.controls.flightAssist).toBe(true);
  await page.evaluate(() => {
    const review = (window as unknown as { __f001Review: { sessions: unknown[]; originalSession?: unknown; originalCanvas?: Element } }).__f001Review;
    review.originalSession = review.sessions[0];
    review.originalCanvas = document.querySelector('[data-testid="world-canvas"]')!;
  });
  await saveEvidence(page, testInfo, 'start');

  // F toggles once per physical key-down; a repeated key event must not toggle twice.
  await page.keyboard.down('KeyF');
  await expect.poll(async () => (await snapshot(page))?.controls.flightAssist).toBe(false);
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF', repeat: true, bubbles: true })));
  expect((await snapshot(page))?.controls.flightAssist).toBe(false);
  await page.keyboard.up('KeyF');
  await page.keyboard.press('KeyF');
  expect((await snapshot(page))?.controls.flightAssist).toBe(true);
  await page.keyboard.press('KeyF');
  expect((await snapshot(page))?.controls.flightAssist).toBe(false);

  // Forward/reverse and lateral thrust are verified by changes in actual velocity.
  const forwardStart = await snapshot(page);
  await page.keyboard.down('KeyW');
  await expect.poll(async () => (await snapshot(page))?.controls.throttle).toBe(1);
  await expect.poll(async () => (await snapshot(page))?.propulsion.main ?? 0).toBeGreaterThan(0);
  await page.waitForTimeout(450);
  const forwardEnd = await snapshot(page);
  const fx = Math.cos(initial.angle);
  const fy = Math.sin(initial.angle);
  const forwardDisplacement = (forwardEnd!.position.x - forwardStart!.position.x) * fx
    + (forwardEnd!.position.y - forwardStart!.position.y) * fy;
  expect(forwardDisplacement).toBeGreaterThan(0.01);
  expect(forwardEnd!.fuel).toBeLessThan(forwardStart!.fuel);
  await page.keyboard.up('KeyW');
  await expect.poll(async () => (await snapshot(page))?.controls.throttle).toBe(0);

  const reverseStart = await snapshot(page);
  await page.keyboard.down('KeyS');
  await expect.poll(async () => (await snapshot(page))?.controls.throttle).toBe(-1);
  await page.waitForTimeout(450);
  const reverseEnd = await snapshot(page);
  const reverseAcceleration = (reverseEnd!.velocity.x - reverseStart!.velocity.x) * fx
    + (reverseEnd!.velocity.y - reverseStart!.velocity.y) * fy;
  expect(reverseAcceleration).toBeLessThan(-0.01);
  await page.keyboard.up('KeyS');

  for (const [key, sign] of [['KeyQ', -1], ['KeyE', 1]] as const) {
    const before = await snapshot(page);
    await page.keyboard.down(key);
    await expect.poll(async () => (await snapshot(page))?.controls.strafe).toBe(sign);
    await page.waitForTimeout(400);
    const after = await snapshot(page);
    const rightX = -Math.sin(initial.angle);
    const rightY = Math.cos(initial.angle);
    const lateralAcceleration = (after!.velocity.x - before!.velocity.x) * rightX
      + (after!.velocity.y - before!.velocity.y) * rightY;
    expect(lateralAcceleration * sign).toBeGreaterThan(0.005);
    await page.keyboard.up(key);
  }

  for (const [key, sign] of [['KeyA', -1], ['KeyD', 1]] as const) {
    await page.keyboard.down(key);
    await expect.poll(async () => (await snapshot(page))?.controls.turn).toBe(sign);
    await expect.poll(async () => Math.sign((await snapshot(page))?.angularVelocity ?? 0)).toBe(sign);
    await page.keyboard.up(key);
    await expect.poll(async () => (await snapshot(page))?.controls.turn).toBe(0);
  }

  const brakeStart = await snapshot(page);
  await page.keyboard.down('KeyX');
  await expect.poll(async () => (await snapshot(page))?.controls.brake).toBe(true);
  await page.waitForTimeout(450);
  const brakeEnd = await snapshot(page);
  expect(Math.hypot(brakeEnd!.velocity.x, brakeEnd!.velocity.y)).toBeLessThan(
    Math.hypot(brakeStart!.velocity.x, brakeStart!.velocity.y),
  );
  await page.keyboard.up('KeyX');
  await expect.poll(async () => (await snapshot(page))?.controls.brake).toBe(false);

  // Focus entering an editable control and a browser-window blur both clear held keys.
  await page.keyboard.down('KeyW');
  await expect.poll(async () => (await snapshot(page))?.controls.throttle).toBe(1);
  await page.evaluate(() => {
    const input = document.createElement('input');
    input.id = 'tr-b01-focus-target';
    input.style.cssText = 'position:fixed;left:1px;top:1px;width:8px;height:8px;opacity:0';
    document.body.append(input);
    input.focus();
  });
  await expect.poll(async () => (await snapshot(page))?.controls.throttle).toBe(0);
  await page.keyboard.up('KeyW');
  await page.locator('#tr-b01-focus-target').evaluate((element) => element.remove());
  await canvas.focus();
  await page.keyboard.down('KeyA');
  await expect.poll(async () => (await snapshot(page))?.controls.turn).toBe(-1);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect.poll(async () => (await snapshot(page))?.controls.turn).toBe(0);
  await page.keyboard.up('KeyA');

  let followed = await snapshot(page);
  await expect.poll(async () => {
    followed = await snapshot(page);
    return Math.hypot(followed!.camera.x - followed!.position.x, followed!.camera.y - followed!.position.y);
  }).toBeLessThan(0.001);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(async () => (await snapshot(page))?.camera.width).toBe(1440);
  await expect.poll(async () => (await snapshot(page))?.camera.height).toBe(900);
  expect(await page.evaluate(() => {
    const review = (window as unknown as { __f001Review: { sessions: unknown[]; originalSession: unknown; originalCanvas: Element } }).__f001Review;
    return review.sessions.length === 1
      && review.sessions[0] === review.originalSession
      && document.querySelector('[data-testid="world-canvas"]') === review.originalCanvas;
  })).toBe(true);
  await expect(canvas).toHaveCount(1);
  await expect(notice).toBeHidden();

  await page.setViewportSize({ width: 1279, height: 720 });
  await expect(notice).toBeVisible();
  await expect.poll(async () => (await snapshot(page))?.camera.width).toBe(1279);
  await saveEvidence(page, testInfo, 'overlay');
  const overlayStart = await snapshot(page);
  await page.keyboard.down('KeyW');
  await expect.poll(async () => (await snapshot(page))?.controls.throttle).toBe(1);
  await page.waitForTimeout(450);
  const overlayEnd = await snapshot(page);
  expect(overlayEnd!.time).toBeGreaterThan(overlayStart!.time);
  expect(overlayEnd!.fuel).toBeLessThan(overlayStart!.fuel);
  expect(overlayEnd!.sessions).toBe(1);
  expect(overlayEnd!.canvasCount).toBe(1);
  await page.keyboard.up('KeyW');

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(notice).toBeHidden();
  expect(await page.evaluate(() => {
    const review = (window as unknown as { __f001Review: { sessions: unknown[]; originalSession: unknown; originalCanvas: Element } }).__f001Review;
    return review.sessions.length === 1
      && review.sessions[0] === review.originalSession
      && document.querySelector('[data-testid="world-canvas"]') === review.originalCanvas;
  })).toBe(true);
  expect(pageErrors).toEqual([]);
});

test('B2/TR-B01: failed startup retry leaves exactly one live ship and canvas', async ({ page }, testInfo) => {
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
    if ('OffscreenCanvas' in window) intercept(OffscreenCanvas.prototype as unknown as { getContext: (...args: unknown[]) => unknown });
  });

  await page.goto('/');
  const retry = page.getByTestId('retry-start');
  await expect(page.getByTestId('startup-error')).toBeVisible();
  const failure = await page.evaluate(() => {
    const state = window as unknown as { __f001FailureTriggered: boolean; __f001ContextTypes: string[] };
    return { triggered: state.__f001FailureTriggered, types: state.__f001ContextTypes };
  });
  expect(failure.triggered).toBe(true);
  expect(failure.types.some((type) => type.startsWith('webgl'))).toBe(true);
  await expect(retry).toBeEnabled();
  await expect(page.getByTestId('world-canvas')).toHaveCount(0);

  await retry.click();
  const result = await waitForSession(page);
  await expect(page.getByTestId('world-canvas')).toBeVisible();
  await expect(page.getByTestId('world-canvas')).toHaveCount(1);
  await expect(page.getByTestId('startup-error')).toBeHidden();
  expect(result.sessions).toBe(1);
  expect(result.shipIds).toEqual(['spieler']);
  expect(result.canvasCount).toBe(1);
  expect(pageErrors).toEqual([]);
  await saveEvidence(page, testInfo, 'retry');
});

function requireVersion(): string {
  return '1.65.2';
}
