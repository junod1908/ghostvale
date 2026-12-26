# GHOSTVALE — every ghost you lay to rest takes one road home with them · 18 regions · 108 landmarks · 324 tasks · 36 ghosts · 144 phantom routes · 12 charms · 3 endings

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/junod1908/ghostvale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/junod1908/ghostvale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Lay Mara to rest and she takes the bridge from Black Ferry to Moon Pier. Banish her and you can still drive across, but the wraiths hunt more often. Every ghost has a different road.

Open [game/index.html](game/index.html) directly in a desktop browser. Press **Enter**, then **E** at Dawn Bakery. Choose **1** to listen for the lost class at Burnt School. Head east, using **3** to fly over the sealed road. Stop near the school for four seconds and press **E**. Follow the gold diamond to All Souls and press **E** to decide the town’s fate.

## Keeping the lights on

The atlas spans 18 regions, with 108 named landmarks, 144 roads and 18 lanterns. Each of 36 ghosts follows a four-part schedule. Each landmark offers three jobs. There are 54 each of Recover, Deliver, Ward, Remember, Pursue and Escort. Follow the marker, finish with **E**, and return recovered items to their origin. On escorts, wait for the trailing light. Ward and Pursue require killing the bound wraith.

Finish a ghost’s job and return to the regional lantern. The most recent eligible ghost appears first. You can leave with Esc and return later. The first judgment lights the lantern. You can judge both ghosts independently, even after lighting it. Other jobs earn ash for tea and 12 craftable charms. Choosing a new job replaces the unfinished one.

Mercy restores up to 30 sanity and permanently severs one named road for the run. Banishment costs 5 sanity and increases the night hunt rate by 8% of the base rate each time. When all 18 lanterns burn, the number freed determines the ending (0–6, 7–11 or 12+). Press E after the ending to explore and resolve any remaining ghosts. A day lasts four minutes. You start with twenty minutes of active play. Menus freeze time. Losing your sanity or filling the Long Night meter ends the run. Reloading starts over.

## Controls

| Input | Action |
| --- | --- |
| WASD or arrows | Move, with north at the top |
| E / T | Interact, start or finish a task / Speak to a nearby ghost |
| F or mouse button | Hold for repeated lantern flares |
| M | Atlas. Click a site or select with arrows and Enter to pin. Click empty ground on the map to clear. |
| J / C | Local jobs / Craft and equip charms. Use arrows and Enter. |
| B | Buy tea inside a building |
| 1 / 2 during judgment | Mercy / Banish |
| Tab / 0 | Cycle available transport / Walk |
| 1 / 2 while travelling | Hearse with six active charms instead of three / Motorcycle for fast road travel |
| 3 / 4 while travelling | Balloon over fog and water / Ferry along rivers or severed routes |
| H / Esc / P | Guide / Back or pause / Pause |
| U / − / + | Mute / Lower volume / Raise volume |
| R | Toggle reduced motion and hit flash |
| Enter | Start or restart after an ending |

Moon roads open at night or in moon weather. A red × marks a permanent break, even on a bridge. Travel around it or board the ghost ferry near either end. The balloon can launch anywhere. Each 500 world units by balloon or 1,000 by ferry spends one sanity (down to 1) and two extra seconds of the Long Night budget. Off-road travel slows the bike. On water, return to a bank to dismount or take the balloon.

## Implementation and checks

All artwork is drawn by original Canvas 2D routines at 1280 × 720, using perspective projection, layered silhouettes and gradients. Interiors are staged interaction scenes. The world and schedules use fixed data and deterministic placement. Web Audio synthesizes the score, wind, rain, calls and effects after the first gesture. No downloads, external assets, server or build step are needed.

Append `#shot=cover`, `#shot=vehicle`, `#shot=night` or `#shot=map` to the page URL for the four entry views. Inspect `window.__game` for the live player, phase, mode, sanity, choices, roadsRemaining, severed, judged, tasksDone, lanterns and lanternCount.

Run `node tests/vale.cjs` to verify the atlas, routes, ferry boundaries, moon gates, all objectives and three endings. The tests move directly between job locations and drive the movement controller across a severed bridge with all five travel modes. To inspect the data separately, use `require('./game/src/world-data.js')` from Node.
