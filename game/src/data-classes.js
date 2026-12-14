// The 18 playable classes of ASHEN GRID, three abilities each: 54 abilities.
// Ability kinds are resolved by combat.js resolveAbility().
export const CLASSES = [
  { id:'vanguard', name:'Vanguard', icon:'shield', color:'#f2b04e', hp:26, move:5, aim:72, range:5, speed:6, dmg:6,
    blurb:'Front-line anchor. Holds the line while the board burns behind.',
    abilities:[
      {id:'v1',name:'Bastion Wall',kind:'shield',amount:8,target:'self',cd:2,desc:'+8 shield to self.'},
      {id:'v2',name:'Shield Slam',kind:'melee',dmg:7,status:'stun',chance:60,cd:2,desc:'Melee 7, 60% stun.'},
      {id:'v3',name:'Taunting Roar',kind:'taunt',radius:3,cd:3,desc:'Enemies in 3 must target you.'}]},
  { id:'sharpshooter', name:'Sharpshooter', icon:'crosshair', color:'#7fd4ff', hp:16, move:4, aim:86, range:9, speed:7, dmg:8,
    blurb:'Long glass cannon. Elevation turns her into artillery.',
    abilities:[
      {id:'s1',name:'Deadeye',kind:'shot',dmg:11,aimBonus:25,cd:2,desc:'Shot +25 aim, 11 dmg.'},
      {id:'s2',name:'Mark Prey',kind:'mark',cd:1,desc:'Mark: +20 aim vs it, detonate +6.'},
      {id:'s3',name:'Piercing Round',kind:'pierce',dmg:7,cd:3,desc:'Hits every enemy in a line.'}]},
  { id:'pyromancer', name:'Pyromancer', icon:'flame', color:'#ff7a3c', hp:17, move:4, aim:76, range:6, speed:5, dmg:6,
    blurb:'Fights fire with fire. Feeds on the burning rows.',
    abilities:[
      {id:'p1',name:'Ember Burst',kind:'aoe',dmg:5,radius:1,status:'burn',cd:2,desc:'5 dmg + burn, 3x3.'},
      {id:'p2',name:'Ignite Tile',kind:'ignite',cd:1,desc:'Set a tile ablaze for 3 rounds.'},
      {id:'p3',name:'Backdraft',kind:'detonateFire',dmg:8,cd:3,desc:'Detonate burning tiles near foes.'}]},
  { id:'stormcaller', name:'Stormcaller', icon:'bolt', color:'#c9a7ff', hp:16, move:4, aim:78, range:7, speed:6, dmg:6,
    blurb:'Chain lightning loves a crowded, marked formation.',
    abilities:[
      {id:'t1',name:'Chain Lightning',kind:'chain',dmg:6,jumps:3,cd:2,desc:'6 dmg, jumps to 3 foes.'},
      {id:'t2',name:'Static Field',kind:'aoe',dmg:3,radius:1,status:'stun',chance:50,cd:3,desc:'3 dmg, 50% stun, 3x3.'},
      {id:'t3',name:'Overcharge',kind:'buff',stat:'dmg',amount:3,dur:2,target:'ally',cd:2,desc:'Ally +3 damage, 2 rounds.'}]},
  { id:'medic', name:'Field Medic', icon:'cross', color:'#8dffb0', hp:18, move:5, aim:70, range:5, speed:7, dmg:4,
    blurb:'Keeps the squad standing one row ahead of the fire.',
    abilities:[
      {id:'m1',name:'Combat Stim',kind:'heal',amount:10,target:'ally',cd:1,desc:'Heal an ally for 10.'},
      {id:'m2',name:'Cleanse',kind:'cleanse',target:'ally',cd:2,desc:'Remove burn/poison/stun, +4 shield.'},
      {id:'m3',name:'Revive Serum',kind:'revive',amount:8,cd:4,desc:'Revive a downed ally at 8 HP.'}]},
  { id:'warden', name:'Warden', icon:'leaf', color:'#5fd68a', hp:20, move:5, aim:74, range:6, speed:6, dmg:6,
    blurb:'Roots, poison and patience. Terrain is her weapon.',
    abilities:[
      {id:'w1',name:'Thorn Volley',kind:'shot',dmg:5,status:'poison',cd:1,desc:'Shot 5 + poison.'},
      {id:'w2',name:'Entangle',kind:'root',cd:2,desc:'Root: target cannot move next turn.'},
      {id:'w3',name:'Wild Growth',kind:'cover',cd:3,desc:'Grow full cover on a tile.'}]},
  { id:'duelist', name:'Duelist', icon:'blade', color:'#ffd94d', hp:19, move:6, aim:80, range:2, speed:9, dmg:8,
    blurb:'Fastest blade on the grid. Flanks are free damage.',
    abilities:[
      {id:'d1',name:'Lunge',kind:'lunge',dmg:9,cd:1,desc:'Dash 3 and strike for 9.'},
      {id:'d2',name:'Riposte Stance',kind:'overwatchPlus',cd:2,desc:'Overwatch with +20 aim, melee punish.'},
      {id:'d3',name:'Execute',kind:'execute',dmg:6,bonus:10,cd:3,desc:'+10 dmg vs targets under half HP.'}]},
  { id:'engineer', name:'Engineer', icon:'gear', color:'#ffb3c8', hp:18, move:4, aim:72, range:6, speed:5, dmg:5,
    blurb:'Turrets, mines and shields. Builds the high ground.',
    abilities:[
      {id:'e1',name:'Deploy Turret',kind:'turret',cd:3,desc:'Turret shoots foes in range 6.'},
      {id:'e2',name:'Scatter Mine',kind:'mine',dmg:9,cd:2,desc:'Mine: 9 dmg when stepped on.'},
      {id:'e3',name:'Aegis Projector',kind:'shieldAll',amount:5,radius:2,cd:3,desc:'+5 shield to allies in 2.'}]},
  { id:'phantom', name:'Phantom', icon:'ghost', color:'#9be7ff', hp:15, move:6, aim:82, range:4, speed:10, dmg:7,
    blurb:'Teleports behind cover lines. Never where you aimed.',
    abilities:[
      {id:'h1',name:'Blink Strike',kind:'blink',dmg:8,cd:2,desc:'Teleport beside a foe, strike 8.'},
      {id:'h2',name:'Smoke Veil',kind:'smoke',radius:1,cd:2,desc:'Smoke: -35 aim into the cloud.'},
      {id:'h3',name:'Vanish',kind:'buff',stat:'dodge',amount:40,dur:1,target:'self',cd:3,desc:'+40 dodge for 1 round.'}]},
  { id:'geomancer', name:'Geomancer', icon:'mountain', color:'#d8a86a', hp:21, move:4, aim:73, range:6, speed:4, dmg:7,
    blurb:'Raises stone, shoves armies into the flames.',
    abilities:[
      {id:'g1',name:'Stone Spike',kind:'shot',dmg:7,status:'root',chance:40,cd:1,desc:'Shot 7, 40% root.'},
      {id:'g2',name:'Seismic Shove',kind:'push',dmg:4,dist:2,radius:1,cd:2,desc:'Push foes 2 tiles. Into fire? Yes.'},
      {id:'g3',name:'Raise Rampart',kind:'wall',cd:3,desc:'Raise a wall tile that blocks fire.'}]},
  { id:'hexer', name:'Hexer', icon:'eye', color:'#ff8ae2', hp:16, move:4, aim:77, range:7, speed:6, dmg:5,
    blurb:'Curses that turn enemy strength into your combo fuel.',
    abilities:[
      {id:'x1',name:'Withering Hex',kind:'debuff',stat:'aim',amount:-25,dur:2,cd:1,desc:'Target -25 aim, 2 rounds.'},
      {id:'x2',name:'Soul Tether',kind:'tether',dmg:6,cd:2,desc:'Damage splashes to tethered foes.'},
      {id:'x3',name:'Detonate Mark',kind:'detonate',dmg:10,cd:2,desc:'Blow up a mark for 10, 3x3 splash.'}]},
  { id:'lancer', name:'Lancer', icon:'spear', color:'#a8ff6e', hp:22, move:6, aim:75, range:3, speed:8, dmg:8,
    blurb:'Charges through formations and pins them to the ash.',
    abilities:[
      {id:'l1',name:'Impaling Charge',kind:'charge',dmg:9,cd:2,desc:'Charge in a line, 9 + push 1.'},
      {id:'l2',name:'Pinning Spear',kind:'shot',dmg:6,status:'root',chance:70,cd:2,desc:'Shot 6, 70% root.'},
      {id:'l3',name:'Rally Banner',kind:'buffAll',stat:'aim',amount:15,dur:2,radius:3,cd:3,desc:'Allies in 3: +15 aim, 2 rounds.'}]},
  { id:'sun-herald', name:'Sun Herald', icon:'sun', color:'#ffe066', hp:18, move:5, aim:76, range:7, speed:7, dmg:6,
    blurb:'Dawn made into a weapon. Marks burn brighter under her banner.',
    abilities:[
      {id:'u1',name:'Dawnbrand',kind:'shot',dmg:7,status:'burn',cd:1,desc:'Shot 7 + burn.'},
      {id:'u2',name:'Solar Mark',kind:'mark',cd:1,desc:'Mark: +20 aim vs it, detonate +6.'},
      {id:'u3',name:'Noonfall',kind:'aoe',dmg:7,radius:1,status:'stun',chance:40,cd:3,desc:'7 dmg, 40% stun, 3x3.'}]},
  { id:'frost-oracle', name:'Frost Oracle', icon:'frost', color:'#bdeaff', hp:16, move:4, aim:79, range:8, speed:6, dmg:6,
    blurb:'Sees the row that burns next — and freezes the one you stand on.',
    abilities:[
      {id:'f1',name:'Rime Lance',kind:'shot',dmg:6,status:'root',chance:60,cd:1,desc:'Shot 6, 60% root.'},
      {id:'f2',name:'Whiteout',kind:'smoke',radius:1,cd:2,desc:'Blizzard: -35 aim into the cloud.'},
      {id:'f3',name:'Shatter',kind:'execute',dmg:5,bonus:11,cd:3,desc:'+11 dmg vs targets under half HP.'}]},
  { id:'tidecaller', name:'Tidecaller', icon:'anchor', color:'#4dd8ff', hp:19, move:5, aim:74, range:6, speed:6, dmg:6,
    blurb:'Drags the Ashen Host into black water, then into the fire.',
    abilities:[
      {id:'a1',name:'Riptide Shove',kind:'push',dmg:4,dist:2,radius:1,cd:2,desc:'Push foes 2 tiles. Into fire? Yes.'},
      {id:'a2',name:'Drowning Hex',kind:'debuff',stat:'aim',amount:-20,dur:2,cd:1,desc:'Target -20 aim, 2 rounds.'},
      {id:'a3',name:'Tidal Aegis',kind:'shieldAll',amount:6,radius:2,cd:3,desc:'+6 shield to allies in 2.'}]},
  { id:'mortar-captain', name:'Mortar Captain', icon:'mortar', color:'#ffcf5c', hp:17, move:3, aim:71, range:9, speed:4, dmg:7,
    blurb:'Indirect fire over every wall the grid can raise.',
    abilities:[
      {id:'o1',name:'Arc Shell',kind:'aoe',dmg:6,radius:1,cd:2,desc:'6 dmg, 3x3, over cover.'},
      {id:'o2',name:'Spotter Mark',kind:'mark',cd:1,desc:'Mark: +20 aim vs it, detonate +6.'},
      {id:'o3',name:'Cluster Barrage',kind:'aoe',dmg:9,radius:1,status:'burn',cd:4,desc:'9 dmg + burn, 3x3.'}]},
  { id:'beastmaster', name:'Beastmaster', icon:'hound', color:'#ff9a5c', hp:20, move:6, aim:75, range:4, speed:9, dmg:7,
    blurb:'Her pyre-hounds hunt what the fire flushes out.',
    abilities:[
      {id:'b1',name:'Sic Em',kind:'lunge',dmg:9,cd:1,desc:'Dash 3 and strike for 9.'},
      {id:'b2',name:'Hamstring',kind:'shot',dmg:5,status:'root',chance:80,cd:2,desc:'Shot 5, 80% root.'},
      {id:'b3',name:'Pack Howl',kind:'buffAll',stat:'aim',amount:12,dur:2,radius:3,cd:3,desc:'Allies in 3: +12 aim, 2 rounds.'}]},
  { id:'chronomancer', name:'Chronomancer', icon:'hourglass', color:'#d8b4ff', hp:15, move:5, aim:80, range:7, speed:10, dmg:5,
    blurb:'Buys seconds from the burning rows and spends them on kills.',
    abilities:[
      {id:'c1',name:'Time Spike',kind:'shot',dmg:6,status:'stun',chance:35,cd:1,desc:'Shot 6, 35% stun.'},
      {id:'c2',name:'Stasis Hex',kind:'root',cd:2,desc:'Root: target cannot move next turn.'},
      {id:'c3',name:'Borrowed Hour',kind:'buff',stat:'dmg',amount:4,dur:2,target:'ally',cd:3,desc:'Ally +4 damage, 2 rounds.'}]},
];
export const classById = (id) => CLASSES.find((c) => c.id === id);
export const ABILITY_COUNT = CLASSES.reduce((n, c) => n + c.abilities.length, 0);
