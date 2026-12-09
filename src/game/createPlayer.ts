import {
  ComponentLibrary,
  ShipController,
  ShipGenerator,
  createDefaultModuleRegistry,
} from '@starforge/ships/core';

export interface PlayerBundle {
  library: ComponentLibrary;
  registry: ReturnType<typeof createDefaultModuleRegistry>;
  template: ReturnType<ShipGenerator['generate']>;
  controller: ShipController;
}

export function createPlayer(): PlayerBundle {
  const library = new ComponentLibrary();
  const registry = createDefaultModuleRegistry();
  const template = new ShipGenerator(library, registry).generate({
    seed: 'katalog-corvette-a',
    role: 'corvette',
    size: 'M',
  });
  const controller = ShipController.fromTemplate(template, {
    id: 'spieler',
    position: { x: 0, y: 0 },
    angle: -Math.PI / 2,
    library,
    registry,
  });

  if (controller.warnings.length > 0) {
    const warnings = [...controller.warnings];
    controller.dispose();
    throw new Error(`Das festgelegte Startschiff ist ungültig: ${warnings.join('; ')}`);
  }

  return { library, registry, template, controller };
}
