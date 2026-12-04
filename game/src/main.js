// NUSANTARA DRIFT — bootstrap and game loop: poll input, step the ship and
// the world, run surveys and collisions, keep the camera on the ship, and
// draw every frame. One file, one job: the loop that ties the rest together.

import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, SURVEY_RANGE } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createShip, stepShip, damageShip, refuelShip } from './ship.js';
import { createWorld, nearestWorld, startSurvey, cancelSurvey, stepWorld } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const input = createInput(canvas);
const audio = createAudio();

function newGame() {
  return {
    phase: 'title',
    ship: createShip(),
    world: createWorld(20261204),
    camera: { x: 620, y: 1240 },
    zoom: 1,
    marker: null,
    nearWorld: null,
    time: 0,
  };
}

let game = newGame();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(game, shot);

function resetGame() {
  game = newGame();
  game.phase = 'play';
}

function step(dt) {
  const { ship, world } = game;
  input.poll();
  if (game.phase === 'title') {
    if (input.anyKey) {
      game.phase = 'play';
      audio.unlock();
    }
    input.consume();
    return;
  }
  if (game.phase === 'end') {
    if (input.restartPressed) resetGame();
    input.consume();
    return;
  }

  const speed = stepShip(ship, input, dt);
  audio.thrust(ship.thrusting && ship.fuel > 0);
  stepWorld(world, dt);

  const { world: near, gap } = nearestWorld(ship.x, ship.y);
  game.nearWorld = gap < SURVEY_RANGE + near.r * 0.4 ? near : null;

  if (game.nearWorld && game.nearWorld.kind === 'station' && gap < 60) {
    refuelShip(ship, dt);
    if (Math.random() < dt * 0.5) audio.refuel();
  }

  if (input.surveyPressed && game.nearWorld && !world.surveyTarget) {
    const target = game.nearWorld;
    if (target.kind !== 'station' && !world.surveyed.has(target.id) && speed < 160) {
      startSurvey(world, target);
      audio.surveyStart();
    }
  }
  if (world.surveyTarget) {
    const target = world.surveyTarget;
    const d = Math.hypot(target.x - ship.x, target.y - ship.y) - target.r;
    if (d > SURVEY_RANGE + 40 || speed > 200) cancelSurvey(world);
  }
  const wasSurveying = world.surveyTarget !== null;
  if (wasSurveying && world.surveyTarget === null && world.toastTime > 4.9) audio.surveyDone();

  if (input.scanPressed && world.scanPulse <= 0) {
    world.scanPulse = 1;
    audio.scan();
  }

  if (input.markerFresh && input.marker) {
    const wx = game.camera.x + (input.marker.x - VIEW_W / 2) / game.zoom;
    const wy = game.camera.y + (input.marker.y - VIEW_H / 2) / game.zoom;
    game.marker = { x: wx, y: wy };
  }

  for (const a of world.asteroids) {
    const d = Math.hypot(a.x - ship.x, a.y - ship.y);
    if (d < a.r + 14) {
      const nx = (ship.x - a.x) / (d || 1);
      const ny = (ship.y - a.y) / (d || 1);
      ship.x = a.x + nx * (a.r + 15);
      ship.y = a.y + ny * (a.r + 15);
      ship.vx = nx * 160 + a.vx;
      ship.vy = ny * 160 + a.vy;
      damageShip(ship, 9);
      audio.bump();
      if (ship.hull <= 0) {
        world.over = true;
        world.overReason = 'hull';
        game.phase = 'end';
        audio.thrust(false);
        audio.lose();
      }
    }
  }

  if (world.done) {
    game.phase = 'end';
    audio.thrust(false);
    audio.win();
  } else if (ship.stranded && game.nearWorld?.kind !== 'station') {
    const nearStation = Math.hypot(620 - ship.x, 1400 - ship.y) > 220;
    if (nearStation) {
      world.over = true;
      world.overReason = 'fuel';
      game.phase = 'end';
      audio.thrust(false);
      audio.lose();
    }
  }

  if (input.restartPressed) resetGame();

  const tx = ship.x - VIEW_W / 2 / game.zoom;
  const ty = ship.y - VIEW_H / 2 / game.zoom;
  game.camera.x += (tx - game.camera.x) * Math.min(1, dt * 4);
  game.camera.y += (ty - game.camera.y) * Math.min(1, dt * 4);
  game.camera.x = Math.max(VIEW_W / 2 / game.zoom - 100, Math.min(WORLD_W - VIEW_W / 2 / game.zoom + 100, game.camera.x));
  game.camera.y = Math.max(VIEW_H / 2 / game.zoom - 100, Math.min(WORLD_H - VIEW_H / 2 / game.zoom + 100, game.camera.y));

  input.consume();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  // A ?shot= set-up is a staged still: the state is complete as applyShot
  // left it, so the loop renders without stepping the world (the survey bar
  // stays mid-survey, the scan pulse stays lit, the camera stays framed).
  if (!shot) step(dt);
  render(ctx, game, game.time);
  requestAnimationFrame(frame);
}

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  game.zoom = Math.max(0.55, Math.min(1.5, game.zoom * (e.deltaY > 0 ? 0.92 : 1.09)));
}, { passive: false });

window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
requestAnimationFrame(frame);
