export const ROSTER = [
  {
    id: 'cinder', name: 'CINDER VALE', epithet: 'THE FORGE RUNNER', color: '#ff653d', light: '#ffd29a', dark: '#711f2b', accent: '#ffe46d',
    shape: 'bruiser', speed: 3.5, reach: 82, portrait: 'C',
    moves: [
      { id: 'jab', name: 'SPARK JAB', kind: 'light', range: 82, damage: 6, startup: 5, recovery: 15, cost: 0, tint: '#ffe46d' },
      { id: 'hammer', name: 'ANVIL DROP', kind: 'heavy', range: 108, damage: 13, startup: 12, recovery: 30, cost: 0, tint: '#ff653d' },
      { id: 'flare', name: 'SUNFORGE', kind: 'special', range: 250, damage: 20, startup: 17, recovery: 43, cost: 50, tint: '#fff1a0' }
    ]
  },
  {
    id: 'tide', name: 'NAMI KESTREL', epithet: 'THE STORM CARTOGRAPHER', color: '#45e1ca', light: '#d7fff5', dark: '#124765', accent: '#8f8cff',
    shape: 'ribbon', speed: 4.3, reach: 96, portrait: 'N',
    moves: [
      { id: 'tap', name: 'REED NEEDLE', kind: 'light', range: 96, damage: 5, startup: 4, recovery: 14, cost: 0, tint: '#b6fff3' },
      { id: 'sweep', name: 'TIDAL ARC', kind: 'heavy', range: 124, damage: 11, startup: 10, recovery: 25, cost: 0, tint: '#45e1ca' },
      { id: 'cyclone', name: 'MOON CURRENT', kind: 'special', range: 280, damage: 18, startup: 14, recovery: 37, cost: 50, tint: '#9af7ff' }
    ]
  }
];

export function fighterFor(id) {
  return ROSTER.find((fighter) => fighter.id === id) ?? ROSTER[0];
}

export function fighterPair(leftId = 'cinder', rightId = 'tide') {
  return [
    { ...fighterFor(leftId), side: 0, x: 405, y: 0, facing: 1, hp: 100, energy: 25, state: 'idle', timer: 0, flash: 0, combo: 0, comboClock: 0, guard: false },
    { ...fighterFor(rightId), side: 1, x: 875, y: 0, facing: -1, hp: 100, energy: 25, state: 'idle', timer: 0, flash: 0, combo: 0, comboClock: 0, guard: false }
  ];
}

export function moveFor(fighter, kind) {
  return fighter.moves.find((move) => move.kind === kind) ?? fighter.moves[0];
}
