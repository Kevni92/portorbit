import { Application, type Ticker } from 'pixi.js';
import {
  Camera,
  ShipRenderer,
  destroyEffectTextures,
} from '@starforge/ships/pixi';
import type { PlayerBundle } from '../game/createPlayer';
import type { ViewportNotice } from '../ui/ViewportNotice';

export class WorldView {
  private readonly camera = new Camera();
  private readonly shipRenderer: ShipRenderer;
  private disposed = false;
  private readonly resizeHandler = (): void => this.resize();

  private constructor(
    private readonly mount: HTMLElement,
    private readonly app: Application,
    private readonly player: PlayerBundle,
    private readonly notice: ViewportNotice,
    shipRenderer: ShipRenderer,
  ) {
    this.shipRenderer = shipRenderer;
  }

  static async create(mount: HTMLElement, player: PlayerBundle, notice: ViewportNotice): Promise<WorldView> {
    const app = new Application();
    let shipRenderer: ShipRenderer | undefined;
    let view: WorldView | undefined;
    let resizeHandler: (() => void) | undefined;
    try {
      const { width, height } = viewportSize(mount);
      await app.init({
        preference: 'webgl',
        width,
        height,
        background: 0x05070d,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(2, window.devicePixelRatio || 1),
        autoStart: false,
        sharedTicker: false,
      });

      shipRenderer = new ShipRenderer({ library: player.library, renderer: app.renderer, detail: 'high' });
      app.stage.addChild(shipRenderer.world);
      shipRenderer.add(player.controller);
      view = new WorldView(mount, app, player, notice, shipRenderer);
      view.resize();
      mount.append(app.canvas);
      app.canvas.dataset.testid = 'world-canvas';
      app.canvas.setAttribute('aria-label', 'PortOrbit-Spielwelt mit steuerbarem Schiff');
      app.canvas.tabIndex = 0;
      view.renderInitial();
      resizeHandler = view.resizeHandler;
      window.addEventListener('resize', resizeHandler);
      return view;
    } catch (error) {
      if (resizeHandler) window.removeEventListener('resize', resizeHandler);
      if (shipRenderer) {
        app.stage.removeChild(shipRenderer.world);
        shipRenderer.destroy();
        destroyEffectTextures();
      }
      if (app.renderer) {
        app.destroy({ removeView: true }, { children: true });
      }
      throw error;
    }
  }

  get canvas(): HTMLCanvasElement {
    return this.app.canvas as HTMLCanvasElement;
  }

  addTickerHandler(callback: (deltaMS: number) => void): () => void {
    const handler = (ticker: Ticker): void => callback(ticker.deltaMS);
    this.app.ticker.add(handler);
    return () => this.app.ticker.remove(handler);
  }

  start(): void {
    if (!this.disposed) this.app.start();
  }

  stop(): void {
    this.app.stop();
  }

  followAndRender(dt: number): void {
    const { position } = this.player.controller.state;
    this.camera.x = position.x;
    this.camera.y = position.y;
    this.shipRenderer.update(this.camera, dt);
  }

  dispose(disposeController: () => void): void {
    if (this.disposed) return;
    this.disposed = true;
    this.app.stop();
    this.app.ticker.stop();
    window.removeEventListener('resize', this.resizeHandler);
    if (this.shipRenderer.world.parent === this.app.stage) this.app.stage.removeChild(this.shipRenderer.world);
    this.shipRenderer.destroy();
    disposeController();
    destroyEffectTextures();
    this.app.destroy({ removeView: true }, { children: true });
  }

  private resize(): void {
    if (this.disposed) return;
    const { width, height } = viewportSize(this.mount);
    this.app.renderer.resize(width, height);
    this.camera.resize(width, height);
    this.camera.zoom = Math.min(width, height) / Math.max(this.player.controller.definition.dimensions.length * 6, 380);
    this.camera.x = this.player.controller.state.position.x;
    this.camera.y = this.player.controller.state.position.y;
    this.notice.update(width, height);
  }

  private renderInitial(): void {
    this.followAndRender(0);
    this.app.renderer.render({ container: this.app.stage });
  }
}

function viewportSize(mount: HTMLElement): { width: number; height: number } {
  const bounds = mount.getBoundingClientRect();
  return {
    width: Math.max(1, Math.round(bounds.width || window.innerWidth)),
    height: Math.max(1, Math.round(bounds.height || window.innerHeight)),
  };
}
