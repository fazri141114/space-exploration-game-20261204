// Screenshot set-ups: ?shot=start | play | survey | end puts the game in a
// fixed, readable state so the four screenshots each show the game at its
// best. The states are built from the same world and ship the player gets —
// no fake art, only the game itself, staged.

import { worldById } from './world.js';

export function applyShot(game, shot) {
  const { ship, world } = game;
  if (shot === 'start') {
    game.phase = 'title';
    game.camera.x = ship.x;
    game.camera.y = ship.y;
    return;
  }
  if (shot === 'play') {
    game.phase = 'play';
    ship.x = 1980; ship.y = 620; ship.vx = 40; ship.vy = 18;
    ship.angle = 0.35; ship.fuel = 72; ship.hull = 88;
    ship.thrusting = true;
    // Zoomed-out framing: the ship, Samudra, Pelangi and Api all in frame.
    game.zoom = 0.62;
    game.camera.x = ship.x;
    game.camera.y = ship.y;
    world.missionTime = 214;
    world.scanPulse = 0.55;
    game.marker = { x: 2680, y: 720 };
    for (const id of ['pelangi', 'samudra', 'rimba']) {
      const w = worldById(id);
      world.surveyed.add(id);
      world.data += w.data;
      world.minerals += w.minerals;
      world.credits += w.credits;
      world.log.push({ name: w.name, resource: w.resource, text: w.finding, yieldText: w.yieldText });
    }
    world.log.reverse();
    world.toast = 'SURVEYED RIMBA — +50 Data · +15 Minerals';
    world.toastTime = 5;
    game.nearWorld = worldById('samudra');
    return;
  }
  if (shot === 'survey') {
    game.phase = 'play';
    ship.x = 2450; ship.y = 2280; ship.vx = 6; ship.vy = -4;
    ship.angle = -Math.PI / 2; ship.fuel = 58; ship.hull = 81;
    game.zoom = 0.85;
    game.camera.x = ship.x;
    game.camera.y = ship.y;
    world.missionTime = 341;
    const pasir = worldById('pasir');
    world.surveyTarget = pasir;
    world.surveyProgress = 0.62;
    game.nearWorld = pasir;
    for (const id of ['pelangi', 'samudra', 'api', 'rimba', 'es']) {
      const w = worldById(id);
      world.surveyed.add(id);
      world.data += w.data;
      world.minerals += w.minerals;
      world.credits += w.credits;
      world.log.push({ name: w.name, resource: w.resource, text: w.finding, yieldText: w.yieldText });
    }
    world.log.reverse();
    return;
  }
  if (shot === 'end') {
    game.phase = 'end';
    ship.x = 620; ship.y = 1240; ship.fuel = 24; ship.hull = 92;
    game.camera.x = ship.x;
    game.camera.y = ship.y;
    world.missionTime = 447;
    for (const id of ['pelangi', 'samudra', 'api', 'rimba', 'es', 'pasir', 'karang', 'bulan']) {
      const w = worldById(id);
      world.surveyed.add(id);
      world.data += w.data;
      world.minerals += w.minerals;
      world.credits += w.credits;
      if (id === 'pasir') world.relics += 1;
      if (id === 'bulan') world.beacons += 1;
      world.log.push({ name: w.name, resource: w.resource, text: w.finding, yieldText: w.yieldText });
    }
    world.log.reverse();
    world.done = true;
  }
}
