// The Pelangi system itself: the starfield, the drifting asteroids, and the
// survey state — which worlds are charted, what the log says, what a survey
// is worth. One file, one job: the world and what has been found in it.

import { WORLDS, SURVEYABLE, ASTEROID_COUNT, STAR_COUNT, WORLD_W, WORLD_H, SURVEY_TIME } from './config.js';
import { makeRng } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: rng() * WORLD_W, y: rng() * WORLD_H,
      r: 0.6 + rng() * 1.8, tw: rng() * Math.PI * 2,
      warm: rng() < 0.22,
    });
  }
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    const inBelt = i < 16;
    const cx = inBelt ? 1520 + (rng() - 0.5) * 700 : rng() * WORLD_W;
    const cy = inBelt ? 1980 + (rng() - 0.5) * 520 : rng() * WORLD_H;
    asteroids.push({
      x: cx, y: cy, r: 10 + rng() * 22,
      vx: (rng() - 0.5) * 14, vy: (rng() - 0.5) * 14,
      rot: rng() * Math.PI * 2, spin: (rng() - 0.5) * 0.5,
      jag: Array.from({ length: 9 }, () => 0.72 + rng() * 0.5),
    });
  }
  return {
    stars,
    asteroids,
    surveyed: new Set(),
    log: [],
    data: 0,
    minerals: 0,
    credits: 0,
    relics: 0,
    beacons: 0,
    surveyTarget: null,
    surveyProgress: 0,
    scanPulse: 0,
    toast: null,
    toastTime: 0,
    missionTime: 0,
    done: false,
    over: false,
    overReason: '',
  };
}

export function nearestWorld(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const w of WORLDS) {
    const d = Math.hypot(w.x - x, w.y - y) - w.r;
    if (d < bestD) { bestD = d; best = w; }
  }
  return { world: best, gap: bestD };
}

export function worldById(id) {
  return WORLDS.find((w) => w.id === id);
}

export function startSurvey(world, target) {
  world.surveyTarget = target;
  world.surveyProgress = 0;
}

export function cancelSurvey(world) {
  world.surveyTarget = null;
  world.surveyProgress = 0;
}

export function finishSurvey(world, target) {
  world.surveyed.add(target.id);
  world.data += target.data;
  world.minerals += target.minerals;
  world.credits += target.credits;
  if (target.id === 'pasir') world.relics += 1;
  if (target.id === 'bulan') world.beacons += 1;
  world.log.unshift({
    name: target.name,
    resource: target.resource,
    text: target.finding,
    yieldText: target.yieldText,
  });
  world.toast = `SURVEYED ${target.name} — ${target.yieldText}`;
  world.toastTime = 5;
  world.surveyTarget = null;
  world.surveyProgress = 0;
  if (world.surveyed.size >= SURVEYABLE.length) world.done = true;
}

export function stepWorld(world, dt) {
  world.missionTime += dt;
  for (const a of world.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.spin * dt;
    if (a.x < 20 || a.x > WORLD_W - 20) a.vx *= -1;
    if (a.y < 20 || a.y > WORLD_H - 20) a.vy *= -1;
  }
  if (world.scanPulse > 0) world.scanPulse = Math.max(0, world.scanPulse - dt * 1.4);
  if (world.toastTime > 0) world.toastTime -= dt;
  if (world.surveyTarget) {
    world.surveyProgress += dt / SURVEY_TIME;
    if (world.surveyProgress >= 1) finishSurvey(world, world.surveyTarget);
  }
}

export function missionScore(world, ship) {
  const timeBonus = Math.max(0, 480 - Math.floor(world.missionTime));
  return world.data * 10 + world.minerals * 5 + world.credits * 2
    + world.relics * 50 + world.beacons * 40
    + Math.floor(ship.hull) + timeBonus;
}
