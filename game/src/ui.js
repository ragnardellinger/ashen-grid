// Rendering: title, roster of 12, battle board + HUD, upgrades, endings.
import { CLASSES, ABILITY_COUNT } from './data-classes.js';
import { ENEMIES, BOSSES } from './data-enemies.js';
import { MAPS, MAP_W, MAP_H, TERRAIN } from './data-maps.js';
import { icon, figure, terrainArt, STATUS_ICON } from './art.js';
import { key, isBurning, living } from './board.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function countsBar() {
  return `<div class="counts">
    <div class="count"><b>12</b><span>classes</span></div>
    <div class="count"><b>${ABILITY_COUNT}</b><span>abilities</span></div>
    <div class="count"><b>9</b><span>maps</span></div>
    <div class="count"><b>${ENEMIES.length}</b><span>enemy types</span></div>
    <div class="count"><b>${BOSSES.length}</b><span>bosses</span></div>
    <div class="count"><b>1</b><span>row burns / round</span></div></div>`;
}
export function titleScreen() {
  return `<div class="screen"><div class="hero">
    <h1>ASHEN GRID</h1>
    <div class="hook">The board <em>burns one row every round.</em> Advance, flank, and finish the fight before the fire finishes it for you.</div>
    <div class="heroline">${CLASSES.slice(0,5).map((c) => figure(c.icon, c.color, 'player')).join('')}
      <span class="vs">VS</span>${BOSSES.map((b) => figure(b.icon, b.color, 'enemy', true)).join('')}</div>
    ${countsBar()}
    <p style="color:var(--dim);margin-top:10px">Squad tactics with cover, elevation, overwatch, marks that detonate, shoves into flames — and a battlefield that shrinks under your feet.</p>
  </div>
  <div class="maplist">${MAPS.map((m) => `<div class="mapchip"><b>${esc(m.name)}</b> · ${esc(m.objectiveText)}</div>`).join('')}</div>
  <button class="bigbtn" data-act="to-roster" style="max-width:420px;margin:0 auto;width:100%">DRAFT YOUR SQUAD →</button>
  <div class="keys">Mouse: move / target &nbsp;·&nbsp; 1–3 abilities &nbsp;·&nbsp; Space end activation &nbsp;·&nbsp; Tab next unit &nbsp;·&nbsp; M mute</div>
  </div>`;
}
export function rosterScreen(picked) {
  return `<div class="screen">
  <div class="topbar"><div class="logo">ASHEN GRID<small>DRAFT 5 OF 12 CLASSES · ${ABILITY_COUNT} ABILITIES</small></div>
    <div class="objective">Pick your squad<small>${picked.length}/5 chosen — combos win: mark + detonate, root + fire, shove + burning rows</small></div>
    <button class="bigbtn" data-act="start-campaign" ${picked.length === 5 ? '' : 'disabled'}>DEPLOY (${picked.length}/5) →</button></div>
  <div class="rostergrid">${CLASSES.map((c) => `
    <button class="cls ${picked.includes(c.id) ? 'picked' : ''}" data-act="pick" data-id="${c.id}">
      <div class="stage" style="--c:${c.color}"><span class="stageghost">${icon(c.icon, 84, c.color)}</span>${figure(c.icon, c.color, 'player')}
        <span class="stageicon">${icon(c.icon, 17, c.color)}</span></div>
      <div class="clsbody">
      <div class="head"><div><b>${c.name}</b><div class="stats">HP ${c.hp} · Move ${c.move} · Aim ${c.aim} · Range ${c.range} · Dmg ${c.dmg} · Speed ${c.speed}</div></div>
      ${picked.includes(c.id) ? '<span class="insquad">✓ IN<br>SQUAD</span>' : ''}</div>
      <div class="blurb">${c.blurb}</div>
      <ul>${c.abilities.map((a) => `<li><b>${a.name}</b> — ${a.desc} <span style="opacity:.7">(cd ${a.cd})</span></li>`).join('')}</ul>
      </div>
    </button>`).join('')}</div></div>`;
}
function unitToken(st, u, ui) {
  const statuses = Object.keys(u.status).map((s) =>
    `<span title="${s}">${icon(STATUS_ICON[s] || 'eye', 11, '#ffd94d')}</span>`).join('');
  const cover = (TERRAIN[st.grid[u.y][u.x]] || {}).cover || 0;
  const aimed = ui.preview && ui.preview.tx === u.x && ui.preview.ty === u.y;
  return `<div class="unit ${u.side} ${u.boss ? 'bossunit' : ''} ${u.core ? 'coreunit' : ''} ${ui.activeId === u.id ? 'active' : ''} ${ui.targetable.has(u.id) ? 'targetable' : ''} ${aimed ? 'aimed' : ''}"
    title="${esc(u.name)} HP ${u.hp}/${u.maxHp}${cover > 0 ? ` · cover ${cover}` : ''}">
    ${ui.activeId === u.id ? '<span class="selring"></span>' : ''}
    ${figure(u.icon, u.color, u.side, u.boss)}
    ${u.shield > 0 ? `<span class="shieldpip">⛨${u.shield}</span>` : ''}
    ${cover > 0 && !u.core ? `<span class="coverpip" title="cover">${icon('shield', 10, '#bdeaff')}${cover}</span>` : ''}
    <span class="statuses">${statuses}</span>
    <div class="hpbar"><i style="width:${Math.max(0, u.hp / u.maxHp * 100)}%"></i><b>${u.hp}</b></div>
    ${u.core ? '' : `<span class="appips">${[0,1].map((i) => `<i class="${u.ap > i ? '' : 'off'}"></i>`).join('')}</span>`}
    ${u.boss ? '<span class="bossmark">★ BOSS</span>' : ''}
    ${u.overwatch ? '<span class="owmark">◎ OVERWATCH</span>' : ''}
  </div>`;
}
// Aim line + reticle from the active unit to the previewed target, and the
// movement path being hovered: drawn over the board, never hiding it.
function boardOverlay(ui) {
  let s = '';
  if (ui.path && ui.path.length > 1) {
    const pts = ui.path.map((p) => `${p.x + .5},${p.y + .5}`).join(' ');
    s += `<polyline points="${pts}" fill="none" stroke="#0b2a3a" stroke-width=".17" stroke-linejoin="round" stroke-linecap="round"/>
      <polyline points="${pts}" fill="none" stroke="#7fe3ff" stroke-width=".09" stroke-dasharray=".16 .1" stroke-linejoin="round" stroke-linecap="round"/>
      ${ui.path.slice(1, -1).map((p) => `<circle cx="${p.x + .5}" cy="${p.y + .5}" r=".075" fill="#bdeaff"/>`).join('')}
      <circle cx="${ui.path.at(-1).x + .5}" cy="${ui.path.at(-1).y + .5}" r=".17" fill="none" stroke="#7fe3ff" stroke-width=".07"/>
      <circle cx="${ui.path.at(-1).x + .5}" cy="${ui.path.at(-1).y + .5}" r=".07" fill="#fff"/>`;
  }
  if (ui.preview && ui.preview.tx !== undefined) {
    const { ax, ay, tx, ty } = ui.preview;
    s += `<line x1="${ax + .5}" y1="${ay + .42}" x2="${tx + .5}" y2="${ty + .42}" stroke="#2a0808" stroke-width=".11"/>
      <line x1="${ax + .5}" y1="${ay + .42}" x2="${tx + .5}" y2="${ty + .42}" stroke="#ffd94d" stroke-width=".055" stroke-dasharray=".14 .09"/>
      <g stroke="#ff4a4a" stroke-width=".07" fill="none">
        <circle cx="${tx + .5}" cy="${ty + .42}" r=".34"/>
        <path d="M${tx + .5} ${ty - .02}v.2M${tx + .5} ${ty + .66}v.2M${tx + .06} ${ty + .42}h.2M${tx + .74} ${ty + .42}h.2"/></g>`;
  }
  return s ? `<svg class="aimline" viewBox="0 0 12 9" preserveAspectRatio="none">${s}</svg>` : '';
}
export function battleScreen(st, ui) {
  const active = st.units.find((u) => u.id === ui.activeId);
  const foes = living(st, 'enemy').length;
  const rowsLeft = Math.max(0, st.burnRow + 1);
  let tiles = '';
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const ch = st.grid[y][x], k = key(x, y);
    const u = st.units.find((uu) => uu.hp > 0 && uu.x === x && uu.y === y);
    const turret = st.turrets.find((t) => t.x === x && t.y === y);
    const burning = isBurning(st, x, y) && ch !== 'L';
    const cls = ['tile', u && u.boss ? 'hasboss' : '', ui.activeId === u?.id ? 'hasactive' : ''].join(' ');
    tiles += `<div class="${cls}" data-act="tile" data-x="${x}" data-y="${y}" title="${(TERRAIN[ch] || {}).name || ''}">
      ${terrainArt(st.walls.has(k) ? '#' : ch, x, y, burning, y === st.burnRow)}
      ${ui.rangeTiles.has(k) && !ui.reach.has(k) ? '<span class="ov range"></span>' : ''}
      ${ui.reach.has(k) && !burning ? `<span class="ov reach"></span><span class="movecost">${ui.reach.get(k)}</span>` : ''}
      ${u && ui.targetable.has(u.id) ? '<span class="ov threat"></span>' : ''}
      ${st.smoke.has(k) ? '<span class="smoke"></span>' : ''}
      ${st.mines.has(k) ? `<span class="prop">${icon('mine', 20, '#ffd94d')}</span>` : ''}
      ${turret ? `<span class="prop">${icon('turret', 34, '#ffb3c8')}</span>` : ''}
      ${u ? unitToken(st, u, ui) : ''}</div>`;
  }
  const init = st.queue.map((id) => {
    const u = st.units.find((uu) => uu.id === id);
    if (!u) return '';
    return `<div class="init ${u.side} ${ui.activeId === id ? 'active' : ''} ${st.acted.has(id) || u.hp <= 0 ? 'done' : ''}" title="${esc(u.name)} speed ${u.speed}">
      ${icon(u.icon, 20, u.color)}<small>${esc(u.name.split(' ')[0])}</small></div>`;
  }).join('');
  const abilities = active && active.side === 'player' ? `
    <button class="abtn ${ui.mode === 'attack' ? 'sel' : ''}" data-act="mode-attack" ${active.ap < 1 ? 'disabled' : ''}>
      <b>⚔ Attack</b><small>Range ${active.range} · dmg ${active.dmg} · hover a foe for hit %</small></button>
    ${active.abilities.map((a, i) => `<button class="abtn ${ui.mode === a.id ? 'sel' : ''}" data-act="ability" data-id="${a.id}"
      ${active.ap < 1 || (active.cooldowns[a.id] || 0) > 0 ? 'disabled' : ''}>
      <b>${i + 1} · ${a.name}</b><small>${a.desc}</small>
      ${(active.cooldowns[a.id] || 0) > 0 ? `<span class="cd">CD ${active.cooldowns[a.id]}</span>` : ''}</button>`).join('')}
    <button class="abtn ${ui.mode === 'overwatch' ? 'sel' : ''}" data-act="overwatch" ${active.ap < 1 ? 'disabled' : ''}>
      <b>◎ Overwatch</b><small>Reaction fire on enemy movement</small></button>` : '<p style="color:var(--dim)">Enemy activation…</p>';
  const preview = ui.preview ? `<div class="card preview"><h3>Shot preview — ${esc(ui.preview.targetName)}</h3>
    <div style="display:flex;gap:12px;align-items:center"><div class="chance">${ui.preview.chance}%</div>
    <div style="color:var(--dim);font-size:12.5px">to hit · dmg <b style="color:#fff">${ui.preview.dmg}</b>${ui.preview.critNote || ''}<br>${esc(ui.preview.hint || '')}</div></div>
    <table>${ui.preview.lines.filter((l) => l.value !== 0 || l.label === 'Base aim').map((l) =>
      `<tr><td>${esc(l.label)}</td><td class="${l.value < 0 ? 'neg' : 'pos'}">${l.value > 0 ? '+' : ''}${l.value}</td></tr>`).join('')}</table></div>` : '';
  return `
  <div class="topbar">
    <div class="logo">ASHEN GRID<small>THE BOARD BURNS ONE ROW EVERY ROUND</small></div>
    <div class="objective">${esc(st.map.name)}<small>${esc(st.map.objectiveText)}${st.map.objective === 'hold' ? ` · held ${st.holdCount}/${st.map.holdRounds}` : ''}</small></div>
    <div class="stat"><b>${st.round}</b><span>round</span></div>
    <div class="stat warn"><b>🔥 ${rowsLeft}</b><span>rows unburned</span></div>
    <div class="stat"><b>${foes}</b><span>enemies left</span></div>
    <div class="stat"><b>${st.stats.kills}</b><span>kills</span></div>
    <div class="stat"><b>${st.score}</b><span>score</span></div>
  </div>
  <div class="initiative"><span class="lbl">TURN ORDER →</span>${init}
    <span class="campaign"><span class="lbl">CAMPAIGN</span>${MAPS.map((m, i) =>
      `<i class="${i < st.mapIndex ? 'done' : i === st.mapIndex ? 'now' : ''}" title="${esc(m.name)} — ${esc(m.objectiveText)}">${m.boss ? '★' : i + 1}</i>`).join('<u></u>')}
      <span class="lbl">${st.mapIndex + 1}/9 MAPS · 12 CLASSES · ${ABILITY_COUNT} ABILITIES</span></span></div>
  ${(() => { const boss = st.units.find((u) => u.boss && u.hp > 0); return boss ? `
  <div class="bossbar"><b>★ ${esc(boss.name)}</b>
    <div class="bosshp"><i style="width:${boss.hp / boss.maxHp * 100}%"></i><span>${boss.hp} / ${boss.maxHp} HP${boss.armor ? ` · armour ${boss.armor}` : ''}${Object.keys(boss.status).length ? ' · ' + Object.keys(boss.status).join(' + ') : ''}</span></div>
    <small>${esc(boss.blurb || '')}</small></div>` : ''; })()}
  <div class="main">
    <div class="boardwrap" id="boardwrap"><div class="board" id="board">${tiles}${boardOverlay(ui)}</div>
      ${ui.banner ? `<div class="banner"><div>${esc(ui.banner)}</div></div>` : ''}</div>
    <div class="side">
      ${active ? `<div class="card"><h3>${active.side === 'player' ? 'Your activation' : 'Enemy activation'}</h3>
        <div class="activeunit"><div class="portrait stage" style="--c:${active.color}">${figure(active.icon, active.color, active.side, active.boss)}</div>
        <div><div class="nm">${esc(active.name)}</div>
        <div class="sub">HP ${active.hp}/${active.maxHp}${active.shield ? ` · ⛨${active.shield}` : ''} · AP ${'●'.repeat(active.ap)}${'○'.repeat(Math.max(0, 2 - active.ap))} · Move ${active.move} · Aim ${active.aim} · Range ${active.range}</div>
        <div class="sub">${Object.keys(active.status).length ? 'Status: ' + Object.keys(active.status).join(', ') : 'No status effects'}</div></div></div></div>` : ''}
      <div class="card"><h3>Abilities — click, then target</h3><div class="abilities">${abilities}</div></div>
      ${preview}
      <button class="bigbtn" data-act="end-activation" ${active && active.side === 'player' ? '' : 'disabled'}>END ACTIVATION ⏎</button>
      <div class="card log"><h3>Battle log</h3>${st.log.slice(0, 9).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    </div>
  </div>
  <div class="squad">${st.units.filter((u) => u.side === 'player').map((u) => `
    <div class="sq ${u.hp <= 0 ? 'down' : ''} ${ui.activeId === u.id ? 'active' : ''}">
      <span class="sqfig">${figure(u.icon, u.color, u.side)}</span><div style="flex:1;min-width:0"><b>${esc(u.name)}</b>
      <small>${u.hp <= 0 ? 'DOWN — revive or lose them' : `HP ${u.hp}/${u.maxHp} · AP ${u.ap}`}</small>
      <div class="hpbar"><i style="width:${Math.max(0, u.hp / u.maxHp * 100)}%"></i></div></div></div>`).join('')}
  </div>
  <div class="legend"><span>🌲 forest half cover</span><span>🏛 ruins full cover</span><span>▲ high ground +15 aim</span><span>≈ water exposed</span><span>▦ hatched row ignites at round end</span><span><i class="sw blue"></i>move range</span><span><i class="sw red"></i>weapon range</span><span>Click blue to move · red-ringed foes to shoot</span></div>`;
}
export function upgradeScreen(st, choices) {
  return `<div class="screen"><div class="hero"><h1 style="font-size:40px">MAP CLEARED</h1>
    <div class="hook">${esc(st.map.name)} — score ${st.score} · kills ${st.stats.kills} · rounds ${st.round}</div>
    <p style="color:var(--dim);margin-top:6px">The fire pauses. Choose one upgrade for the whole squad before the next map.</p></div>
    <div class="upgrid">${choices.map((c, i) => `<button class="upcard" data-act="upgrade" data-id="${i}">
      ${icon(c.icon, 44, '#ffb02e')}<h2>${c.name}</h2><p>${c.desc}</p></button>`).join('')}</div></div>`;
}
export function endScreen(st, won, campaignDone) {
  return `<div class="screen"><div class="center">
    <h1>${campaignDone ? 'THE GRID IS YOURS' : won ? 'VICTORY' : 'CONSUMED BY ASH'}</h1>
    <div class="hook" style="font-size:20px;font-weight:800">${campaignDone
      ? 'All 9 maps cleared. The burning stopped because you outran it every single round.'
      : won ? esc(st.map.objectiveText) + ' — done, with rows to spare.'
      : 'The squad fell on ' + esc(st.map.name) + '. The fire keeps what it catches.'}</div>
    ${countsBar()}
    <div class="counts">
      <div class="count"><b>${st.score}</b><span>score</span></div>
      <div class="count"><b>${st.stats.kills}</b><span>kills</span></div>
      <div class="count"><b>${st.stats.abilitiesUsed}</b><span>abilities used</span></div>
      <div class="count"><b>${st.mapIndex + 1}/9</b><span>maps reached</span></div></div>
    <button class="bigbtn" data-act="to-roster" style="max-width:380px;width:100%">NEW CAMPAIGN →</button>
  </div></div>`;
}
