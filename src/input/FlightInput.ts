import type { ShipController } from '@starforge/ships/core';

export interface FlightInputSnapshot {
  throttle: -1 | 0 | 1;
  turn: -1 | 0 | 1;
  strafe: -1 | 0 | 1;
  brake: boolean;
}

export function shouldToggleFlightAssist(code: string, repeat: boolean, alreadyHeld: boolean): boolean {
  return code === 'KeyF' && !repeat && !alreadyHeld;
}

const CONTROL_CODES = new Set([
  'KeyW', 'ArrowUp', 'KeyS', 'ArrowDown',
  'KeyA', 'ArrowLeft', 'KeyD', 'ArrowRight',
  'KeyQ', 'KeyE', 'KeyX', 'KeyF',
]);

export interface FlightInputEnvironment {
  window: EventTarget;
  document: EventTarget & { readonly hidden: boolean };
}

type FocusableCanvas = EventTarget & { focus(options?: FocusOptions): void };

export function flightSnapshotFromCodes(codes: ReadonlySet<string>): FlightInputSnapshot {
  const axis = (positive: string[], negative: string[]): -1 | 0 | 1 => {
    const value = Number(positive.some((code) => codes.has(code))) - Number(negative.some((code) => codes.has(code)));
    return value as -1 | 0 | 1;
  };
  return {
    throttle: axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']),
    turn: axis(['KeyD', 'ArrowRight'], ['KeyA', 'ArrowLeft']),
    strafe: axis(['KeyE'], ['KeyQ']),
    brake: codes.has('KeyX'),
  };
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).matches !== 'function') return false;
  const element = target as Element;
  return element.matches('input, textarea, select') || (element as HTMLElement).isContentEditable;
}

export class FlightInput {
  private readonly held = new Set<string>();
  private disposed = false;

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (this.disposed) return;
    if (isEditableTarget(event.target)) {
      this.clearHeldKeys();
      return;
    }
    if (!CONTROL_CODES.has(event.code)) return;

    const alreadyHeld = this.held.has(event.code);
    this.held.add(event.code);
    if (shouldToggleFlightAssist(event.code, event.repeat, alreadyHeld)) {
      this.controller.setFlightAssist(!this.controller.state.controls.flightAssist);
    }
    if (event.code.startsWith('Arrow')) event.preventDefault();
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.held.delete(event.code);
  };

  private readonly onKeyDownListener: EventListener = (event) => this.onKeyDown(event as KeyboardEvent);
  private readonly onKeyUpListener: EventListener = (event) => this.onKeyUp(event as KeyboardEvent);
  private readonly onFocusInListener: EventListener = (event) => this.onFocusIn(event as FocusEvent);

  private readonly onWindowBlur = (): void => this.clearHeldKeys();

  private readonly onVisibilityChange = (): void => {
    if (this.environment.document.hidden) this.clearHeldKeys();
  };

  private readonly onFocusIn = (event: FocusEvent): void => {
    if (isEditableTarget(event.target)) this.clearHeldKeys();
  };

  private readonly onCanvasPointerDown = (): void => {
    this.canvas.focus({ preventScroll: true });
  };

  constructor(
    private readonly canvas: FocusableCanvas,
    private readonly controller: ShipController,
    private readonly neutralize: () => void,
    private readonly environment: FlightInputEnvironment = { window, document },
  ) {
    this.environment.window.addEventListener('keydown', this.onKeyDownListener);
    this.environment.window.addEventListener('keyup', this.onKeyUpListener);
    this.environment.window.addEventListener('blur', this.onWindowBlur);
    this.environment.document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.environment.document.addEventListener('focusin', this.onFocusInListener);
    this.canvas.addEventListener('pointerdown', this.onCanvasPointerDown);
  }

  snapshot(): FlightInputSnapshot {
    return flightSnapshotFromCodes(this.held);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.environment.window.removeEventListener('keydown', this.onKeyDownListener);
    this.environment.window.removeEventListener('keyup', this.onKeyUpListener);
    this.environment.window.removeEventListener('blur', this.onWindowBlur);
    this.environment.document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.environment.document.removeEventListener('focusin', this.onFocusInListener);
    this.canvas.removeEventListener('pointerdown', this.onCanvasPointerDown);
    this.clearHeldKeys();
  }

  private clearHeldKeys(): void {
    this.held.clear();
    this.neutralize();
  }
}
