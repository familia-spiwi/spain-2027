# Spain 2027 – family trip website

Private family site (Diego, his wife and kids) to plan and get excited about the 2027 trip to Spain.
Plain HTML, CSS and vanilla JS (ES modules). No framework, no build step. Hosted on GitHub Pages.
**Separate from** Discovery Lab / MoreHuman Ed, Grupo Xatals and the other folders in `Documents\Claude` – do not mix them.

## The trip
- Two groups travel out separately, everyone returns together. Dates still to be confirmed.
- Route: Dunedin → Auckland (Air New Zealand) → Hong Kong (Air New Zealand) → Madrid (Cathay Pacific) → Vitoria-Gasteiz (Renfe Alvia train from Madrid).
- Audience includes a 7-year-old: short sentences, friendly, no pressure (the games never "fail" you).

## Structure
- `engine/` – design system and comfort engine copied from Discovery Lab (`style.css`, `brandplus.css`, `accessibility.js`, `natural-voice.js`, `i18n.js`, `vendor/fonts`, `vendor/piper`). Trimmed: no units/hemisphere, one voice accent per language (British English, Spain Spanish). Treat as shared code; change rarely. Cache-bust with `?v=` when edited.
- `site/shell.js` – injects skip link, header, nav, footer, then loads i18n + accessibility on every page. Set `<body data-nav="home|plan|games|quizzes">`.
- `site/site.css` – this site's styles (CSS variables only, so tints/fonts/spacing restyle everything).
- `data/trip.json` – flights, hotels, activities (edit this to add content; `*_es` fields for Spanish).
- `data/quizzes.json` – quiz content, bilingual (`q`/`q_es`, `o`/`o_es`, `why`/`why_es`, `a` = index of right answer).
- `index.html`, `plan/`, `quizzes/` (`index.html` list + `play.html?q=id`), `games/` (journey game).

## Conventions
- Bilingual EN/ES: page text is paired elements (`data-lang="en"` / `data-lang="es" hidden`); data uses `_es` siblings with `pl()` from `engine/i18n.js`. Language saved in localStorage `dl-lang`; settings in `dl-a11y-v1`.
- All reading goes through `speak()` / `speakerButton()` in `engine/accessibility.js`; never call `speechSynthesis` elsewhere.
- Natural voice = Piper in the browser; models download once from Hugging Face (disclosed in the footer).
- New sound-making features must offer a mute button (`setTTS`). The journey game has no sound.
- Pages are `noindex` and `robots.txt` disallows all: it is private-by-obscurity, **not** secure. Never put booking references, passport numbers or addresses of the family home in the repo.
- Local preview: `python -m http.server 8127` in this folder (pages fetch JSON, so `file://` will not work).

## Hosting (not set up yet)
- GitHub organisation `familia-spiwi` (free, separate from EducaDUG, owned by Diego's account). Repo: `familia-spiwi/spain-2027` (public), GitHub Pages from `main` root.
- Live site (once published): https://familia-spiwi.github.io/spain-2027/
- Keep personal emails and any private details out of this repo, since it is public.

## Photos (added 2026-11-29)
- 25 real photos from Wikimedia Commons (CC BY, CC BY-SA, CC0, public domain) in `photos/`, 1200 px wide; metadata, bilingual names/captions and licence/author in `data/photos.json`. Pages: `places/` (index), `places/hong-kong/`, `places/vitoria/` (gallery + "tap the right photo" game via `site/gallery.js`), `credits/` (all credits).
- Photo quizzes `spot-hk` and `spot-vitoria` (questions carry an `img` path; `draw: 8` picks 8 at random each attempt). The Alvia quiz and two game arrivals also show photos.
- To add a photo: check its licence on Commons, download a 1200 px version into `photos/`, add an entry to `data/photos.json` (author + licence + source URL are required for the credits).
- Itineraries: not provided yet. Plan: turn them into a "put the days in order" game and quiz.

## Itineraries and learning content (added 2026-11-29)
- Real flights are in `data/trip.json` (flight numbers, times, terminals, aircraft only). **Never** commit reservation codes, e-ticket numbers, frequent-flyer numbers, passenger names or the travel agent's details from the PDFs: the repo is public. Groups are labelled "Group 1" (leaves 24 May) and "Group 2" (leaves 7 June, with the 7-year-old); everyone returns together 12-18 July. The Madrid-Vitoria Alvia tickets and all hotels are still to book (see `todo` in trip.json).
- Audience: grown-ups use `plan/`; the young explorer (age 6, turning 7) uses `learn/`, `places/`, `games/`, `quizzes/`. Kid text: short sentences, read-aloud on everything, no losing in games.
- `data/learn.json` = learn cards (airports DUD/AKL/HKG/MAD, Air New Zealand, Cathay Pacific, Alvia, history of Hong Kong/Madrid/Vitoria). Games: `games/journey.html` (uses trip.json), `games/airport.html` (order the airport steps, passport stamps in localStorage), `games/time-machine.html` (which came first). Quizzes include `airports`, `history`, `spot-hk`, `spot-vitoria`, `spot-madrid`.
- Not built yet: hyper-realistic 3D landmark scenes (Discovery Lab uses three.js via `engine/vendor/three.min.js` and `make3D` in `engine/revision-kit.js`), PDF booklet, bigger practice exam.

## Safety and layout rules (added 2026-11-29)
- Epilepsy-safe: nothing flashes, flickers or strobes; no thin high-contrast stripe patterns; decorative background animation is switched off in `site/site.css`; wrong answers only change colour. The journey game has Pause (also auto-pauses when the tab is hidden), on-screen up/down buttons, and runs slower when "Reduce motion" is on or the device asks for it. Any new game must follow the same rules and have a pause control.
- Layouts must work on phone (375 px), tablet (768 px) and desktop; below 900 px the menu moves to its own row under the logo. Test all three after changes.

## Gamification (added 2026-11-29)
- `site/kit.js` is the shared game kit: language helpers, photo loader, explorer XP/levels/badges (`award(gameId, stars)`, `mark("facts"|"found"|"missions", id, xp)`), toasts and the header level pill. Progress is stored per device in localStorage `spain27-progress`. Every game must call `award()` when finished and follow the safety rules (no flashing, pause/calm, photo thumbnails, no emoji).
- Six game types besides the journey games, each `games/<name>.html` + `games/<name>.js`, content in `data/play.json` (memory levels, jigsaw photos, spy riddles, sort baskets, Spanish words, market prices): Memory match, Photo puzzle, I spy, Sort the baskets, Spanish word builder, Market maths (game prices, not real ones).
- Gamified non-game pages: home = explorer card, badges and daily mission; plan = trip missions with a take-off readiness meter; learn = collectable fact cards; places = photo discovery counter.
- Photos now 55: includes Hong Kong food and everyday things (egg tart, wonton noodles, egg waffle, milk tea, char siu, MTR, junk boat, neon street, Disneyland, lanterns...) and churros / tortilla. All credits are in `data/photos.json`.

## Booking, attractions, food and maps (added 2026-11-29)
- `plan/booking/` (Pending to book: Auckland airport hotels, ranked Hong Kong hotels, Madrid-Vitoria bus or train; insurance is DONE, see plan/insurance/), `plan/things/` (free first, paid essentials, hot/wet-weather filters), `plan/food/` (ranked by how many AIs recommended it), `plan/maps/` (map links + CSV). Data: `data/booking.json`, `data/hk-things.json`, `data/hk-food.json`; helpers in `site/planlib.js`. English only for now.
- Hotel rank = 60% criteria fit (9 weighted criteria taken from Diego's original brief; marks are judgement) + 40% agreement of five AIs (ChatGPT, Gemini, Claude, Perplexity, Copilot). Costs are NZ$ planning estimates converted from AI-quoted EUR/USD (1 EUR = NZ$2.00): not live quotes. Auckland hotels come from a web search, not from the AIs. Copilot gave no food list.
- `maps/hong-kong-2027.csv` is for Google My Maps import (columns Name, Search, Category, Description, Link). It cannot be added to a Google account from here without the user signing in.
- Photos of hotels/restaurants/attractions are illustrative Commons photos (place "plan" in photos.json); some places have none and fall back to a related photo.

## Narrative, flags, quiz-gated cards (added 2026-11-29)
- Names: use Leo for the young explorer; Aimee and Sergio leave Dunedin 24 May; Diego and Leo leave 7 June (never "Group 1/2"). Aimee and Sergio then stay near the Universidad Autonoma de Madrid with Nene and Tita (grandparents) 28 May to 11 June (about 10 working days); on 11 June Diego and Leo take the Alvia train Madrid to Vitoria while Aimee, Sergio, Nene and Tita drive. Everyone returns together 12 July.
- Real flags only (supplied by Diego, in `flags/`: nz, hk, es, madrid, vitoria, basque). Use the Vitoria flag for Vitoria and the Basque flag only for the Basque Country. No invented flag-like stripes. Themed tiles/cards get a flag badge from the CSS `--flag` variable per `data-theme`.
- Learn cards are collected by answering that card's question (`quiz` array in `data/learn.json`). A wrong answer starts a one-minute countdown, then a different question appears (`spain27-asked`, `spain27-cd-<id>` in localStorage).
- Home has two live countdown timers (days/hours/minutes/seconds to Dunedin departure, `departures` in trip.json, NZST +12:00), the quest map (five stops unlocked by XP with story chapters), and a daily streak (kit.js `touchStreak`). `about/` explains the design and shows the local learning journal (no data leaves the device).
- Hotels: booking.json has a `status` note; setting `"chosen": true` on a hotel moves the others to "Other hotels we had in mind (for future trips)".
- Explain Spain's structure at a 7-year-old level: country, comunidad autonoma, province, city (game `games/spain.html`).

## Players (added 2026-11-29)
- Several people can share one device: `kit.js` has `players()`, `playerId()`, `playerName()` and `pk(base)`. All per-person data (XP, done, facts, found, streak, stats, airport stamps, quiz best, journey best, learn question state and cooldowns) uses `pk("spain27-...")`. Leo is the default player and keeps the original un-suffixed keys; others use `key:<id>`. The header has a player button (opens "Who is playing?", can add players); the first visit asks. Grown-up plan ticks (`spain27-plan-ticks`, `spain27-todo`) stay shared on purpose. Any new per-person data must go through `pk()`.

## Spanish for the planning pages, players, verified prices (added 2026-11-29)
- The planning pages (`plan/booking|things|food|maps`) are written in English by their page scripts and translated at runtime by `translateDom()` in `site/planlib.js` using `data/es.json` (exact English string to Spanish; anything missing, such as place names, stays as it is). When you add or change English text in `data/booking.json`, `hk-things.json`, `hk-food.json` or those pages, add the Spanish string to `data/es.json`. Dynamic patterns (X of 5 assistants, NZ$ ranges, stars) are handled by RULES in planlib.js.
- Players can be renamed and removed from the "Who is playing?" dialog; removing deletes that player's data on this device.
- Verified on 29 Nov 2026: Ngong Ping 360 standard cabin return HK$295 adult / HK$150 child; Star Ferry HK$4.0-6.5 adult, HK$2.8-3.9 child (3-11); Disneyland child ticket ages 3-11, most sources say under 3 free. Still unverified: Disneyland under-3 rule for Sergio, 2027 prices, hotel pool access for a 2-year-old, luggage storage times.
- A Google My Map exists (empty, "Untitled map") in Diego's Gmail account; Google's import picker cannot be driven by automation, so `maps/hong-kong-2027.csv` must be imported by hand. Never write personal email addresses into this repo: it is public.

## Weather, language by location, celebration, reset, Alsa plan B (added 2026-11-29)
- `site/weather.js` (`renderWeather(el)`, on home and `places/`): Open-Meteo, one request for the five places (Dunedin Airport, Auckland Airport, Hong Kong, Madrid, Vitoria-Gasteiz): current temperature, next three days, local time, season (hemisphere-aware; Hong Kong flagged as having mild seasons), day/night card (sun or moon). Only coordinates are sent; footer text discloses it. Cached 15 min in sessionStorage.
- Language default: an inline script in every page head sets `dl-lang` once if unset (browser language starts with `es`, or time zone is Spain/Latin America), else `en`. The flag switcher still overrides. New pages must copy that head script.
- Celebration: `celebrate()` in `site/kit.js`; a MutationObserver fires it whenever `is-right` (or `is-done` on `.mem-card`/`.step`) is added, plus on `award()`. Calm float, no flashing; fades only under Reduce motion.
- Reset: `openReset()` in kit.js (warning + multiplication check), button on `about/` and in the "Who is playing?" dialog; clears only the current player's data via `removePlayerData`.
- Madrid to Vitoria for Diego and Leo: Plan A Alvia train the NEXT day (12 June, one night in Madrid), Plan B Alsa bus from Madrid Barajas T4 on 11 June (from about EUR 19, 4-6 h, check alsa.com). Not booked.

## Traveller colours, game bar (added 2026-11-29)
- `data-who="green"` (Aimee and Sergio: pale to dark greens) and `data-who="rainbow"` (Diego and Leo: soft static rainbow) in site.css. Use them on any new card, timer or banner about either trip. Static colours only.
- Hong Kong things cards use `data-theme="hk"` (they showed the NZ flag by mistake).
- Game bar: `hud()` in kit.js adds score, combo multiplier (x1 to x5), game level and power meter to every page under games/ and quizzes/ and learn/, driven by `is-right`/`is-wrong` classes. Wrong answers only reset the combo. Level-up gives +2 XP.

## Video-game rebuild (started 2026-11-29)
- Diego wants every game to be a real video game (formats from his Discovery Lab brief: no fail state, ~2 min play, real photos, avatar, juice, no flashing, no sound without a mute). Shared Canvas-2D engine: `site/arcade.js` (`createArcade`, particles, shake, pause, `photoCard`, avatar + `pickAvatar`, keyboard + on-screen buttons). Games call `gameWin(el)` / `gameMiss()` from kit.js to feed the score bar.
- Rebuilt so far: Sort = sorting conveyor, Spain dolls = obby platformer, Spanish words = Letter Runner maze, Market = Market Rush (time-management), I spy = Photo Safari (open-world hunt), Airport = Airport Dash (lane runner).
- Still old-style (rebuild one at a time, each a DIFFERENT format): memory, jigsaw, time-machine, quizzes (boss battle idea), learn cards (creature-collector idea). Journey is already a driving game.

## Names, photos, bus-or-train, more games (added 2026-11-29)
- First visit asks the name (`askName()` in kit.js, language from the detected default); `personalize()` swaps the word Leo for the current player's name on explorer pages (not under /plan/, not in [data-who] or .plan-card). Avoid gendered pronouns in explorer text.
- Weather cards show a rotating photo per place (`PICS` in site/weather.js; new aerial photos `wx-*` in photos.json, place "wx").
- Madrid to Vitoria is left open: Alsa bus direct from Madrid Barajas, or maybe the Alvia train (maybe next day).
- Rebuilt as video games: sort, spain, words, market, spy, airport, memory (Memory Hall), jigsaw (Piece Builder). Still old-style: time-machine, quizzes, learn cards.

## Money, facts, safety, on-trip (added 2026-11-29)
- `site/money.js` live NZD/HKD/EUR converter (open.er-api.com, attribution link required), on home and `plan/ontrip/`. `site/facts.js` + `data/facts.json`: bilingual curious facts (topics: geography, history, politics, culture, celebration, climate), home page.
- `plan/safety/` emergency numbers, hospitals, cautions; `plan/ontrip/` money, "help near me" Maps buttons, Hong Kong things filtered by live weather with tick-offs, Vitoria family/cultural ideas and Madrid (Universidad Autónoma area) baby-friendly ideas. Hospital names and activity lists come from general knowledge and web results: the insurer's approved hospitals are NOT verified.
- Platform game fix: pads reset after every respawn so the next pad is always reachable.
- TO DO (asked, not built): scaffolded difficulty (simple to complex facts), more subjects (maths, science, computing, culture) in games/quizzes, varied quiz formats, bilingual XP gate (must complete challenges in both languages), adult-friendly modes, rebuild time-machine, quizzes and learn cards as video games, more Madrid/Hong Kong detail.

## Customs, quiz formats, learning breaks, language rule (added 2026-11-29)
- `customs/` Hong Kong customs (greetings, taboos, entering places, paying/tips) plus a "Polite or not?" game. Level target: a 7-year-old (turning 7 during the trip) but useful for adults.
- Quiz question types in `quizzes/play.html`: default multiple choice, plus `t: "order"`, `"match"`, `"type"` (see hk-manners, numbers-trip, science-sky in quizzes.json).
- Celebration is now ONE firework emoji (user request: no more than one).
- Kid mode (`isKid()`: player.kid or the default Leo): after a game, 8 XP of learning is needed before the next game page opens; max 4 games a day; grown-up multiplication unlock. Kids also have a two-language rule: past 120 XP, 30 XP must be earned in each language (`LANG_CAP`, `LANG_MIN` in kit.js); extra XP waits in a bank.
- Done: Time machine = Time Machine Flight (game), quizzes have a boss bar and levels 1-3 (kids unlock level 2 and 3 after 2 quizzes of the previous level), learn page has a card album with ranks. Still to do over time: more facts and politics content at each level, more subjects inside the games, hospital and activity details to verify.
- Quizzes now 27, each with a level (1 to 3) and a subject chip (maths, science, geography, history, politics, culture, languages, computing). Added nz-how, hk-how, spain-how, basque-how, airport-facts, celebrations, climate-places, computers-safe, two-languages, maths-journey. Facts were written from general knowledge: re-check dates and figures before relying on them.
- The test browser pane runs the canvas games at a very low frame rate, so walking games (memory, jigsaw) were NOT verified by actual play; they need a real test on a normal browser.

## Motion polish (added 2026-11-29)
- `site/motion.js` (loaded by shell.js): blocks fade/slide in once on scroll (`.rv`), photos get a slow one-way zoom to 105% inside a clipping wrapper (`.zw` + `.kb`), page `h1` titles are typed fast with no caret. No loops, no blinking, off with "Reduce motion" or the device setting. Uses setTimeout (not rAF) after observers because some browsers throttle rAF. Elements scrolled past before reveal are shown instantly.

## Brain boost and harder level 3 (added 2026-11-29)
- `site/boost.js`: every 6th right move in a game (pages under /games/), the game pauses for a quick maths, science, language, computing or geography question (skippable, +15 points when right, +1 XP once per question). Arcade engine pauses/resumes via `boost-open` / `boost-close` events. To add questions edit the `B` list.
- Three more level 3 quizzes: compare-systems, timeline-hard, geo-challenge (30 quizzes in total). Facts are from general knowledge: check dates before relying on them.
- UPDATE (language rule): the two-language challenge no longer starts at 120 XP. For kids it starts only once ALL games (except the word builder), ALL quizzes (except two-languages) and ALL learn cards are done (`completion()` in kit.js sets `p.allDone` and `p.capAt`). Until then the Spanish word builder and the English-and-Spanish quiz show a "This opens later" screen (grown-up multiplication unlock). After that, XP above `capAt` waits in the bank until 30 XP is earned in each language.
- Letter Runner (words.js): smaller collision radius (13) plus steering help that pulls the avatar to the middle of a corridor and slides it past corners, because the avatar used to snag when slightly off-centre. Not verified by real play (test browser frame rate is very low).

## Premium pass (added 2026-11-29)
- Home hero is a two-column grid: text and timers on the left, `site/slides.js` slideshow on the right (about 32 Hong Kong and airline photos in a random order each visit, 7 s cross-fade, one slow zoom each; static with Reduce motion). The "work in progress" banner spans both columns.
- Weather is now five compact chips in one row with a "Next 3 days" button that opens the forecast and the hemisphere explanation.
- Header bar is a gradient in the colours of NZ, Hong Kong, Spain and the Basque Country. Buttons, option buttons, cards and tiles have a 3D look (bevel, depth shadow, press-down).

## Visual pass 2 (added 2026-11-29)
- `site/earth.js`: interactive globe (Canvas 2D, NASA picture `photos/earth-tex.jpg`) with the 23.44 degree tilt, a day-of-year slider, drag to turn, equator and tropics, Dunedin / Hong Kong / Madrid / Vitoria markers and a table of noon sun height, daylight hours and season. Lazy-loaded on the home page (`#earth`).
- Old Hong Kong map (1874, public domain) on `plan/maps` and `places/hong-kong`; the things-to-do weather buttons show a picture per weather (`wx-nice`, `wx-rain` photos, `wx-hot.svg` own drawing).
- AI names are now logos from Wikimedia Commons (`logos/`, credited in photos.json, place "logo"); the logos are trademarks of their owners.
- Spain game intro shows a map of Spain (`photos/map-spain.jpg`) with small flags instead of big flags. Portraits and buildings (King Felipe VI, King Charles III, the Beehive, Legislative Council, Congress) appear in facts and a few quiz questions. No prime minister or chief executive photos on purpose, because those office-holders change.
- Pages use a wider shell (92rem).

## Batch: puzzle, roulette, mystery cards, money (added 2026-11-29)
- Photo puzzle: 6 to 24 pieces, no guide picture (a "Peek" button shows it for 1.6 s and costs stars), board changes every round (wood, brick, cork, slate, felt, tiles).
- Platform game: double jump (press jump again in the air), faster walking, so pads can always be reached.
- Games index is a 3D roulette (`site/carousel.js`); the grid stays with Reduce motion or small screens.
- Place photo cards start as mystery cards (tap to flip open, +1 XP). Home "Did you know?" is now a mystery card: unveil the picture and secret, then a quick question (+1 XP each).
- Countdown wording: "Take-off countdown!". Money: `renderCurrencies()` in site/money.js unveils notes, coins and history per currency; photos where free ones exist (HK 5-dollar coin 1997, old HK note detail, old NZ sixpence, euro notes); official pages linked for the rest.
- Alsa bus now appears with the Alvia train (home route, learn card "The Alsa bus", booking card). All images drift a few pixels on hover (CSS `translate`).
- Journey game is now a cockpit flight simulator (`games/journey.html`): three flights (Dunedin to Auckland, Auckland to Hong Kong, Hong Kong to Madrid), throttle, rotate and pull up, cruise with stars and clouds, sky colour from the real local time at the plane (day, dusk, night), miles-to-go countdown, descent and landing over the destination's aerial photo. No crashes. Only the take-off view was seen on screen; cruise, descent and landing were NOT played (the test browser runs games too slowly).

## Feedback batch (added 2026-11-29)
- Quiz tiles use recognisable place photos (not Spanish flags) and a place theme, so each tile has the right mini flag. Games tile for the Spain game uses the map.
- New place pages `places/dunedin` and `places/auckland` (photos with place "dunedin" / "auckland": airport from the sky, Baldwin Street, station, castle, penguin, Sky Tower, Harbour Bridge, terminal). Both are listed on `places/`.
- Plan page: trip missions moved to the bottom with a jump button at the top; the flights block is "Flights, buses, taxis and trains" with a separate `ground` list per group in trip.json (taxi from Sawyers Bay, airport hotel shuttle, Hong Kong airport transfers, Madrid pick-up). Never put ground legs in `legs` (page code reads legs by position).
- Pop-up quizzes (learn cards) are centred, animated, with a 60 s speed timer: +3 XP in the first 20 s, +2 until 40 s, then +1. Confetti is now a real canvas burst (`celebrate()` in kit.js).
- Learn cards show one bullet and an "unveil" button (curious wording, five variants); the rest, the fact and "Answer to collect" appear after unveiling.

## Feedback batch 3 (added 2026-11-29)
- Earth globe: only a drag to the right turns it (west to east, the real direction).
- Character editor in `site/arcade.js` (`mountEditor`, `openAvatarEditor`, `getLook`): girl or boy, age (child, teen, adult), skin, hair colour and style, beard, glasses, height, clothes, hat; saved per player in `spain27-avatar2`. A "Change my character" button shows in each game's start screen.
- Photo safari: wider photo pool (any real place photo), 4 scenery themes (park, beach, night, autumn) and collectable coins.
- Hotels and places: lazy Google Maps embeds (`mapPrev`, `mountMaps` in planlib.js) under the photo of hotels, Auckland hotels, things to do and food. Hotels have a "What matters most to you?" panel: presets and sliders re-rank by the nine criteria (default stays "Best overall").
- `lab/` science lab: five dashboards with sliders (daylight by latitude and day, Moon phases, flight time and clocks, monthly temperatures, energy). Temperatures are simple seasonal curves, rounded and approximate.
- No free-licence photos of current NZ and HK notes and coins exist on Commons (central banks keep the copyright): the money cards show text plus links to the official pages. If the family photographs real notes and coins, add them as photos.

## Simplicity pass (added 2026-11-29)
- Home is simple: hero and timers, "Our trip at a glance" slider (`site/tripline.js`: where Aimee and Sergio, and Diego and Leo, are on each day from 24 May to 18 July), three big doors (Learn, Play, Plan) and small pills that open the other sections (quest map, explorer card, weather, clocks, Earth, mystery cards, money, route). Sections are hidden until their pill is pressed.
- Plan page: each group's route is one vertical chain with a mode label (plane, taxi, shuttle, bus, train) and arrows. Ground legs live in `groups[].ground` with a `before` index (never in `legs`).
- Quizzes need learning first: each quiz lists the learn cards it needs (`learn`) or a page (`learnPage`: customs or lab). Unveiling a card (or visiting the page) is remembered per player in `spain27-seen`. Otherwise a pop-up sends the player to learn, and a "Take the quiz" bar brings them back. Adults can skip.
- Flight simulator: the real sun (date, plane position, time) decides day, sunrise, sunset and night; lowering the throttle in the air makes the plane sink; smoother take-off climb. NaN speed bug fixed.
- `site/widgets.js`: world clock slider (home and lab) and "what to pack" month slider on each place page. Lab moon panel also shows the Moon as seen from Dunedin, Hong Kong and Madrid (rotated).

## Simulations and fixes (added 2026-11-29)
- `site/sims.js`: PhET-style simulations placed on the pages where they fit with `<section data-sim="name">` + `mountSims()`: moon orbit, how planes fly, day and night map, ferry buoyancy, Peak Tram forces on a slope, climate chart, sun angle / why it is colder far from the equator. Where: Hong Kong (boat, tram, day-night, climate), Dunedin (sun, moon, climate), Auckland (fly, day-night), Madrid (fly, climate), Vitoria (climate, sun), home (day-night map behind a button), all of them on `lab/`.
- Quiz levels: a level opens only when every quiz of the previous level has at least one star; locked tiles are black and white with a lock; grown-ups can unlock a level with a multiplication.
- Madrid to Vitoria is described as "probably the Alsa bus, unless new afternoon Alvia trains are published". New quiz "The Alsa bus"; the Alvia quiz shows a train photo.
- Hotels: ranking table with up and down arrows, and a "rank as each AI did" picker (rank taken from the "#n" in that AI's text; if none, "recommended, no rank given").
- Customs page is now easy to find: a fourth big door on home ("Customs"), a large orange banner card at the top of the Learn page and of the Hong Kong place page. On the Learn page the groups are ordered: A trip through time first, flags last; the train group is "Bus and train".
- "How our places are organised" (Learn): cards for Spain, New Zealand (16 regions, Otago, Parliament in Wellington) and Hong Kong (special region, three parts, 18 districts); quizzes "Layers of New Zealand" and "Layers of Hong Kong". The Russian dolls platform game is still Spain only.
- Findability rule: every new section must be linked from (1) the main menu or the "All sections" list (`MAP` in site/shell.js), (2) its parent overview page, and (3) a clear card or button where it is relevant. Main menu now has Culture and an "All sections" button listing every page with a one-line description (English and Spanish). Customs was originally linked only from the plan sub-menu and the quiz pop-up.
- The separate Lab page is gone (old address redirects to Places). Panels live in `site/labpanels.js` and are embedded with `data-sim` on the place pages: daylight (Dunedin, Hong Kong, Vitoria), Moon phases with the three-place views (Dunedin), flight lab and energy (Madrid, Auckland). Quizzes that needed the lab now send players to Dunedin's simulations (`learnPage` "sims").
- Flight simulation (`flySim` in sims.js): throttle and nose angle with five phase buttons (take-off, climb, cruise, descend, land); lift depends on speed, nose angle and air thinning with height; scrolling runway and clouds; smooth or bumpy landing message.
- Know your money: click any note or coin chip to see it. Real free photos where they exist (HK older 10-dollar note front and back, HK older 10-cent coin, HK 1997 five-dollar coin, all euro notes, Spanish 2-euro, 20-cent, 5/50-cent coins); everything else is a labelled simple drawing in the right colour, with what is on it. No free photos of current NZ notes or coins exist on Commons.
- Read aloud everywhere (`site/readaloud.js`, loaded by shell.js): an always-visible "Read aloud" button bottom-left (first press opens the set-up: natural voice with one-time download, or the device's voice; woman or man; then it reads the section on screen), and a speaker button beside every heading (h1 to h3). Existing speaker buttons are always visible now; pressing one while read aloud is off opens the same set-up first. Accessibility engine is imported as `accessibility.js?v=2` EVERYWHERE (two different version strings would create two copies with separate settings).

## QA pass and new asks (added 2026-11-29)
- `site/decorate.js`: every box (card, plan card, tile, callout) without a thumbnail, drawing or emoji gets an emoji that fits its title. Plan overview cards have thumbnails plus emojis. Rule: never a main box with only text.
- Simulations are visible (not hidden) on Home (Earth, day-night map, clocks), Trip plan (flight lab, climate), Learn (plane, Moon orbit), Culture (Moon phases, day-night map), Places (climate, sun angle) and each place page, Games (plane, tram, ferry), Quizzes (daylight, Moon orbit). Sliders are big orange knobs; each simulation starts with a "Drag the orange knobs" hint.
- `site/mannersgame.js`: Manners Café on the Culture page (and as a tile on the Games page): eight scenes, polite choices make the person smile, rude ones get a funny telling-off, a mood bar, a final rating.
- Photo captions fixed: only photos that really show an airport say so (`wx-dud2` is a city panorama, `wx-dud3` a small plane over Dunedin city, `wx-mad2` is Gran Vía).
- Audit script idea: check photos.json files and credits, quiz and learn ids, page references; then load every page at 768 px and look for broken images, sideways overflow, boxes with no picture or emoji, and simulations that did not draw.

## Wing lab, small read-aloud (added 2026-11-29)
- `wingSim` in sims.js (`data-sim="wing"`): air particles stream past a wing; sliders for angle of attack (-5 to 25) and air speed; lift/drag bars; stall above 15 degrees. Placed beside the plane sim on Games, Learn, Plan, Auckland and Madrid.
- Read-aloud button is a small round icon; it reads selected text, else the paragraph/box at screen centre. Box borders are warm tan (override at end of site.css).
- Plane sim (`flySim`): route buttons (Dunedin to Auckland A320, Auckland to Hong Kong 787-9, Hong Kong to Madrid A350) with airport names, rotation speed Vr (140/160/165 kt), Vref, real runway lengths (DUD 1900, AKL 3635, HKG 3800, MAD 4350 m), acceleration in kt/s, runway-used bar, "out of runway" resets without crash, time-speed slider. Numbers are rounded typical values.
- Progress transfer: `openTransfer()` in kit.js (button on `about/` and in the "Who is playing?" dialog). Downloads `spain-2027-progress-DATE.json` with every localStorage key starting `spain27`/`dl-`; loading a file replaces this device's keys (after a confirm) and reloads. Contains player names and progress only.
- Quiz gate and pass rule: pressing "Take the quiz" in the back bar sets `spain27-quizok` (per player, by quiz id) so the quiz opens at once. Pass = 60% right (2+ stars). Not passed: nothing saved (no best, no XP), the unlock is cleared, and the result screen links to the exact learn cards (best word match per missed question, `learn/#cardid`, which opens, highlights and scrolls to that card) or the quiz's `learnPage`. Quizzes with no learn card just offer another try.
- EVERY quiz question now has `sec` (where to study): `{card: "<learn id>"}` or `{page: "places/..#anchor", t, t_es}`. Failed quizzes link to the exact sections for the missed questions. Anchors: `learn/#id` (opens and highlights the card), `customs/#cust-N` (N = card order on the customs page), `places/dunedin/#sim-NAME` (sims get id `sim-NAME`), `places/<place>/#ph-PHOTOID` (gallery cards). New learn group "skills" (Maths, computers, languages and big ideas) with cards skill-time, skill-money, skill-order, skill-passwords, skill-keys, skill-words, skill-govern, skill-dates, skill-geo, plus hk-basics and festivals. When adding a quiz question, add its `sec`.
- Contrast rule (added 2026-11-30): never hard-code a light fill without also setting a dark text colour, and never hard-code white text on a fill that can change with the background tint. Buttons and pills use `var(--surface)`/`var(--surface-2)` gradients (they follow the tint). `[data-who]` cards reset the ink variables to dark because their gradient is always light. `--ink-3` is darker on light tints. Audit method: set `dl-a11y-v1.tint`, load each page in an iframe, compare computed text colour with the nearest background (flag under 3.5:1). Last run: 11 tints on the main pages, no failures (gradients averaged; images and canvases skipped).
- Header wordmark reads "Spain and HK 2027". Rows of buttons (`.cluster`, `.seg`, `.subnav`, `.ai-pick`) must not inherit the paragraph reading width (`max-width: none`), otherwise buttons wrap early and leave orphans. Wrap audit: flag any row of buttons on 2+ lines whose free space on the right exceeds the last button; last run at 1100 and 820 px found none that were real.
- Currency exchange is reachable from every page: yellow "Currency" button in the header (opens `openMoney()` dialog from shell.js, rendering `renderMoney` from money.js), an entry in "All sections", and the home pill "Currency exchange". The full section still lives on home and `plan/ontrip/`.
- Currency links: `site/links.js` (loaded by shell.js) turns the first dollar/euro mention in each text block into a `a.fxlink` that opens the currency exchange dialog (`data-money`). It skips headings, links, buttons, quizzes, games and the money sections themselves.
- Simulations are interleaved: `interleave()` in sims.js moves `<section data-sim>` placeholders between content sections after the page has rendered (even spread, or right after a given element with `data-after="#id"`, e.g. Learn group sections have ids `g-<group>`). Games and Quizzes keep theirs at the end (only one content block). The Wing Lab appears ONLY on Learn (after Airlines). Remember: bump the `?v=` of any file that imports a changed module, including page.js files (customs/page.js loaded a stale sims.js once).
- Things-to-do page order: weather filter (slim) first, then Free and Paid lists, Plan B, and last the "Do you know the rules we use to choose places?" button, which opens the rules card only on request (`#rulesbtn`, `#rulesbody`).
- Speaker icons show state (engine/accessibility.js `refreshSpeakers`): normal when read-aloud is on, red slash + `is-off` when off, for every `.a11y-speak` button and the bottom-left button. A MutationObserver keeps new buttons in sync. accessibility.js is now `?v=3` EVERYWHERE (bump all together). Games speak their step prompts only while read-aloud is on.
- Small screens (900 px and under): the top bar slides away when scrolling down and returns on scroll up, at the top of the page, when a dialog is open or when focus is inside it (`is-away` class, shell.js + end of site.css). Desktop keeps the bar fixed. Language independent.

## Insurance page (added 2026-12-01)
- `plan/insurance/` (in the plan sub-menu, "All sections" and the plan overview): says insurance is bought (Go Insurance, plan Go Ultra, two policies: Aimee and Sergio 24 May to 18 July; Diego and Leo 7 June to 18 July), lists the 24-hour medical emergency number and the claims number/emails printed in the policy wording, and a plain summary of cover limits. Written from the schedule of benefits (Go Ultra column). **Never** add policy numbers, certificate numbers or quote references here: the repo is public. Page text is bilingual inline with `T()`.
- Details to re-check before the trip: phone numbers on goinsurance.co.nz; Sergio's age on the quote (1 vs 2).

## Game kit (shared, from github.com/EducaDUG/game-kit)
Games in this project use the shared game kit in `engine/game/` (about 20 3D quiz games, picked at random by `mountMystery`).
- Before building any game, read `engine/game/README.md` and `engine/game/formats.json`. Do not hand-roll games or 3D effects the kit already has.
- To add games: `import { mountMystery } from "./engine/game/mystery.js?v=N"` and pass 6 questions of that site's topic
  (`{q, options, answer, hook}`, plus `order`/`match` items). Never reuse graded questions as game questions.
- Rules: no fail state, always-visible mute button, keyboard route, reduced motion, non-WebGL fallback, real photos/models (never emoji) for real objects.
- Never edit `engine/game/` here. Fixes are made in Discovery Lab and published to the kit. To update: run
  `bash <(curl -fsSL https://raw.githubusercontent.com/EducaDUG/game-kit/main/install.sh)` from the project root, then bump the `?v=` on kit imports.

## Insurance game for kids (added 2026-12-02)
- `plan/insurance/page.js` ends with a "Game for the young explorer" section: six bilingual insurance questions (`Q`) played in a calm random kit format (lift, maze, hunt, hopper, balloon, basket; imported directly, NOT through `mountMystery`, because its loading spinner flips icons every 140 ms and this site is epilepsy-safe). `award("insurance-game", stars)` on finish. Kit files stay untouched; kit stamp used: mystery.js `?v=7`, common.js and formats `?v=22` (match the kit's own internal stamps). Verified: Elevator Express loads and shows question 1 with no console errors; other formats and real play not tested.

## Hong Kong days, Madrid times, Disneyland (added 2026-12-06)
- Home shows two new blocks right under the hero (`site/hkdays.js`, data from `data/trip.json`): "When are we in Hong Kong?" (full days only: the arrival day is NOT counted; the departure day IS counted, and if a flight leaves before 06:00 the last full day is the day before; July return stay is 14 to 17 July, 14 July is flagged as the maybe-Disneyland day; "Copy as text for an email" button) and "Madrid airport: when we arrive and leave" for the grandparents (arrivals 28 May and 11 June 09:15, departure 12 July 23:55, all Terminal 4 satellite, Madrid time). Both are computed, so editing legs in trip.json updates them.
- `places/disneyland/` (linked from All sections, Places index, Hong Kong place page, Games index): plan for 14 July (backup 15 to 17), tickets and deals links (official site, Klook, KKday, Trip.com; no live prices, old ranges labelled as not 2027), planning tips, tick lists for prep and packing (shared), Leo's own 25-movie list (from his handwritten sheet), suggested extra movies, books and a "things to learn" list. Each tick list is per player (`pk`) and saves the date watched/done (editable date field), via `tracker()` in page.js. Leo can add and remove items.
- Two games: `walk.js` (3D walk round a simplified park using the kit's controller, no timer, Pause + mute; missions to find lands, stamps per land) and the 2D map missions in page.js. Both use `lands.js` (simplified layout, "not to scale"). Land and ride facts are from general knowledge plus a web search (Marvel and Pixar additions planned for 2027): check the official park map before the trip. School-holiday dates for mid-July 2027 were NOT found: unverified.
- The 2D map is now a video game (`mapgame.js`, 2026-12-07): top-down walk with the arcade engine (avatar, pad, keys, tap-to-walk), 12 missions (8 lands + 4 rides), yellow arrow, coins, wandering characters, Pause, `award("disney-map")`. Verified by code-driven play and screenshot.
- Verified: lists render and dates save; 3D walk loads and a land stamp and mission advance work (driven by code, not by real play); home blocks render in English. Spanish not checked in a browser.
- Walk game v2 (2026-12-06): minimap, yellow arrow to the current mission, 30ish coins on the paths, 12 guide characters with "?" who ask the `QUIZ` questions in lands.js (bilingual, 3 options, keys 1 to 3, wrong answers just grey out), park friends wandering, slow animated rides (tea cups, Dumbo, Orbitron ring, Slinky, boat, mine cart), train loop, trees, balloons, fountain, snow. All slow motion; under Reduce motion the scenery stands still. Verified by code-driven test (guide question opens and scores) and a screenshot, not by real play.
- Progress storage reminder: everything per player lives in the browser's localStorage for ONE site address (e.g. familia-spiwi.github.io vs localhost). A different browser, profile, private window, address or cleared site data shows the "What is your name?" dialog again; nothing in the code deletes progress except the Reset and Remove-player buttons. The progress download/upload on `about/` is the backup.

## Trailer (added 2026-12-08)
- Home shows a 45 s trailer (re-made 2026-12-09 with the wheel menu) (`media/trailer-en.mp4` / `trailer-es.mp4`, chosen by page language, poster jpg). Hosted in the repo (about 8-9 MB each), not on YouTube. Built with `tools/trailer/`: `make-all.py <workdir>` waits for a quiet CPU, records each scene in a visible Edge window (`record.py`; headless Edge cannot draw the 3D walk), re-records blank clips, then `build.py` adds Diego's ElevenLabs voice (Discovery Lab `el.py`, ~355 chars per language, mp3s reused if unchanged), headlines and synthesised family music (`family_music.py`).

## Wheel menu on home (added 2026-12-09)
- `site/hub.js` (`renderHub`) fills `#hub`, the first block under the hero: "Where do you want to go?" as an SVG wheel with six pieces (The trip, Madrid, Hong Kong, Places, Play, Learn and culture; photo in the centre). Tapping a piece shows its 2-5 links beside the wheel. Links to home sections (`#madridair`, `#hkdays`, `#tripline`) unhide and scroll. Edit `PIECES` to change it. Diego rejected a grid of 18 photo tiles as too intense: keep it simple.

## Where to stay in Hong Kong (added 2026-12-10)
- New page `plan/hk-stay/` (`page.js`, data `data/hk-stay.json`, generated by `tools/build_hk_stay.py` then `tools/build_hk_stay2.py`; edit the scripts and re-run, or edit the JSON). Diego's new brief: choose the NEIGHBOURHOOD first (13 areas, 10 weighted criteria, presets for each traveller, sliders), then the HOTEL (10 criteria). Old 60% fit + 40% AI agreement ranking stays only as history on `plan/booking/`; AI agreement is NOT used in the new score.
- Scores are judgement marks, not measurements. `null` = unverified: left out of the average (never zero). A hotel is ranked only when >= 70% of the weight is evidenced; essential conditions (room for four, pool open May to July, toddler pool access, pushchair access) are separate eligibility checks: `fail` removes the hotel, `unconfirmed` = provisional. Hotel criteria for transport, walk, food, culture, health, airport come from the neighbourhood marks.
- Verified 2026-12-10: Hospital Authority press release (10 Apr 2026) says Kai Tak Hospital opens in phases from Oct 2026 and A&E there is anticipated for 2028, so QEH A&E at Jordan should still run in 2027 (re-check in spring 2027). Pool facts for Hotel ICON, New World Millennium, Holiday Inn Golden Mile and Island Shangri-La come from hotel pages or booking listings; Kowloon Shangri-La pool is NOT verified. Yan Chai Hospital A&E is NOT verified. Neighbourhood minutes are rough estimates. Child-seat rules, pool depth/size/age rules, prices for the new hotels, reviews on noise: all still open (see the checklist on the page).
- Map layers use Google's no-key embed (`maps?q=...&output=embed`): live results, straight-line distances. Spanish is inline (`T()` and `_es` fields).
