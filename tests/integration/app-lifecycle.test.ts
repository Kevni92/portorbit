import { describe, expect, it, vi } from 'vitest';
import { AppHost } from '../../src/app/AppHost';

class TestStartupError {
  messages: string[] = [];
  hidden = 0;
  busy: boolean[] = [];
  disposed = false;
  show(message: string): void { this.messages.push(message); }
  hide(): void { this.hidden++; }
  setBusy(value: boolean): void { this.busy.push(value); }
  dispose(): void { this.disposed = true; }
}

const fakeHost = {} as HTMLElement;
const fakeNotice = {} as ConstructorParameters<typeof AppHost>[2];

describe('AppHost lifecycle', () => {
  it('shows a readable startup failure and retries into exactly one disposable session', async () => {
    const errorView = new TestStartupError();
    const dispose = vi.fn();
    let attempts = 0;
    const host = new AppHost(fakeHost, fakeHost, fakeNotice, async () => {
      attempts++;
      if (attempts === 1) throw new Error('injected initialization failure');
      return { dispose };
    }, errorView);

    await host.start();
    expect(errorView.messages).toHaveLength(1);
    expect(errorView.messages[0]).toContain('WebGL');
    expect(attempts).toBe(1);

    await host.start();
    expect(errorView.hidden).toBe(2);
    expect(attempts).toBe(2);
    await host.dispose();
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(errorView.disposed).toBe(true);
  });

  it('serializes overlapping starts and disposes a session that resolves after shutdown', async () => {
    const errorView = new TestStartupError();
    let resolveSession!: (session: { dispose: () => void }) => void;
    const factory = vi.fn(() => new Promise<{ dispose: () => void }>((resolve) => { resolveSession = resolve; }));
    const dispose = vi.fn();
    const host = new AppHost(fakeHost, fakeHost, fakeNotice, factory, errorView);

    const first = host.start();
    const second = host.start();
    expect(factory).toHaveBeenCalledTimes(1);
    const shutdown = host.dispose();
    resolveSession({ dispose });
    await Promise.all([first, second, shutdown]);

    expect(dispose).toHaveBeenCalledTimes(1);
    expect(errorView.disposed).toBe(true);
  });
});
