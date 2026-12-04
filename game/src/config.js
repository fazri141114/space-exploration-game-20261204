// NUSANTARA DRIFT — configuration: canvas size, world size, physics and the
// eight worlds of the Pelangi system worth surveying. One file, one job:
// every number the rest of the game tunes against lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 4200;
export const WORLD_H = 2800;

export const SHIP_THRUST = 260;
export const SHIP_TURN = 3.4;
export const SHIP_DRAG = 0.35;
export const SHIP_MAX_SPEED = 420;
export const FUEL_BURN_PER_SECOND = 2.6;
export const FUEL_START = 100;
export const HULL_START = 100;
export const SURVEY_TIME = 2.5;
export const SURVEY_RANGE = 110;
export const MISSION_PAR_SECONDS = 480;

// A world worth reaching: its place on the map, how it looks, what a survey
// of it finds, and what that finding is worth.
export const WORLDS = [
  {
    id: 'merdeka', name: 'MERDEKA STATION', kind: 'station',
    x: 620, y: 1400, r: 46,
    colours: ['#c8d2dc', '#5f7488', '#e8b64c'],
    resource: 'Fuel depot', yieldText: 'Refuel + repairs',
    finding: 'Home port. Tanks topped up, hull patched, crew fed.',
    data: 0, minerals: 0, credits: 0,
  },
  {
    id: 'pelangi', name: 'PELANGI', kind: 'gas giant',
    x: 1150, y: 520, r: 92,
    colours: ['#e8a34c', '#c96a3b', '#f2d492', '#7a4a8a'],
    resource: 'Helium-3', yieldText: '+40 Data · +25 Minerals',
    finding: 'Banded giant. Scooped helium-3 from the upper clouds; storm bands hide a calm eye.',
    data: 40, minerals: 25, credits: 30,
  },
  {
    id: 'samudra', name: 'SAMUDRA', kind: 'ocean',
    x: 1980, y: 420, r: 74,
    colours: ['#2e7fd6', '#1c4f8a', '#7fd4e8', '#e8f4f8'],
    resource: 'Liquid water', yieldText: '+35 Data · +20 Minerals',
    finding: 'Endless ocean. Sonar caught whale-song echoes under the ice shelf — something lives here.',
    data: 35, minerals: 20, credits: 25,
  },
  {
    id: 'api', name: 'API', kind: 'volcanic',
    x: 2680, y: 720, r: 66,
    colours: ['#d63b1e', '#7a1a08', '#f2a541', '#3a3a3a'],
    resource: 'Rare metals', yieldText: '+30 Data · +45 Minerals',
    finding: 'Volcano world. Lava flows expose veins of rare metal; the ground trembles every hour.',
    data: 30, minerals: 45, credits: 35,
  },
  {
    id: 'rimba', name: 'RIMBA', kind: 'jungle',
    x: 3360, y: 1120, r: 78,
    colours: ['#2f9e44', '#14532d', '#a3e635', '#f2d492'],
    resource: 'Bio samples', yieldText: '+50 Data · +15 Minerals',
    finding: 'Jungle canopy from orbit. Spore clouds glow at dusk; samples show unknown DNA.',
    data: 50, minerals: 15, credits: 40,
  },
  {
    id: 'es', name: 'ES', kind: 'ice',
    x: 3480, y: 1980, r: 62,
    colours: ['#cfe8f5', '#7fb8d8', '#ffffff', '#5f8fb0'],
    resource: 'Ice cores', yieldText: '+30 Data · +30 Minerals',
    finding: 'Frozen world. Ice cores hold bubbles of ancient air — a climate record a million years deep.',
    data: 30, minerals: 30, credits: 25,
  },
  {
    id: 'pasir', name: 'PASIR', kind: 'desert ruins',
    x: 2450, y: 2160, r: 70,
    colours: ['#d9a441', '#8a5a1e', '#f2d492', '#6b4a2f'],
    resource: 'Ancient relic', yieldText: '+45 Data · +10 Minerals · +1 Relic',
    finding: 'Desert ruins. A buried gate hums with old power — the first relic of a vanished people.',
    data: 45, minerals: 10, credits: 60,
  },
  {
    id: 'karang', name: 'KARANG BELT', kind: 'asteroid field',
    x: 1520, y: 1980, r: 58,
    colours: ['#9a8a7a', '#5f5348', '#c9b8a3', '#e8b64c'],
    resource: 'Ore cache', yieldText: '+25 Data · +50 Minerals',
    finding: 'Asteroid belt. A cracked ore-hauler drifts here, cargo intact — a free load of refined ore.',
    data: 25, minerals: 50, credits: 30,
  },
  {
    id: 'bulan', name: 'BULAN KECIL', kind: 'moon',
    x: 900, y: 2180, r: 40,
    colours: ['#b8bcc4', '#6f7480', '#e8e8e8', '#4a4e58'],
    resource: 'Survey beacon', yieldText: '+30 Data · +1 Beacon',
    finding: 'Quiet grey moon. Planted the survey beacon — the system map is complete from here.',
    data: 30, minerals: 0, credits: 20,
  },
];

export const SURVEYABLE = WORLDS.filter((w) => w.kind !== 'station');
export const ASTEROID_COUNT = 26;
export const STAR_COUNT = 420;
