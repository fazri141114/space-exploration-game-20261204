// Everything the player sees: the star map, the planets, the ship, the
// resource readouts, the discovery log and the title and end screens. One
// file, one job: drawing, nothing else.

import { VIEW_W, VIEW_H, WORLDS, SURVEY_RANGE } from './config.js';
import { missionScore } from './world.js';

const FONT = 'system-ui, "Segoe UI", sans-serif';
const MONO = '"SF Mono", "Cascadia Code", Consolas, monospace';

function bar(ctx, x, y, w, h, frac, fill, label, value) {
  ctx.fillStyle = 'rgba(8, 14, 26, 0.82)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.min(1, Math.max(0, frac))), h - 4);
  ctx.strokeStyle = 'rgba(160, 200, 240, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  ctx.fillStyle = '#dfe9f5';
  ctx.font = `bold 11px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 6, y + h / 2 + 0.5);
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w - 6, y + h / 2 + 0.5);
}

function planetGradient(ctx, w, cx, cy) {
  const g = ctx.createRadialGradient(cx - w.r * 0.35, cy - w.r * 0.4, w.r * 0.1, cx, cy, w.r);
  g.addColorStop(0, w.colours[2] || w.colours[0]);
  g.addColorStop(0.55, w.colours[0]);
  g.addColorStop(1, w.colours[1]);
  return g;
}

function drawPlanet(ctx, w, surveyed, t) {
  const { x, y, r } = w;
  ctx.save();
  if (w.kind === 'station') {
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.4) * 0.06);
    ctx.fillStyle = '#5f7488';
    ctx.fillRect(-r, -8, r * 2, 16);
    ctx.fillStyle = '#c8d2dc';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8fb8d8';
    ctx.fillRect(-r - 14, -4, 14, 8);
    ctx.fillRect(r, -4, 14, 8);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = planetGradient(ctx, w, x, y);
    ctx.fill();
    if (w.kind === 'gas giant') {
      ctx.strokeStyle = 'rgba(242, 212, 146, 0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.65, r * 0.32, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(122, 74, 138, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.45, r * 0.26, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (w.kind === 'ocean') {
      ctx.fillStyle = 'rgba(232, 244, 248, 0.75)';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.3, y - r * 0.25, r * 0.34, r * 0.16, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + r * 0.35, y + r * 0.3, r * 0.26, r * 0.12, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (w.kind === 'volcanic') {
      ctx.fillStyle = 'rgba(242, 165, 65, 0.9)';
      for (let i = 0; i < 4; i++) {
        const a = t * 0.3 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, 4 + (i % 2) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (w.kind === 'ice') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.7, y + r * 0.1);
      ctx.lineTo(x - r * 0.1, y - r * 0.35);
      ctx.lineTo(x + r * 0.55, y + r * 0.05);
      ctx.stroke();
    }
    if (w.kind === 'desert ruins') {
      ctx.fillStyle = 'rgba(107, 74, 47, 0.9)';
      ctx.fillRect(x - r * 0.3, y - r * 0.55, 8, 14);
      ctx.fillRect(x + r * 0.1, y - r * 0.45, 8, 12);
      ctx.beginPath();
      ctx.arc(x + r * 0.2, y - r * 0.5, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#e8b64c';
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.strokeStyle = surveyed ? 'rgba(120, 220, 140, 0.9)' : 'rgba(160, 200, 240, 0.35)';
  ctx.lineWidth = surveyed ? 2 : 1;
  ctx.beginPath();
  ctx.arc(x, y, r + 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `bold 13px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = surveyed ? '#8fe6a0' : '#cfe0f2';
  ctx.fillText(`${surveyed ? '✓ ' : ''}${w.name}`, x, y + r + 12);
  ctx.font = `11px ${MONO}`;
  ctx.fillStyle = 'rgba(207, 224, 242, 0.75)';
  ctx.fillText(w.resource, x, y + r + 30);
}

function drawShip(ctx, ship, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  if (ship.thrusting) {
    const flick = 14 + Math.sin(t * 42) * 6;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-12 - flick, 0);
    ctx.lineTo(-12, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.moveTo(-12, 3.5);
    ctx.lineTo(-12 - flick * 0.55, 0);
    ctx.lineTo(-12, -3.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.rotate(ship.angle);
  ctx.fillStyle = '#e8eef5';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, 9);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-12, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e84c4c';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(2, 4);
  ctx.lineTo(2, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fd4e8';
  ctx.beginPath();
  ctx.arc(4, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, game) {
  const { ship, world } = game;
  ctx.fillStyle = 'rgba(6, 12, 22, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, 46);
  ctx.fillStyle = '#e8b64c';
  ctx.font = `bold 17px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('NUSANTARA DRIFT', 14, 24);
  ctx.fillStyle = '#9fb8d4';
  ctx.font = `12px ${MONO}`;
  ctx.fillText('SURVEY SHIP KRI BINTANG KEJORA · PELANGI SYSTEM', 218, 24);
  const mm = Math.floor(world.missionTime / 60);
  const ss = Math.floor(world.missionTime % 60).toString().padStart(2, '0');
  ctx.textAlign = 'right';
  ctx.fillStyle = '#dfe9f5';
  ctx.font = `bold 14px ${MONO}`;
  ctx.fillText(`MISSION ${mm}:${ss}   SCORE ${missionScore(world, ship)}`, VIEW_W - 14, 24);

  ctx.fillStyle = 'rgba(6, 12, 22, 0.72)';
  ctx.fillRect(12, 58, 208, 148);
  ctx.strokeStyle = 'rgba(160, 200, 240, 0.35)';
  ctx.strokeRect(12.5, 58.5, 208, 148);
  ctx.fillStyle = '#9fb8d4';
  ctx.font = `bold 11px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.fillText('SHIP RESOURCES', 22, 74);
  bar(ctx, 22, 84, 188, 18, ship.fuel / 100, ship.fuel < 25 ? '#e84c4c' : '#e8b64c', 'FUEL', `${Math.ceil(ship.fuel)}%`);
  bar(ctx, 22, 108, 188, 18, ship.hull / 100, ship.hull < 30 ? '#e84c4c' : '#7fd4e8', 'HULL', `${Math.ceil(ship.hull)}%`);
  ctx.font = `13px ${MONO}`;
  ctx.fillStyle = '#dfe9f5';
  const rows = [
    ['DATA', `${world.data}`],
    ['MINERALS', `${world.minerals}`],
    ['CREDITS', `${world.credits}`],
    ['RELICS', `${world.relics} / 1`],
    ['WORLDS CHARTED', `${world.surveyed.size} / 8`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 142 + i * 13;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9fb8d4';
    ctx.fillText(k, 22, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(v, 210, y);
  });

  const logW = 296;
  const logX = VIEW_W - logW - 12;
  ctx.fillStyle = 'rgba(6, 12, 22, 0.72)';
  ctx.fillRect(logX, 58, logW, 258);
  ctx.strokeStyle = 'rgba(160, 200, 240, 0.35)';
  ctx.strokeRect(logX + 0.5, 58.5, logW, 258);
  ctx.fillStyle = '#9fb8d4';
  ctx.font = `bold 11px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.fillText('DISCOVERY LOG — WHAT WAS FOUND', logX + 10, 74);
  if (world.log.length === 0) {
    ctx.fillStyle = 'rgba(207, 224, 242, 0.65)';
    ctx.font = `12px ${MONO}`;
    ctx.fillText('No surveys yet. Fly close to a', logX + 10, 98);
    ctx.fillText('world and press E to survey it.', logX + 10, 116);
  }
  let y = 92;
  for (const entry of world.log.slice(0, 4)) {
    ctx.fillStyle = '#8fe6a0';
    ctx.font = `bold 12px ${MONO}`;
    ctx.fillText(`✓ ${entry.name} — ${entry.resource}`, logX + 10, y);
    y += 15;
    ctx.fillStyle = '#dfe9f5';
    ctx.font = `11px ${MONO}`;
    const words = entry.text.split(' ');
    let line = '';
    for (const word of words) {
      if ((line + word).length > 42) {
        ctx.fillText(line, logX + 10, y);
        y += 13;
        line = '';
      }
      line += `${word} `;
    }
    if (line.trim()) { ctx.fillText(line, logX + 10, y); y += 13; }
    ctx.fillStyle = '#e8b64c';
    ctx.fillText(entry.yieldText, logX + 10, y);
    y += 22;
  }

  ctx.fillStyle = 'rgba(6, 12, 22, 0.72)';
  ctx.fillRect(12, VIEW_H - 34, 560, 22);
  ctx.fillStyle = '#9fb8d4';
  ctx.font = `12px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.fillText('W A S D / arrows thrust · S brake · SPACE scan · E survey · click sets nav marker · R restart', 20, VIEW_H - 22);

  if (world.toast && world.toastTime > 0) {
    ctx.fillStyle = 'rgba(20, 60, 30, 0.88)';
    ctx.fillRect(340, 56, 600, 26);
    ctx.strokeStyle = '#8fe6a0';
    ctx.strokeRect(340.5, 56.5, 600, 26);
    ctx.fillStyle = '#c9f5d2';
    ctx.font = `bold 13px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(world.toast, 640, 70);
  }
}

function drawPrompt(ctx, game) {
  const { ship, world } = game;
  if (world.done || world.over) return;
  const near = game.nearWorld;
  if (!near) return;
  if (world.surveyTarget) {
    const pct = Math.floor(world.surveyProgress * 100);
    ctx.fillStyle = 'rgba(6, 12, 22, 0.85)';
    ctx.fillRect(440, VIEW_H - 96, 400, 52);
    ctx.strokeStyle = '#e8b64c';
    ctx.strokeRect(440.5, VIEW_H - 95.5, 400, 52);
    ctx.fillStyle = '#dfe9f5';
    ctx.font = `bold 13px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(`SURVEYING ${near.name}… ${pct}%`, 640, VIEW_H - 76);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(452, VIEW_H - 62, 376 * world.surveyProgress, 8);
    return;
  }
  if (near.kind === 'station') {
    ctx.fillStyle = 'rgba(6, 12, 22, 0.85)';
    ctx.fillRect(440, VIEW_H - 96, 400, 30);
    ctx.fillStyle = '#8fe6a0';
    ctx.font = `bold 13px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText('DOCKED AT MERDEKA — REFUELLING · REPAIRING', 640, VIEW_H - 80);
    return;
  }
  if (world.surveyed.has(near.id)) {
    ctx.fillStyle = 'rgba(6, 12, 22, 0.7)';
    ctx.fillRect(440, VIEW_H - 96, 400, 30);
    ctx.fillStyle = '#8fe6a0';
    ctx.font = `bold 13px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${near.name} ALREADY CHARTED ✓`, 640, VIEW_H - 80);
    return;
  }
  ctx.fillStyle = 'rgba(6, 12, 22, 0.85)';
  ctx.fillRect(440, VIEW_H - 96, 400, 30);
  ctx.fillStyle = '#e8b64c';
  ctx.font = `bold 13px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(`PRESS E TO SURVEY ${near.name} — ${near.resource.toUpperCase()}`, 640, VIEW_H - 80);
}

function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(4, 8, 16, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#e8b64c';
  ctx.font = `bold 54px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText('NUSANTARA DRIFT', VIEW_W / 2, 210);
  ctx.fillStyle = '#7fd4e8';
  ctx.font = `bold 20px ${MONO}`;
  ctx.fillText('A SURVEY OF THE PELANGI SYSTEM', VIEW_W / 2, 252);
  ctx.fillStyle = '#dfe9f5';
  ctx.font = `15px ${MONO}`;
  ctx.fillText('Pilot the survey ship KRI Bintang Kejora across eight worlds.', VIEW_W / 2, 320);
  ctx.fillText('Chart every world, gather data and minerals, mind your fuel —', VIEW_W / 2, 344);
  ctx.fillText('and bring the log home to Merdeka Station.', VIEW_W / 2, 368);
  ctx.fillStyle = '#9fb8d4';
  ctx.font = `13px ${MONO}`;
  ctx.fillText('W A S D / arrows — thrust & steer      S — brake      SPACE — scan', VIEW_W / 2, 420);
  ctx.fillText('E — survey a world      click — set nav marker      R — restart', VIEW_W / 2, 442);
  if (Math.sin(t * 3) > -0.2) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 18px ${MONO}`;
    ctx.fillText('PRESS ANY KEY TO LAUNCH', VIEW_W / 2, 510);
  }
  ctx.fillStyle = 'rgba(159, 184, 212, 0.8)';
  ctx.font = `12px ${MONO}`;
  ctx.fillText('8 worlds · fuel is a decision · every survey changes the route', VIEW_W / 2, 570);
}

function drawEnd(ctx, game) {
  const { ship, world } = game;
  ctx.fillStyle = 'rgba(4, 8, 16, 0.85)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (world.done) {
    ctx.fillStyle = '#8fe6a0';
    ctx.font = `bold 46px ${MONO}`;
    ctx.fillText('MISSION COMPLETE', VIEW_W / 2, 180);
    ctx.fillStyle = '#dfe9f5';
    ctx.font = `17px ${MONO}`;
    ctx.fillText('All eight worlds of the Pelangi system are charted.', VIEW_W / 2, 226);
  } else {
    ctx.fillStyle = '#e84c4c';
    ctx.font = `bold 46px ${MONO}`;
    ctx.fillText(world.overReason === 'hull' ? 'SHIP LOST' : 'STRANDED IN DEEP SPACE', VIEW_W / 2, 180);
    ctx.fillStyle = '#dfe9f5';
    ctx.font = `17px ${MONO}`;
    ctx.fillText(
      world.overReason === 'hull'
        ? 'The hull gave out among the asteroids of the Karang Belt.'
        : 'Fuel ran dry far from Merdeka Station. The log drifts home alone.',
      VIEW_W / 2, 226,
    );
  }
  ctx.fillStyle = '#e8b64c';
  ctx.font = `bold 22px ${MONO}`;
  ctx.fillText(`FINAL SCORE ${missionScore(world, ship)}`, VIEW_W / 2, 286);
  ctx.fillStyle = '#dfe9f5';
  ctx.font = `15px ${MONO}`;
  ctx.fillText(
    `Data ${world.data} · Minerals ${world.minerals} · Credits ${world.credits} · Relics ${world.relics} · Worlds ${world.surveyed.size} / 8 · Time ${Math.floor(world.missionTime / 60)}:${Math.floor(world.missionTime % 60).toString().padStart(2, '0')}`,
    VIEW_W / 2, 322,
  );
  ctx.fillStyle = '#9fb8d4';
  ctx.font = `13px ${MONO}`;
  ctx.fillText('PRESS R TO FLY AGAIN', VIEW_W / 2, 380);
}

export function render(ctx, game, t) {
  const { ship, world, camera, zoom } = game;
  ctx.fillStyle = '#04060d';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.translate(VIEW_W / 2 - camera.x * zoom, VIEW_H / 2 - camera.y * zoom);
  ctx.scale(zoom, zoom);
  for (const s of world.stars) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.fillStyle = s.warm ? `rgba(255, 214, 150, ${a})` : `rgba(200, 220, 255, ${a})`;
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  for (const w of WORLDS) drawPlanet(ctx, w, world.surveyed.has(w.id), t);
  ctx.fillStyle = '#9a8a7a';
  for (const a of world.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.beginPath();
    for (let i = 0; i < a.jag.length; i++) {
      const ang = (i / a.jag.length) * Math.PI * 2;
      const rr = a.r * a.jag[i];
      if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 50, 40, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
  if (game.marker) {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(game.marker.x, game.marker.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(game.marker.x, game.marker.y);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-9, -9, 18, 18);
    ctx.restore();
  }
  if (world.scanPulse > 0) {
    const pr = (1 - world.scanPulse) * 420;
    ctx.strokeStyle = `rgba(127, 212, 232, ${world.scanPulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, pr, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawShip(ctx, ship, t);
  ctx.restore();

  const camLabel = `MAP ${Math.round(camera.x)}, ${Math.round(camera.y)} · ZOOM ${zoom.toFixed(1)}×`;
  ctx.fillStyle = 'rgba(159, 184, 212, 0.85)';
  ctx.font = `11px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(camLabel, VIEW_W - 14, VIEW_H - 44);

  drawHud(ctx, game);
  drawPrompt(ctx, game);
  if (game.phase === 'title') drawTitle(ctx, t);
  if (game.phase === 'end') drawEnd(ctx, game);
}
