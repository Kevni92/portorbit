import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { createPlayer } from '../../src/game/createPlayer';

const root = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const lock = JSON.parse(readFileSync(path.join(root, 'dependencies/ships.lock.json'), 'utf8')) as { archiveFile: string };
const isolatedConsumers: string[] = [];

afterEach(() => {
  for (const directory of isolatedConsumers.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('PortOrbit Ships package contract', () => {
  it('creates the fixed standard corvette with the library defaults', () => {
    const first = createPlayer();
    const second = createPlayer();
    try {
      expect(first.template).toEqual(second.template);
      expect(first.template.definition.dimensions.length).toBe(41);
      expect(first.controller.id).toBe('spieler');
      expect(first.controller.warnings).toEqual([]);
      expect(first.controller.moduleList()).toHaveLength(15);
      expect(first.controller.loadout()).toEqual(first.template.loadout);
      expect(first.controller.state).toMatchObject({
        time: 0,
        position: { x: 0, y: 0 },
        velocity: { x: 0, y: 0 },
        angle: -Math.PI / 2,
        angularVelocity: 0,
        hull: first.controller.stats.maxHull,
        shield: first.controller.stats.maxShield,
        energy: first.controller.stats.energyCapacity,
        fuel: first.controller.stats.fuelCapacity,
        cargo: [],
        controls: { flightAssist: true, throttle: 0, strafe: 0, turn: 0, brake: false },
      });
    } finally {
      first.controller.dispose();
      second.controller.dispose();
    }
  });

  it('imports the core export in a clean consumer without installing PixiJS', () => {
    const consumer = mkdtempSync(path.join(tmpdir(), 'portorbit-core-consumer-'));
    isolatedConsumers.push(consumer);
    writeFileSync(path.join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
    const archivePath = path.join(root, '.cache/ships', lock.archiveFile);

    execFileSync('npm', [
      'install', '--prefix', consumer, '--no-save', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error', archivePath,
    ], { cwd: consumer, encoding: 'utf8', stdio: 'pipe', timeout: 30_000 });

    expect(existsSync(path.join(consumer, 'node_modules/pixi.js'))).toBe(false);
    const result = execFileSync(process.execPath, [
      '--input-type=module',
      '-e',
      "import { ShipGenerator } from '@starforge/ships/core'; const ship = new ShipGenerator().generate({ seed: 'katalog-corvette-a', role: 'corvette', size: 'M' }); if (ship.definition.dimensions.length !== 41) process.exit(1); console.log('core-consumer-ok');",
    ], { cwd: consumer, encoding: 'utf8', stdio: 'pipe', timeout: 10_000 });
    expect(result).toContain('core-consumer-ok');
  }, 40_000);

  it('exports the Pixi renderer API while the consumer uses one exact PixiJS version', async () => {
    const pixiPackage = JSON.parse(readFileSync(path.join(root, 'node_modules/pixi.js/package.json'), 'utf8')) as { version: string };
    const shipsPixi = await import('@starforge/ships/pixi');
    expect(pixiPackage.version).toBe('8.23.0');
    expect(shipsPixi.Camera).toBeTypeOf('function');
    expect(shipsPixi.ShipRenderer).toBeTypeOf('function');
    expect(shipsPixi.destroyEffectTextures).toBeTypeOf('function');
  });
});
