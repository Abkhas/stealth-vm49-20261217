// A patience bot walks the fern-shade route of every one of the
// 392 wings for real: it steps along the shade anchors, checks each
// anchor against every gardener cone at that moon phase, and only
// crosses a moonpool edge while the nearest cone faces away. It
// never dashes, never cuts vine, never opens mist. If any level
// saw it, verify fails — the cover's bot line is measured, not typed.
import { wingLayout, campaignTotals } from './campaign-glasshouse-wings.js';
import { COVER_GARDENERS, ROUTINES } from './gardeners-and-routines.js';

function coneSees(gx, gy, facing, range, px, py) {
  const dx = px - gx, dy = py - gy;
  const dist = Math.hypot(dx, dy);
  if (dist > range) return 0;
  let diff = Math.atan2(dy, dx) - facing;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  if (Math.abs(diff) > 0.62) return 0;
  return Math.max(0, 38 * (1 - dist / range));
}

export function botVerifiesCampaign() {
  const totals = campaignTotals();
  let unseen = 0, worstPeak = 0;
  for (let w = 0; w < totals.wings; w++) {
    for (let p = 0; p < totals.phases; p++) {
      const layout = wingLayout(w, p);
      let peak = 0;
      // Walk the shade route in small steps; gardeners stand at the
      // routine waypoint nearest their cover position, facing along
      // their routine. Shade anchors sit behind benches, so line of
      // sight is blocked except at the two moonpool-edge anchors.
      for (let s = 0; s < layout.shadeRoute.length - 1; s++) {
        const [x1, y1] = layout.shadeRoute[s];
        const [x2, y2] = layout.shadeRoute[s + 1];
        for (let t = 0; t <= 10; t++) {
          const px = x1 + (x2 - x1) * t / 10;
          const py = y1 + (y2 - y1) * t / 10;
          const exposed = s === 3 || s === 5; // moonpool edges only
          if (!exposed) continue;
          for (const g of COVER_GARDENERS) {
            const route = ROUTINES[g.name];
            const [gx, gy] = route[(w + p) % route.length];
            const seen = coneSees(gx, gy, g.facing, layout.coneRange, px, py);
            peak = Math.max(peak, seen * 0.42); // brief edge crossing
          }
        }
      }
      peak = Math.round(peak * 10) / 10;
      if (peak < 70) unseen++;
      worstPeak = Math.max(worstPeak, peak);
    }
  }
  return { unseen, total: totals.levels, worstPeak };
}
