# SUMIKAZE (墨風, "The Ink Wind")

A side-scrolling shadow-ninja platformer for the browser, desktop and phones. It is an original game with its own art (procedural ink silhouettes), levels, music and mechanics. Version 1.1: rebuilt UI (glass HUD with realm progress bar, menu buttons whose labels always fit, upgrade rows with icons), a larger and more detailed ninja with ink after-images, sharp rendering on high-DPI screens, and the sound setting is remembered.

Version 1.3 adds two new realms (Frost Pass and Shadow Spire, each with its own mechanic and guardian), a **Realms** screen to replay any realm you have unlocked, and a **Settings** screen.

Version 1.2 added wall-slide, wall-jump and an invulnerable dash; a guardian boss in front of every realm's gate (Ronin of the Hollow, Stone Warden, Crimson Oni); a hidden wall-jump shaft with a diamond in each realm; and a new sound engine (reverb, swooshes and impacts, footsteps, koto, taiko drums and flute music that speeds up during guardian fights).

## Version 2.0: a 3D horror home page and phone installs

### Home page
- **Real-time 3D scene** (WebGL, Three.js r149 in `lib/`). The camera drifts down a fog-drowned path of blood-red torii gates under a blood moon, past stone lanterns with flickering flames and dead trees, while ash falls and red lightning flashes. The view tilts toward the mouse or finger.
- **Title:** blood-red 3D letters that turn with the pointer, with a wet sheen. Blood drips from the letters and falls.
- **Menu:** black lacquer buttons with blood-red edges. The main button bleeds from its top edge, and spinning shuriken mark the hovered button.
- **Details:** the ninja stands on a black crag in the foreground. A progress badge shows the realm reached, diamonds and HAWK STRIKE. The page fades up out of black.
- **Quality and fallback:** the scene lowers its own resolution on slow phones. Without WebGL, the game shows a 2D horror version of the page.
- **App icon:** a horror icon (a ninja under a torii against a blood moon). PNG versions are included for iPhone and Android home screens.

### Phone installs (the `Phone` folder)
| File | What it is |
|---|---|
| Install on your phone.html | Start here: pick Android or iPhone. Shows a QR code for the game link |
| Android - Install Sumikaze.html | Android steps: install over Wi-Fi (Chrome, then Add to Home screen) or use the offline file |
| iPhone - Install Sumikaze.html | iPhone steps: install over Wi-Fi (Safari, then Share, then Add to Home Screen) |
| Sumikaze - Android offline.html | The whole game in one file. Copy it to an Android phone and open it in Chrome or Firefox; no PC or internet needed |
| Start Phone Server.bat / Stop Phone Server.bat | Shares the game on your Wi-Fi (port 5221) and opens the install page with the QR code |

**Limits:**
- iPhones can't run a game file from the Files app, so they install through the Wi-Fi link. The PC must be on while playing this way.
- To play anywhere with no PC, the game needs a web address (HTTPS).
- A real Android `.apk` needs Java and the Android SDK.
- An App Store version needs a Mac and an Apple Developer account.

## Version 1.9: cooler enemies, a better jump button and multi-touch

### Enemies
- **Ink outline on every foe.** The faces, hats, limbs, torsos and crows all have the same crisp outline as the hero, so foes stand out against every background.
- **A strong colour for each type:**
  - guards in crimson and gold;
  - archers in forest green;
  - spearmen in steel blue;
  - shield bearers in bronze;
  - monks in grey with saffron;
  - the Hawk Master in falconer brown and gold.
- **Angry glowing eyes:** slanted, under a shadowed brow, with a coloured glow and a white-hot core.
- **Armour:**
  - Guards, spearmen, shield bearers and the Hawk Master wear a half-mask (menpo) with bared teeth.
  - They also wear a lacquered chest plate with gold lacing.
- **Blades:** a soldier's katana glows red while it winds up and strikes, as a clear warning.
- **Crows:** outlined, with feather quills and a blood-red sheen on the wings. They have a narrowed glowing eye and leave a red eye-light streak when they dive.

### Controls
- **Jump button fixed:**
  - Problem: a quick tap on JUMP (shorter than one frame) was read as "let go" at once, so the jump was cut to a tiny hop.
  - Fix: every jump now gets a minimum rise. A tap makes a proper jump (about 70% of a full jump), and holding still gives the full height.
  - The jump buffer is also slightly longer, so a press just before landing still counts. Keyboard taps benefit too.
- **True multi-touch:**
  - Every finger holds its own button, so you can run, jump, slash, throw and dash at the same time (for example ► + JUMP + SLASH for a running jump-slash).
  - The buttons are rebuilt from the full list of fingers on every touch event, so a button is never stuck or dropped when a finger lifts or slides.
  - Pinch, scroll and double-tap zoom are blocked inside the game.
  - Each held button lights up.

## Version 1.8: a new look for the ninja

- **Ink outline:** every limb, the torso, hood and boots have a crisp dark outline, so the ninja pops off every background.
- **Suit:** deep indigo, with a V-shaped heroic torso and a crimson stripe on the front shin guard.
- **Face:** a sleek hood with a swept-back cowl point. A dark visor with sharp, glowing cyan eyes replaces the old skin patch, and the eyes blink now and then.
- **Headband:** crimson, with a steel plate bearing a red clan mark and two short tails that snap in the wind.
- **Scarf:** a long crimson scarf from the neck, simulated as cloth, shaded bright to deep red, with a forked tattered tip. It streams behind when running, flutters when standing and blows in Frost Pass gusts.
- **Sword:**
  - The blade flares with a cyan glow and shows a crimson temper line while it cuts.
  - The slashes are crimson energy crescents with a white-hot edge.
  - The thrust leaves crimson and cyan speed lines.
- **Dash:** spirit-blue after-images, and a streak of eye-light hanging in the air behind you.

## Version 1.7: the Hawk Master and HAWK STRIKE

- **Hawk Master (realm 1, just before the first crow):**
  - An elite falconer swordsman in brown and gold, with a white feather plume and a hawk riding his shoulder. The hawk takes off when he winds up.
  - He has 5 health, strikes faster than a guard, and his name tag says he teaches a skill.
- **Defeat him to learn HAWK STRIKE.** Knocking him into a pit counts too. A NEW SKILL banner explains it.
  - **Key I** (or the gold **HAWK** button on phones, which appears once learned): a spirit hawk flies out, hunts down the nearest crow on screen and kills it in one hit, even a crow behind you or diving at you.
  - With no crow around, it flies straight ahead: 2 damage to a soldier, 1 to a guardian.
  - Recharges in 2 seconds. The HUD shows a hawk icon with a cooldown sweep.
- The skill is saved the moment you learn it and kept by Continue and the Realms screen. A New Game resets it, so you learn it again from the Hawk Master.
- **Input fix:** a button pressed during the brief hit-freeze after a strike used to be lost. Now it takes effect as soon as the freeze ends.

## Version 1.6: fixes

- **No more freezes:** if one frame ever hits an error, the game logs it and keeps running.
- **Diamonds count once:** replaying a realm no longer adds the same diamond again. A new diamond is saved immediately, so quitting mid-realm doesn't lose it.
- **No gold farming:** Restart and Retry give back only the gold you had when you entered the realm, because the coins come back too. Gold earned by clearing a realm is kept.
- **Pauses when you leave:** switching windows, a notification or locking the phone pauses the game and releases every held key or finger, so the ninja never runs off alone.
- **Touch controls:**
  - The buttons sit on the ground strip, so they never hide the ninja, enemies or the floor ahead.
  - The buttons are more transparent, and their touch areas are slightly larger.
  - You can slide your thumb between buttons (left ↔ right, jump → slash) without lifting it.
  - Sliding onto Pause does nothing; only a fresh tap pauses.
- **Hints:**
  - The tip bar sits below the HUD instead of overlapping it.
  - It shrinks long text to fit.
  - It no longer shows through the pause and settings screens.
- **Settings:** the − and + volume buttons now show clear symbols.
- **Smoother late realms:** foes far off-screen are no longer drawn. A low-effects mode turns itself on if a device can't keep a smooth frame rate.
- **Offline cache:** error pages are never stored.

## Play

- **Start Sumikaze.bat**: starts a local server on port 5220 and opens the game.
- **Stop Sumikaze.bat**: stops that server.
- **Open Sumikaze.url**: opens the game when the server is already running.
- You can also double-click `index.html`. Install-as-app and offline play only work when the game is served over http(s).

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | A / D or Left / Right | < and > |
| Jump (again in the air = double jump; tap = short hop) | W / Up / Space | JUMP |
| Sword: 3-hit combo (slash, backhand, lunging thrust) | J or Z, pressed in rhythm | SLASH |
| Air attack (downward cut) | J or Z in the air | SLASH in the air |
| Throw shuriken | K or X | STAR |
| Dash (can't be hurt mid-dash; one air dash per jump) | L or Shift | >> |
| HAWK STRIKE (after beating the Hawk Master): a spirit hawk hunts crows | I | HAWK |
| Wall slide / wall jump | Hold toward a wall while falling, then jump | same |
| Pause menu (Resume / Restart / Quit) | P or Esc, then R or Q | II |
| Mute music and sound | M (or Settings) | Settings |
| Buy upgrades on the shop screen | 1 / 2 / 3 | tap |

## The five realms

| Realm | Difficulty | What is new |
| --- | --- | --- |
| Bamboo Hollow | Easy | Slow guards with long telegraphs, wide platforms, tutorial hints, falling leaves. Guardian: **Ronin of the Hollow** (8 hits; cleaves and charges) |
| Stone Shrine | Medium | Archers that shoot from range, more pits, faster guards, drifting mist. Guardian: **Stone Warden** (10 hits; cleaves, leaps and slams out shockwaves you must jump) |
| Crimson Keep | Hard | Spike vents that rise on a timer (they glow red just before), fast guards, archers, rising embers. Guardian: **Crimson Oni** (14 hits; cleaves, charges and double-slams; rages at half health) |
| Frost Pass | Expert | Snow gusts that shove you back (flying snow and a GUST warning come first), a wall too high to jump that you must wall-jump up a chimney, archers. Guardian: **Yuki-onna of the Pass** (20 hits; cleaves, glides in, throws ice shards; rages at half health) |
| Shadow Spire | Master | Cracked stone bridges that crumble a moment after you step on them (keep moving), two chimneys to climb, spike vents, the fastest guards. Guardian: **Kage, the Ink Shadow** (20 hits; every move, including a volley of ink stars; rages at half health) |

Each guardian seals the gate with a red ward until it falls. Every attack has a tell: a red **!** for a cleave or slam, an orange **!** plus a red streak on the ground for a charge. A charge leaves the guardian dazed, which is the best time to strike. Dashing goes straight through any attack. If you die, the guardian comes back at full health at the checkpoint just before its arena.

Every realm has its own colours, weather, music scale and tempo.

## Menus

- **Realms** (title screen, R): a card for every realm with its guardian, your best time and the diamonds you have found. Locked realms show what to clear to unlock them. Your gold and upgrades come with you, and unlocked realms stay unlocked after a New Game.
- **Settings** (title or pause menu, O): music volume, effects volume, screen shake, tutorial hints and sound on/off. Keyboard: Up/Down to choose, Left/Right to change, Esc to go back; or tap. Settings are saved.

## Characters

- The ninja and the foot soldiers share one jointed rig: two-joint arms and legs that bend at the knee and elbow, with a pose for every move (idle, run, jump, fall, double-jump somersault, wall slide, dash, hurt, slash, backhand, thrust, air cut).
- Ninja outfit (v1.8): an ink-outlined indigo suit, a hood with a dark visor and glowing cyan eyes, a crimson headband with a steel plate, a layered gi with an obi sash, a steel shoulder plate and arm guard, wrapped shins, split-toe boots, and a katana worn on the back that is drawn when attacking.
- The long crimson neck scarf is simulated: it trails with momentum, sags a little with gravity and blows in Frost Pass gusts.
- Foot soldiers (v1.9): ink-outlined like the hero, with a strong colour for each type, angry glowing eyes under a shadowed brow, armoured half-masks with bared teeth, and lacquered chest plates with gold lacing. Guards wear a jingasa hat and carry a sword that glows red as they wind up and strike. Archers wear a straw kasa and draw the bow while aiming.

## Enemies (v1.9 look)

| Enemy | First seen | What it does | How to beat it |
|---|---|---|---|
| Sword guard | Realm 1 | Walks up, raises its sword (red !), strikes | Hit first or step back from the red ! |
| Archer | Realm 2 | Draws (orange !) and fires arrows | Jump or dash through arrows; close in |
| Hawk Master (elite) | Realm 1 | A fast swordsman with a hawk on his shoulder; 5 health | Strike after his red !, then back off. Beating him teaches HAWK STRIKE |
| Crow tengu | Realm 1 | Circles its roost, shrieks (red !), dives in a straight line at where you stood | HAWK STRIKE (I) kills it from anywhere on screen; or step aside after the shriek and cut it (one hit) |
| Spearman | Realm 2 | Long thrust at chest height; it commits to the direction | Jump over the spear, then strike |
| Shield bearer | Realm 3 | Blocks sword and shuriken from the front, turns slowly, shield-bashes | The lunging 3rd combo hit breaks its guard; or hit it from behind, cut down on it from the air, or strike after its bash |
| Fire monk | Realm 3 | Lobs a burning pot (orange !) that lands where you are heading and leaves oil burning | Keep moving, dash through, or slash the pot out of the air |
| Oni brute | Realm 3 | A big, slow guard with a heavy hit | Strike and back off |

## Guardians (v1.5 look)

- **Ronin of the Hollow:** wide straw hat, tattered cape, lacquered armour with gold lacing, a long nodachi.
- **Stone Warden:** a living shrine statue: stone body with glowing teal cracks, a carved halo, a shrine rope with paper streamers, and a moss-covered stone hammer.
- **Crimson Oni:** red muscled giant with a white mane, curved horns and fangs, a tiger-pelt loincloth, prayer beads and a studded iron club.
- **Yuki-onna of the Pass:** floats in a white kimono with a blue obi, long black hair and an ice crown; an ice naginata; snow mist trails her.
- **Kage, the Ink Shadow:** a dark mirror of the ninja: hood, cracked white half mask, long red scarf tails, an ink cloak, and a blade with a red edge that drips ink.
- Enraged guardians are wreathed in spirit flames.

## Systems

- 5 hearts (more with upgrades) and 3 lives per realm. Checkpoint flags restore you.
- Gold coins buy upgrades. Diamonds count toward your score; one per realm is hidden at the top of a wall-jump shaft.
- Beating a guardian gives +10 gold.
- Upgrades (3 levels each): Iron Heart (+1 max health), Swift Blade (faster slashes), Shuriken Rain (more shuriken in flight).
- A timer for each realm, with your best time saved. A flawless clear (no lives lost) earns +15 gold.
- Progress saves automatically. The title screen offers Continue.

## Launch checklist (done)

- Web app manifest, icon and service worker: installable to a phone's home screen and works offline once loaded.
- Full screen on the first touch, and a "turn your device sideways" prompt in portrait.
- Pause menu, tutorial hints, mute, saved progress and best times.
- Store screenshots in `screenshots/`. You can regenerate them: open `index.html?shot=play&realm=2` (also `pause`, `clear`, `gameover`).

## Hosting

The folder is a static site: upload every file except the `.bat` and `.url` files to any static host (GitHub Pages, Netlify, itch.io as an HTML game). It needs no server code.

## Files

`index.html` (the game), `manifest.json`, `icon.svg`, `sw.js`, `screenshots/`, launchers.

Local port: **5220**.
