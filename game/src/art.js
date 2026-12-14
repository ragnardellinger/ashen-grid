// All art is inline SVG drawn in code: class icons, enemy silhouettes, terrain glyphs.
const P = {
  shield:'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',
  crosshair:'M12 2v4M12 18v4M2 12h4M18 12h4M12 8a4 4 0 100 8 4 4 0 000-8z',
  flame:'M12 3c2 4 6 6 6 11a6 6 0 11-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3 0-5 0-7z',
  bolt:'M13 2L5 13h5l-2 9 8-11h-5z',
  cross:'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
  leaf:'M5 19C5 10 10 5 20 4c-1 10-6 15-15 15zM5 19c3-6 7-9 11-11',
  blade:'M5 19L17 5l2-2-1 5L8 19zM5 15l4 4',
  gear:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  ghost:'M6 20V11a6 6 0 1112 0v9l-3-3-3 3-3-3zM9.5 11h.01M14.5 11h.01',
  mountain:'M3 20L10 7l4 6 3-4 4 11z',
  eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  spear:'M12 2l3 6-3 3-3-3zM12 11v11',
  rat:'M4 16c4-6 10-8 14-6l3 2-3 2c-4 3-10 3-14 2zM7 13h.01',
  skull:'M7 18v-4a5 5 0 1110 0v4zM9.5 13h.01M14.5 13h.01M10 21h4',
  bow:'M6 3c6 5 6 13 0 18M6 3l12 9-12 9M18 12H8',
  fist:'M7 11V6a2 2 0 014 0V5a2 2 0 014 0v1a2 2 0 013 2l-1 8a6 6 0 01-6 5h-1a6 6 0 01-5-5l-1-4a2 2 0 013-1z',
  scope:'M4 12h10M14 9l7-3v12l-7-3zM8 12v5',
  imp:'M7 4l3 4M17 4l-3 4M12 8a5 5 0 100 10 5 5 0 000-10zM9 21l3-3 3 3',
  helm:'M5 19v-7a7 7 0 0114 0v7zM5 15h14M12 5v14',
  fang:'M7 4c0 7 1 12 4 16 1-6 1-11 0-16zM17 4c0 7-1 12-4 16',
  chain:'M9 15l6-6M10 5a3 3 0 014 4l-2 2M14 19a3 3 0 01-4-4l2-2',
  bomb:'M9 10a7 7 0 1010 7 7 7 0 00-10-7zM15 6l2-3M19 3l1 2M21 6h-3',
  tower:'M8 21V6l2 3 2-3 2 3 2-3v15zM8 13h8',
  zealot:'M12 3l2 6 6 1-5 4 2 7-5-4-5 4 2-7-5-4 6-1z',
  shovel:'M14 4l6 6-8 8H6v-6zM5 15l4 4',
  mask:'M4 6c5-2 11-2 16 0v6c0 5-4 8-8 8S4 17 4 12zM8.5 11h.01M15.5 11h.01',
  golem:'M7 21v-8l-2-5 5-4h6l4 5-2 4v8zM9.5 11h.01M14.5 11h.01',
  sister:'M12 3a4 4 0 100 8 4 4 0 000-8zM5 21c1-5 4-7 7-7s6 2 7 7',
  hound:'M4 17l4-8 6-3 5 4-4 2 1 5zM8 21v-4M16 21v-4',
  frost:'M12 3v18M5 7l14 10M19 7L5 17M12 3l-2 3M12 3l2 3',
  turtle:'M4 16a8 6 0 0116 0zM4 16h16M8 21v-3M16 21v-3M12 10v6',
  void:'M12 4a8 8 0 108 8M12 8a4 4 0 104 4',
  plague:'M9 4h6l1 6 3 4a6 6 0 11-14 0l3-4zM10 14h.01M14 14h.01',
  magma:'M6 20c-2-6 2-9 4-12 1 3 3 4 4 4 2-3 2-6 2-8 4 5 5 10 2 16z',
  banner:'M6 21V3M6 4h11l-3 4 3 4H6',
  priest:'M12 3v18M7 8h10M7 21c2-4 8-4 10 0',
  crown:'M4 18l-1-9 6 4 3-7 3 7 6-4-1 9zM5 21h14',
  choir:'M8 18a3 3 0 100-6 3 3 0 000 6zM16 18a3 3 0 100-6 3 3 0 000 6zM11 15V5l8-2v9',
  warden:'M12 3l7 4v12H5V7zM9.5 12h.01M14.5 12h.01M9 17h6',
  serpent:'M4 18c6 0 6-6 10-6s4-5 6-8M17 3l3 1-1 3M6 21h12',
  saint:'M12 3a3 3 0 100 6 3 3 0 000-6zM6 21c1-6 3-9 6-9s5 3 6 9M4 6l3 2M20 6l-3 2',
  heart:'M12 20S4 15 4 9a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z',
  tree:'M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5',
  ruins:'M5 21V9l4-3v15M13 21V5l6 3v13M3 21h18',
  peak:'M4 20L11 6l3 5 2-3 4 12z',
  wave:'M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0',
  wall:'M4 20V8h5v-3h6v3h5v12zM4 14h16',
  core:'M12 3l6 5v8l-6 5-6-5V8zM12 9a3 3 0 100 6 3 3 0 000-6z',
  exit:'M14 4h6v16h-6M4 12h11M11 7l5 5-5 5',
  zone:'M12 3l3 6 6 1-4.5 4 1.5 7-6-3.5L6 21l1.5-7L3 10l6-1z',
  turret:'M9 21v-6H5l3-5h8l3 5h-4v6zM12 10V4M9 4h6',
  mine:'M12 9a5 5 0 100 10 5 5 0 000-10zM12 4v3M6 7l2 2M18 7l-2 2',
  sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  anchor:'M12 3v15M7 8h10M5 14c0 4 3 7 7 7s7-3 7-7M5 14l-2 3M5 14l3 1M19 14l2 3M19 14l-3 1M12 3a2 2 0 100 .01',
  mortar:'M7 21l5-9M17 21l-5-9M12 12V5M8 5h8M12 5l4-3M5 21h14',
  hourglass:'M7 3h10M7 21h10M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9',
  wasp:'M12 8a4 5 0 100 10 4 5 0 000-10zM8 9C4 6 3 3 4 2c3 0 5 2 6 4M16 9c4-3 5-6 4-7-3 0-5 2-6 4M12 18v4M9 12h6M9 15h6',
  gavel:'M13 4l7 7M10 7l7 7M8 5l4-4 7 7-4 4zM5 15l-3 3M3 21h9',
  bat:'M12 9c-3-4-7-5-10-4 2 2 2 4 1 6 3-1 5 0 6 2 1-2 3-3 6-2-1-2-1-4 1-6-3-1-7 0-10 4zM12 13v5M9 21l3-3 3 3',
  boar:'M4 15c0-5 5-8 11-8l5 3-2 3c1 3-1 5-4 5H8c-2 0-4-1-4-3zM17 12h.01M8 21v-3M15 21v-3',
  bell:'M12 3a6 7 0 016 7c0 4 2 6 2 6H4s2-2 2-6a6 7 0 016-7zM10 20a2 2 0 004 0M12 3V2',
};
export function icon(name, size = 20, color = 'currentColor') {
  const d = P[name] || P.eye;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}
export const TERRAIN_ICON = { F: 'tree', R: 'ruins', '^': 'peak', '~': 'wave', '#': 'wall', C: 'core', X: 'exit', Z: 'zone' };
export const STATUS_ICON = { burn: 'flame', poison: 'fang', stun: 'bolt', root: 'leaf', mark: 'crosshair', tether: 'chain' };

// ---------------------------------------------------------------- figures
// Every unit is a character, not a token: cloak or armour in its own colour,
// a hood / helm / crown / mask, and the weapon its class actually fights with.
// Beasts, the serpent, the siege turtle, the cores and the Heart get their
// own bodies. `icon` (from the data files) picks the silhouette.
const BULKY = new Set(['shield', 'fist', 'helm', 'tower', 'mountain', 'golem', 'warden', 'crown', 'shovel', 'bomb']);
const SLIM = new Set(['blade', 'ghost', 'void', 'mask', 'crosshair', 'scope', 'chain', 'sister']);
const TATTERED = new Set(['ghost', 'void', 'chain', 'banner', 'frost', 'saint']);
const eyes = (c, y = 15) => `<circle cx="29.4" cy="${y}" r="1.5" fill="${c}"/><circle cx="34.6" cy="${y}" r="1.5" fill="${c}"/>`;
const GEAR = {
  // headgear, drawn over the hood
  helm: '<path d="M22 18a10 10 0 0120 0v4H22z" fill="#7d8894"/><path d="M22 18a10 10 0 0120 0v2H22z" fill="#aeb9c4"/><rect x="30.6" y="8" width="2.8" height="15" fill="#5b6672"/><path d="M32 2c5 1 7 4 7 7l-7-2-7 2c0-3 2-6 7-7z" fill="#c2452e"/>',
  crown: '<path d="M21 11l2-8 6 5 3-7 3 7 6-5 2 8z" fill="#f2b04e" stroke="#8a5a10" stroke-width="1.2"/><circle cx="32" cy="8" r="2.2" fill="#ff3c5a"/><circle cx="25" cy="9.5" r="1.5" fill="#7fd4ff"/><circle cx="39" cy="9.5" r="1.5" fill="#7dff9a"/>',
  horns: '<path d="M23 10C16 8 13 3 14 0c5 2 9 5 11 8zM41 10c7-2 10-7 9-10-5 2-9 5-11 8z" fill="#e8dcc8"/>',
  halo: '<ellipse cx="32" cy="4" rx="11" ry="3.4" fill="none" stroke="#ffd94d" stroke-width="2.4"/>',
  antlers: '<path d="M25 9C20 6 18 2 18 0M21 5l-5-2M39 9c5-3 7-7 7-9M43 5l5-2" stroke="#d8c8a8" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  skull: '<path d="M23 15a9 8 0 0118 0v5h-4v4h-3v-3h-4v3h-3v-4h-4z" fill="#e6ddcb"/><circle cx="28" cy="16" r="2.6" fill="#17100d"/><circle cx="36" cy="16" r="2.6" fill="#17100d"/><path d="M32 18l-1.6 3h3.2z" fill="#17100d"/>',
  mask: '<path d="M23 8c6-2 12-2 18 0v7c0 6-4 9-9 9s-9-3-9-9z" fill="#f0e3c8" stroke="#b89a5a"/><path d="M26 15h5M33 15h5" stroke="#17100d" stroke-width="2.2" stroke-linecap="round"/><path d="M32 8v16" stroke="#b89a5a" stroke-width="1.2"/>',
  mitre: '<path d="M24 13L32 0l8 13z" fill="#e8dcc8" stroke="#b89a5a"/><path d="M32 3v8M28.5 6.5h7" stroke="#c2452e" stroke-width="1.8"/>',
  goggles: '<circle cx="27.5" cy="15" r="4" fill="#1d3a4d" stroke="#f2b04e" stroke-width="2"/><circle cx="36.5" cy="15" r="4" fill="#1d3a4d" stroke="#f2b04e" stroke-width="2"/><path d="M21 13h22" stroke="#5a3a26" stroke-width="2.4"/><circle cx="26" cy="13.5" r="1.2" fill="#bdeaff"/><circle cx="35" cy="13.5" r="1.2" fill="#bdeaff"/>',
  flamehair: '<path d="M23 12c-2-6 2-8 3-12 2 3 3 4 5 4 0-3 1-4 2-4 3 4 9 6 8 12-5-3-13-3-18 0z" fill="#ff6a2a"/><path d="M27 10c0-4 2-5 3-8 2 3 6 4 6 8-3-2-6-2-9 0z" fill="#ffd94d"/>',
  ice: '<path d="M22 11l3-9 4 6 3-8 3 8 4-6 3 9z" fill="#bdeaff" stroke="#6ab8d8"/>',
  hat: '<path d="M18 12h28l-3 3H21z" fill="#3a2c20"/><path d="M25 12l2-8h10l2 8z" fill="#4a3828"/><rect x="25.6" y="9" width="12.8" height="2.4" fill="#c2452e"/>',
};
const HEAD = { shield:'helm', helm:'helm', tower:'helm', fist:'horns', golem:'horns', warden:'helm',
  crown:'crown', saint:'halo', zealot:'halo', leaf:'antlers', skull:'skull', frost:'ice',
  mask:'mask', ghost:'mask', void:'mask', priest:'mitre', sister:'mitre', choir:'mitre',
  gear:'goggles', bomb:'goggles', flame:'flamehair', imp:'horns', magma:'flamehair',
  crosshair:'hat', scope:'hat', shovel:'hat', plague:'skull', fang:'skull', mountain:'horns',
  sun:'halo', anchor:'hat', mortar:'goggles', hourglass:'mask', gavel:'helm', bell:'mitre' };
function weapon(icon, c) {
  const steel = '#cfd8e2', dark = '#2c2019', wood = '#6a4a2c';
  const staff = (top) => `<rect x="51" y="12" width="3" height="56" rx="1.5" fill="${wood}"/>${top}`;
  switch (icon) {
    case 'shield': case 'tower': return `<path d="M8 22h20v18c0 10-5 15-10 18C13 55 8 50 8 40z" fill="#5b6672" stroke="#f2b04e" stroke-width="2.4"/><path d="M12 26h12v14c0 7-3 11-6 13-3-2-6-6-6-13z" fill="${c}"/><path d="M18 30l3 7h-6zM18 37v9" stroke="#fff3d8" stroke-width="2.2" fill="none"/><path d="M50 44L62 16l2 2-9 29z" fill="${steel}"/><rect x="46" y="42" width="10" height="3" rx="1.5" fill="#f2b04e" transform="rotate(24 51 43)"/>`;
    case 'helm': case 'crown': case 'warden': return `<path d="M48 50L61 12l3 1-9 40z" fill="${steel}"/><path d="M44 46h12" stroke="#f2b04e" stroke-width="3.4" stroke-linecap="round"/><path d="M6 26h15v14c0 8-4 12-7.5 14C10 52 6 48 6 40z" fill="#4a3a30" stroke="${c}" stroke-width="2"/>`;
    case 'crosshair': case 'scope': return `<g transform="rotate(-24 32 40)"><rect x="8" y="38" width="50" height="4.4" rx="2" fill="${dark}"/><rect x="44" y="39" width="19" height="2.2" fill="#8a97a5"/><path d="M8 42l-3 8h9l3-8z" fill="${wood}"/><rect x="28" y="31" width="12" height="4.6" rx="2.3" fill="#1d3a4d" stroke="${c}"/><circle cx="40" cy="33.3" r="2" fill="#bdeaff"/><rect x="24" y="42" width="4" height="8" fill="${dark}"/></g>`;
    case 'bow': case 'leaf': return `<path d="M52 8c10 14 10 40 0 56" fill="none" stroke="${wood}" stroke-width="3.4"/><path d="M52 8L40 36l12 28" fill="none" stroke="#e8dcc8" stroke-width="1.3"/><path d="M24 36h34M58 36l-6-3M58 36l-6 3" stroke="${steel}" stroke-width="2"/><path d="M24 36l-5-4M24 36l-5 4" stroke="${c}" stroke-width="2.4"/>`;
    case 'flame': case 'imp': case 'magma': return staff(`<path d="M52.5 0c3 5 8 7 8 13a8 8 0 11-16 0c0-4 2.5-6.5 4-9 1.2 2.4 2.4 3.4 4 3.6C52 5 52 2.6 52.5 0z" fill="#ff6a2a"/><path d="M52.5 7c2 3 4 4.4 4 7.4a4.4 4.4 0 11-8.8 0c0-2.4 1.4-4 2.4-5.6.7 1.3 1.4 2 2.4 2.1z" fill="#ffd94d"/>`);
    case 'bolt': case 'zealot': case 'choir': return staff(`<path d="M57 0L46 16h7l-4 12L62 10h-8z" fill="#ffd94d" stroke="#b8860b"/>`);
    case 'eye': case 'sister': case 'saint': return staff(`<path d="M41 10s4.5-6 11.5-6S64 10 64 10s-4.5 6-11.5 6S41 10 41 10z" fill="#241812" stroke="${c}" stroke-width="2"/><circle cx="52.5" cy="10" r="4" fill="${c}"/><circle cx="52.5" cy="10" r="1.8" fill="#17100d"/>`);
    case 'cross': case 'priest': return `<path d="M24 24h16l2 34H22z" fill="#efe6d4"/><path d="M29.6 30h4.8v6h6v4.8h-6v9h-4.8v-9h-6V36h6z" fill="#c2452e"/><rect x="44" y="46" width="15" height="12" rx="3" fill="${wood}"/><path d="M49.5 49h4v3h3v4h-3v-1h-4v1h-3v-4h3z" fill="#fff3d8"/>`;
    case 'blade': case 'mask': case 'ghost': case 'void': return `<path d="M14 46L2 22l3-1 13 21zM50 46l12-24-3-1-13 21z" fill="${steel}"/><path d="M10 42h9M45 42h9" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    case 'gear': case 'bomb': return `<rect x="44" y="20" width="15" height="26" rx="5" fill="#4a3a30" stroke="${c}" stroke-width="2"/><circle cx="51.5" cy="30" r="5" fill="none" stroke="#ffd94d" stroke-width="2.4"/><path d="M51.5 22v4M51.5 34v4M43.5 30h4M55.5 30h4" stroke="#ffd94d" stroke-width="2.4"/><path d="M47 20c0-6 3-9 8-10" fill="none" stroke="#8a97a5" stroke-width="3"/><circle cx="57" cy="10" r="3.4" fill="#ff4a4a"/><path d="M12 50L4 34l6-3 7 14z" fill="#8a97a5"/>`;
    case 'spear': case 'banner': return `<rect x="52" y="6" width="3" height="64" fill="${wood}"/><path d="M53.5 0l5 9-5 4-5-4z" fill="${steel}"/><path d="M55 10h-17l5 6-5 6h17z" fill="${c}"/><circle cx="46" cy="16" r="3" fill="#241812"/>`;
    case 'mountain': case 'golem': case 'fist': return `<circle cx="10" cy="46" r="9" fill="#6a5a4c"/><circle cx="54" cy="46" r="9" fill="#6a5a4c"/><path d="M4 42l6-3 5 4M48 42l6-3 6 4" stroke="#3a2f26" stroke-width="2.4" fill="none"/><path d="M14 24l6-6 5 5M50 24l-6-6-5 5" fill="#7d6a58"/>`;
    case 'chain': return `<path d="M46 34c10 2 14 10 11 19-2 7-9 10-15 8" fill="none" stroke="#aeb9c4" stroke-width="3" stroke-dasharray="5 3"/><path d="M42 58l-6 8 10 2z" fill="#8a97a5"/>`;
    case 'shovel': return `<path d="M50 66L38 24" stroke="${wood}" stroke-width="3.6"/><path d="M31 8l13 5-4 14-12-5z" fill="#8a97a5"/>`;
    case 'fang': case 'plague': return `<circle cx="53" cy="42" r="9" fill="#3f5a26" stroke="${c}" stroke-width="2"/><rect x="50" y="28" width="6" height="7" fill="${wood}"/><circle cx="50" cy="40" r="2.4" fill="#b8ff7d"/><circle cx="56" cy="46" r="1.8" fill="#b8ff7d"/>`;
    case 'frost': return staff(`<path d="M52.5 0v22M43 5l19 12M62 5L43 17" stroke="#bdeaff" stroke-width="2.6" stroke-linecap="round"/>`);
    case 'sun': return staff(`<circle cx="52.5" cy="11" r="8" fill="#ffe066" stroke="#ff9a2a" stroke-width="2.4"/><path d="M52.5 0v-4M41 11h-5M64 11h5M44.5 3l-4-4M60.5 3l4-4" stroke="#ffd94d" stroke-width="2.6" stroke-linecap="round"/>`);
    case 'anchor': return `<path d="M52 8v44M40 20h24M36 40c0 12 7 20 16 20s16-8 16-20M36 40l-6 8M36 40l8 3M68 40l6 8M68 40l-8 3" fill="none" stroke="#8a97a5" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="8" r="5" fill="none" stroke="${c}" stroke-width="3"/>`;
    case 'mortar': return `<path d="M38 62l14-30M66 62L52 32" stroke="${dark}" stroke-width="5" stroke-linecap="round"/><rect x="44" y="14" width="16" height="26" rx="6" fill="#4a3a30" stroke="${c}" stroke-width="2.4" transform="rotate(18 52 27)"/><circle cx="58" cy="10" r="6" fill="#2c2019" stroke="#ffd94d" stroke-width="2"/>`;
    case 'hourglass': return staff(`<path d="M43 0h19M43 22h19M46 0c0 8 13 8 13 11S46 14 46 22M59 0c0 8-13 8-13 11s13 3 13 11" fill="none" stroke="${c}" stroke-width="2.6"/><path d="M48 17h9l-4.5-4z" fill="#ffd94d"/>`);
    case 'gavel': return `<path d="M38 58L58 26" stroke="${wood}" stroke-width="5" stroke-linecap="round"/><rect x="42" y="8" width="24" height="13" rx="3" fill="#6a4a2c" stroke="${c}" stroke-width="2.2" transform="rotate(38 54 14)"/>`;
    case 'bell': return staff(`<path d="M52.5 0a9 10 0 019 10c0 6 3 8 3 8h-24s3-2 3-8a9 10 0 019-10z" fill="#e8dcc8" stroke="${c}" stroke-width="2"/><circle cx="52.5" cy="22" r="3.4" fill="#f2b04e"/>`);
    case 'wasp': case 'bat': return `<path d="M20 30C8 22 3 12 4 4c10 1 17 7 20 15M44 30c12-8 17-18 16-26-10 1-17 7-20 15" fill="${c}" opacity=".8"/>`;
    case 'boar': return `<path d="M14 48l-8 10M50 48l8 10" stroke="#e8dcc8" stroke-width="4" stroke-linecap="round"/>`;
    default: return `<path d="M49 48L61 20l2.4 1.6L54 52z" fill="${steel}"/><path d="M45 45h10" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  }
}
function beast(icon, c, team) {
  if (icon === 'rat' || icon === 'hound') return `
    <path d="M6 58c-4-8 0-14 6-17" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M10 62c0-12 8-19 20-19l14 2 12-8 6 5-7 7c3 5 2 10-2 13z" fill="${c}"/>
    <path d="M10 62c0-12 8-19 20-19l6 1c-8 3-13 9-14 18z" fill="#000" opacity=".28"/>
    <path d="M46 38l2-11 7 8M55 36l6-8 3 10" fill="${c}"/>
    <circle cx="55" cy="44" r="2.2" fill="#ffd94d"/><path d="M60 50l6 2-6 3z" fill="#2c2019"/>
    <path d="M57 53l2 5 2.4-4.6M18 62v8M27 62v8M42 62v8M50 62v8" stroke="#e8dcc8" stroke-width="3" stroke-linecap="round"/>
    ${icon === 'hound' ? '<path d="M16 46c-2-8 3-10 4-16 3 4 5 5 8 5-1-4 0-6 2-8 3 6 8 8 7 15-7-3-14-2-21 4z" fill="#ff6a2a"/><path d="M24 42c0-5 3-6 4-10 2 3 6 5 6 10-3-2-7-2-10 0z" fill="#ffd94d"/>' : '<circle cx="47" cy="34" r="5" fill="#e8b8a8"/>'}`;
  if (icon === 'wasp' || icon === 'bat') return `
    <path d="M26 34C14 26 6 16 5 4c12 1 20 8 24 18M38 34c12-8 20-18 21-30-12 1-20 8-24 18" fill="${c}" opacity=".65"/>
    <ellipse cx="32" cy="46" rx="13" ry="19" fill="${c}"/><path d="M21 40h22M20 50h24M23 60h18" stroke="#241812" stroke-width="4"/>
    <circle cx="32" cy="24" r="10" fill="${c}"/><circle cx="28" cy="23" r="2.4" fill="#ffd94d"/><circle cx="36" cy="23" r="2.4" fill="#ffd94d"/>
    <path d="M32 65l-4 10h8z" fill="#e8dcc8"/><path d="M22 52l-9 8M42 52l9 8" stroke="#241812" stroke-width="3.4" stroke-linecap="round"/>`;
  if (icon === 'boar') return `
    <path d="M8 60c-2-16 10-26 28-26l16 6-4 8c2 7-3 12-11 12z" fill="${c}"/>
    <path d="M8 60c-2-16 10-26 28-26l6 2c-14 2-24 10-26 24z" fill="#000" opacity=".3"/>
    <circle cx="46" cy="45" r="2.4" fill="#ffd94d"/><ellipse cx="55" cy="53" rx="6" ry="5" fill="#d8a8a8"/>
    <path d="M48 58l-3 9M56 58l5 7" stroke="#fff3d8" stroke-width="4" stroke-linecap="round"/>
    <path d="M18 38l4-10 6 8M30 35l5-9 5 8" fill="#5b6672"/>
    <path d="M18 60v10M30 60v10M42 60v10" stroke="#3a2f26" stroke-width="5" stroke-linecap="round"/>`;
  if (icon === 'serpent') return `
    <ellipse cx="32" cy="66" rx="24" ry="7" fill="#7a2a12"/><ellipse cx="32" cy="60" rx="18" ry="6.4" fill="${c}"/>
    <path d="M38 60c10-8 4-16 8-24 3-6 2-12-3-16l-9 4c4 4 4 8 1 13-4 7-2 15 3 23z" fill="${c}"/>
    <path d="M28 22l14-8 12 4-8 9-14 2z" fill="${c}"/><path d="M42 14l4-9 4 7M34 17l1-9 6 6" fill="#ffd94d"/>
    <circle cx="45" cy="18" r="2.4" fill="#ffd94d"/><path d="M52 24l9 2M61 26l4-3M61 26l4 3" stroke="#ff3c5a" stroke-width="2"/>
    <path d="M14 62h36M20 68h24" stroke="#ffd94d" stroke-width="2" stroke-dasharray="4 4"/>`;
  if (icon === 'turtle') return `
    <path d="M6 64a26 20 0 0152 0z" fill="${c}"/><path d="M12 64a20 15 0 0140 0z" fill="#000" opacity=".25"/>
    <path d="M32 44v20M18 50l8 14M46 50l-8 14M12 58h40" stroke="#241812" stroke-width="2.2" fill="none"/>
    <rect x="24" y="24" width="17" height="14" rx="3" fill="#4a3a30" stroke="#f2b04e" stroke-width="2"/>
    <rect x="38" y="18" width="22" height="6" rx="3" fill="#2c2019" transform="rotate(-14 38 21)"/><circle cx="60" cy="14" r="4" fill="#17100d"/>
    <circle cx="60" cy="58" r="6" fill="${c}"/><circle cx="62" cy="56" r="1.8" fill="#ffd94d"/>
    <path d="M14 64v7M26 64v7M42 64v7M52 64v7" stroke="#3a4a3a" stroke-width="5" stroke-linecap="round"/>`;
  if (icon === 'core') return `
    <path d="M12 72l4-26h32l4 26z" fill="#3a2c24"/><path d="M16 46h32M14 58h36" stroke="#17100d" stroke-width="2.4"/>
    <path d="M32 2l13 16-5 26H24l-5-26z" fill="#ff6a2a"/><path d="M32 2l13 16-5 26H32z" fill="#a82e06"/>
    <path d="M32 8l7 10-3 18h-8l-3-18z" fill="#ffd94d"/><circle cx="32" cy="24" r="5" fill="#fff3c8"/>
    <path d="M10 44l-5-12M54 44l5-12" stroke="#8a97a5" stroke-width="3.4"/><circle cx="5" cy="30" r="3.4" fill="#ffd94d"/><circle cx="59" cy="30" r="3.4" fill="#ffd94d"/>`;
  if (icon === 'heart') return `
    <path d="M14 34C4 30 2 18 8 10M50 34c10-4 12-16 6-24M18 58c-8 4-10 10-8 16M46 58c8 4 10 10 8 16" fill="none" stroke="#7a1428" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 70S8 54 8 32a13 13 0 0124-8 13 13 0 0124 8c0 22-24 38-24 38z" fill="${c}"/>
    <path d="M32 70S8 54 8 32a13 13 0 0124-8z" fill="#fff" opacity=".14"/>
    <path d="M32 24v34M32 34l-12-7M32 42l13-8M32 50l-10 6" stroke="#7a1428" stroke-width="3" fill="none"/>
    <ellipse cx="32" cy="38" rx="9" ry="11" fill="#2a0a12"/><circle cx="32" cy="38" r="5.4" fill="#ffd94d"/><circle cx="32" cy="38" r="2.4" fill="#17100d"/>
    <path d="M20 16l3-12 5 8 4-11 4 11 5-8 3 12z" fill="#f2b04e"/>`;
  return '';
}
export function figure(icon, color, side = 'player', boss = false) {
  const team = side === 'player' ? '#38c8f8' : '#ff4a4a';
  const base = `<ellipse cx="32" cy="72" rx="19" ry="4.6" fill="#000" opacity=".55"/>
    <ellipse cx="32" cy="71.4" rx="18" ry="4.2" fill="none" stroke="${boss ? '#ffd94d' : team}" stroke-width="${boss ? 2.6 : 1.8}" opacity=".95"/>`;
  const b = beast(icon, color, team);
  if (b) return `<svg class="fig" viewBox="0 0 64 76" aria-hidden="true">${base}${b}</svg>`;
  const w = BULKY.has(icon) ? 0 : SLIM.has(icon) ? 5 : 2.5;
  const L = 12 + w, R = 52 - w;
  const hem = TATTERED.has(icon)
    ? `L${L + 4} 62 L${L + 9} 70 L27 63 L32 71 L37 63 L${R - 9} 70 L${R - 4} 62 L${R} 68`
    : `L${L + 7} 66 L32 70 L${R - 7} 66 L${R} 68`;
  const cloak = `M32 8C${L + 4} 12 ${L} 28 ${L - 1} 68 ${hem} C${R} 28 ${R - 4} 12 32 8Z`;
  const armour = BULKY.has(icon) ? `
    <ellipse cx="${L + 3}" cy="27" rx="9" ry="7" fill="#7d8894"/><ellipse cx="${R - 3}" cy="27" rx="9" ry="7" fill="#7d8894"/>
    <ellipse cx="${L + 3}" cy="25" rx="9" ry="5" fill="#aeb9c4"/><ellipse cx="${R - 3}" cy="25" rx="9" ry="5" fill="#aeb9c4"/>
    <path d="M22 24h20l3 22H19z" fill="#5b6672"/><path d="M22 24h10v22H19z" fill="#8a97a5"/>
    <path d="M20 33h24M20 41h24" stroke="#333c46" stroke-width="2.2"/>` : '';
  const wings = icon === 'imp' || icon === 'saint'
    ? `<path d="M24 28C12 24 5 14 5 4c9 3 16 9 19 16zM40 28c12-4 19-14 19-24-9 3-16 9-19 16z" fill="${color}" opacity=".75"/>` : '';
  return `<svg class="fig" viewBox="0 0 64 76" aria-hidden="true">${base}${wings}
    <path d="${cloak}" fill="${color}"/>
    <path d="M32 8C${R - 4} 12 ${R} 28 ${R} 68 L32 70Z" fill="#000" opacity=".34"/>
    <path d="M32 20L${L + 8} 68h${R - L - 16}Z" fill="#241812"/>
    <path d="M32 20l-6 48h6z" fill="#fff" opacity=".07"/>
    ${armour}
    <path d="M${L + 5} 26c-4 8-3 15 2 21l7-3c-4-5-5-10-3-16zM${R - 5} 26c4 8 3 15-2 21l-7-3c4-5 5-10 3-16z" fill="#000" opacity=".58"/>
    <circle cx="${L + 9}" cy="47" r="3.2" fill="#d8b08a"/><circle cx="${R - 9}" cy="47" r="3.2" fill="#d8b08a"/>
    <path d="M23 20l9 7 9-7-3-4H26z" fill="#17100d"/><path d="M23 20l9 7 9-7" fill="none" stroke="#f2b04e" stroke-width="1.8"/>
    <path d="M${L + 3} 64h${R - L - 6}" stroke="#f2b04e" stroke-width="1.6" opacity=".65"/>
    <path d="M${L + 6} 46h${R - L - 12}" stroke="#17100d" stroke-width="4.4"/>
    <rect x="28.4" y="43.4" width="7.2" height="5.6" rx="1.4" fill="none" stroke="#f2b04e" stroke-width="1.8"/>
    <g transform="translate(25.2 27) scale(.57)" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${P[icon] || P.eye}"/></g>
    <path d="M32 3C23 5 20 12 21 21l5-3c0-6 2-9 6-9s6 3 6 9l5 3c1-9-2-16-11-18z" fill="${color}"/>
    <path d="M32 3c9 2 12 9 11 18l-5-3c0-6-2-9-6-9z" fill="#000" opacity=".3"/>
    <ellipse cx="32" cy="15.5" rx="7.4" ry="8.4" fill="#17100d"/>
    ${['skull', 'mask', 'goggles'].includes(HEAD[icon]) ? '' : eyes(side === 'player' ? '#bdeaff' : '#ffd94d')}
    ${GEAR[HEAD[icon]] || ''}
    ${weapon(icon, color)}
    ${boss ? '<path d="M8 74l4-7 4 7M48 74l4-7 4 7" fill="#ffd94d"/>' : ''}
  </svg>`;
}

// ---------------------------------------------------------------- terrain
// One painted SVG per tile, varied by a hash of its coordinates so no two
// ash plains crack the same way: cinder pines, broken colonnades, stepped
// high ground, black water, brick ramparts, and fire with real tongues,
// coals, embers and smoke. The warning row smoulders before it ignites.
const hash = (x, y, n = 0) => { let h = (x * 374761393 + y * 668265263 + n * 1442695041) >>> 0; h = (h ^ (h >> 13)) * 1274126177 >>> 0; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
const pine = (x, y, s, tone) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-1.6" y="12" width="3.2" height="8" fill="#3a281a"/>
  <path d="M0 -22L9 -6H4.6L11 4H5.4L12 14H-12L-5.4 4H-11L-4.6 -6H-9Z" fill="${tone}"/>
  <path d="M0 -22L9 -6H4.6L11 4H5.4L12 14H0Z" fill="#000" opacity=".3"/>
  <path d="M0 -22l3 6H0zM-4 -2l4 1-4 3z" fill="#7ac74f" opacity=".5"/></g>`;
const flames = (x, y, tall = 1) => {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const fx = 6 + i * 13 + hash(x, y, i) * 6, h = (34 + hash(x, y, i + 9) * 26) * tall, w = 9 + hash(x, y, i + 4) * 5;
    const lean = (hash(x, y, i + 20) - .5) * 12;
    s += `<path d="M${fx - w} 66C${fx - w} ${66 - h * .45} ${fx - w * .3} ${66 - h * .6} ${fx + lean} ${66 - h} C${fx + w * .5} ${66 - h * .62} ${fx + w} ${66 - h * .4} ${fx + w} 66Z" fill="#c23c08"/>
      <path d="M${fx - w * .68} 66C${fx - w * .68} ${66 - h * .4} ${fx - w * .15} ${66 - h * .52} ${fx + lean * .8} ${66 - h * .8} C${fx + w * .4} ${66 - h * .5} ${fx + w * .68} ${66 - h * .34} ${fx + w * .68} 66Z" fill="#ff7a1a"/>
      <path d="M${fx - w * .36} 66C${fx - w * .3} ${66 - h * .34} ${fx} ${66 - h * .4} ${fx + lean * .6} ${66 - h * .58} C${fx + w * .3} ${66 - h * .36} ${fx + w * .36} ${66 - h * .26} ${fx + w * .36} 66Z" fill="#ffd94d"/>`;
  }
  for (let i = 0; i < 7; i++)
    s += `<circle cx="${4 + hash(x, y, i + 30) * 58}" cy="${6 + hash(x, y, i + 40) * 30}" r="${.9 + hash(x, y, i + 50) * 1.3}" fill="#ffcf6e"/>`;
  return s;
};
export function terrainArt(ch, x, y, burning = false, warning = false) {
  const v = hash(x, y), checker = (x + y) % 2;
  let body = '';
  if (burning) {
    body = `<rect width="66" height="66" fill="#2a0d04"/>
      <path d="M0 66V52c10-5 16 2 26-2s16 3 24 0 12-1 16 2v14z" fill="#571a04"/>
      ${[0,1,2,3,4].map((i) => `<ellipse cx="${7 + i * 14 + hash(x,y,i+60)*6}" cy="${60 + hash(x,y,i+70)*5}" rx="6" ry="3.4" fill="#1a0a05"/><ellipse cx="${7 + i * 14 + hash(x,y,i+60)*6}" cy="${59 + hash(x,y,i+70)*5}" rx="3.4" ry="1.8" fill="#ff7a1a"/>`).join('')}
      <ellipse cx="${14 + v * 34}" cy="7" rx="15" ry="6" fill="#4a3a34" opacity=".55"/>
      <ellipse cx="${24 + v * 26}" cy="13" rx="11" ry="4.6" fill="#6a564c" opacity=".4"/>
      ${flames(x, y)}`;
  } else if (ch === 'F') {
    body = `<rect width="66" height="66" fill="${checker ? '#20331f' : '#243824'}"/>
      <ellipse cx="33" cy="60" rx="30" ry="7" fill="#16241a"/>
      ${pine(13 + v * 6, 34, 1.05, '#1d3a26')}${pine(50 - v * 6, 32, 1.15, '#22422b')}${pine(32, 40, 1.3, '#2a5234')}
      <circle cx="${8 + v * 48}" cy="58" r="1.6" fill="#ff9a3c"/><circle cx="${56 - v * 40}" cy="52" r="1.2" fill="#ffcf6e"/>`;
  } else if (ch === 'R') {
    const col = (cx, h, broken) => `<rect x="${cx - 5}" y="${62 - h}" width="10" height="${h}" fill="#8d7f6e"/>
      <rect x="${cx}" y="${62 - h}" width="5" height="${h}" fill="#000" opacity=".28"/>
      <path d="M${cx - 2} ${62 - h}v${h}M${cx + 2.4} ${62 - h}v${h}" stroke="#5f5346" stroke-width="1.3"/>
      ${broken ? `<path d="M${cx - 6} ${62 - h}l5-5 4 3 4-4 3 6z" fill="#a2937f"/>` : `<rect x="${cx - 7}" y="${56 - h}" width="14" height="6" fill="#a2937f"/>`}
      <rect x="${cx - 7}" y="60" width="14" height="4" fill="#6a5c4c"/>`;
    body = `<rect width="66" height="66" fill="${checker ? '#453a30' : '#4a3f34'}"/>
      <path d="M0 66l14-8 18 4 16-6 18 6v4z" fill="#332a22"/>
      ${col(15, 40 + v * 8, false)}${col(50, 26 + v * 10, true)}
      <rect x="8" y="9" width="34" height="7" rx="2" fill="#a2937f" transform="rotate(${v * 5 - 2.5} 25 12)"/>
      <path d="M24 64l7-8 8 3 4 5zM42 65l6-6 7 6z" fill="#7a6a58"/>
      <path d="M28 30l5 8-4 6" stroke="#2c231b" stroke-width="1.6" fill="none"/>`;
  } else if (ch === '^') {
    body = `<rect width="66" height="66" fill="#4a3a28"/>
      <path d="M2 66L10 46h46l8 20z" fill="#5f4a32"/><path d="M10 46l8-14h30l8 14z" fill="#75603f"/>
      <path d="M18 32l7-16h16l7 16z" fill="#8d7550"/><path d="M25 16h16l4 7H21z" fill="#a68d63"/>
      <path d="M33 16l8 16h7l8 14h8l-6-14z" fill="#000" opacity=".22"/>
      <path d="M14 52h16M38 56h14M22 38h10" stroke="#3a2c1c" stroke-width="2"/>
      <path d="M33 4l4 7h-8z" fill="#ffd94d"/>`;
  } else if (ch === '~') {
    body = `<rect width="66" height="66" fill="#16344a"/>
      <rect width="66" height="66" fill="#1d4a6a" opacity="${.35 + v * .3}"/>
      ${[0,1,2,3].map((i) => `<path d="M${-6 + (i % 2) * 10} ${14 + i * 14}c8-6 16-6 24 0s16 6 24 0 16-6 24 0" fill="none" stroke="${i % 2 ? '#4a9ac4' : '#7fd4ff'}" stroke-width="2.4" opacity=".75"/>`).join('')}
      <ellipse cx="${14 + v * 38}" cy="${18 + v * 30}" rx="9" ry="2.4" fill="#ffb02e" opacity=".35"/>
      <circle cx="${50 - v * 34}" cy="52" r="1.8" fill="#bdeaff"/>`;
  } else if (ch === '#') {
    let bricks = '';
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++)
      bricks += `<rect x="${2 + i * 16 + (r % 2) * 8 - (r % 2) * 8}" y="${20 + r * 11}" width="14.6" height="9.6" rx="1.6" fill="${hash(x + i, y + r, 3) > .5 ? '#6a5c50' : '#5d4f43'}"/>`;
    body = `<rect width="66" height="66" fill="#33281f"/>${bricks}
      ${[2, 19, 36, 53].map((bx) => `<rect x="${bx}" y="4" width="11" height="17" rx="2" fill="#7a6a5a"/><rect x="${bx}" y="4" width="11" height="5" fill="#94826e"/>`).join('')}
      <rect y="18" width="66" height="4" fill="#241a12"/>
      <path d="M${10 + v * 40} 24l5 10-4 8 6 9" stroke="#241a12" stroke-width="1.8" fill="none"/>
      <path d="M0 66l12-6 14 3 16-5 24 5v3z" fill="#241a12"/>`;
  } else if (ch === 'L') {
    body = `<rect width="66" height="66" fill="#3a1004"/>
      <path d="M0 20c14-8 24 4 38-2s22 2 28-4v52H0z" fill="#c23c08"/>
      <path d="M0 34c16-8 26 4 40-2s20 0 26-5v39H0z" fill="#ff7a1a"/>
      <path d="M6 50c12-6 22 3 34-1s16 0 22-4v21H6z" fill="#ffd94d" opacity=".85"/>
      ${[0,1,2].map((i) => `<ellipse cx="${12 + i * 20 + hash(x,y,i)*8}" cy="${26 + i * 13}" rx="8" ry="4" fill="#2a0d04"/>`).join('')}
      ${flames(x, y, .45)}`;
  } else if (ch === 'Z' || ch === 'X' || ch === 'C') {
    const glow = ch === 'X' ? '#2ee6a8' : ch === 'Z' ? '#ffd94d' : '#ff7a1a';
    body = `<rect width="66" height="66" fill="${ch === 'C' ? '#3d2013' : '#33301c'}"/>
      <circle cx="33" cy="36" r="24" fill="none" stroke="${glow}" stroke-width="2.6"/>
      <circle cx="33" cy="36" r="17" fill="${glow}" opacity=".14"/>
      <path d="M33 12v8M33 52v8M9 36h8M49 36h8" stroke="${glow}" stroke-width="2.6"/>
      ${ch === 'X' ? '<path d="M24 52V22l9-7 9 7v30z" fill="#0e3a2c" stroke="#2ee6a8" stroke-width="2.4"/><path d="M27 36h12M34 29l7 7-7 7" stroke="#2ee6a8" stroke-width="3" fill="none"/>'
        : ch === 'Z' ? '<path d="M33 18l4.4 9.6L48 29l-7.6 7.4 1.8 10.6L33 42l-9.2 5 1.8-10.6L18 29l10.6-1.4z" fill="#ffd94d"/>'
        : '<path d="M8 62h50M12 62l6-14M54 62l-6-14" stroke="#17100d" stroke-width="3"/>'}`;
  } else {
    body = `<rect width="66" height="66" fill="${checker ? '#463327' : '#4d392b'}"/>
      <path d="M0 ${18 + v * 14}h66M0 ${44 + v * 10}h66" stroke="#38291d" stroke-width="1.6"/>
      <path d="M${14 + v * 20} 0v${18 + v * 14}M${40 - v * 14} ${18 + v * 14}v26M${18 + v * 24} ${44 + v * 10}v22" stroke="#38291d" stroke-width="1.6"/>
      <path d="M${6 + v * 30} ${50 - v * 20}l9 4-4 7 8 3" stroke="#2c1f15" stroke-width="1.7" fill="none"/>
      <ellipse cx="${10 + hash(x,y,1)*46}" cy="${10 + hash(x,y,2)*46}" rx="${4 + v*5}" ry="2.6" fill="#2c1f15" opacity=".65"/>
      ${[0,1,2,3].map((i) => `<circle cx="${5 + hash(x,y,i+80)*56}" cy="${5 + hash(x,y,i+90)*56}" r="${1 + hash(x,y,i+95)*1.6}" fill="${i ? '#6a5540' : '#ff9a3c'}" opacity=".8"/>`).join('')}
      ${v > .62 ? `<path d="M${8 + v * 40} 62c0-7 3-9 2-15M${12 + v * 40} 62c1-6 5-8 8-10" stroke="#241812" stroke-width="2" fill="none"/>` : ''}`;
  }
  const warn = warning && !burning ? `<rect width="66" height="66" fill="#ff5a10" opacity=".18"/>
    <path d="M0 66L66 0M-22 66L44 0M22 66L66 22M-44 66L22 0M44 66L66 44" stroke="#ff6a2a" stroke-width="3.4" opacity=".58"/>
    ${[0,1,2].map((i) => `<path d="M${10 + i * 22 + hash(x,y,i+7)*8} 66c-3-7 1-9 2-15 3 4 7 6 6 15z" fill="#ff7a1a"/><circle cx="${16 + i * 20}" cy="${34 + hash(x,y,i+11)*18}" r="1.5" fill="#ffcf6e"/>`).join('')}` : '';
  return `<svg class="ground" viewBox="0 0 66 66" preserveAspectRatio="none" aria-hidden="true">${body}${warn}</svg>`;
}
