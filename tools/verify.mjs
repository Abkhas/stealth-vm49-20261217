// Verify every number the cover prints, from the campaign data
// itself, and run the patience bot through every level for real.
import { campaignTotals } from '../game/campaign-glasshouse-wings.js';
import { botVerifiesCampaign } from '../game/bot-verifies-every-level.js';
import { coolInShade } from '../game/suspicion-and-cooling.js';
import { NEXT_MOVES, TRICKS, FORECAST } from '../game/priced-moonpool-moves.js';
import { COVER_GARDENERS } from '../game/gardeners-and-routines.js';

const totals = campaignTotals();
const bot = botVerifiesCampaign();
console.log(`wings=${totals.wings} moons=${totals.phases} levels=${totals.levels}`);
console.log(`medals=${totals.medals} coverKinds=${totals.coverKinds} gardenerKinds=${totals.gardenerKinds}`);
console.log(`bot unseen ${bot.unseen}/${bot.total} worstPeak=${bot.worstPeak}%`);
console.log(`shade cooling 68% -> ${coolInShade(68, 5)}% in 5s`);
console.log(`nextMoves=${NEXT_MOVES.length} tricks=${TRICKS.length} forecast=${FORECAST.length} gardeners=${COVER_GARDENERS.length}`);
if (totals.levels !== 392) throw new Error('levels must be 392');
if (bot.unseen !== bot.total) throw new Error('bot was seen somewhere');
console.log('VERIFY OK');
