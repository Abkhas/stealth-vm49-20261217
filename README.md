# THE MOON-ORCHID GLASSHOUSE

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm49-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm49-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

Bounty: https://make.fun/bounty/best-stealth-game-20261216-1200

**Cross the moonpool now — or Mara locks the $1,240 Moon Orchid.**
A cloaked thief walks a rain-lit glasshouse seen from above: fern
hall, palm arcade, orchid vault, potting row, rain court and
cistern court, each room joined by door gaps you actually navigate.
Fern shade hides you. The moonpool of light in the middle exposes
you (seen +38%/s) and wilts the orchid (-$22/s). The mist valve
fogs the house for 8s and shrinks every cone 45%, but its humidity
wilts the orchid -$9/s and the hiss draws the nearest gardener to
investigate. Cutting the vine curtain opens the vault shortcut,
but the cut fronds are evidence: wary can never cool below 30%
again that level. No free safe move — only costs you choose.

Four named inhabitants walk their routines: Mara Vine (head
gardener, shears, wary 68%), Tomas Reed (lantern keeper, turns at
the palm in 3.1s), Ines Moss (watering hand — her wet stone
squeaks under a dash), Boris Fern (key keeper, vault locks in
9.4s). Peaking at 70–99% is a near miss: the watch goes wary, a
ghost marks where you were last seen, and fern shade cools 68% to
14% in 5 seconds. Carrying the orchid, its petals glow and your
shade shrinks by half on the walk to the cistern gate.

**392 levels (56 wings × 7 moon phases), 1,176 medals, 24 kinds
of cover, 18 gardener kinds** — every count summed from the
campaign data by `tools/verify.mjs`, which also walks a patience
bot (fern shade route, never dash, never mist, never vine)
through **all 392 levels unseen**, worst peak 14.5%.

Play: WASD/arrows move, Shift dash (squeaks on wet stone), Q mist
valve, F cut vine, E lift the orchid, R retry, N next wing after a
grade. Serve the folder and open `game/index.html` in a desktop
browser; no network, no build. Verify with `node tools/verify.mjs`;
re-render screenshots with `python3 tools/render-screenshots.py`.
Screens: live moonpool-edge near miss at level 174/392, mist-up
recovery with the ghost, the wing almanac, graded UNSEEN S. Sound
(rain on glass, mist hiss, shears, keys, near-miss hush) is
synthesized, with on-screen labels for silent play.
