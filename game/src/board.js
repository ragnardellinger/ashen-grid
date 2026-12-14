// Board geometry: terrain, cover direction, line of sight, movement, hit chance.
import { MAP_W, MAP_H, TERRAIN } from './data-maps.js';
import { clamp, dist } from './rng.js';

export const key = (x, y) => x + ',' + y;
export const inBoard = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;
export const tileAt = (st, x, y) => TERRAIN[st.grid[y][x]] || TERRAIN['.'];
export const charAt = (st, x, y) => st.grid[y][x];
export const unitAt = (st, x, y) => st.units.find((u) => u.hp > 0 && u.x === x && u.y === y);
export const isBurning = (st, x, y) => st.fire.has(key(x, y)) || charAt(st, x, y) === 'L';
export const living = (st, side) => st.units.filter((u) => u.hp > 0 && (!side || u.side === side));

// Bresenham line; walls and grown cover block sight.
export function lineTiles(a, b) {
  const pts = []; let x = a.x, y = a.y;
  const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
  const sx = a.x < b.x ? 1 : -1, sy = a.y < b.y ? 1 : -1;
  let err = dx - dy;
  for (let guard = 0; guard < 64; guard++) {
    pts.push({ x, y });
    if (x === b.x && y === b.y) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
  return pts;
}
export function hasLineOfSight(st, a, b) {
  const pts = lineTiles(a, b);
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    if (tileAt(st, p.x, p.y).wall || st.walls.has(key(p.x, p.y))) return false;
  }
  return true;
}
// Cover only counts from the side the shot comes from: flank to deny it.
export function coverAgainst(st, target, attacker) {
  const t = tileAt(st, target.x, target.y);
  let cover = Math.max(0, t.cover || 0);
  const dx = Math.sign(attacker.x - target.x), dy = Math.sign(attacker.y - target.y);
  const toward = [[target.x + dx, target.y], [target.x, target.y + dy]];
  for (const [x, y] of toward) {
    if (!inBoard(x, y)) continue;
    const c = tileAt(st, x, y);
    if (c.wall || st.walls.has(key(x, y))) cover = Math.max(cover, 40);
    else if (c.cover) cover = Math.max(cover, c.cover);
  }
  if (t.cover < 0) cover = t.cover; // standing in water: exposed
  return cover;
}
export function isFlanked(st, target, attacker) {
  return coverAgainst(st, target, attacker) <= 0 && (tileAt(st, target.x, target.y).cover > 0);
}
// Full hit-chance breakdown: the preview panel shows every line.
export function hitChance(st, attacker, target, opts = {}) {
  const d = dist(attacker, target);
  const lines = [{ label: 'Base aim', value: attacker.aim }];
  let total = attacker.aim;
  const rangeMod = d <= 2 ? 10 : d <= attacker.range ? 0 : -(d - attacker.range) * 8;
  lines.push({ label: d <= 2 ? 'Point blank' : d <= attacker.range ? 'In range' : 'Beyond range', value: rangeMod });
  total += rangeMod;
  const elevA = tileAt(st, attacker.x, attacker.y).elev || 0;
  const elevT = tileAt(st, target.x, target.y).elev || 0;
  if (elevA > elevT) { lines.push({ label: 'High ground', value: 15 }); total += 15; }
  if (elevT > elevA) { lines.push({ label: 'Target above', value: -10 }); total -= 10; }
  const cover = coverAgainst(st, target, attacker);
  if (cover > 0) { lines.push({ label: cover >= 40 ? 'Full cover' : 'Half cover', value: -cover }); total -= cover; }
  else if (cover < 0) { lines.push({ label: 'Exposed in water', value: 10 }); total += 10; }
  else if (isFlanked(st, target, attacker)) { lines.push({ label: 'FLANKED — cover denied', value: 15 }); total += 15; }
  if (target.status.mark) { lines.push({ label: 'Marked prey', value: 20 }); total += 20; }
  if (attacker.buffAim) { lines.push({ label: 'Rally / buffs', value: attacker.buffAim }); total += attacker.buffAim; }
  if (target.buffDodge) { lines.push({ label: 'Target dodging', value: -target.buffDodge }); total -= target.buffDodge; }
  if (st.smoke.has(key(target.x, target.y))) { lines.push({ label: 'Smoke veil', value: -35 }); total -= 35; }
  if (opts.aimBonus) { lines.push({ label: opts.label || 'Ability aim', value: opts.aimBonus }); total += opts.aimBonus; }
  if (opts.overwatch) { lines.push({ label: 'Reaction fire', value: -15 }); total -= 15; }
  return { chance: clamp(Math.round(total), 5, 100), lines, distance: d, cover };
}
// Dijkstra movement: terrain cost, fire costs blood, units block.
export function reachableTiles(st, unit) {
  const budget = unit.move + (unit.bonusMove || 0);
  const cost = new Map([[key(unit.x, unit.y), 0]]);
  const prev = new Map();
  const queue = [{ x: unit.x, y: unit.y, c: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.c - b.c);
    const cur = queue.shift();
    if (cur.c > (cost.get(key(cur.x, cur.y)) ?? 99)) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!inBoard(x, y)) continue;
      const t = tileAt(st, x, y);
      if (t.wall || t.core || st.walls.has(key(x, y))) continue;
      const occ = unitAt(st, x, y);
      if (occ && occ !== unit) continue;
      const step = t.move + (isBurning(st, x, y) ? 1 : 0);
      const nc = cur.c + step;
      if (nc > budget) continue;
      if (nc < (cost.get(key(x, y)) ?? 99)) {
        cost.set(key(x, y), nc); prev.set(key(x, y), key(cur.x, cur.y));
        queue.push({ x, y, c: nc });
      }
    }
  }
  cost.delete(key(unit.x, unit.y));
  return { cost, prev };
}
export function pathTo(reach, x, y) {
  const path = []; let k = key(x, y);
  while (k) { const [px, py] = k.split(',').map(Number); path.unshift({ x: px, y: py }); k = reach.prev.get(k); }
  return path;
}
export function tilesInRadius(cx, cy, r) {
  const out = [];
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++)
    if (inBoard(x, y) && Math.abs(x - cx) + Math.abs(y - cy) <= r + (r > 0 ? 0.5 : 0)) out.push({ x, y });
  return out;
}
export function attackableTargets(st, unit, range = unit.range) {
  return living(st, unit.side === 'player' ? 'enemy' : 'player')
    .filter((t) => dist(unit, t) <= range + 3 && hasLineOfSight(st, unit, t));
}
