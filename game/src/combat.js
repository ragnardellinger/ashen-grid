// Combat resolution: shots with reasons, 36 abilities, statuses, overwatch, fire.
import { key, inBoard, tileAt, unitAt, isBurning, living, hitChance, hasLineOfSight, tilesInRadius, lineTiles } from './board.js';
import { dist, cheb, clamp } from './rng.js';

export function log(st, text) { st.log.unshift(text); st.log = st.log.slice(0, 40); }
export function fx(st, e) { st.events.push(e); }

export function applyDamage(st, target, amount, source, label = '') {
  if (target.hp <= 0) return 0;
  let dmg = Math.max(1, amount - (target.armor || 0));
  if (target.shield > 0) { const absorbed = Math.min(target.shield, dmg); target.shield -= absorbed; dmg -= absorbed; }
  target.hp -= dmg;
  fx(st, { type: 'dmg', x: target.x, y: target.y, amount: dmg, label, unit: target });
  if (target.hp <= 0) {
    target.hp = 0; target.down = target.side === 'player';
    fx(st, { type: 'death', x: target.x, y: target.y, unit: target });
    log(st, `${target.name} ${target.side === 'player' ? 'is DOWN' : 'dies'}${label ? ' — ' + label : ''}.`);
    if (source && source.side === 'player') st.stats.kills++;
  }
  return dmg;
}
export function applyStatus(st, target, status, dur = 2) {
  target.status[status] = Math.max(target.status[status] || 0, dur);
  fx(st, { type: 'status', x: target.x, y: target.y, label: status.toUpperCase(), unit: target });
}
// One shot: returns {hit, chance, lines} so UI can say WHY it missed.
export function resolveShot(st, attacker, target, opts = {}) {
  const hc = hitChance(st, attacker, target, opts);
  const roll = st.rng.range(1, 100);
  const hit = roll <= hc.chance;
  fx(st, { type: 'tracer', from: { x: attacker.x, y: attacker.y }, to: { x: target.x, y: target.y }, hit });
  if (!hit) {
    const worst = hc.lines.filter((l) => l.value < 0).sort((a, b) => a.value - b.value)[0];
    const why = worst ? worst.label.toLowerCase() : 'the odds';
    fx(st, { type: 'miss', x: target.x, y: target.y, label: `MISS ${hc.chance}% — ${why}`, unit: target });
    log(st, `${attacker.name} misses ${target.name} (${hc.chance}% — ${why}).`);
    return { hit, ...hc, roll };
  }
  let dmg = (opts.dmg ?? attacker.dmg) + (attacker.buffDmg || 0);
  const crit = roll <= 10;
  if (crit) dmg = Math.round(dmg * 1.5);
  if (target.status.mark && opts.detonateMark) { dmg += 6; delete target.status.mark; }
  applyDamage(st, target, dmg, attacker, crit ? 'CRIT' : '');
  log(st, `${attacker.name} hits ${target.name} for ${dmg}${crit ? ' CRIT' : ''} (${hc.chance}%).`);
  if (opts.status && target.hp > 0 && st.rng.chance(opts.chance ?? 100)) applyStatus(st, target, opts.status);
  if (attacker.onHitStatus && target.hp > 0) applyStatus(st, target, attacker.onHitStatus);
  return { hit, ...hc, roll, dmg };
}
export function meleeStrike(st, attacker, target, dmg, opts = {}) {
  fx(st, { type: 'tracer', from: { x: attacker.x, y: attacker.y }, to: { x: target.x, y: target.y }, hit: true, melee: true });
  applyDamage(st, target, dmg + (attacker.buffDmg || 0), attacker, opts.label || '');
  log(st, `${attacker.name} strikes ${target.name} for ${dmg}.`);
  if (opts.status && target.hp > 0 && st.rng.chance(opts.chance ?? 100)) applyStatus(st, target, opts.status);
}
// Movement with mines, fire crossing and overwatch reaction fire.
export function moveUnit(st, unit, path) {
  for (const step of path.slice(1)) {
    unit.x = step.x; unit.y = step.y;
    const mk = key(step.x, step.y);
    if (st.mines.has(mk) && unit.side === 'enemy') {
      st.mines.delete(mk); applyDamage(st, unit, 9, null, 'MINE');
      log(st, `${unit.name} steps on a scatter mine!`);
      if (unit.hp <= 0) return;
    }
    if (isBurning(st, step.x, step.y)) {
      applyDamage(st, unit, 3, null, 'FIRE');
      if (unit.hp <= 0) return;
    }
    for (const watcher of living(st)) {
      if (watcher.side === unit.side || !watcher.overwatch || watcher.hp <= 0) continue;
      if (dist(watcher, unit) <= watcher.range && hasLineOfSight(st, watcher, unit)) {
        watcher.overwatch = false;
        log(st, `${watcher.name} reaction fire!`);
        resolveShot(st, watcher, unit, { overwatch: true });
        if (unit.hp <= 0) return;
      }
    }
  }
}
function pushUnit(st, unit, dx, dy, distTiles) {
  for (let i = 0; i < distTiles; i++) {
    const nx = unit.x + dx, ny = unit.y + dy;
    if (!inBoard(nx, ny) || tileAt(st, nx, ny).wall || st.walls.has(key(nx, ny)) || unitAt(st, nx, ny)) {
      applyDamage(st, unit, 3, null, 'SLAM'); break;
    }
    unit.x = nx; unit.y = ny;
    if (isBurning(st, nx, ny)) { applyDamage(st, unit, 4, null, 'INTO FIRE'); log(st, `${unit.name} is shoved into the flames!`); }
  }
}
// The 36-ability engine: one resolver per kind, shared by player and bosses.
export function resolveAbility(st, unit, ability, target) {
  const foes = living(st, unit.side === 'player' ? 'enemy' : 'player');
  const allies = living(st, unit.side);
  switch (ability.kind) {
    case 'shield': unit.shield += ability.amount; fx(st,{type:'status',x:unit.x,y:unit.y,label:'+'+ability.amount+' SHIELD'}); break;
    case 'shieldAll': allies.filter((a)=>cheb(a,unit)<=ability.radius).forEach((a)=>{a.shield+=ability.amount;}); log(st,`${unit.name} projects an aegis.`); break;
    case 'heal': target.hp = Math.min(target.maxHp, target.hp + ability.amount); fx(st,{type:'heal',x:target.x,y:target.y,amount:ability.amount}); log(st,`${unit.name} heals ${target.name} +${ability.amount}.`); break;
    case 'cleanse': ['burn','poison','stun','root'].forEach((s)=>delete target.status[s]); target.shield += 4; log(st,`${target.name} cleansed.`); break;
    case 'revive': { const down = st.units.find((u)=>u.side===unit.side && u.hp<=0 && u.down); if (down){down.hp=ability.amount;down.down=false;log(st,`${down.name} is back up!`);} break; }
    case 'mark': applyStatus(st, target, 'mark', 3); log(st,`${target.name} marked — +20 aim, detonate +6.`); break;
    case 'shot': resolveShot(st, unit, target, { dmg: ability.dmg, aimBonus: ability.aimBonus, label: ability.name, status: ability.status, chance: ability.chance, detonateMark: true }); break;
    case 'melee': meleeStrike(st, unit, target, ability.dmg, ability); break;
    case 'execute': meleeStrike(st, unit, target, ability.dmg + (target.hp <= target.maxHp / 2 ? ability.bonus : 0), { label: 'EXECUTE' }); break;
    case 'aoe': for (const p of tilesInRadius(target.x, target.y, ability.radius)) { const u = unitAt(st, p.x, p.y); if (u && u.side !== unit.side) { applyDamage(st, u, ability.dmg, unit, ability.name); if (ability.status && u.hp>0 && st.rng.chance(ability.chance ?? 100)) applyStatus(st, u, ability.status); } } fx(st,{type:'blast',x:target.x,y:target.y,r:ability.radius}); break;
    case 'chain': { let cur = target, hitSet = new Set(); for (let j = 0; j < ability.jumps && cur; j++) { applyDamage(st, cur, ability.dmg - j, unit, 'CHAIN'); hitSet.add(cur.id); cur = foes.filter((f)=>!hitSet.has(f.id) && f.hp>0 && cheb(f, cur) <= 3).sort((a,b)=>cheb(a,cur)-cheb(b,cur))[0]; } break; }
    case 'pierce': for (const p of lineTiles(unit, target).slice(1)) { const u = unitAt(st, p.x, p.y); if (u && u.side !== unit.side) applyDamage(st, u, ability.dmg, unit, 'PIERCE'); } fx(st,{type:'tracer',from:{x:unit.x,y:unit.y},to:{x:target.x,y:target.y},hit:true}); break;
    case 'ignite': st.fire.add(key(target.x, target.y)); st.fireTurns[key(target.x,target.y)] = 3; log(st,`${unit.name} ignites a tile.`); break;
    case 'detonateFire': foes.filter((f)=>[...st.fire].some((k)=>{const [x,y]=k.split(',').map(Number);return cheb(f,{x,y})<=1;})).forEach((f)=>applyDamage(st,f,ability.dmg,unit,'BACKDRAFT')); log(st,'Backdraft detonates the burning rows!'); break;
    case 'root': applyStatus(st, target, 'root', 1); log(st,`${target.name} is rooted.`); break;
    case 'debuff': target.buffAim = (target.buffAim || 0) + ability.amount; target.buffTurns = ability.dur; log(st,`${target.name} hexed ${ability.amount} aim.`); break;
    case 'buff': { const t = ability.target === 'self' ? unit : target; if (ability.stat==='dmg') t.buffDmg=(t.buffDmg||0)+ability.amount; if (ability.stat==='dodge') t.buffDodge=(t.buffDodge||0)+ability.amount; if (ability.stat==='aim') t.buffAim=(t.buffAim||0)+ability.amount; t.buffTurns = ability.dur; break; }
    case 'buffAll': allies.filter((a)=>cheb(a,unit)<=ability.radius).forEach((a)=>{a.buffAim=(a.buffAim||0)+ability.amount;a.buffTurns=ability.dur;}); log(st,`${unit.name} rallies the squad +${ability.amount} aim.`); break;
    case 'taunt': foes.filter((f)=>cheb(f,unit)<=ability.radius).forEach((f)=>{f.tauntedBy=unit.id;}); unit.shield += 4; log(st,`${unit.name} roars — enemies must come through him.`); break;
    case 'cover': st.grid[target.y] = st.grid[target.y].substring(0,target.x)+'R'+st.grid[target.y].substring(target.x+1); log(st,'Wild growth raises full cover.'); break;
    case 'wall': st.walls.add(key(target.x,target.y)); log(st,'A rampart rises — fire cannot pass.'); break;
    case 'smoke': tilesInRadius(unit.x, unit.y, ability.radius).forEach((p)=>st.smoke.set(key(p.x,p.y),2)); log(st,`${unit.name} vanishes into smoke.`); break;
    case 'turret': st.turrets.push({ x: target.x, y: target.y, hp: 10, side: unit.side }); log(st,'Turret deployed.'); break;
    case 'mine': st.mines.add(key(target.x,target.y)); log(st,'Scatter mine armed.'); break;
    case 'overwatchPlus': unit.overwatch = true; unit.buffAim = (unit.buffAim||0)+20; unit.buffTurns = 1; log(st,`${unit.name} sets riposte overwatch.`); break;
    case 'push': foes.filter((f)=>cheb(f,unit)<=ability.radius+1).forEach((f)=>{ applyDamage(st,f,ability.dmg,unit,'SHOVE'); pushUnit(st,f,Math.sign(f.x-unit.x),Math.sign(f.y-unit.y),ability.dist); }); break;
    case 'tether': applyStatus(st,target,'tether',2); applyDamage(st,target,ability.dmg,unit,'TETHER'); foes.filter((f)=>f.status.tether && f!==target).forEach((f)=>applyDamage(st,f,ability.dmg,unit,'TETHER')); break;
    case 'detonate': if (target.status.mark) { delete target.status.mark; tilesInRadius(target.x,target.y,1).forEach((p)=>{const u=unitAt(st,p.x,p.y); if(u&&u.side!==unit.side) applyDamage(st,u,ability.dmg,unit,'DETONATE');}); fx(st,{type:'blast',x:target.x,y:target.y,r:1}); } else log(st,'No mark to detonate.'); break;
    case 'lunge': case 'blink': { const spots = tilesInRadius(target.x,target.y,1).filter((p)=>!unitAt(st,p.x,p.y) && !tileAt(st,p.x,p.y).wall); if (spots.length){unit.x=spots[0].x;unit.y=spots[0].y;} meleeStrike(st,unit,target,ability.dmg,{label:ability.name.toUpperCase()}); break; }
    case 'charge': { const dx=Math.sign(target.x-unit.x), dy=Math.sign(target.y-unit.y); let guard=0; while (cheb(unit,target)>1 && guard++<8){const nx=unit.x+dx,ny=unit.y+dy; if(!inBoard(nx,ny)||unitAt(st,nx,ny)||tileAt(st,nx,ny).wall)break; unit.x=nx;unit.y=ny;} meleeStrike(st,unit,target,ability.dmg,{label:'CHARGE'}); if(target.hp>0) pushUnit(st,target,dx,dy,1); break; }
    default: resolveShot(st, unit, target, { dmg: ability.dmg || unit.dmg });
  }
  unit.cooldowns[ability.id] = ability.cd || 0;
  st.stats.abilitiesUsed++;
}
// Start-of-activation upkeep: fire, burn, poison, cooldowns, buff expiry.
export function upkeep(st, unit) {
  if (unit.hp <= 0) return;
  if (isBurning(st, unit.x, unit.y)) { applyDamage(st, unit, 4, null, 'BURNING ROW'); log(st, `${unit.name} burns in the ignited row!`); }
  if (unit.status.burn) applyDamage(st, unit, 3, null, 'BURN');
  if (unit.status.poison) applyDamage(st, unit, 2, null, 'POISON');
  for (const s of Object.keys(unit.status)) { unit.status[s]--; if (unit.status[s] <= 0) delete unit.status[s]; }
  for (const c of Object.keys(unit.cooldowns)) if (unit.cooldowns[c] > 0) unit.cooldowns[c]--;
  if (unit.buffTurns > 0) { unit.buffTurns--; if (unit.buffTurns === 0) { unit.buffAim = 0; unit.buffDmg = 0; unit.buffDodge = 0; } }
  unit.ap = unit.status.stun ? 0 : 2;
  if (unit.status.stun) log(st, `${unit.name} is stunned and loses the turn.`);
}
// End of round: THE BOARD BURNS — one more row ignites, from the south.
export function igniteNextRow(st) {
  const y = st.burnRow;
  if (y < 0) return;
  for (let x = 0; x < 12; x++) {
    if (st.walls.has(key(x, y))) continue; // ramparts hold the fire
    st.fire.add(key(x, y));
  }
  fx(st, { type: 'rowIgnite', y });
  log(st, `ROUND ${st.round}: row ${9 - y} IGNITES. The board is shrinking!`);
  st.burnRow--;
  for (const [k, v] of Object.entries(st.fireTurns)) { if (v <= 1) { st.fire.delete(k); delete st.fireTurns[k]; } else st.fireTurns[k] = v - 1; }
  for (const [k, v] of [...st.smoke]) { if (v <= 1) st.smoke.delete(k); else st.smoke.set(k, v - 1); }
}
export function turretPhase(st) {
  for (const t of st.turrets) {
    const foes = living(st, t.side === 'player' ? 'enemy' : 'player')
      .filter((f) => dist(t, f) <= 6 && hasLineOfSight(st, t, f))
      .sort((a, b) => a.hp - b.hp);
    if (foes.length) {
      const fake = { name: 'Turret', x: t.x, y: t.y, aim: 70, range: 6, dmg: 5, side: t.side, buffAim: 0 };
      resolveShot(st, fake, foes[0], {});
    }
  }
}
export const clampHp = (u) => { u.hp = clamp(u.hp, 0, u.maxHp); };
