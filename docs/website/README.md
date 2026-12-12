# TIME MACHINE — The Gastronomic Journey

Website for a fine-dining restaurant concept in Konyaaltı, Antalya: six tasting menus that travel through the history of food, one chapter every two months.

*Taste the Past. Experience the Present. Discover the Future.*

> University restaurant concept project. The chef profile, contact details, prices and policy terms are project placeholders or assumptions and are marked as such on the site.

## Open it

Open `index.html` in any modern browser. It is a single self-contained file: styles, scripts and fonts are embedded. Photographs load from images.unsplash.com, so an internet connection is needed to see them. Without one, each photo is replaced by a captioned panel instead of a broken image.

## Project structure

```
TIME-MACHINE-WEBSITE/
├── index.html            Built single-file website (open or deploy this)
├── build.mjs             Rebuilds index.html from src/ (node build.mjs)
├── src/
│   ├── data.js           ALL content and settings: active chapter, hours, prices, menus, allergens, images
│   ├── styles.css        Design system and layout
│   ├── app.js            Rendering and interactions
│   ├── scroll.js         Scroll story (GSAP ScrollTrigger + Lenis)
│   ├── scroll.css        Styles for the scroll scenes
│   └── index.template.html  Page structure and fixed text
└── assets/
    ├── fonts/            EB Garamond and Jost (SIL Open Font License), embedded at build time
    ├── vendor/           GSAP, ScrollTrigger and Lenis, embedded at build time
    └── logo/             Logo files (SVG, lettering converted to outlines): mark, horizontal and stacked lockups, favicon
```

After editing anything in `src/`, run `node build.mjs` to regenerate `index.html`.

## Common updates (all in `src/data.js`)

| Task | Where |
|---|---|
| Change the active chapter | `settings.activeChapter`: `"auto"` follows the calendar (Jan–Feb = I … Nov–Dec = VI). Set `1`–`6` to force one. |
| Opening hours, seatings, capacity | `restaurant` |
| Prices | `pricing` and `pricingNote` |
| Menus, dish descriptions, allergens | `chapters[n].courses` |
| Replace a photograph | Change an `id` to another Unsplash photo id, or to a local path such as `"assets/images/dishes/sakura.webp"` (local photos are embedded in `index.html` by the build) |
| Logo | The `<symbol id="tm-mark">` in `src/index.template.html` is used everywhere (header, menu overlay, passport cover, footer). On load the site turns its spoon to today's date |
| Texts of the "Our mark" section | `mark` |
| The promotional film (YouTube id, title, poster) | `film` |
| Team size and guests per day | `restaurant.team`, `restaurant.dailyGuests` |

## Features

- Eleven-section navigation with a full-screen index on tablets and phones; the header hides while scrolling down and returns on scroll up
- The logo: a plate seen from above, six marks on the rim for the six chapters, and a spoon as the hand of a clock. On the website the spoon points to the chapter being served
- "The film": the 1:05 promotional video, embedded from YouTube. The player loads only when the visitor presses play. Opened as a local file, YouTube does not play inside a page, so the button opens the film on YouTube instead; on GitHub Pages it plays on the page
- "Our mark", a section before Our story that explains the logo part by part
- The signature dial: twelve months, six chapters and the spoon pointing to today's date (hero, annual calendar, philosophy, the small dial in the corner)
- Current chapter computed from the date, with active dates and a featured course
- A page for each chapter (`#chapter-1` … `#chapter-6`): history kept separate from the restaurant's interpretation, six-course menu, allergens, photographs, reservation link
- Tasting-menu browser with tabs, the 14 allergen categories, and a clear split between "contains" and "depends on the final recipe"
- Interactive Time Traveler Pass preview with six chapter stamps and the Master Time Traveler seal
- Concept floor plan: 10 tables for two and 10 tables for four, 60 seats
- Gallery with category filters and a keyboard- and swipe-friendly lightbox
- Reservation request form with validation (required fields, email, phone, no Mondays, no past dates) that fills in the chapter for the chosen date
- Accessibility: semantic HTML, alt text on every image, visible focus, keyboard navigation in all dialogs, reduced-motion support

## The scroll story

Scrolling is the journey through time. On desktop the page is built as a sequence of scroll scenes:

| Section | What happens as you scroll |
|---|---|
| Hero | The screen is pinned; the dial grows and turns, the wordmark parts, and the view passes through the dial into the next section. On tablets and phones the text stays put and only the dial drifts |
| Introduction | The text lights up word by word while the photograph opens out |
| Current chapter | The cover wipes open and the chapter numeral rises |
| The film | The framed player grows to full size as it arrives |
| Our mark | The sign stays in view while its parts are explained: the rim draws itself, the six marks appear, the spoon takes its place, the centre pulses, and the spoon finally turns to today's chapter |
| Philosophy | One large dial: the hand moves from the Past through the Present to the Future, and each statement takes its turn |
| The six journeys | Vertical scrolling travels sideways through the six chapters, with a progress line naming each era |
| The year at a glance | The calendar dial turns into place and its hand sweeps to today |
| The evening | A line fills step by step; the photograph changes with each step |
| Time Traveler Pass | The pass opens and the six stamps are pressed one by one, ending with the Master Time Traveler seal |
| Restaurant | The tables of the floor plan are set one by one and the seat count runs up to 60 |
| Gallery | Three columns move at different speeds |
| Whole page | A small dial in the corner follows the reading position and names the current section |

Section headings rise word by word. Smooth scrolling comes from Lenis; the scenes are built with GSAP ScrollTrigger in `src/scroll.js` and `src/scroll.css`. Phones get lighter, unpinned versions. Visitors who ask their system for reduced motion get the plain page with no scroll effects.

## Logo

The mark is read like a dial:

| Part | Meaning |
|---|---|
| The circle with a gilded rim | A plate seen from above. Every story ends at the table, so the table is where the restaurant keeps its time |
| Six marks on the rim | The six chapters, two months each, one year in total |
| The spoon | The hand of the clock. Spoons were on the table long before forks and every era on the menu knew them; instead of the hour, the hand points to the dish of the season |
| The centre | The present: the kitchen in Konyaaltı, where research into the past becomes a dish for today |

In the printed logo the spoon rests in Chapter I. On the website it follows the calendar.

Files in `assets/logo/` (the lettering is converted to outlines, so no fonts are needed):

| File | Use |
|---|---|
| `time-machine-mark.svg` | Mark alone, gold, for dark backgrounds |
| `time-machine-mark-dark.svg` | Mark alone, bronze, for light backgrounds |
| `time-machine-logo-light.svg` / `-dark.svg` | Horizontal logo on obsidian / on ivory |
| `time-machine-logo-stacked-light.svg` / `-dark.svg` | Stacked logo on obsidian / on ivory |
| `favicon.svg` | Simplified mark for small sizes (16–32 px) |

Colours: rim gold `#B49A67`, spoon champagne `#CBB994`, ground obsidian `#101010`; on ivory `#EAE3D5` the rim is `#8C7347` and the spoon `#6E5530`. Lettering: EB Garamond Medium for TIME MACHINE, Jost for the line beneath. Keep clear space of half the mark's width around it, and do not use the full mark below 24 px; use the favicon instead.

## What needs a backend

| Function | Prototype behaviour | To go live |
|---|---|---|
| Reservation requests | Validated and shown as *submitted, not confirmed*. Nothing is sent or stored (set `settings.reservations.storeLocally` to `true` to keep test requests in this browser) | Set `settings.reservations.endpoint` to a booking API; the form will POST the request as JSON |
| Contact form | Validated; the page states that nothing was sent | Set `settings.contact.endpoint` and connect a mail service |
| Map | OpenStreetMap embed of the Konyaaltı district (no exact address) | Add the address when it is announced |

Planned features (listed in the footer, not implemented): gift cards, private dining, events, corporate dining, seasonal events, reviews, newsletter, digital pass, loyalty programme, Turkish version.

## Allergen information

All allergen data is preliminary and must be checked against final recipes, supplier labels and preparation methods. Beyond the draft list in the brief, a few likely allergens were added as "depends on the final recipe" for review: gluten in the ancient-grain tartlet, the honey cake and the aubergine tartlet; eggs in the honey cake; gluten in soy-based glazes and reductions; celery in the poultry broth; sulphites in the balsamic vinegar and the bordelaise-style sauce.

## Libraries

Embedded in `index.html` at build time from `assets/vendor/`: GSAP 3.15 and ScrollTrigger (GreenSock Standard License, free to use) and Lenis 1.3 (MIT).

## Fonts

EB Garamond and Jost, both under the SIL Open Font License, from the Fontsource packages.

## Photography

Nineteen dish photographs were supplied for the project and are stored in `assets/images/dishes/` (WebP, at most 960 × 1200 px); `build.mjs` embeds them in `index.html`, so the single file shows them without the folder. They are used for:

| Chapter | Courses with a supplied photograph |
|---|---|
| I | The First Harvest, Honey of the Gods |
| II | The Forest Table, The Merchant's Spice, Winter Orchard, The King's Banquet |
| III | The Silk Road Pilaf, Rose of the Palace |
| IV | A Taste of the East, Sakura |
| V | Mediterranean Composition, The Classical Kitchen, The Citrus Interlude, The Art of Pâtisserie |
| VI | The First Innovation, Reimagining Nature, Texture Laboratory, Future of Protein, Liquid Atmosphere |

All other photographs are from Unsplash contributors and are used under the [Unsplash License](https://unsplash.com/license). They stand in for the restaurant's own photography and can be replaced in `src/data.js`.

| Slot | Description | Photo |
|---|---|---|
| Site: hero | A plated fine-dining dish and a glass of red wine in low, warm light | [photo-1750943031775-f18a5dba24c3](https://images.unsplash.com/photo-1750943031775-f18a5dba24c3) |
| Site: intro | A chef finishing a delicate seafood dish with fresh herbs | [photo-1775498053538-ec293e32b963](https://images.unsplash.com/photo-1775498053538-ec293e32b963) |
| Site: chef | A chef placing a garnish on a plate with fine tweezers | [photo-1775513153018-0c7ac7899751](https://images.unsplash.com/photo-1775513153018-0c7ac7899751) |
| Site: exterior | A modern building glowing with warm light at dusk | [photo-1748063578185-3d68121b11ff](https://images.unsplash.com/photo-1748063578185-3d68121b11ff) |
| Site: location | The city of Antalya with the Taurus Mountains behind it | [photo-1676389608621-802649bd5f87](https://images.unsplash.com/photo-1676389608621-802649bd5f87) |
| Site: interior | An elegant dining room with warm, layered lighting | [photo-1774989423979-6a7bf5add3f0](https://images.unsplash.com/photo-1774989423979-6a7bf5add3f0) |
| Site: dining | A modern dining room with plush seating | [photo-1776993298427-743301e493e3](https://images.unsplash.com/photo-1776993298427-743301e493e3) |
| Site: table | A restaurant table set for dinner beside a window | [photo-1744776411221-678b610cb900](https://images.unsplash.com/photo-1744776411221-678b610cb900) |
| Site: pour | Wine being poured into a glass at the table | [photo-1737904942495-8612f6b923a6](https://images.unsplash.com/photo-1737904942495-8612f6b923a6) |
| Site: sommelier | A sommelier in a suit presenting a bottle wrapped in a cloth | [photo-1761095596627-a9ec41ed313b](https://images.unsplash.com/photo-1761095596627-a9ec41ed313b) |
| Chapter I cover | The Porch of the Caryatids at the Acropolis in Athens | [photo-1605707141131-aa742dcf4671](https://images.unsplash.com/photo-1605707141131-aa742dcf4671) |
| Chapter I atmosphere | The columns of the Parthenon seen from below | [photo-1531816458010-fb7685eecbcb](https://images.unsplash.com/photo-1531816458010-fb7685eecbcb) |
| Chapter I ingredients | Olive oil, honey, lemon and rosemary on a wooden tray | [photo-1781552163129-3643d42d84ab](https://images.unsplash.com/photo-1781552163129-3643d42d84ab) |
| Chapter I course 2 (Gift of the Nile) | A white plate with fish and cucumber | [photo-1700481935677-26f2336f6f36](https://images.unsplash.com/photo-1700481935677-26f2336f6f36) |
| Chapter I course 3 (Bread of the Ancients) | A loaf of bread on dark linen | [photo-1628809643520-7c20491d5324](https://images.unsplash.com/photo-1628809643520-7c20491d5324) |
| Chapter I course 4 (The Roman Table) | Roasted lamb with rosemary and salt | [photo-1766589152343-874c0e138262](https://images.unsplash.com/photo-1766589152343-874c0e138262) |
| Chapter I course 6 (Golden Civilisation) | A small tart topped with fig | [photo-1774126632203-16553cdb3a0a](https://images.unsplash.com/photo-1774126632203-16553cdb3a0a) |
| Chapter II cover | A dimly lit hall with stone arches and pillars | [photo-1673211364111-6a84b565646c](https://images.unsplash.com/photo-1673211364111-6a84b565646c) |
| Chapter II atmosphere | Lit candles on a dining table | [photo-1606659894125-40824878b6ce](https://images.unsplash.com/photo-1606659894125-40824878b6ce) |
| Chapter II ingredients | Sacks of spices at a market | [photo-1781728924364-341245a93766](https://images.unsplash.com/photo-1781728924364-341245a93766) |
| Chapter II course 1 (The Village Harvest) | A stuffed mushroom with edible flowers and pea shoots | [photo-1788538244952-de7dbe58a5ae](https://images.unsplash.com/photo-1788538244952-de7dbe58a5ae) |
| Chapter II course 4 (The Royal Feast) | Braised beef with a smooth purée and vegetables | [photo-1769773183948-d24e3c5a2b82](https://images.unsplash.com/photo-1769773183948-d24e3c5a2b82) |
| Chapter III cover | An ornate hallway with patterned tiles and an arched doorway | [photo-1771245911756-915763046b18](https://images.unsplash.com/photo-1771245911756-915763046b18) |
| Chapter III atmosphere | Two ornate towers framing a historic stone gateway | [photo-1771245910300-f0ea9eed3552](https://images.unsplash.com/photo-1771245910300-f0ea9eed3552) |
| Chapter III ingredients | A pomegranate cut in half on a table | [photo-1642359548284-80879b7677dc](https://images.unsplash.com/photo-1642359548284-80879b7677dc) |
| Chapter III course 1 (Palace Garden) | Grilled aubergine on a white plate | [photo-1677889173788-57b871df7b8a](https://images.unsplash.com/photo-1677889173788-57b871df7b8a) |
| Chapter III course 2 (The Sultan's Garden) | Two baked stuffed aubergines with tomato and parsley | [photo-1782878906030-a1c4b89aefab](https://images.unsplash.com/photo-1782878906030-a1c4b89aefab) |
| Chapter III course 4 (The Imperial Feast) | Grilled lamb on a platter | [photo-1766589152485-9aafd9812a19](https://images.unsplash.com/photo-1766589152485-9aafd9812a19) |
| Chapter III course 6 (The Golden Palace) | Golden baklava topped with chopped pistachios | [photo-1778448563279-e7b39093933c](https://images.unsplash.com/photo-1778448563279-e7b39093933c) |
| Chapter IV cover | A wooden covered walkway in a Japanese garden in autumn | [photo-1610238115511-81be15284155](https://images.unsplash.com/photo-1610238115511-81be15284155) |
| Chapter IV atmosphere | An open window looking onto a quiet garden | [photo-1672599871583-c7fa8c5bcc8a](https://images.unsplash.com/photo-1672599871583-c7fa8c5bcc8a) |
| Chapter IV ingredients | White ceramic bowls on a black table | [photo-1608719509659-2741cdefd746](https://images.unsplash.com/photo-1608719509659-2741cdefd746) |
| Chapter IV course 2 (The Japanese Garden) | Slices of seared tuna with herbs on a scalloped plate | [photo-1786520403836-bbb95ed8904f](https://images.unsplash.com/photo-1786520403836-bbb95ed8904f) |
| Chapter IV course 3 (The Art of Fermentation) | Kimchi in a bowl | [photo-1540162621994-4b096ef8523b](https://images.unsplash.com/photo-1540162621994-4b096ef8523b) |
| Chapter IV course 4 (Three Culinary Traditions) | A fish dish with a light sauce and bok choy | [photo-1767429013002-69b35cb45395](https://images.unsplash.com/photo-1767429013002-69b35cb45395) |
| Chapter IV course 6 (The Eastern Harmony) | A layered dessert with green matcha cream | [photo-1769655102909-e8dfef0835c0](https://images.unsplash.com/photo-1769655102909-e8dfef0835c0) |
| Chapter V cover | Visitors admiring paintings and sculptures in a grand gallery | [photo-1745237826674-1fb299b72913](https://images.unsplash.com/photo-1745237826674-1fb299b72913) |
| Chapter V atmosphere | A table set for a formal dinner with silverware | [photo-1672081471513-1a5abc525ab8](https://images.unsplash.com/photo-1672081471513-1a5abc525ab8) |
| Chapter V ingredients | Sliced tomato and fresh green vegetables | [photo-1605880319800-4f524f05436c](https://images.unsplash.com/photo-1605880319800-4f524f05436c) |
| Chapter V course 4 (Escoffier's Inspiration) | A seared steak with vegetables and rosemary | [photo-1755811248299-7a6867dc163d](https://images.unsplash.com/photo-1755811248299-7a6867dc163d) |
| Chapter VI cover | Modern concrete architecture against a clear sky | [photo-1769658860769-276993f75149](https://images.unsplash.com/photo-1769658860769-276993f75149) |
| Chapter VI atmosphere | Young green sprouts growing in containers against a black background | [photo-1758701958014-32f05d1a660a](https://images.unsplash.com/photo-1758701958014-32f05d1a660a) |
| Chapter VI ingredients | Fresh microgreens with purple leaves, close up | [photo-1768860371058-b782291437e2](https://images.unsplash.com/photo-1768860371058-b782291437e2) |
| Chapter VI course 6 (Tomorrow's Sweetness) | Chocolate being poured over a chocolate dessert | [photo-1607688719755-7a7d78d26ca9](https://images.unsplash.com/photo-1607688719755-7a7d78d26ca9) |
| Gallery: Exterior | A modern building glowing with warm light at dusk | [photo-1748063578185-3d68121b11ff](https://images.unsplash.com/photo-1748063578185-3d68121b11ff) |
| Gallery: Exterior | Antalya and the Taurus Mountains | [photo-1676389608621-802649bd5f87](https://images.unsplash.com/photo-1676389608621-802649bd5f87) |
| Gallery: Exterior | Palm trees along a seaside walkway at sunset | [photo-1749972578229-d1f80dc0992b](https://images.unsplash.com/photo-1749972578229-d1f80dc0992b) |
| Gallery: Interior | An elegant dining room with warm lighting | [photo-1774989423979-6a7bf5add3f0](https://images.unsplash.com/photo-1774989423979-6a7bf5add3f0) |
| Gallery: Interior | A restaurant interior with decorative lighting | [photo-1744776411221-72b8bb5665e6](https://images.unsplash.com/photo-1744776411221-72b8bb5665e6) |
| Gallery: Interior | A modern dining room with plush seating | [photo-1776993298427-743301e493e3](https://images.unsplash.com/photo-1776993298427-743301e493e3) |
| Gallery: Dining room | Tables set and ready for service | [photo-1744776411222-c8103b0d8b51](https://images.unsplash.com/photo-1744776411222-c8103b0d8b51) |
| Gallery: Dining room | A restaurant table set for dining | [photo-1744776411221-c3b8132d6715](https://images.unsplash.com/photo-1744776411221-c3b8132d6715) |
| Gallery: Dining room | A table set beside a window | [photo-1744776411221-678b610cb900](https://images.unsplash.com/photo-1744776411221-678b610cb900) |
| Gallery: Table settings | A long table set with candles and place settings | [photo-1637534371564-458a3a29972f](https://images.unsplash.com/photo-1637534371564-458a3a29972f) |
| Gallery: Table settings | A dining table with place settings and candles | [photo-1649446326441-8f7d9405775c](https://images.unsplash.com/photo-1649446326441-8f7d9405775c) |
| Gallery: Table settings | Candles on a set table, close up | [photo-1695641738244-25e5355e9a42](https://images.unsplash.com/photo-1695641738244-25e5355e9a42) |
| Gallery: Food presentation | A fine-dining dish with wine in dim light | [photo-1750943031775-f18a5dba24c3](https://images.unsplash.com/photo-1750943031775-f18a5dba24c3) |
| Gallery: Food presentation | A chef pouring sauce over a plated dish | [photo-1663530761401-15eefb544889](https://images.unsplash.com/photo-1663530761401-15eefb544889) |
| Gallery: Food presentation | A small dish garnished with fresh greens | [photo-1775497950071-965cf9e20b2f](https://images.unsplash.com/photo-1775497950071-965cf9e20b2f) |
| Gallery: Food presentation | Seared tuna with herbs on a scalloped plate | [photo-1786520403836-bbb95ed8904f](https://images.unsplash.com/photo-1786520403836-bbb95ed8904f) |
| Gallery: Food presentation | Baklava with chopped pistachios | [photo-1778448563279-e7b39093933c](https://images.unsplash.com/photo-1778448563279-e7b39093933c) |
| Gallery: Guest experience | Wine being poured at the table | [photo-1737904942495-8612f6b923a6](https://images.unsplash.com/photo-1737904942495-8612f6b923a6) |
| Gallery: Guest experience | Guests raising their glasses | [photo-1737904942594-4f1317473c31](https://images.unsplash.com/photo-1737904942594-4f1317473c31) |
| Gallery: Guest experience | A sommelier presenting a bottle | [photo-1761095596627-a9ec41ed313b](https://images.unsplash.com/photo-1761095596627-a9ec41ed313b) |
| Gallery: Kitchen and ingredients | A chef garnishing a dish with fresh herbs | [photo-1775497950035-38677f62bb3e](https://images.unsplash.com/photo-1775497950035-38677f62bb3e) |
| Gallery: Kitchen and ingredients | A fig on a wooden surface | [photo-1506851141243-46bb87f2576c](https://images.unsplash.com/photo-1506851141243-46bb87f2576c) |
| Gallery: Kitchen and ingredients | Rows of colourful spices in bowls | [photo-1784382265423-d5b445f04405](https://images.unsplash.com/photo-1784382265423-d5b445f04405) |
| Gallery: Kitchen and ingredients | Pomegranate seeds, close up | [photo-1654648742474-7f22ca616d0b](https://images.unsplash.com/photo-1654648742474-7f22ca616d0b) |