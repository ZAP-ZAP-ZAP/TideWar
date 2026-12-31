# Changelog

What the branch `fix/anzeige-und-bedienung` changes compared with commit `900f187` of
[KerFro/TideWar](https://github.com/KerFro/TideWar). Nothing here has been released yet.

The game still runs from a double click on `tidewar/index.html`: no build step, no dependencies, nothing loaded from
the network. How things work inside is described in [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md) (German).

**In short:** thirteen bugs fixed, German as a second language, eight commanders who each play their own way, a new
display for the tide, menus that look like the game, four recorded pieces of music, and redrawn infantry.

- [Before you update](#before-you-update)
- [Controls and display](#controls-and-display)
- [AI and commanders](#ai-and-commanders)
- [Map table](#map-table)
- [Figures](#figures)
- [Languages](#languages)
- [Music](#music)
- [Fixes](#fixes)
- [Tests](#tests)
- [For maintainers](#for-maintainers)

## Before you update

The rules version goes from 4 to 5, because one fix changes how a round is calculated.

- **Games in progress and replays** keep the rules they started with. Anyone in the middle of mission 5 gets the fix
  after restarting the mission.
- **Games by letter:** both players need this version for a new invitation. The previous version turns it down with a
  message.

## Controls and display

- **Tide scroll.** A paper scroll at the top shows up to twelve rounds. The red dot marks the water level now, and you
  move in the underlined rounds. The curve says when the flats are dry and when the beach is flooded. Click it for the
  full tide table. On large screens, *Show flats* and *Show beaches* mark the hexes concerned.
- **Order slip, mission folder and overview map** match the scroll. The rings under the units are calmer.
- **Hints** appear on a dark blue card that looks for free space, so they no longer cover the objectives.
- **Menus.** Paper is for reading; dark controls with a brass edge are for using. Brass marks the current choice and
  the main button, which now also names the map, mission or invitation it will start.
- **Two pages have a new layout.** The mission page shows who fights whom next to the briefing. The online page has
  running games and messages on the left and the invitation on the right.
- **Gamepad in the menus.** The D-pad and left stick work like the arrow keys, A works like Enter, and the right stick
  scrolls.
- **Small screens.** Tab bars that continue past the edge fade out there.

## AI and commanders

The difficulty level decides how well the computer plays. The commander now decides how. The table shows what the AI
spends its money on, compared with the same commander without a style (level 3, 12 games each).

| Commander | Style | With style, without | Wins at level 2 |
| --- | --- | --- | --- |
| Maren Holt | Comes by water, infantry holds the beach | Ships 40 %, 17 % | 47 % |
| Amara Okoro | Takes towns on foot and digs in | Digs in almost twice as deep | 56 % |
| Juno Reyes | Flies over the front to whatever stands alone | Aircraft 48 %, 27 % | 48 % |
| Viktor Stahl | Keeps tanks together and charges | Tanks 42 %, 17 % | 51 % |
| Oksana Brandt | Digs in and lets the guns work | Guns 23 %, 8 % | 54 % |
| Selene Nyx | Ambushes single units, gives many orders | Scouts, drones, tank destroyers, submarines 31 %, 11 % | 50 % |
| Pip Finch (new) | Scouts with drones, then brings guns | Drones and guns 19 %, 7 % | 48 % |
| Orrin Pell (new) | Crosses the flats with plenty of infantry | Infantry and skimmers 43 %, 39 % | 47 % |

The win rates come from 1120 games, everyone against everyone, and are accurate to about 6 percentage points. All
eight are within the target of 44 to 56 %.

- You can read a commander's style on the opponent's card in *Skirmish*, in the personnel file, in the manual and in
  the enemy file during a game.
- Styles do not apply in the campaign, which is tuned to the previous AI, or to the advice of your own staff.
- Most commanders win more often with a style than without, so skirmishes are slightly harder than before.

**Two new commanders** lead a side in *Skirmish*. In the campaign, both only talk, as before. Their orders are built
from effects the game already had.

| Commander | Always | Orders (command points) |
| --- | --- | --- |
| Pip Finch | Everyone sees 1 hex further, indirect fire +10 % attack | **Crosstalk** (4): enemies −15 % attack<br>**All Stations** (7): everyone +1 movement and +1 defence<br>**Loud and Clear** (10): everyone +30 % attack, cover does not count |
| Orrin Pell | Infantry costs 10 % less, ships +1 defence | **Between the Brooms** (4): two rounds of low tide, land units +1 movement<br>**Light the Lamp** (6): the whole map is visible for two rounds, submarines included, and all your units get +2 HP<br>**Fog Bank** (10): enemies within 1 hex of the target skip a round |

## Map table

- **The coast now ends in a slope** that runs down into the printed chart, in the colours of the landscape. A dashed
  line marks where the playing area ends.
- **Name plate and instruments stay clear.** The slope no longer covers the title frame, the parallel ruler or other
  objects. When zoomed out, the camera moves further left and down, so the whole title can be seen.
- **Every menu page lies on the same 3D table,** each with different objects. It is a still image and costs nothing
  while you read. Without 3D there is painted wood instead.
- **Sharper picture.** Fast graphics cards no longer get an extra reduction on *Low*. On large windows, *High* may use
  a finer resolution when there is time to spare.

On one Mac (Chrome, M4 Pro), camera flights at *High* stayed at 60 frames per second before and after.

## Figures

Troopers, anti-tank teams, engineers, Tide Rangers and militia have been redrawn:

- Cloth instead of smooth surfaces, closed shoulders and overlapping sleeves
- They shift their weight while standing, and shoulders and hips turn against each other while walking.

The number of parts and draw calls is unchanged. A figure has at most 795 triangles, or 1572 in close-ups.

## Languages

- **English or German,** chosen at the top right of the title screen. English is the default. The title reloads after
  a change, and the choice stays in this browser.
- **Everything is translated:** menus, manual, hints, messages, map table, and the whole campaign with its 671 texts.
- **Only the display changes.** Saved games, letters and replays do not depend on the language. You can continue a game
  in the other language, and in a game by letter each player uses their own.
- `?lang=de` and `?lang=en` in the address set the language for testing.

## Music

Four recordings join the adaptive score. They share one theme, the signal of the lighthouse at Keeper's Point.

| Where | Piece | Length |
| --- | --- | --- |
| Title screen | *Keeper's Point*, with Holt's guitar against Stahl's brass | 92 s |
| Planning by day | *Kurs Nordwest*, clarinet and horn | 54 s |
| Campaign map, and every other day round on maps with a harbour | *Die Lotsen*, guitar and violin | 52.5 s |
| Planning by night | *Unter der Oberfläche*, piano | 44.2 s |

- **Battle, storm, siege and the thing under the bay** still take over. After a recording ends, the adaptive score
  carries on. It also steps in if a recording cannot be loaded.
- **The title screen plays only music** and starts at once if the browser allows it, otherwise with the first click.
  Rain and waves are back once a game begins.
- **Volume and mute** work as before.

The recordings were made for this game with OpenAI Sound. They are stored in `tidewar/music/` as scripts (about 7 MB),
so that they also play when the game is opened as a file.

## Fixes

| What you saw | What happens now |
| --- | --- |
| Mission 5: *Eyes in the Sky* in round 1 took away the view of the whole map from round 3. Reyes' lines at the wreck were skipped. | Reconnaissance extends the view and never shortens it. |
| In 3D, the headquarters kept smoking after a siege. After loading during a siege, the smoke was missing. | The smoke follows the state of the game. |
| Pause, then Shift+X: the picture stood still until you pressed P. | Skipping ends the pause. |
| Games by letter said "Copied" even when copying had failed, and counted the letter as sent. | The message appears only after copying. If that fails, it says so and selects the letter. |
| Buildings kept their old level of detail after a change of graphics quality. | They are rebuilt. |
| With reduced motion, lightning still flashed in 3D and an EMP lit up the 2D map. | Only thunder and impact remain. |
| French keyboards: 1 to 3 gave no commander orders, and the build list did not react. | The number row goes by the position of the key. |
| With Caps Lock on, I did not jump into the interface. | Upper and lower case are the same. |
| With a gamepad, you could not move sliders or scroll long pages in the menus. | See [Controls and display](#controls-and-display). |
| Phones: the tab at the edge was cut off hard. | The bar fades out where it continues. |
| Games by letter: a game with sealed orders counted as continued as soon as you opened it. | Nothing is saved while a game is opening. |
| Games by letter: two different browsers could build different maps from the same code, in a trial about one map in eighty. | The game calculates these values itself, the same everywhere. About 38,000 maps stayed exactly as they were. |
| iPhone: sound could stay off after a call. | The next tap wakes it from any state. |

## Tests

There are now 726 tests, 28 more than before. Every fix has a test that fails with the old code, except for the EMP flash
on the 2D map. Two files are new: `language.test.mjs` and `leitmotiv.test.mjs`.

Results on 31 December 2026 (macOS, Chrome):

- **Full run:** 722 of 726 passed at the first attempt. The other four are two cases and the groups they belong to.
  Both failed under full load and passed when repeated: `ui.test.mjs` three times out of three, `e2e.test.mjs` once
  in full.
  - *Split screen:* the camera frame on the overview map was one pixel off while the camera was still settling.
  - *Weak device:* the test ran into its limit of 120 seconds. On its own it needs 64 to 79.
- **Campaign:** `feldzug.mjs` won all eight missions at the first attempt.
- **Balance:** `balance.mjs` last ran after the commanders were added. Maps, levels, commanders and thinking time were
  within their targets. Numbers, rules and AI have not changed since.

Not checked on real hardware: sound after a call on an iPhone, a physical gamepad, phones, and a French keyboard. The
tests simulate all four.

## For maintainers

- **Raise every `?v=` in `tidewar/index.html` by one before this goes online.** They are unchanged here. Otherwise
  browsers mix old and new files, and the game does not start.
- **New game texts need both languages.** English stays in the code. The German texts are in `de-campaign.js`,
  `de-data.js` and `de-game.js`, or next to the English text through `I18n.pick`. Translate only what is displayed: the
  campaign compares units by their English names and saves them.
- **Use `Hex.sin`, `Hex.cos`, `Hex.sq` and `Hex.len` for maps and rules,** not `Math.sin` and the like, or browsers may
  disagree again. For drawing it does not matter.
- **Playing styles** are weights in `STYLE` (`ai.js`), and the sentence for the player is `way` in `data.js`.
  `node tests/balance.mjs kommandeure charakter` measures them.
- **Copy the folder `tidewar/music/`** along with the game.
- **The play counter is unchanged** and does not count in copies.
