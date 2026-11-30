// ASHFALL DUEL — the roster and the stages. One job: data only.
// Six original fighters, each with a distinct silhouette, speed, reach,
// damage and a named super — and three arenas that change only the
// backdrop, never the fight, so every match-up stays fair.
export const FIGHTERS = [
  {
    id: 'kala', name: 'KALA', title: 'Ember Brawler', hp: 100,
    speed: 3.6, jumpV: 13.5, jumps: 1, silhouette: 'brawler',
    color: '#ff7a1a', dark: '#a34a00', accent: '#ffd23f', skin: '#e8b98a',
    cloth: '#7a1e0d', weapon: 'fists',
    blurb: 'A dockworker who learned to punch through crate fires.',
    jab: { range: 72, damage: 6, startup: 5, recovery: 9, knock: 2, name: 'Ember Jab' },
    heavy: { range: 96, damage: 12, startup: 13, recovery: 20, knock: 7, name: 'Cinder Hook' },
    projectile: { damage: 9, speed: 10, cooldown: 150, color: '#ff9a2e', shape: 'bolt', name: 'Ember Bolt' },
    super: { range: 130, damage: 26, startup: 16, recovery: 26, knock: 14, name: 'Inferno Rush' },
  },
  {
    id: 'senja', name: 'SENJA', title: 'Dusk Blade', hp: 95,
    speed: 4.0, jumpV: 13.5, jumps: 1, silhouette: 'blade',
    color: '#7b5cff', dark: '#3d2a8f', accent: '#c9b8ff', skin: '#f2c9a0',
    cloth: '#241a4d', weapon: 'katana',
    blurb: 'A night-watch swordswoman who only draws at sunset.',
    jab: { range: 88, damage: 5, startup: 4, recovery: 8, knock: 2, name: 'Dusk Slash' },
    heavy: { range: 118, damage: 11, startup: 15, recovery: 24, knock: 8, name: 'Moon Arc' },
    projectile: { damage: 8, speed: 8, cooldown: 150, color: '#a78bff', shape: 'wave', name: 'Dusk Wave' },
    super: { range: 150, damage: 24, startup: 18, recovery: 28, knock: 13, name: 'Moonfall Cut' },
  },
  {
    id: 'bara', name: 'BARA', title: 'Magma Brute', hp: 110,
    speed: 2.7, jumpV: 12.0, jumps: 1, silhouette: 'brute',
    color: '#e5382e', dark: '#7a130c', accent: '#ffb03a', skin: '#c98d64',
    cloth: '#3d0d08', weapon: 'mauls',
    blurb: 'A quarryman who carries the mountain on his shoulders.',
    jab: { range: 78, damage: 9, startup: 8, recovery: 14, knock: 4, name: 'Quarry Jab' },
    heavy: { range: 100, damage: 16, startup: 18, recovery: 28, knock: 12, name: 'Magma Slam' },
    projectile: { damage: 11, speed: 7, cooldown: 170, color: '#ff5a2e', shape: 'rock', name: 'Magma Rock' },
    super: { range: 120, damage: 30, startup: 20, recovery: 30, knock: 16, name: 'Eruption Slam' },
  },
  {
    id: 'tirta', name: 'TIRTA', title: 'Tide Monk', hp: 100,
    speed: 3.5, jumpV: 13.5, jumps: 1, silhouette: 'monk',
    color: '#1fb6d4', dark: '#0b5a6e', accent: '#aef3ff', skin: '#d9a06f',
    cloth: '#0e3a4a', weapon: 'whip',
    blurb: 'A river monk whose sleeves strike like floodwater.',
    jab: { range: 80, damage: 6, startup: 5, recovery: 9, knock: 2, name: 'Ripple Palm' },
    heavy: { range: 104, damage: 12, startup: 14, recovery: 22, knock: 7, name: 'Tide Lash' },
    projectile: { damage: 10, speed: 11, cooldown: 140, color: '#4fd8f2', shape: 'bolt', name: 'Tide Bolt' },
    super: { range: 160, damage: 25, startup: 17, recovery: 26, knock: 13, name: 'Monsoon Whip' },
  },
  {
    id: 'angin', name: 'ANGIN', title: 'Storm Dancer', hp: 90,
    speed: 4.4, jumpV: 13.0, jumps: 2, silhouette: 'dancer',
    color: '#37d67a', dark: '#0f6b34', accent: '#d2ffe6', skin: '#eec39a',
    cloth: '#0d3d20', weapon: 'fans',
    blurb: 'A festival dancer who rides the wind between kicks.',
    jab: { range: 70, damage: 5, startup: 4, recovery: 7, knock: 2, name: 'Zephyr Kick' },
    heavy: { range: 92, damage: 10, startup: 12, recovery: 18, knock: 6, name: 'Gale Spin' },
    projectile: { damage: 8, speed: 12, cooldown: 130, color: '#7df0a8', shape: 'wave', name: 'Gale Fan' },
    super: { range: 140, damage: 23, startup: 15, recovery: 24, knock: 12, name: 'Cyclone Kick' },
  },
  {
    id: 'batu', name: 'BATU', title: 'Stone Guardian', hp: 115,
    speed: 2.5, jumpV: 11.5, jumps: 1, silhouette: 'guardian',
    color: '#9a8f7a', dark: '#4a4234', accent: '#ffe9b0', skin: '#b8a88f',
    cloth: '#2e2a22', weapon: 'stonefists',
    blurb: 'A temple guardian who has not moved in a hundred years.',
    jab: { range: 76, damage: 8, startup: 7, recovery: 13, knock: 3, name: 'Pebble Jab' },
    heavy: { range: 98, damage: 15, startup: 17, recovery: 26, knock: 11, name: 'Boulder Fist' },
    projectile: { damage: 10, speed: 8, cooldown: 160, color: '#cbb98f', shape: 'rock', name: 'Stone Shard' },
    super: { range: 125, damage: 28, startup: 19, recovery: 28, knock: 15, name: 'Avalanche Fist' },
  },
];

export const ARENAS = [
  {
    id: 'volcano', name: 'VOLCANO RIM', sub: 'lava light · ash in the air',
    skyTop: '#1c0716', skyMid: '#6e1a0e', skyLow: '#ff7a1a',
    ground: '#2a1210', groundTop: '#4a2418', lava: '#ff6a00',
    accent: '#ffb03a', floor: 'basalt',
  },
  {
    id: 'temple', name: 'TEMPLE RAIN', sub: 'night rain · lantern glow',
    skyTop: '#060d1f', skyMid: '#12294d', skyLow: '#2c4a72',
    ground: '#0d1526', groundTop: '#1d2f4d', lava: '#ffd23f',
    accent: '#7fb8ff', floor: 'stone',
  },
  {
    id: 'sky', name: 'SKY BRIDGE', sub: 'sunset clouds · open air',
    skyTop: '#2a1a4d', skyMid: '#b34a6e', skyLow: '#ffb03a',
    ground: '#3a2a3d', groundTop: '#6b4a5e', lava: '#ffd23f',
    accent: '#ffe9b0', floor: 'cloud',
  },
];

export function fighterById(id) {
  return FIGHTERS.find((f) => f.id === id) ?? FIGHTERS[0];
}

export function arenaById(id) {
  return ARENAS.find((a) => a.id === id) ?? ARENAS[0];
}
