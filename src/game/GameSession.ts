import type { ShipController } from '@starforge/ships/core';
import type { PlayerBundle } from './createPlayer';
import { FlightInput, type FlightInputSnapshot } from '../input/FlightInput';
import type { ViewportNotice } from '../ui/ViewportNotice';

export interface SessionView {
  readonly canvas: HTMLCanvasElement;
  addTickerHandler(callback: (deltaMS: number) => void): () => void;
  start(): void;
  stop(): void;
  followAndRender(dt: number): void;
  dispose(disposeController: () => void): void | Promise<void>;
}

export interface SessionInput {
  snapshot(): FlightInputSnapshot;
  dispose(): void;
}

export class GameSession {
  private removeTickerHandler: (() => void) | undefined;
  private disposed = false;
  private started = false;
  private readonly input: SessionInput;

  constructor(
    readonly controller: ShipController,
    private readonly view: SessionView,
    input?: SessionInput,
  ) {
    this.input = input ?? new FlightInput(view.canvas, controller, () => this.neutralize());
  }

  static async create(mount: HTMLElement, notice: ViewportNotice, player: PlayerBundle): Promise<GameSession> {
    let view: SessionView | undefined;
    let session: GameSession | undefined;
    try {
      const { WorldView } = await import('../render/WorldView');
      view = await WorldView.create(mount, player, notice);
      session = new GameSession(player.controller, view);
      session.start();
      return session;
    } catch (error) {
      if (session) {
        await session.dispose();
      } else if (view) {
        await view.dispose(() => player.controller.dispose());
      } else {
        player.controller.dispose();
      }
      throw error;
    }
  }

  tick(deltaMS: number): void {
    if (this.disposed || !Number.isFinite(deltaMS) || deltaMS <= 0) return;
    const dt = Math.min(0.1, deltaMS / 1000);
    const input = this.input.snapshot();
    this.controller.setThrottle(input.throttle);
    this.controller.setTurn(input.turn);
    this.controller.setStrafe(input.strafe);
    this.controller.brake(input.brake);
    this.controller.update(dt);
    this.view.followAndRender(dt);
  }

  start(): void {
    if (this.disposed || this.started) return;
    this.started = true;
    this.removeTickerHandler = this.view.addTickerHandler((deltaMS) => this.tick(deltaMS));
    this.view.start();
  }

  async dispose(): Promise<void> {
    if (this.disposed) return;
    this.disposed = true;
    this.view.stop();
    this.removeTickerHandler?.();
    this.removeTickerHandler = undefined;
    this.input.dispose();
    await this.view.dispose(() => this.controller.dispose());
  }

  private neutralize(): void {
    this.controller.setThrottle(0);
    this.controller.setTurn(0);
    this.controller.setStrafe(0);
    this.controller.brake(false);
  }
}
