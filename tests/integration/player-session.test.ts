import { describe, expect, it, vi } from 'vitest';
import { ShipController } from '@starforge/ships/core';
import type { FlightInputSnapshot } from '../../src/input/FlightInput';
import { flightSnapshotFromCodes } from '../../src/input/FlightInput';
import { GameSession, type SessionInput, type SessionView } from '../../src/game/GameSession';
import { createPlayer } from '../../src/game/createPlayer';

const neutral: FlightInputSnapshot = { throttle: 0, turn: 0, strafe: 0, brake: false };

class FixedInput implements SessionInput {
  constructor(private value: FlightInputSnapshot) {}
  snapshot(): FlightInputSnapshot { return this.value; }
  dispose(): void {}
}

class TestView implements SessionView {
  canvas = {} as HTMLCanvasElement;
  ticker: ((deltaMS: number) => void) | undefined;
  tickerRemoved = false;
  starts = 0;
  stops = 0;
  updates: number[] = [];
  disposed = false;

  addTickerHandler(callback: (deltaMS: number) => void): () => void {
    this.ticker = callback;
    return () => { this.tickerRemoved = true; this.ticker = undefined; };
  }
  start(): void { this.starts++; }
  stop(): void { this.stops++; }
  followAndRender(dt: number): void { this.updates.push(dt); }
  dispose(disposeController: () => void): void { this.disposed = true; disposeController(); }
}

function fromFixture(mutate: (data: ReturnType<ShipController['toData']>) => void): ShipController {
  const player = createPlayer();
  const data = player.controller.toData();
  mutate(data);
  const controller = ShipController.fromData(data, { library: player.library, registry: player.registry });
  player.controller.dispose();
  return controller;
}

function runFrames(controller: ShipController, frames: number, dt: number): void {
  for (let frame = 0; frame < frames; frame++) controller.update(dt);
}

describe('player session and library simulation integration', () => {
  it('applies one library update per ticker tick, follows after movement and clamps long frames', async () => {
    const player = createPlayer();
    const view = new TestView();
    const input = new FixedInput(flightSnapshotFromCodes(new Set(['KeyW', 'KeyD'])));
    const session = new GameSession(player.controller, view, input);
    const update = vi.spyOn(player.controller, 'update');

    try {
      session.start();
      expect(view.starts).toBe(1);
      session.tick(16.6666667);
      expect(update).toHaveBeenCalledTimes(1);
      expect(view.updates).toHaveLength(1);
      expect(view.updates[0]).toBeCloseTo(1 / 60, 6);
      expect(player.controller.state.controls).toMatchObject({ throttle: 1, turn: 1, strafe: 0, brake: false });

      session.tick(500);
      expect(update).toHaveBeenCalledTimes(2);
      expect(view.updates[1]).toBe(0.1);
      session.tick(Number.NaN);
      session.tick(-5);
      expect(update).toHaveBeenCalledTimes(2);

      await session.dispose();
      expect(view.tickerRemoved).toBe(true);
      expect(view.disposed).toBe(true);
    } finally {
      await session.dispose();
      update.mockRestore();
    }
  });

  it('uses the controller flight model for movement, assistance, braking and fuel consumption across frame rates', () => {
    const sixtyHz = createPlayer();
    const twentyHz = createPlayer();
    const assisted = fromFixture((data) => {
      data.state.velocity = { x: 24, y: -7 };
      data.state.angularVelocity = 0.7;
      data.state.controls.flightAssist = true;
    });
    const unassisted = fromFixture((data) => {
      data.state.velocity = { x: 24, y: -7 };
      data.state.angularVelocity = 0.7;
      data.state.controls.flightAssist = false;
    });
    const brakingAssisted = fromFixture((data) => {
      data.state.velocity = { x: 6, y: -21 };
      data.state.angularVelocity = 0.7;
      data.state.controls.flightAssist = true;
    });
    const brakingUnassisted = fromFixture((data) => {
      data.state.velocity = { x: 6, y: -21 };
      data.state.angularVelocity = 0.7;
      data.state.controls.flightAssist = false;
    });

    try {
      sixtyHz.controller.setThrottle(1);
      twentyHz.controller.setThrottle(1);
      runFrames(sixtyHz.controller, 120, 1 / 60);
      runFrames(twentyHz.controller, 40, 0.05);
      expect(sixtyHz.controller.state.time).toBeCloseTo(2, 6);
      expect(sixtyHz.controller.state.position.x).toBeCloseTo(twentyHz.controller.state.position.x, 4);
      expect(sixtyHz.controller.state.position.y).toBeCloseTo(twentyHz.controller.state.position.y, 4);
      expect(sixtyHz.controller.state.velocity.y).toBeLessThan(0);
      expect(sixtyHz.controller.state.fuel).toBeLessThan(sixtyHz.controller.stats.fuelCapacity);
      expect(sixtyHz.controller.state.fuel).toBeGreaterThanOrEqual(0);
      expect(sixtyHz.controller.state.energy).toBeGreaterThanOrEqual(0);
      expect(sixtyHz.controller.state.energy).toBeLessThanOrEqual(sixtyHz.controller.stats.energyCapacity);

      runFrames(assisted, 120, 1 / 60);
      runFrames(unassisted, 120, 1 / 60);
      expect(Math.hypot(assisted.state.velocity.x, assisted.state.velocity.y)).toBeLessThan(Math.hypot(24, 7));
      expect(Math.hypot(unassisted.state.velocity.x - 24, unassisted.state.velocity.y + 7)).toBeLessThan(1e-6);
      expect(Math.abs(assisted.state.angularVelocity)).toBeLessThan(0.7);
      expect(Math.abs(unassisted.state.angularVelocity - 0.7)).toBeLessThan(1e-6);

      for (const braking of [brakingAssisted, brakingUnassisted]) {
        braking.brake(true);
        braking.setThrottle(1);
        braking.setStrafe(1);
        runFrames(braking, 30, 1 / 60);
        expect(Math.hypot(braking.state.velocity.x, braking.state.velocity.y)).toBeLessThan(Math.hypot(6, 21));
        expect(Math.abs(braking.state.angularVelocity)).toBeLessThan(0.7);
        expect(braking.state.propulsion.main).toBe(0);
      }

      const assistedSpeedAfterBrake = Math.hypot(brakingAssisted.state.velocity.x, brakingAssisted.state.velocity.y);
      const unassistedSpeedAfterBrake = Math.hypot(brakingUnassisted.state.velocity.x, brakingUnassisted.state.velocity.y);
      brakingAssisted.brake(false);
      brakingUnassisted.brake(false);
      brakingAssisted.setThrottle(0);
      brakingAssisted.setStrafe(0);
      brakingUnassisted.setThrottle(0);
      brakingUnassisted.setStrafe(0);
      runFrames(brakingAssisted, 30, 1 / 60);
      runFrames(brakingUnassisted, 30, 1 / 60);
      expect(Math.hypot(brakingAssisted.state.velocity.x, brakingAssisted.state.velocity.y)).toBeLessThan(assistedSpeedAfterBrake);
      expect(Math.hypot(brakingUnassisted.state.velocity.x, brakingUnassisted.state.velocity.y)).toBeCloseTo(unassistedSpeedAfterBrake, 6);
    } finally {
      sixtyHz.controller.dispose();
      twentyHz.controller.dispose();
      assisted.dispose();
      unassisted.dispose();
      brakingAssisted.dispose();
      brakingUnassisted.dispose();
    }
  });

  it('keeps maneuver thrust available at zero fuel without refilling or consuming fuel', () => {
    const emptyTank = fromFixture((data) => { data.state.fuel = 0; });
    const maneuverOnly = createPlayer();
    try {
      emptyTank.setThrottle(1);
      emptyTank.setStrafe(1);
      emptyTank.setTurn(1);
      runFrames(emptyTank, 120, 1 / 60);
      expect(emptyTank.state.fuel).toBe(0);
      expect(emptyTank.state.propulsion.main).toBe(0);
      expect(emptyTank.stats.maneuverThrust).toBeGreaterThan(0);
      expect(Math.hypot(emptyTank.state.velocity.x, emptyTank.state.velocity.y)).toBeGreaterThan(0);
      expect(emptyTank.state.angularVelocity).not.toBe(0);

      maneuverOnly.controller.setStrafe(1);
      maneuverOnly.controller.setTurn(1);
      runFrames(maneuverOnly.controller, 120, 1 / 60);
      expect(maneuverOnly.controller.state.propulsion.main).toBe(0);
      expect(maneuverOnly.controller.state.fuel).toBe(maneuverOnly.controller.stats.fuelCapacity);
    } finally {
      emptyTank.dispose();
      maneuverOnly.controller.dispose();
    }
  });

  it('observes library energy priority, skipped consumers, recovery and disabled maneuver modules', () => {
    const energy = fromFixture((data) => { data.state.energy = 0.1; });
    const damaged = fromFixture((data) => {
      data.state.velocity = { x: 4, y: 3 };
      data.state.controls.flightAssist = false;
    });
    const restored: string[] = [];
    const unsubscribe = energy.events.on('modulePowerChanged', (event) => {
      if (event.reason === 'restored') restored.push(event.slotId);
    });

    try {
      energy.setModuleEnabled('internal1', false);
      energy.update(1 / 60);
      expect(energy.energyFlow.production).toBe(0);
      expect(energy.isModuleOperational('utility1')).toBe(true);
      expect(energy.isModuleOperational('internal2')).toBe(false);
      expect(energy.isModuleOperational('thruster1')).toBe(true);
      expect(energy.energyFlow.consumption).toBeGreaterThan(0);

      energy.setModuleEnabled('internal1', true);
      energy.update(1 / 60);
      expect(energy.isModuleOperational('internal2')).toBe(true);
      expect(restored).toContain('internal2');
      expect(energy.state.energy).toBeGreaterThanOrEqual(0);
      expect(energy.state.energy).toBeLessThanOrEqual(energy.stats.energyCapacity);

      for (const module of damaged.modulesOfType('thruster')) damaged.setModuleCondition(module.slot.id, 0);
      damaged.setTurn(1);
      damaged.update(1 / 60);
      expect(damaged.state.angularVelocity).toBe(0);
      expect(damaged.state.velocity).toEqual({ x: 4, y: 3 });
      expect(damaged.state.position.x).toBeGreaterThan(0);
      expect(damaged.state.position.y).toBeGreaterThan(0);
    } finally {
      unsubscribe();
      energy.dispose();
      damaged.dispose();
    }
  });

  it('keeps controller resources bounded by their library capacities', () => {
    const player = createPlayer();
    try {
      player.controller.setThrottle(1);
      runFrames(player.controller, 120, 1 / 60);
      expect(player.controller.state.energy).toBeGreaterThanOrEqual(0);
      expect(player.controller.state.energy).toBeLessThanOrEqual(player.controller.stats.energyCapacity);
      expect(player.controller.state.fuel).toBeGreaterThanOrEqual(0);
      expect(player.controller.state.fuel).toBeLessThanOrEqual(player.controller.stats.fuelCapacity);
      expect(player.controller.state.propulsion.main).toBeGreaterThan(0);
      expect(player.controller.energyFlow.production).toBeGreaterThan(0);
      expect(player.controller.energyFlow.consumption).toBeGreaterThan(0);
    } finally {
      player.controller.dispose();
    }
  });
});
