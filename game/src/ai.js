// Enemy AI: advance, take cover, focus fire, flank, use signature behaviours.
import { living, reachableTiles, hitChance, hasLineOfSight, coverAgainst, isBurning, unitAt, key } from './board.js';
import { resolveShot, meleeStrike, moveUnit, applyStatus, applyDamage, log } from './combat.js';
import { dist, cheb } from './rng.js';

function bestTarget(st, unit) {
  const foes = living(st, 'player');
  if (unit.tauntedBy) { const t = st.units.find((u) => u.id === unit.tauntedBy && u.hp > 0); if (t) return t; }
  // Focus fire: lowest HP reachable, marked and exposed preferred.
  return foes.map((f) => {
    let score = 100 - f.hp * 2 - dist(unit, f);
    if (f.status.mark) score += 15;
    if (coverAgainst(st, f, unit) === 0) score += 12;
    if (hasLineOfSight(st, unit, f) && dist(unit, f) <= unit.range) score += 20;
    return { f, score };
  }).sort((a, b) => b.score - a.score)[0]?.f;
}
function scoreTile(st, unit, x, y, target) {
  const probe = { ...unit, x, y };
  let score = 0;
  const d = dist(probe, target);
  if (unit.range <= 2) score -= d * 6;               // melee: close in
  else score -= Math.abs(d - Math.min(unit.range, 6)) * 4; // ranged: sweet spot
  if (hasLineOfSight(st, probe, target) && d <= unit.range) score += 30 + hitChance(st, probe, target).chance / 3;
  score += coverAgainst(st, probe, target) / 2;       // take cover
  if (isBurning(st, x, y)) score -= 60;               // flee the fire
  if (y > st.burnRow) score -= 25;                    // rows about to ignite
  if (unit.ai === 'flank' && coverAgainst(st, target, probe) === 0) score += 25;
  if (unit.ai === 'cover' && coverAgainst(st, probe, target) >= 40) score += 18;
  return score;
}
function moveToward(st, unit, target) {
  if (unit.status.root) { log(st, `${unit.name} is rooted.`); return; }
  const reach = reachableTiles(st, unit);
  let best = null, bestScore = -Infinity;
  for (const k of reach.cost.keys()) {
    const [x, y] = k.split(',').map(Number);
    const s = scoreTile(st, unit, x, y, target);
    if (s > bestScore) { bestScore = s; best = { x, y }; }
  }
  const stayScore = scoreTile(st, unit, unit.x, unit.y, target);
  if (best && bestScore > stayScore + 2) {
    // reconstruct path
    const path = []; let k = key(best.x, best.y);
    while (k) { const [px, py] = k.split(',').map(Number); path.unshift({ x: px, y: py }); k = reach.prev.get(k); }
    moveUnit(st, unit, path);
  }
}
export function enemyActivation(st, unit) {
  if (unit.hp <= 0 || unit.ap <= 0) return;
  const target = bestTarget(st, unit);
  if (!target) return;
  // Signature behaviours first.
  if (unit.ai === 'healer') {
    const hurt = living(st, 'enemy').filter((a) => a.hp < a.maxHp).sort((a, b) => a.hp - b.hp)[0];
    if (hurt && dist(unit, hurt) <= 6) { hurt.hp = Math.min(hurt.maxHp, hurt.hp + 7); log(st, `${unit.name} mends ${hurt.name} +7.`); unit.ap--; }
  }
  if (unit.ai === 'buffer' && unit.ap > 0) {
    living(st, 'enemy').forEach((a) => { if (cheb(a, unit) <= 3) { a.buffAim = (a.buffAim || 0) + 10; a.buffTurns = 2; } });
    log(st, `${unit.name} raises the banner: +10 aim.`); unit.ap--;
  }
  if (unit.ai === 'summon' && unit.ap > 0 && st.round % 3 === 0) {
    const spot = [[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy]) => ({ x: unit.x + dx, y: unit.y + dy }))
      .find((p) => p.x >= 0 && p.y >= 0 && p.x < 12 && p.y < 9 && !unitAt(st, p.x, p.y));
    if (spot) { st.spawnQueue.push({ type: 'cinder-rat', x: spot.x, y: spot.y }); log(st, `${unit.name} digs up a Cinder Rat!`); unit.ap--; }
  }
  if (unit.boss && unit.ap > 0) bossSpecial(st, unit, target);
  // Move then attack, or attack twice if already in position.
  while (unit.ap > 0 && unit.hp > 0) {
    const t = bestTarget(st, unit);
    if (!t) break;
    const inRange = dist(unit, t) <= unit.range && hasLineOfSight(st, unit, t);
    if (inRange) {
      if (unit.range <= 2) meleeStrike(st, unit, t, unit.dmg, { status: unit.onHitStatus, chance: 60 });
      else if (unit.ai === 'aoe') {
        st.events.push({ type: 'blast', x: t.x, y: t.y, r: 1 });
        living(st, 'player').filter((p) => cheb(p, t) <= 1).forEach((p) => applyDamage(st, p, unit.dmg, unit, 'BLAST'));
        log(st, `${unit.name} lobs a blast at ${t.name}.`);
      } else if (unit.ai === 'chain') {
        applyDamage(st, t, unit.dmg, unit, 'CHAIN');
        const next = living(st, 'player').filter((p) => p !== t && cheb(p, t) <= 3)[0];
        if (next) applyDamage(st, next, unit.dmg - 2, unit, 'CHAIN');
      } else if (unit.ai === 'debuff') {
        applyStatus(st, t, 'mark', 2); t.buffAim = (t.buffAim || 0) - 20; t.buffTurns = 2;
        log(st, `${unit.name} hexes ${t.name}: marked, -20 aim.`);
      } else if (unit.ai === 'pull' && dist(unit, t) > 2) {
        t.x += Math.sign(unit.x - t.x) * 2; t.y += Math.sign(unit.y - t.y);
        if (isBurning(st, t.x, t.y)) applyDamage(st, t, 4, unit, 'DRAGGED INTO FIRE');
        log(st, `${unit.name} chains ${t.name} closer!`);
      } else resolveShot(st, unit, t, { status: unit.onHitStatus, chance: 65 });
      unit.ap--;
    } else {
      moveToward(st, unit, t);
      unit.ap--;
      if (unit.ap > 0 && dist(unit, t) > unit.range + 2 && unit.ai !== 'swarm') { unit.overwatch = true; log(st, `${unit.name} sets overwatch.`); unit.ap = 0; }
    }
  }
  unit.tauntedBy = null;
}
function bossSpecial(st, unit, target) {
  const enraged = unit.hp <= unit.maxHp / 2;
  if (unit.id === 'boss-kiln' || unit.id === 'boss-heart') {
    // Ignite an extra row / column of fire near the squad.
    const y = Math.min(8, target.y + 1);
    for (let x = 0; x < 12; x++) if (!st.walls.has(key(x, y))) st.fire.add(key(x, y));
    log(st, `${unit.name} IGNITES another row!`);
    if (enraged && unit.id === 'boss-heart') for (let yy = 0; yy < 9; yy++) st.fire.add(key(0, yy));
    unit.ap--;
  } else if (unit.id === 'boss-choir') {
    living(st, 'player').filter((p) => p.status.mark).forEach((p) => applyDamage(st, p, 7, unit, 'CHOIR'));
    applyStatus(st, target, 'mark', 2); unit.ap--;
  } else if (unit.id === 'boss-warden') {
    target.x += Math.sign(unit.x - target.x) * 2; target.y += Math.sign(unit.y - target.y);
    if (isBurning(st, target.x, target.y)) applyDamage(st, target, 5, unit, 'INTO THE FIRE');
    log(st, `${unit.name} drags ${target.name} toward the flames!`); unit.ap--;
  } else if (unit.id === 'boss-serpent') {
    st.fire.add(key(unit.x, unit.y)); log(st, 'The serpent leaves a burning trail.'); 
  } else if (unit.id === 'boss-mirror' && st.lastPlayerAbility) {
    log(st, `${unit.name} mirrors your ${st.lastPlayerAbility}!`);
    applyDamage(st, target, 8, unit, 'MIRROR'); unit.ap--;
  }
}
