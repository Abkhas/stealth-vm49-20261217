// Every route through the glasshouse is priced, and the prices talk
// to each other: mist shrinks every cone but its humidity wilts the
// orchid, the vine shortcut is fast but the cut fronds are evidence
// that raises the wary floor, and Ines's wet stone makes dashing
// squeak. There is no free safe move, only moves whose cost you pick.
export const NEXT_MOVES = [
  { key: '1', label: 'FERN SHADE', detail: 'slow · unseen · orchid -$0',
    seenPerSec: 0, valuePerSec: 0, noise: 0 },
  { key: '2', label: 'MOONPOOL', detail: 'fast · seen +38%/s · orchid wilts -$22/s',
    seenPerSec: 38, valuePerSec: -22, noise: 1 },
  { key: '3', label: 'MIST VALVE', detail: 'fog 8s · cones -45% · noise 4 · humidity -$9/s',
    seenPerSec: -12, valuePerSec: -9, noise: 4 },
];

export const TRICKS = [
  { key: 'Q', label: 'open mist valve', cost: 'pressure -1, nearest gardener investigates the hiss' },
  { key: 'F', label: 'cut vine curtain', cost: 'shortcut opens, cut fronds set wary floor 30%' },
  { key: 'Shift', label: 'dash', cost: 'noise 3, squeaks +18% on Ines wet stone' },
  { key: 'E', label: 'lift the Moon Orchid', cost: 'petals glow: your shade shrinks by half carrying it' },
];

export const FORECAST = [
  'moonpool drifts east in 4.2s',
  'Boris locks the vault in 9.4s',
  'Ines wet stone dries in 6.0s',
  'mist pressure refills in 12s',
];

export function movePrice(move, seconds) {
  return {
    seen: Math.max(0, move.seenPerSec * seconds),
    value: move.valuePerSec * seconds,
    noise: move.noise,
  };
}
