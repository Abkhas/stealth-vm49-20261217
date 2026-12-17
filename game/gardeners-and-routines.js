// Four named inhabitants live in the glasshouse. Each has a body,
// a uniform colour, a tool, a routine between named rooms, and a
// state the cover prints with its timer. They are people on rounds,
// not eyeballs: Mara prunes, Tomas carries the lantern, Ines waters
// (wet stone squeaks), Boris turns the cistern keys.
export const COVER_GARDENERS = [
  { name: 'MARA VINE', role: 'head gardener · shears', coat: '#c73e3a',
    state: 'wary 68%', timer: 'investigates the vine cut', x: 700, y: 235, facing: 2.6 },
  { name: 'TOMAS REED', role: 'lantern keeper · patrol', coat: '#e0a83c',
    state: 'patrolling', timer: 'turns at the palm in 3.1s', x: 350, y: 210, facing: 0.5 },
  { name: 'INES MOSS', role: 'watering hand · can', coat: '#3f9e6e',
    state: 'watering', timer: 'wet stone squeaks 6s', x: 545, y: 470, facing: -1.2 },
  { name: 'BORIS FERN', role: 'key keeper · cistern', coat: '#4a6fd4',
    state: 'locking up', timer: 'vault locks in 9.4s', x: 855, y: 300, facing: 3.4 },
];

// Routine waypoints per gardener, in room order. Wary gardeners
// leave the routine for the last-seen ghost, then cool back onto it.
export const ROUTINES = {
  'MARA VINE': [[700,235],[640,330],[735,420],[800,300]],
  'TOMAS REED': [[350,210],[300,350],[430,300],[380,180]],
  'INES MOSS': [[545,470],[470,520],[600,540],[560,430]],
  'BORIS FERN': [[855,300],[820,430],[905,470],[880,320]],
};

export function gardenerStateAt(gardener, suspicion) {
  if (suspicion >= 100) return 'CHASING';
  if (suspicion >= 70) return 'wary — investigating';
  if (suspicion >= 35) return 'suspicious — paused';
  return gardener.state;
}
