// Suspicion is one shared meter with a memory: peaking at 70-99%
// is a near miss, the nearest gardener goes wary and walks to the
// ghost of where you were last seen, and fern shade cools the meter
// while the ghost fades. Evidence (cut vine) sets a floor it cannot
// cool below, so a shortcut is paid for the rest of the level.
export function raiseSuspicion(current, seenPerSec, seconds, inShade) {
  const rate = inShade ? seenPerSec * 0.15 : seenPerSec;
  return Math.min(100, current + rate * seconds);
}

export function coolInShade(current, seconds, floor = 0) {
  // 68% -> 14% in 5.0s of fern shade is the cover's printed promise.
  const cooled = current - 10.8 * seconds;
  return Math.max(floor, Math.round(cooled * 10) / 10);
}

export function isNearMiss(peak) {
  return peak >= 70 && peak < 100;
}

export function gradeFor(peak, orchidValue, seconds) {
  if (peak >= 100) return 'SEEN';
  if (peak < 20 && orchidValue >= 1150) return 'UNSEEN S';
  if (peak < 45) return 'UNSEEN A';
  if (peak < 70) return 'GHOST B';
  return 'NEAR MISS C';
}
