import { describe, expect, it } from 'vitest';
import { FlightInput, flightSnapshotFromCodes, shouldToggleFlightAssist } from '../../src/input/FlightInput';
import { createPlayer } from '../../src/game/createPlayer';

type Listener = EventListenerOrEventListenerObject;

class EventHost {
  private readonly listeners = new Map<string, Set<Listener>>();

  addEventListener(type: string, listener: Listener | null): void {
    if (!listener) return;
    const callbacks = this.listeners.get(type) ?? new Set<Listener>();
    callbacks.add(listener);
    this.listeners.set(type, callbacks);
  }

  removeEventListener(type: string, listener: Listener | null): void {
    if (listener) this.listeners.get(type)?.delete(listener);
  }

  dispatch(type: string, event: Event): void {
    for (const listener of this.listeners.get(type) ?? []) {
      if (typeof listener === 'function') listener(event);
      else listener.handleEvent(event);
    }
  }
}

class FakeDocument extends EventHost {
  hidden = false;
}

class FakeCanvas extends EventHost {
  focus(): void {}
}

function keyEvent(code: string, options: { repeat?: boolean; target?: EventTarget | null } = {}): KeyboardEvent & { prevented: boolean } {
  const event = {
    code,
    repeat: options.repeat ?? false,
    target: options.target ?? null,
    prevented: false,
    preventDefault: () => { event.prevented = true; },
  };
  return event as unknown as KeyboardEvent & { prevented: boolean };
}

describe('flight input translation', () => {
  it('combines alternatives, cancels opposite directions and keeps axes independent', () => {
    expect(flightSnapshotFromCodes(new Set(['KeyW', 'ArrowUp', 'KeyD', 'KeyQ', 'KeyX']))).toEqual({
      throttle: 1,
      turn: 1,
      strafe: -1,
      brake: true,
    });
    expect(flightSnapshotFromCodes(new Set(['KeyW', 'KeyS', 'ArrowUp', 'KeyA', 'KeyD', 'KeyQ', 'KeyE']))).toEqual({
      throttle: 0,
      turn: 0,
      strafe: 0,
      brake: false,
    });
    expect(flightSnapshotFromCodes(new Set(['KeyW', 'ArrowUp']))).toEqual({ throttle: 1, turn: 0, strafe: 0, brake: false });
    expect(flightSnapshotFromCodes(new Set(['KeyS']))).toEqual({ throttle: -1, turn: 0, strafe: 0, brake: false });
    expect(flightSnapshotFromCodes(new Set(['ArrowDown']))).toEqual({ throttle: -1, turn: 0, strafe: 0, brake: false });
    expect(flightSnapshotFromCodes(new Set(['KeyQ']))).toEqual({ throttle: 0, turn: 0, strafe: -1, brake: false });
    expect(flightSnapshotFromCodes(new Set(['KeyE']))).toEqual({ throttle: 0, turn: 0, strafe: 1, brake: false });
    expect(flightSnapshotFromCodes(new Set(['KeyW', 'KeyQ', 'KeyX']))).toEqual({ throttle: 1, turn: 0, strafe: -1, brake: true });
  });

  it('toggles assist only on a fresh non-repeat F press', () => {
    expect(shouldToggleFlightAssist('KeyF', false, false)).toBe(true);
    expect(shouldToggleFlightAssist('KeyF', true, true)).toBe(false);
    expect(shouldToggleFlightAssist('KeyF', false, true)).toBe(false);
    expect(shouldToggleFlightAssist('KeyW', false, false)).toBe(false);
  });

  it('ignores new controls in edit fields, always handles keyup, prevents flight-arrow scrolling and clears on focus loss', () => {
    const player = createPlayer();
    const windowHost = new EventHost();
    const documentHost = new FakeDocument();
    const canvas = new FakeCanvas();
    let neutralizations = 0;
    const input = new FlightInput(
      canvas as unknown as HTMLCanvasElement,
      player.controller,
      () => { neutralizations++; },
      { window: windowHost as unknown as Window, document: documentHost as unknown as Document },
    );
    const field = { matches: (selector: string) => selector.includes('input'), isContentEditable: false } as unknown as EventTarget;

    try {
      const arrow = keyEvent('ArrowUp', { target: canvas as unknown as EventTarget });
      windowHost.dispatch('keydown', arrow);
      expect(arrow.prevented).toBe(true);
      expect(input.snapshot().throttle).toBe(1);

      windowHost.dispatch('keyup', keyEvent('ArrowUp', { target: field }));
      expect(input.snapshot().throttle).toBe(0);

      windowHost.dispatch('keydown', keyEvent('KeyW', { target: field }));
      expect(input.snapshot().throttle).toBe(0);

      windowHost.dispatch('keydown', keyEvent('KeyF', { target: canvas as unknown as EventTarget }));
      expect(player.controller.state.controls.flightAssist).toBe(false);
      windowHost.dispatch('keydown', keyEvent('KeyF', { repeat: true, target: canvas as unknown as EventTarget }));
      expect(player.controller.state.controls.flightAssist).toBe(false);
      windowHost.dispatch('keyup', keyEvent('KeyF', { target: field }));
      windowHost.dispatch('keydown', keyEvent('KeyF', { target: canvas as unknown as EventTarget }));
      expect(player.controller.state.controls.flightAssist).toBe(true);

      windowHost.dispatch('keydown', keyEvent('KeyW', { target: canvas as unknown as EventTarget }));
      windowHost.dispatch('blur', new Event('blur'));
      expect(input.snapshot().throttle).toBe(0);
      expect(player.controller.state.controls.flightAssist).toBe(true);

      windowHost.dispatch('keydown', keyEvent('KeyW', { target: canvas as unknown as EventTarget }));
      documentHost.hidden = true;
      documentHost.dispatch('visibilitychange', new Event('visibilitychange'));
      expect(input.snapshot().throttle).toBe(0);
      expect(neutralizations).toBeGreaterThan(0);
      expect(player.controller.state.controls.flightAssist).toBe(true);

      input.dispose();
      const afterDispose = keyEvent('KeyW', { target: canvas as unknown as EventTarget });
      windowHost.dispatch('keydown', afterDispose);
      expect(input.snapshot().throttle).toBe(0);
    } finally {
      input.dispose();
      player.controller.dispose();
    }
  });
});
