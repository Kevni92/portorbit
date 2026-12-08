import { StartupError } from '../ui/StartupError';
import type { ViewportNotice } from '../ui/ViewportNotice';

interface DisposableSession {
  dispose(): Promise<void> | void;
}

type SessionFactory = () => Promise<DisposableSession>;

interface StartupErrorView {
  show(message: string): void;
  hide(): void;
  setBusy(busy: boolean): void;
  dispose(): void;
}

export class AppHost {
  private readonly startupError: StartupErrorView;
  private readonly createSession: SessionFactory;
  private session: DisposableSession | undefined;
  private pendingStart: Promise<void> | undefined;
  private attempt = 0;
  private disposed = false;

  constructor(
    private readonly canvasHost: HTMLElement,
    overlayRoot: HTMLElement,
    private readonly viewportNotice: ViewportNotice,
    createSession?: SessionFactory,
    startupError?: StartupErrorView,
  ) {
    this.startupError = startupError ?? new StartupError(overlayRoot, () => void this.start());
    this.createSession = createSession ?? (() => this.createDefaultSession());
  }

  start(): Promise<void> {
    if (this.disposed || this.pendingStart) return this.pendingStart ?? Promise.resolve();
    const attempt = ++this.attempt;
    this.startupError.hide();
    this.startupError.setBusy(true);
    const pending = this.runStart(attempt);
    this.pendingStart = pending;
    return pending;
  }

  async dispose(): Promise<void> {
    if (this.disposed) return;
    this.disposed = true;
    this.attempt++;
    this.startupError.dispose();
    await this.pendingStart;
    const session = this.session;
    this.session = undefined;
    await session?.dispose();
  }

  private async runStart(attempt: number): Promise<void> {
    let created: DisposableSession | undefined;
    try {
      created = await this.createSession();
      if (this.disposed || attempt !== this.attempt) {
        await created.dispose();
        return;
      }
      this.session = created;
    } catch (error) {
      await created?.dispose();
      if (!this.disposed && attempt === this.attempt) {
        console.error('PortOrbit-Startfehler:', error);
        this.startupError.show('Prüfe, ob dein Browser WebGL unterstützt, und starte das Spiel erneut.');
      }
    } finally {
      if (attempt === this.attempt) this.startupError.setBusy(false);
      if (this.pendingStart) this.pendingStart = undefined;
    }
  }

  private async createDefaultSession(): Promise<DisposableSession> {
    const { createPlayer } = await import('../game/createPlayer');
    const player = createPlayer();
    let sessionFactoryLoaded = false;
    try {
      const { GameSession } = await import('../game/GameSession');
      sessionFactoryLoaded = true;
      return await GameSession.create(this.canvasHost, this.viewportNotice, player);
    } catch (error) {
      if (!sessionFactoryLoaded) player.controller.dispose();
      throw error;
    }
  }
}
