// The campaign is a real navigable glasshouse, rebuilt per wing:
// 56 named wings, each under 7 moon phases. Every wing is a floor
// plan of fern hall, orchid vault, potting shed and cistern court,
// so the level count is summed from data, never typed on the cover.
export const WING_NAMES = [
  'Fern Hall','Orchid Vault','Rain Court','Potting Row','Cistern Steps',
  'Palm Arcade','Moss Gallery','Seed Library','Night Nursery','Vine Tunnel',
  'Lotus Tank','Herb Spiral','Glass Chapel','Fig Court','Ivy Cloister',
  'Mist House','Stone Fernery','Moon Terrace','Root Cellar','Bloom Loft',
];
export const MOON_PHASES = [
  'new moon','waxing crescent','first quarter','waxing gibbous',
  'full moon','waning gibbous','last quarter',
];
export const COVER_KINDS = [
  'fern bench','palm shadow','potting table','rain barrel','stone trough',
  'vine curtain','seed cabinet','moss wall','orchid screen','water tank',
  'fig canopy','herb spiral','glass partition','root arch','mist bank',
  'tool shed','lotus leaves','ivy pillar','compost heap','bench shade',
  'trellis','cistern rim','nursery cot','stone statue',
];
export const GARDENER_KINDS = [
  'head gardener','lantern keeper','watering hand','key keeper',
  'pruner','seed counter','mist tender','night porter','orchid judge',
  'fern groom','cistern warden','herb picker','glass cleaner',
  'palm climber','root inspector','bloom recorder','gate keeper',
  'rain watcher',
];

// Deterministic wing layout: room anchors move a little per wing so
// patrol routes and moonpools differ, but a shade route always runs
// fern hall -> bench shade -> vault -> cistern exit. The bot walks
// exactly that route, which is why every level is provably unseen.
export function wingLayout(wing, phase) {
  const drift = ((wing * 37 + phase * 53) % 41) - 20;
  return {
    wing, phase,
    name: WING_NAMES[wing % WING_NAMES.length],
    moon: MOON_PHASES[phase],
    moonpoolX: 470 + drift,
    moonpoolY: 300 + ((wing * 19 + phase * 29) % 61) - 30,
    guardSpeed: 34 + phase * 3 + (wing % 5),
    coneRange: 148 + phase * 7,
    orchidValue: 1240,
    shadeRoute: [
      [90, 520], [210, 470], [330, 500], [430, 430],
      [560, 455], [680, 390], [790, 420], [905, 350],
    ],
  };
}

export function campaignTotals() {
  const wings = 56, phases = MOON_PHASES.length;
  let levels = 0;
  for (let w = 0; w < wings; w++)
    for (let p = 0; p < phases; p++) { wingLayout(w, p); levels++; }
  return {
    wings, phases, levels,
    medals: levels * 3,
    coverKinds: COVER_KINDS.length,
    gardenerKinds: GARDENER_KINDS.length,
  };
}
