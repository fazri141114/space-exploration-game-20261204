// The survey ship KRI Bintang Kejora: position, drift, thrust, fuel and
// hull. One file, one job: how the ship moves and what moving costs.

import {
  SHIP_THRUST, SHIP_TURN, SHIP_DRAG, SHIP_MAX_SPEED,
  FUEL_BURN_PER_SECOND, FUEL_START, HULL_START, WORLD_W, WORLD_H,
} from './config.js';

export function createShip() {
  return {
    x: 620, y: 1240,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    fuel: FUEL_START,
    hull: HULL_START,
    thrusting: false,
    stranded: false,
  };
}

export function stepShip(ship, input, dt) {
  ship.thrusting = false;
  if (input.thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP_THRUST * dt;
    ship.vy += Math.sin(ship.angle) * SHIP_THRUST * dt;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_PER_SECOND * dt);
    ship.thrusting = true;
  }
  ship.angle += input.turn * SHIP_TURN * dt;
  if (input.brake) {
    ship.vx *= Math.max(0, 1 - 3.2 * dt);
    ship.vy *= Math.max(0, 1 - 3.2 * dt);
  }
  const drag = Math.max(0, 1 - SHIP_DRAG * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP_MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP_MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  if (ship.x < 30) { ship.x = 30; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD_W - 30) { ship.x = WORLD_W - 30; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 30) { ship.y = 30; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD_H - 30) { ship.y = WORLD_H - 30; ship.vy = -Math.abs(ship.vy) * 0.5; }
  ship.stranded = ship.fuel <= 0 && speed < 12;
  return speed;
}

export function damageShip(ship, amount) {
  ship.hull = Math.max(0, ship.hull - amount);
}

export function refuelShip(ship, dt) {
  ship.fuel = Math.min(100, ship.fuel + 34 * dt);
  ship.hull = Math.min(100, ship.hull + 12 * dt);
}
