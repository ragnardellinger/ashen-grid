// ASHEN GRID — the board burns one row every round.
// Campaign flow, activation queue, input, screenshot staging.
import { CLASSES, classById } from './data-classes.js';
import { enemyById } from './data-enemies.js';
import { MAPS } from './data-maps.js';
import { makeRng, dist } from './rng.js';
import { key, unitAt, living, reachableTiles, pathTo, hitChance, hasLineOfSight, tileAt } from './board.js';
import { resolveShot, resolveAbility, moveUnit, upkeep, igniteNextRow, turretPhase, log } from './combat.js';
import { enemyActivation } from './ai.js';
import { titleScreen, rosterScreen, battleScreen, upgradeScreen, endScreen } from './ui.js';
import { sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const app = document.getElementById('app');
let uid = 1;

// Three difficulties scale the Ashen Host and the score multiplier.
// Endless Ash replays the twelve maps as escalating waves after (or instead
// of) the campaign; a relic draft of 1-from-3 out of 18 follows every map
// cleared, and 12 honours track the run.
export const DIFFICULTIES = [
  { id:'ember', name:'Ember', foeHp:-3, foeAim:-8, foeDmg:0, scoreMul:0.8, desc:'Foes -3 HP, -8 aim · score ×0.8' },
  { id:'veteran', name:'Veteran', foeHp:0, foeAim:-5, foeDmg:0, scoreMul:1, desc:'The intended fire · score ×1' },
  { id:'inferno', name:'Inferno', foeHp:6, foeAim:2, foeDmg:1, scoreMul:1.5, desc:'Foes +6 HP, +7 aim, +1 dmg · score ×1.5' },
];
export const HONOURS = [
  { id:'first-blood', name:'First Blood', desc:'Win a map', test:(c) => c.mapsCleared >= 1 },
  { id:'halfway', name:'Halfway Through Fire', desc:'Clear 5 maps in one run', test:(c) => c.mapsCleared >= 5 },
  { id:'grid-yours', name:'The Grid Is Yours', desc:'Clear all 12 campaign maps', test:(c) => c.campaignCleared },
  { id:'boss-slayer', name:'Boss Slayer', desc:'Kill a boss', test:(c) => c.bossesKilled >= 1 },
  { id:'boss-hunter', name:'Boss Hunter', desc:'Kill 3 bosses in one run', test:(c) => c.bossesKilled >= 3 },
  { id:'centurion', name:'Centurion', desc:'50 kills in one run', test:(c) => c.totalKills >= 50 },
  { id:'reaper', name:'Ash Reaper', desc:'100 kills in one run', test:(c) => c.totalKills >= 100 },
  { id:'combo', name:'Combo Artist', desc:'Use 25 abilities in one run', test:(c) => c.totalAbilities >= 25 },
  { id:'untouched', name:'Untouched', desc:'Clear a map with nobody down', test:(c) => c.flawlessMaps >= 1 },
  { id:'speedrun', name:'Outran The Fire', desc:'Clear a map by round 4', test:(c) => c.fastMaps >= 1 },
  { id:'relic-hoard', name:'Relic Hoard', desc:'Hold 5 relics at once', test:(c) => c.relics.length >= 5 },
  { id:'endless-5', name:'Wave Five', desc:'Clear 5 Endless Ash waves', test:(c) => c.mode === 'endless' && c.mapsCleared >= 5 },
];
const campaign = { squad: ['vanguard','sharpshooter','pyromancer','medic','stormcaller'],
  bonus: { hp: 0, aim: 0, dmg: 0, move: 0, shield: 0 }, injuries: {}, mapIndex: 0, score: 0,
  mode: 'campaign', difficulty: 'veteran', wave: 1, relics: [], honours: [],
  mapsCleared: 0, bossesKilled: 0, totalKills: 0, totalAbilities: 0,
  flawlessMaps: 0, fastMaps: 0, campaignCleared: false };
const difficulty = () => DIFFICULTIES.find((d) => d.id === campaign.difficulty) || DIFFICULTIES[1];
function awardHonours() {
  for (const h of HONOURS)
    if (!campaign.honours.includes(h.id) && h.test(campaign)) campaign.honours.push(h.id);
}
let screen = 'title';
let st = null;
const ui = { activeId: null, mode: 'move', reach: new Map(), rangeTiles: new Set(),
  targetable: new Set(), preview: null, path: null, banner: null, busy: false };

function makeUnit(def, side, x, y) {
  const diff = difficulty();
  const waveScale = campaign.mode === 'endless' ? campaign.wave - 1 : 0;
  const b = side === 'player'
    ? { hp: campaign.bonus.hp + 4, aim: campaign.bonus.aim, dmg: campaign.bonus.dmg, move: campaign.bonus.move }
    : { hp: diff.foeHp + waveScale * 3, aim: diff.foeAim + Math.min(6, waveScale), dmg: diff.foeDmg + Math.floor(waveScale / 3), move: 0 };
  const injury = side === 'player' ? (campaign.injuries[def.id] || 0) : 0;
  return { id: uid++, type: def.id, name: def.name, icon: def.icon, color: def.color, side, x, y,
    maxHp: Math.max(8, def.hp + b.hp - injury), hp: Math.max(8, def.hp + b.hp - injury),
    move: def.move + b.move, aim: def.aim + b.aim, range: def.range, speed: def.speed,
    dmg: Math.max(1, def.dmg + b.dmg), ap: 2, shield: side === 'player' ? campaign.bonus.shield : 0,
    status: {}, cooldowns: {}, overwatch: false,
    abilities: def.abilities || [], ai: def.ai || null, armor: def.armor || 0,
    boss: !!def.boss, blurb: def.blurb || '', onHitStatus: def.status || null, buffAim: 0, buffDmg: 0, buffDodge: 0, buffTurns: 0, down: false };
}
function spawnPositions(count, rows) {
  const spots = [];
  for (const y of rows) for (let x = 1; x < 11; x += 2) spots.push({ x, y });
  return spots.slice(0, count);
}
function startMap(mapIndex) {
  const map = MAPS[mapIndex];
  st = { map, mapIndex, grid: [...map.grid], units: [], fire: new Set(), fireTurns: {},
    smoke: new Map(), mines: new Set(), turrets: [], walls: new Set(), round: 1,
    burnRow: 8, queue: [], acted: new Set(), log: [], events: [], spawnQueue: [],
    holdCount: 0, score: campaign.score, stats: { kills: 0, abilitiesUsed: 0 },
    mode: campaign.mode, wave: campaign.wave, difficulty: difficulty().name,
    relics: [...campaign.relics], honours: [...campaign.honours],
    rng: makeRng(seed * 1000 + mapIndex * 77 + campaign.score), over: false, lastPlayerAbility: null };
  const pSpots = spawnPositions(campaign.squad.length, [7, 8, 6]);
  campaign.squad.forEach((id, i) => st.units.push(makeUnit(classById(id), 'player', pSpots[i].x, pSpots[i].y)));
  const foeIds = [...map.foes, ...(map.boss ? [map.boss] : [])];
  const eSpots = spawnPositions(foeIds.length, [1, 0, 2, 3]);
  foeIds.forEach((id, i) => {
    let { x, y } = eSpots[i];
    while (unitAt(st, x, y) || tileAt(st, x, y).wall || tileAt(st, x, y).core) { x = (x + 1) % 12; }
    st.units.push(makeUnit(enemyById(id), 'enemy', x, y));
  });
  if (map.objective === 'cores') {
    map.grid.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === 'C') st.units.push({ ...makeUnit({ id:'core', name:'Foundry Core', icon:'core', color:'#ff8a3c',
        hp: 18, move: 0, aim: 0, range: 0, speed: 0, dmg: 0 }, 'enemy', x, y), core: true });
    }));
  }
  log(st, `${map.name}: ${map.objectiveText}. Row 9 ignites at the end of round 1 — move north!`);
  screen = 'battle';
  startRound(true);
}
function startRound(first = false) {
  st.queue = living(st).filter((u) => !u.core)
    .sort((a, b) => b.speed - a.speed || (a.side === 'player' ? -1 : 1)).map((u) => u.id);
  st.acted = new Set();
  if (!first) banner(`ROUND ${st.round}`);
  nextActivation();
}
function banner(text) { ui.banner = text; setTimeout(() => { ui.banner = null; render(); }, 1300); }
function activeUnit() { return st.units.find((u) => u.id === ui.activeId); }
function nextActivation() {
  if (checkEnd()) return;
  const nextId = st.queue.find((id) => !st.acted.has(id) &&
    st.units.find((u) => u.id === id && u.hp > 0));
  if (nextId === undefined) return endRound();
  ui.activeId = nextId; ui.mode = 'move'; ui.preview = null; ui.path = null;
  const unit = activeUnit();
  upkeep(st, unit);
  flushFx();
  if (checkEnd()) return;
  render();
  if (unit.side === 'enemy' && !shot) {
    ui.busy = true;
    setTimeout(() => {
      enemyActivation(st, unit);
      drainSpawns();
      st.acted.add(unit.id); ui.busy = false;
      flushFx(); render();
      setTimeout(nextActivation, 420);
    }, 480);
  } else if (unit.ap <= 0 && !shot) {
    st.acted.add(unit.id); setTimeout(nextActivation, 500);
  }
}
function drainSpawns() {
  for (const s of st.spawnQueue) st.units.push(makeUnit(enemyById(s.type), 'enemy', s.x, s.y));
  st.spawnQueue = [];
}
function endRound() {
  turretPhase(st);
  if (st.map.objective === 'hold') {
    const inZone = living(st, 'player').some((u) => st.grid[u.y][u.x] === 'Z');
    st.holdCount = inZone ? st.holdCount + 1 : 0;
    log(st, inZone ? `Zone held ${st.holdCount}/${st.map.holdRounds}.` : 'Zone empty — hold counter reset!');
  }
  igniteNextRow(st);
  sfx('fire');
  banner('🔥 A ROW IGNITES 🔥');
  st.round++;
  flushFx();
  if (checkEnd()) return;
  setTimeout(() => startRound(), shot ? 0 : 650);
}
function checkEnd() {
  if (!st || st.over) return st?.over;
  const players = living(st, 'player');
  const foes = living(st, 'enemy').filter((u) => !u.core);
  const boss = st.units.find((u) => u.boss);
  let won = null;
  if (!players.length) won = false;
  else if (st.map.objective === 'cores' && !st.units.some((u) => u.core && u.hp > 0)) won = true;
  else if (st.map.objective === 'hold' && st.holdCount >= st.map.holdRounds) won = true;
  else if (st.map.objective === 'exit' && players.some((u) => st.grid[u.y][u.x] === 'X')) won = true;
  else if (boss && boss.hp <= 0) won = true;
  else if (!foes.length && st.map.objective === 'eliminate') won = true;
  if (won === null) return false;
  st.over = true;
  st.score += won ? Math.round((500 + Math.max(0, st.burnRow) * 50 + players.length * 100) * difficulty().scoreMul) : 0;
  campaign.score = st.score;
  campaign.totalKills += st.stats.kills;
  campaign.totalAbilities += st.stats.abilitiesUsed;
  if (boss && boss.hp <= 0) campaign.bossesKilled++;
  if (won) {
    campaign.mapsCleared++;
    if (players.length === campaign.squad.length) campaign.flawlessMaps++;
    if (st.round <= 4) campaign.fastMaps++;
    if (campaign.mode === 'campaign' && st.mapIndex === MAPS.length - 1) campaign.campaignCleared = true;
  }
  awardHonours();
  st.relics = [...campaign.relics]; st.honours = [...campaign.honours];
  for (const u of st.units.filter((u) => u.side === 'player' && u.hp <= 0))
    campaign.injuries[u.type] = (campaign.injuries[u.type] || 0) + 4;
  sfx(won ? 'win' : 'lose');
  if (won && (campaign.mode === 'endless' || st.mapIndex < MAPS.length - 1)) {
    screen = 'upgrade';
    ui.upgradeChoices = pickUpgrades();
  } else screen = 'end';
  ui.won = won; ui.campaignDone = won && campaign.mode === 'campaign' && st.mapIndex === MAPS.length - 1;
  render();
  return true;
}
// The 18-relic draft pool: one is offered 1-from-3 after every map cleared.
const UPGRADES = [
  { name:'Ashen Plating', icon:'shield', desc:'Whole squad +5 max HP.', apply:() => campaign.bonus.hp += 5 },
  { name:'Deadeye Drills', icon:'crosshair', desc:'Whole squad +6 aim.', apply:() => campaign.bonus.aim += 6 },
  { name:'Ember Rounds', icon:'flame', desc:'Whole squad +2 damage.', apply:() => campaign.bonus.dmg += 2 },
  { name:'Swift Boots', icon:'bolt', desc:'Whole squad +1 movement — outrun the fire.', apply:() => campaign.bonus.move += 1 },
  { name:'Field Hospital', icon:'cross', desc:'Heal injuries: clear all permadeath-lite wounds.', apply:() => campaign.injuries = {} },
  { name:'Second Wind', icon:'leaf', desc:'+3 max HP and +3 aim for everyone.', apply:() => { campaign.bonus.hp += 3; campaign.bonus.aim += 3; } },
  { name:'Aegis Heart', icon:'shield', desc:'Everyone starts each map with +6 shield.', apply:() => campaign.bonus.shield += 6 },
  { name:'Glass Cannon Sigil', icon:'blade', desc:'+3 damage, but the squad is fragile: -2 max HP.', apply:() => { campaign.bonus.dmg += 3; campaign.bonus.hp -= 2; } },
  { name:'Hawkeye Lens', icon:'eye', desc:'Whole squad +10 aim. Marks become executions.', apply:() => campaign.bonus.aim += 10 },
  { name:'Ironhide Banner', icon:'spear', desc:'+8 max HP and +3 starting shield for everyone.', apply:() => { campaign.bonus.hp += 8; campaign.bonus.shield += 3; } },
  { name:'Cinder Striders', icon:'ghost', desc:'+1 movement and +4 aim — flank everything.', apply:() => { campaign.bonus.move += 1; campaign.bonus.aim += 4; } },
  { name:'War Drums', icon:'bolt', desc:'+1 damage and +1 movement for the whole squad.', apply:() => { campaign.bonus.dmg += 1; campaign.bonus.move += 1; } },
  { name:'Phoenix Feather', icon:'flame', desc:'Clear all injuries and gain +4 max HP.', apply:() => { campaign.injuries = {}; campaign.bonus.hp += 4; } },
  { name:'Sniper Doctrine', icon:'crosshair', desc:'+8 aim and +1 damage. Cover stops mattering.', apply:() => { campaign.bonus.aim += 8; campaign.bonus.dmg += 1; } },
  { name:'Bulwark Oath', icon:'mountain', desc:'+10 starting shield, -1 movement. Hold the row.', apply:() => { campaign.bonus.shield += 10; campaign.bonus.move -= 1; } },
  { name:'Emberheart Charm', icon:'cross', desc:'+6 max HP and clear half the squad injuries.', apply:() => { campaign.bonus.hp += 6; for (const k of Object.keys(campaign.injuries)) campaign.injuries[k] = Math.floor(campaign.injuries[k] / 2); } },
  { name:'Storm Standard', icon:'gear', desc:'+2 damage and +4 aim for everyone.', apply:() => { campaign.bonus.dmg += 2; campaign.bonus.aim += 4; } },
  { name:'Last Row Prayer', icon:'leaf', desc:'+4 max HP, +4 aim, +4 starting shield.', apply:() => { campaign.bonus.hp += 4; campaign.bonus.aim += 4; campaign.bonus.shield += 4; } },
];
export const RELIC_COUNT = UPGRADES.length;
function pickUpgrades() {
  const rng = makeRng(seed + st.mapIndex * 31 + campaign.wave * 101 + st.score);
  const fresh = UPGRADES.filter((u) => !campaign.relics.includes(u.name));
  return rng.shuffle(fresh.length >= 3 ? fresh : UPGRADES).slice(0, 3);
}
// ---------- interaction ----------
// Both ranges, always, the way a tactics board should read at a glance:
// blue = every tile this unit can still walk to (with its movement cost),
// red ticks = weapon range beyond it, red rings = foes it can hit right now.
function refreshOverlays() {
  ui.reach = new Map(); ui.rangeTiles = new Set(); ui.targetable = new Set();
  const unit = activeUnit();
  if (!unit || unit.side !== 'player' || unit.ap < 1) { ui.path = null; return; }
  if (!unit.status.root) ui.reach = reachableTiles(st, unit).cost;
  const ability = unit.abilities.find((a) => a.id === ui.mode);
  const range = ability ? (ability.kind === 'melee' || ability.kind === 'execute' ? 1 : unit.range) : unit.range;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 12; x++)
    if (dist(unit, { x, y }) <= range && dist(unit, { x, y }) > 0 && !st.fire.has(key(x, y)))
      ui.rangeTiles.add(key(x, y));
  for (const foe of living(st, 'enemy'))
    if (dist(unit, foe) <= range + 3 && hasLineOfSight(st, unit, foe)) ui.targetable.add(foe.id);
  if (ui.path && !ui.reach.has(key(ui.path.at(-1).x, ui.path.at(-1).y))) ui.path = null;
}
function pathPreview(x, y) {
  const unit = activeUnit();
  if (!unit || unit.side !== 'player' || unit.ap < 1 || unit.status.root) { ui.path = null; return; }
  const reach = reachableTiles(st, unit);
  ui.path = reach.cost.has(key(x, y)) ? pathTo(reach, x, y) : null;
}
function previewFor(target) {
  const unit = activeUnit();
  if (!unit || !target || target.side !== 'enemy') { ui.preview = null; return; }
  const ability = unit.abilities.find((a) => a.id === ui.mode);
  const hc = hitChance(st, unit, target, { aimBonus: ability?.aimBonus, label: ability?.name });
  const counter = hitChance(st, target, unit, {});
  const counterNote = target.hp - (ability?.dmg ?? unit.dmg) <= 0
    ? 'Kill shot — no counter-fire if it lands.'
    : `Counter forecast: ${target.name} replies at ${counter.chance}% for ${target.dmg} dmg${target.status.mark ? ' (marked: your detonate may end it first)' : ''}.`;
  ui.preview = { ...hc, counterNote, targetName: target.name, ax: unit.x, ay: unit.y, tx: target.x, ty: target.y, dmg: ability?.dmg ?? unit.dmg,
    critNote: ' · crit on roll ≤10 (×1.5)',
    hint: hc.cover >= 40 ? 'Full cover — flank or use AoE/shove.' :
      hc.cover > 0 ? 'Half cover — a flank denies it.' :
      target.status.mark ? 'Marked: detonate for bonus.' : 'Clean shot. Take it.' };
}
function spendAp(unit) {
  unit.ap--;
  flushFx();
  if (checkEnd()) return;
  render();
  if (unit.ap <= 0 && !shot) { st.acted.add(unit.id); setTimeout(nextActivation, 450); }
}
const IMMEDIATE = ['shield','shieldAll','buffAll','taunt','smoke','overwatchPlus','detonateFire','revive'];
const TILE_TARGET = ['ignite','cover','wall','turret','mine','aoe'];
function onTile(x, y) {
  const unit = activeUnit();
  if (!unit || unit.side !== 'player' || ui.busy || st.over) return;
  const target = unitAt(st, x, y);
  const ability = unit.abilities.find((a) => a.id === ui.mode);
  if (ability) {
    if (TILE_TARGET.includes(ability.kind)) {
      resolveAbility(st, unit, ability, { x, y, side: 'enemy', status: {} });
      st.lastPlayerAbility = ability.name; ui.mode = 'move'; sfx('hit'); return spendAp(unit);
    }
    if (target) {
      const wantAlly = ['heal','cleanse'].includes(ability.kind) || (ability.kind === 'buff' && ability.target === 'ally');
      if ((wantAlly && target.side === 'player') || (!wantAlly && target.side === 'enemy')) {
        resolveAbility(st, unit, ability, target);
        st.lastPlayerAbility = ability.name; ui.mode = 'move'; sfx('shot'); return spendAp(unit);
      }
    }
    return;
  }
  if (target && target.side === 'enemy' && unit.ap >= 1) {
    if (dist(unit, target) <= unit.range + 3 && hasLineOfSight(st, unit, target)) {
      if (unit.range <= 2 && dist(unit, target) <= 1) resolveAbility(st, unit, { kind:'melee', dmg: unit.dmg, id:'basic' }, target);
      else resolveShot(st, unit, target, { detonateMark: true });
      sfx('shot'); return spendAp(unit);
    }
    log(st, 'No line of sight / out of range.'); render(); return;
  }
  if (target && target.side === 'player' && target.id !== unit.id && target.ap > 0 && !st.acted.has(target.id)) {
    ui.activeId = target.id; ui.mode = 'move'; render(); return;
  }
  if (unit.ap >= 1 && !unit.status.root) {
    const reach = reachableTiles(st, unit);
    if (reach.cost.has(key(x, y))) {
      moveUnit(st, unit, pathTo(reach, x, y));
      sfx('click'); return spendAp(unit);
    }
  }
}
function flushFx() {
  if (!st) return;
  const events = st.events.splice(0);
  render();
  const wrap = document.getElementById('boardwrap');
  if (!wrap) return;
  for (const e of events) {
    if (e.type === 'tracer') {
      const el = document.createElement('div'); el.className = 'tracer';
      const x1 = (e.from.x + .5) / 12 * 100, y1 = (e.from.y + .5) / 9 * 100;
      const x2 = (e.to.x + .5) / 12 * 100, y2 = (e.to.y + .5) / 9 * 100;
      const dx = (x2 - x1) * wrap.clientWidth / 100, dy = (y2 - y1) * wrap.clientHeight / 100;
      el.style.left = x1 + '%'; el.style.top = y1 + '%';
      el.style.width = Math.hypot(dx, dy) + 'px';
      el.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      if (!e.hit) el.style.opacity = '.45';
      wrap.appendChild(el); setTimeout(() => el.remove(), 650);
    } else if (['dmg','miss','heal','status','death'].includes(e.type)) {
      const el = document.createElement('div');
      el.className = 'fx' + (e.type === 'miss' ? ' miss' : e.type === 'heal' ? ' good' : e.label ? ' bad' : '');
      el.textContent = e.type === 'dmg' ? `-${e.amount}${e.label ? ' ' + e.label : ''}` :
        e.type === 'heal' ? `+${e.amount}` : e.type === 'death' ? '✚ DOWN' : e.label;
      el.style.left = ((e.x + .5) / 12 * 100) + '%'; el.style.top = (e.y / 9 * 100) + '%';
      wrap.appendChild(el); setTimeout(() => el.remove(), 1200);
    }
  }
}
function render() {
  if (screen === 'title') app.innerHTML = titleScreen(campaign, DIFFICULTIES, HONOURS);
  else if (screen === 'roster') app.innerHTML = rosterScreen(campaign.squad, campaign);
  else if (screen === 'battle') { refreshOverlays(); app.innerHTML = battleScreen(st, ui); }
  else if (screen === 'upgrade') app.innerHTML = upgradeScreen(st, ui.upgradeChoices, campaign, HONOURS);
  else if (screen === 'end') app.innerHTML = endScreen(st, ui.won, ui.campaignDone, campaign, HONOURS);
}
function resetRun(mode) {
  screen = 'roster'; campaign.mode = mode; campaign.mapIndex = 0; campaign.wave = 1;
  campaign.score = 0; campaign.bonus = { hp:0, aim:0, dmg:0, move:0, shield:0 };
  campaign.injuries = {}; campaign.relics = []; campaign.honours = [];
  campaign.mapsCleared = 0; campaign.bossesKilled = 0; campaign.totalKills = 0;
  campaign.totalAbilities = 0; campaign.flawlessMaps = 0; campaign.fastMaps = 0;
  campaign.campaignCleared = false; render();
}
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  sfx('click');
  if (act === 'to-roster') resetRun(el.dataset.mode === 'endless' ? 'endless' : 'campaign');
  else if (act === 'difficulty') { campaign.difficulty = el.dataset.id; render(); }
  else if (act === 'to-title') { screen = 'title'; render(); }
  else if (act === 'pick') {
    const id = el.dataset.id;
    campaign.squad = campaign.squad.includes(id) ? campaign.squad.filter((s) => s !== id)
      : campaign.squad.length < 5 ? [...campaign.squad, id] : campaign.squad;
    render();
  }
  else if (act === 'start-campaign') startMap(0);
  else if (act === 'tile') onTile(Number(el.dataset.x), Number(el.dataset.y));
  else if (act === 'mode-attack') { ui.mode = ui.mode === 'attack' ? 'move' : 'attack'; render(); }
  else if (act === 'overwatch') { const u = activeUnit(); u.overwatch = true; log(st, `${u.name} sets overwatch.`); spendAp(u); }
  else if (act === 'ability') {
    const u = activeUnit(); const ability = u.abilities.find((a) => a.id === el.dataset.id);
    if (IMMEDIATE.includes(ability.kind) || (ability.kind === 'buff' && ability.target === 'self')) {
      resolveAbility(st, u, ability, u); st.lastPlayerAbility = ability.name; spendAp(u);
    } else { ui.mode = ui.mode === ability.id ? 'move' : ability.id; render(); }
  }
  else if (act === 'end-activation') { const u = activeUnit(); if (u) { u.ap = 0; st.acted.add(u.id); nextActivation(); } }
  else if (act === 'upgrade') {
    const relic = ui.upgradeChoices[Number(el.dataset.id)];
    relic.apply(); campaign.relics.push(relic.name); awardHonours();
    if (campaign.mode === 'endless') {
      campaign.wave++;
      campaign.mapIndex = (st.mapIndex + 1) % MAPS.length;
    } else campaign.mapIndex = st.mapIndex + 1;
    startMap(campaign.mapIndex);
  }
});
app.addEventListener('mouseover', (ev) => {
  const el = ev.target.closest('[data-act="tile"]');
  if (!el || screen !== 'battle' || !st) return;
  const x = Number(el.dataset.x), y = Number(el.dataset.y);
  const target = unitAt(st, x, y);
  const before = JSON.stringify([ui.preview?.targetName, ui.path?.at(-1)]);
  previewFor(target);
  if (target) ui.path = null; else pathPreview(x, y);
  if (JSON.stringify([ui.preview?.targetName, ui.path?.at(-1)]) !== before) render();
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'm' || ev.key === 'M') { toggleMute(); return; }
  if (screen !== 'battle' || !st) return;
  const u = activeUnit();
  if (!u || u.side !== 'player') return;
  if (ev.key === ' ') { ev.preventDefault(); u.ap = 0; st.acted.add(u.id); nextActivation(); }
  if (['1','2','3'].includes(ev.key)) {
    const ability = u.abilities[Number(ev.key) - 1];
    if (ability && u.ap >= 1 && !(u.cooldowns[ability.id] > 0))
      app.querySelector(`[data-act="ability"][data-id="${ability.id}"]`)?.click();
  }
  if (ev.key === 'Tab') {
    ev.preventDefault();
    const ready = living(st, 'player').filter((p) => p.ap > 0 && !st.acted.has(p.id) && p.id !== u.id);
    if (ready.length) { ui.activeId = ready[0].id; ui.mode = 'move'; render(); }
  }
});
// ---------- screenshot staging: real mid-run states ----------
function stageBattle(mapIndex, round, burnRow, positions, statuses = {}) {
  startMap(mapIndex);
  st.round = round; st.burnRow = burnRow;
  for (let y = burnRow + 1; y < 9; y++) for (let x = 0; x < 12; x++) st.fire.add(key(x, y));
  const players = st.units.filter((u) => u.side === 'player');
  const foes = st.units.filter((u) => u.side === 'enemy');
  positions.p.forEach(([x, y], i) => { if (players[i]) { players[i].x = x; players[i].y = y; } });
  positions.e.forEach(([x, y], i) => { if (foes[i]) { foes[i].x = x; foes[i].y = y; } });
  for (const [idx, s] of Object.entries(statuses)) {
    const u = st.units[Number(idx)]; if (u) Object.assign(u.status, s);
  }
  players.forEach((p, i) => { p.hp = Math.max(6, p.maxHp - i * 3); });
  foes.forEach((f, i) => { f.hp = Math.max(4, f.maxHp - i * 2); });
  if (players[0]) players[0].shield = 8;
  st.stats.kills = 7; st.score = 1240;
  st.log = [`ROUND ${round}: row ${9 - burnRow} IGNITES. The board is shrinking!`,
    'Sharpshooter hits Soot Sniper for 8 (74%).', 'Vanguard sets overwatch.',
    'Pyromancer ignites a tile.', 'Mark Prey: +20 aim, detonate +6.'];
  st.queue = living(st).filter((u) => !u.core)
    .sort((a, b) => b.speed - a.speed || (a.side === 'player' ? -1 : 1)).map((u) => u.id);
  st.acted = new Set(st.queue.slice(0, 3));
  ui.activeId = players[0].id; ui.mode = 'move'; ui.banner = null; ui.busy = false;
  screen = 'battle';
}
if (shot === 'roster') { screen = 'roster'; render(); }
else if (shot === 'battle') {
  // Core Foundry, round 3: cores on their plinths, squad advanced to the
  // high ground, Sharpshooter aiming at the marked Rust Knight in ruins.
  stageBattle(4, 3, 6, { p: [[3,5],[5,5],[8,5],[2,5],[9,5]], e: [[3,3],[10,1],[7,4],[8,3],[7,1],[1,3]] },
    { 7: { mark: 2 }, 8: { burn: 2 }, 1: { poison: 1 } });
  ui.activeId = st.units.find((u) => u.type === 'sharpshooter').id; ui.mode = 'attack';
  previewFor(st.units.find((u) => u.type === 'rust-knight')); render();
}
else if (shot === 'preview') {
  stageBattle(0, 3, 6, { p: [[5,5],[2,6],[8,6],[4,6],[9,5]], e: [[5,2],[2,2],[8,1],[10,3],[3,3],[7,2]] },
    { 5: { mark: 2 } });
  const sharpshooter = st.units.find((u) => u.type === 'sharpshooter');
  const foe = st.units.filter((u) => u.side === 'enemy')[0];
  ui.activeId = sharpshooter.id; ui.mode = 'attack';
  previewFor(foe); render();
}
else if (shot === 'boss') {
  // Heart of the Grid, round 4, three rows already gone: Vanguard plotting
  // a path through the forest while the Heart burns marked and alight.
  stageBattle(11, 4, 5, { p: [[3,4],[4,5],[8,4],[2,5],[7,5]], e: [[2,1],[8,1],[10,2],[3,0],[9,0],[9,3],[6,1]] },
    { 11: { mark: 2, burn: 1 }, 6: { burn: 2 } });
  ui.mode = 'move'; pathPreview(1, 3); render();
}
else if (shot === 'relics') {
  // Mid-campaign relic draft: two relics already held, honours earned from
  // the run totals, three fresh choices from the 18-relic pool.
  campaign.relics = ['Ashen Plating', 'Deadeye Drills'];
  campaign.bonus.hp += 5; campaign.bonus.aim += 6;
  campaign.mapsCleared = 2; campaign.bossesKilled = 1; campaign.totalKills = 23;
  campaign.totalAbilities = 14; campaign.flawlessMaps = 1; campaign.score = 2480;
  awardHonours();
  stageBattle(1, 4, 5, { p: [[3,5],[5,5],[8,5],[2,5],[9,5]], e: [[3,3],[10,1],[7,4]] });
  st.score = campaign.score; st.stats.kills = 9; st.stats.abilitiesUsed = 6;
  ui.upgradeChoices = pickUpgrades();
  screen = 'upgrade'; render();
}
else render();
export { CLASSES };
