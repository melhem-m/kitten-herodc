# Kitten Hero Game: guide for the next person (or Claude) working on it

A browser platform game starring Daisy, a fluffy white kitten. One HTML file, no frameworks. It is played mostly on Android tablets by children, so text stays short and friendly.

The ideas arrive as handwritten pages. Read every line, build what it says with the exact prices on the page, and ask about words that could mean two things.

## Rules that must not be broken

1. **A push to `main` is live.** GitHub Pages serves `index.html` within a minute or two. Test first, show the owner what changed, and push only after the owner says yes.
2. **No family names, ages, photos or contact details in this repository.** It is public, and so is its history. Curly, Ribbon, Daisy Chain and Captain Cat must keep those neutral names here. Players can type their own names under Profile > Name your family cats. Those stay in the saved game.
3. **Never lose saves.** Keep `SAVE_KEY` (`daisy-kitten-hero-v1`) and the page address. Never rename or reuse a skin, mode, level or achievement `id`. Any new saved field needs a default in `save` (data.js) and a check in `readSave()` (cloud.js).
4. **Never edit `index.html` by hand.** It is built. Edit `source/src`, then build.
5. **Everything is drawn by our own code.** No characters, logos, music or pictures from other games, films or brands.
6. **Keep it gentle.** Cats bop, scratch and make friends. Nobody gets hurt.

## Build

    python3 source/build.py

Needs only Python 3. It writes:

| File | What it is |
|---|---|
| `index.html` | The public game |
| `source/out/test.html` | The same game plus `window.G`, which the tests use |
| `source/out/Kitten_Hero_Game.html` | A private copy with real names. Only made when `source/family-names.json` exists. Both are in `.gitignore` and must never be committed |

`family-names.json` looks like `{"Curly Cat":"Somebody Cat","Ribbon Cat":"...","Daisy Chain Cat":"...","Captain Cat":"..."}`. When it exists, the build also stops if one of those names is found in the public version.

`build.py` starts from `src/base.html` (the first version of the game) and applies replacements. `rep(old, new)` stops with an error unless `old` is found exactly once, so a failed build usually means two changes touch the same line.

## What is where (`source/src`)

| File | Contents |
|---|---|
| `data.js`, `data2.js`, `data3.js` | Levels, modes, prices, difficulties, ranks, gifts, achievements, save defaults. **Most price changes are here** |
| `skins.js` to `skins4.js` | Code that paints each outfit over `hero.png` |
| `powers.js` | `POW`: each cat's power, the Power button, helper cats |
| `menu.js` | Home, shop, profile, upgrades, farm, winning, losing and paying coins |
| `cloud.js` | Saving, save codes, checking a loaded save |
| `modes.js`, `catboss.js`, `party.js`, `create.js` | Worlds, cat bosses, same-device play and Become the Cat, level creator, Sneaky II, Cats vs Dogs |
| `world2.js` | Raining Gifts, The King's Party, Cat Tycoon |
| `prison.js` | Loot and Buy Cats, and Cat Dimension |
| `extras.js` | Settings, music, live poll, live chat |
| `net.js` | Two-device lobby and syncing |
| `web.js` | How devices connect: direct link first, relay second |
| `admin.js`, `admin.json` | The Admin test, the Admin panel, and the scrambled signing key |
| `home.html`, `extra.css` | Screens and styles |
| `base.html` | The original engine: movement, collisions, drawing, sound |

To add a skin: `SKINS.push` with a new id, a `PAINT.<id>` function, and a `POW.<id>` entry. Use `skinCanvas(id)` to look at it. Face landmarks on the 705 x 720 picture: eyes (401,227) and (536,219), nose (473,274), chest (470,470).

## Rules of the game so far

**Coins (DC).** Start with 15. A win pays Easy 5, Normal 7.5, Hard 15, Impossible 100, Crazy 500, times the player's rank and any 2x Money. There is no win-streak bonus.

**Modes.** The Sneaky 100, Cat Friends 250, Christmas 275, Cats vs Dogs 285 (pays 750), Sneaky II 345 (pays 400), New Year's 350, Loot and Buy Cats 7,500 (pays 10,000, meant to be the hardest mode), DC Farmer 1,000 (player level 5). Cat bosses open at level 10 and pay 500 once a day each. Cat Tycoon is free, just for fun, and never pays DC.

**Specials.** Raining Gifts costs 200 and pays 625 a win. The King's Party is free from level 40 and pays 100. Cat Dimension is free and pays 450.

**Passes.** 2x Speed 7,500, 2x Money 10,000, 2x Stamps 15,000.

**Level creator.** You earn no DC from levels you made. Friends who join and win do.

**Player levels.** Level n needs 100 + 25 x (n - 1) XP. Ranks run from Bronze I to Gold I at level 100.

**Skins and powers**

| Skin | Price | Power |
|---|---|---|
| Daisy | Free | No power. Just lovely. |
| Super Cat | 450 | Fly for 3 seconds |
| Candy Cat | 575 | Candy rain and sugar rush for 5 seconds |
| Santa Cat | 750 | Ride the sleigh for 10 seconds |
| Furry Cat | 1,250 | Fast, plus an extra life |
| Twins Cat | 3,700 | Your twin attacks, and you are fast |
| Curly Cat | 4,500 | 2 cats beside you and 2 more hearts |
| Ribbon Cat | 4,500 | Pulls all cats and treats to you |
| Ninja Cat | 5,275 | Faster, plus an extra heart |
| Light Blaster Cat | 8,250 | A toy blaster that shoots soft foam darts |
| Daisy Chain Cat | 8,700 | Fly for 5 seconds |
| Captain Cat | 8,800 | Invincible for 3 seconds |
| Daisy Remastered | 10,000 | Extra life and fast |
| Angel Cat | 10,500 | Wings! Glide always, fly for 6 seconds |
| French Cat | 12,500 | Double jump and 3 more hearts |
| Hamster Cat | 25,000 | Fast, with an extra hamster |
| Robotic Cat | 45,000 | Knows the next move, and dodges a bump every 5 seconds |
| Fat Cat | 75,000 | Stomps on anything |
| Evil Cat | 100,000 | Eats anything. 3 cats can give you their heart |
| Hyper Cat | 135,000 | 1.5x faster, with a scratch 1.5x stronger |
| Queen Daisy | 250,000 | 5 cats attack anything |
| Pianist Cat | 350,000 | Plays music that hits everything |
| Muscular Cat | 450,000 | 2x strength and 4 more hearts |
| King Kat | 500,000 | Queen Daisy, 10 guard cats and a scratch sword |
| President Cat | 650,000 | King Kat and Queen Daisy fight for you |
| Wild Cat | 775,000 | 1.5x faster, a scratch 2x stronger, and eats 1 treat when low |

## Playing on two devices

One device hosts and gets a 5-letter code. Each device runs the level itself and shares its position, picked-up items, boss bops and win.

1. **Direct:** PeerJS 1.5.5 introduces the devices, then they talk to each other. The script is loaded only on Host or Join, and its integrity hash is checked.
2. **Relay:** if the Wi-Fi blocks direct links, which happened on a real home network, it uses a public MQTT relay after about 4.5 seconds. The data is encrypted with a key made from the game code. A 5-letter code is fine for a game, not for secrets, so never send anything private.

Both are free public services with no guarantee. If joining stops working for everyone, check those first (`PEER_SRC` and `RELAYS` in `web.js`).

Inside a Claude artifact the game uses Claude's own `room` and `db` features instead. Keep both routes working.

## Admin

There is a 5-question Admin test. It is hidden from everybody: open Settings and tap the word Settings 5 times. Only admins see Admin in the shop and on the home page. One wrong answer locks Admin for that saved game for good (`save.adm` is -1). Passing opens the Admin panel.

- **The answers must never be in this repository, in any file, comment, test or commit message.** They live only in `source/admin-answers.json` on the owner's side, which is in `.gitignore`. The build stops if a secret code is found in the public game.
- The answers unlock a private key inside `admin.json` (PBKDF2, then AES-GCM). Every command sent to other devices is signed with it, and each device checks the signature. Reading this code does not make anyone an admin for other players.
- To change the answers: write `source/admin-answers.json` as a list of five lists of accepted spellings, run `node source/make_admin_key.mjs`, then build. This makes a new key, so admins must pass the test again. `foldAns` ignores capitals, spaces and look-alike letters.
- Per player: give DC, skin, level or rank, freeze, knock out, ban. Only inside your own two-device game. Gifts only ever raise a level. A freeze melts after 1 minute. Bans are kept on the host's device.
- Everybody: events (1 minute), say text, rain DC or stamps (5 minutes), multipliers (30 minutes, speed is capped). "All servers" reaches every open web page through the public relay. Spawned bosses are for your own game only.
- While the page is open and visible it listens to one relay channel. It sends nothing unless the player taps a poll answer or a ready-made chat message. Those carry a random number and the cat's name, never the player's name.
- **Live chat, a safety rule that must stay:** on all servers players can only tap ready-made messages (`PHRASES`). Typed chat exists only inside a two-device game, where friends shared a code. Never add typed chat between strangers: children play this game.
- Take DC or stamps works only on a player in your own game.
- Say text is at most 80 characters, with links, emails and long numbers removed, because children read it.
- The designer wrote "Kill". The button says "Knock out" to keep the game gentle.

## Settings and music

Graphics: Low, Normal (the automatic choice) and High. Music: five songs written for this game, played note by note in `extras.js` (`SONGS`, `mStep`). There are no sound files. Auto picks a song for the place you are in. Never add songs made by other people.

## Saves

Saved in the browser with `localStorage`, plus a save code (`KITTEN1.`) the player can copy. Some tablets forget the progress of a game opened as a file, so the web address is the best way to play. A browser and a home-screen icon can keep separate saves.

## Tests

Needs `pip install playwright` and Google Chrome at `/usr/bin/google-chrome` (edit the path at the top of a test for other systems). `two_devices.py`, `admin.py` and `powers_specials_tycoon.py` also need `npm install` inside `source/tests`. Build first, then run any of them:

    python3 source/tests/two_devices.py

| Test | Checks |
|---|---|
| `levels.py` | A robot plays the levels on each difficulty (slow) |
| `bosses.py` | Cat bosses can be beaten and are fair (slow) |
| `party_shop_farm.py` | Same-device play, shop totals, farm |
| `saving.py` | Saves, save codes, player picker |
| `two_devices.py` | Direct play, blocked Wi-Fi, no internet script, wrong code, three players |
| `claude_room_create_war.py` | Play through a Claude room, level creator, Cats vs Dogs |
| `prison_dimension.py` | A robot plays Loot and Buy Cats and Cat Dimension (slow) |
| `music_settings.py` | Songs, settings, the newest cats |
| `admin.py` | The quiz, every Admin command, all servers, fake commands, bans |
| `powers_specials_tycoon.py` | Every power, Raining Gifts, Cat Tycoon |
| `kings_party.py`, `own_level_pay.py`, `small_screens.py`, `phone_create.py` | What the names say |

The tests print results to read; they do not all stop on a failure. `ERR` in the output means a script error in the game and must be fixed. Screenshots go to `source/tests/shots`.

**Known limits.** The robot does not beat everything on Hard, Impossible and Crazy, so some of those may be too hard for anyone. Real game controllers have not been tested.

## Answered by the designer

- Angel Cat has wings: it glides and flies for 6 seconds.
- The 2 h 30 min daily gift stays at 100,000 DC.
- Created First Level pays 20 DC.
- Light Blaster Cat keeps that name, and its toy shoots foam darts.
- Cat Dimension is free.

## Copyright

All rights reserved, see `LICENSE`. Do not add an open-source licence unless the owner asks.

## Undo a bad update

    git revert <commit> && git push

The site goes back a minute or two later. Saves are not touched.
