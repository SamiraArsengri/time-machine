/* =====================================================================
   TIME MACHINE — THE GASTRONOMIC JOURNEY
   Site content and settings.

   Everything a restaurant manager is likely to change lives in this
   file: the active chapter, opening hours, prices, menus, allergens and
   images. The page is rendered from this data by app.js, so nothing
   here requires touching the layout code.
   ===================================================================== */

window.TM = {

  /* -------------------------------------------------------------------
     SETTINGS
     activeChapter: "auto" picks the chapter from today's date
     (January–February = I, March–April = II, and so on).
     Set a number from 1 to 6 to force a chapter, e.g. for a preview.
     ------------------------------------------------------------------- */
  settings: {
    activeChapter: "auto",
    reservations: {
      // Connect a booking system here later (e.g. a POST endpoint).
      // While it is null, the form runs as a front-end prototype.
      endpoint: null,
      // Prototype only: set to true to keep submitted requests in this
      // browser's localStorage for testing.
      storeLocally: false,
      storageKey: "timeMachine.reservationRequests"
    },
    contact: { endpoint: null }
  },

  /* ------------------------------------------------------------------ */
  restaurant: {
    name: "TIME MACHINE",
    subtitle: "The Gastronomic Journey",
    tagline: "Taste the Past. Experience the Present. Discover the Future.",
    location: "Konyaaltı, Antalya, Türkiye",
    area: "Approximately 420 m²",
    capacity: 60,
    seating: { twoTops: 10, fourTops: 10 },
    // The team: front-of-house numbers match the service management program.
    team: { kitchen: 10, service: 8, management: 2 },
    dailyGuests: "About 90 guests on a full evening, with each table used about 1.5 times",
    days: "Tuesday to Sunday",
    hours: "17:00–23:00",
    closed: "Monday",
    duration: "Approximately 2–2.5 hours",
    seatings: ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"],
    // Fictional project placeholders — not active contact details.
    email: "contact@timemachine-restaurant.example",
    phone: "+90 242 000 00 00",
    map: { lat: 36.8737, lon: 30.6345, bbox: "30.570,36.845,30.700,36.900" }
  },

  pricing: [
    { label: "Six-course tasting menu", price: 3900 },
    { label: "Optional beverage pairing", price: 1400 },
    { label: "Complete experience with pairing", price: 5300 }
  ],
  pricingNote: "Prices are proposed for the restaurant concept project and may be updated.",

  /* -------------------------------------------------------------------
     IMAGES
     Most photographs are free to use under the Unsplash License and are
     loaded from images.unsplash.com. Dish photographs supplied for the
     project live in assets/images/dishes/ and are embedded in index.html
     by build.mjs. To replace a photograph, change its id or put a path
     such as "assets/images/dishes/sakura.webp" in its place.
     ------------------------------------------------------------------- */
  images: {
    hero:      { id: "photo-1750943031775-f18a5dba24c3", alt: "A plated fine-dining dish and a glass of red wine in low, warm light" },
    intro:     { id: "photo-1775498053538-ec293e32b963", alt: "A chef finishing a delicate seafood dish with fresh herbs" },
    chef:      { id: "photo-1775513153018-0c7ac7899751", alt: "A chef placing a garnish on a plate with fine tweezers" },
    exterior:  { id: "photo-1748063578185-3d68121b11ff", alt: "A modern building glowing with warm light at dusk" },
    location:  { id: "photo-1676389608621-802649bd5f87", alt: "The city of Antalya with the Taurus Mountains behind it" },
    interior:  { id: "photo-1774989423979-6a7bf5add3f0", alt: "An elegant dining room with warm, layered lighting" },
    dining:    { id: "photo-1776993298427-743301e493e3", alt: "A modern dining room with plush seating" },
    table:     { id: "photo-1744776411221-678b610cb900", alt: "A restaurant table set for dinner beside a window" },
    pour:      { id: "photo-1737904942495-8612f6b923a6", alt: "Wine being poured into a glass at the table" },
    sommelier: { id: "photo-1761095596627-a9ec41ed313b", alt: "A sommelier in a suit presenting a bottle wrapped in a cloth" }
  },

  /* -------------------------------------------------------------------
     ALLERGENS — the 14 major allergen categories
     ------------------------------------------------------------------- */
  allergens: {
    gluten:      "Cereals containing gluten",
    crustaceans: "Crustaceans",
    eggs:        "Eggs",
    fish:        "Fish",
    peanuts:     "Peanuts",
    soy:         "Soybeans",
    milk:        "Milk",
    nuts:        "Nuts",
    celery:      "Celery",
    mustard:     "Mustard",
    sesame:      "Sesame seeds",
    sulphites:   "Sulphur dioxide and sulphites",
    lupin:       "Lupin",
    molluscs:    "Molluscs"
  },
  allergenShort: {
    gluten: "Gluten", crustaceans: "Crustaceans", eggs: "Eggs", fish: "Fish",
    peanuts: "Peanuts", soy: "Soybeans", milk: "Milk", nuts: "Nuts",
    celery: "Celery", mustard: "Mustard", sesame: "Sesame", sulphites: "Sulphites",
    lupin: "Lupin", molluscs: "Molluscs"
  },

  courseTypes: ["Amuse-bouche", "Starter", "Intermediate course", "Main course", "Pre-dessert", "Dessert"],

  /* -------------------------------------------------------------------
     THE SIX CHAPTERS
     months: zero-based month indexes (0 = January).
     allergens: { a: key } is a listed ingredient allergen.
                { a: key, if: "…" } depends on the final recipe.
     ------------------------------------------------------------------- */
  chapters: [
    {
      n: 1, numeral: "I",
      era: "The Ancient World",
      title: "The Origins",
      focus: "Egypt, Greece and Rome",
      period: "c. 3000 BC to AD 500",
      months: [0, 1],
      accent: "#C08457",
      featured: 1,
      description: [
        "Discover the foundations of gastronomy through the earliest civilisations. Explore the ingredients, traditions, agricultural practices and culinary rituals of Ancient Egypt, Greece and Rome.",
        "This journey celebrates the origins of bread, olive oil, honey, grains, herbs and communal dining."
      ],
      history: [
        "Bread and beer were everyday staples in ancient Egypt. Tomb paintings and models show grain being ground, dough being shaped and loaves being baked.",
        "In Greece, grain, olive oil and wine formed the core of the diet, and the symposium made shared drinking and conversation into a social ritual.",
        "Rome inherited and expanded these traditions. A collection of Roman recipes known as Apicius, compiled in late antiquity, uses herbs, honey, vinegar and garum, a fermented fish sauce.",
        "Before sugar became common in Europe, honey was the main sweetener of the Mediterranean world."
      ],
      inspiration: "Grain, olive oil, honey, figs, herbs and the shared table.",
      interpretation: "We cook with ingredients these civilisations knew and treat them with modern technique: fermentation, slow cooking and precise plating. The dishes are not reconstructions of ancient recipes. They are new recipes built from an ancient pantry.",
      atmosphere: "Stone textures, bronze details, warm natural light and the scent of herbs and olive oil.",
      images: {
        cover:       { id: "photo-1605707141131-aa742dcf4671", alt: "The Porch of the Caryatids at the Acropolis in Athens" },
        atmosphere:  { id: "photo-1531816458010-fb7685eecbcb", alt: "The columns of the Parthenon seen from below" },
        ingredients: { id: "photo-1781552163129-3643d42d84ab", alt: "Olive oil, honey, lemon and rosemary on a wooden tray" }
      },
      courses: [
        { name: "The First Harvest", desc: "Crispy ancient-grain tartlet, whipped sheep's cheese, honey and thyme.",
          allergens: [{ a: "milk" }, { a: "gluten", if: "if wheat-family grains such as spelt or emmer are used in the tartlet" }],
          photo: { id: "assets/images/dishes/the-first-harvest.webp", alt: "Crisp filo cups filled with whipped cheese, honey, walnuts and thyme" } },
        { name: "Gift of the Nile", desc: "Lightly cured sea bass, cucumber, dill, citrus and herb dressing.",
          allergens: [{ a: "fish" }],
          photo: { id: "photo-1700481935677-26f2336f6f36", alt: "A white plate with fish and cucumber" } },
        { name: "Bread of the Ancients", desc: "Warm sourdough, fermented olive butter, roasted garlic and olive oil.",
          allergens: [{ a: "gluten" }, { a: "milk" }],
          photo: { id: "photo-1628809643520-7c20491d5324", alt: "A loaf of bread on dark linen" } },
        { name: "The Roman Table", desc: "Slow-cooked lamb shoulder, barley, roasted seasonal vegetables and a modern ancient-herb sauce.",
          allergens: [{ a: "gluten" }],
          photo: { id: "photo-1766589152343-874c0e138262", alt: "Roasted lamb with rosemary and salt" } },
        { name: "Honey of the Gods", desc: "Greek yogurt sorbet, wildflower honey and fresh mint.",
          allergens: [{ a: "milk" }],
          photo: { id: "assets/images/dishes/honey-of-the-gods.webp", alt: "A quenelle of white sorbet with green sponge, a lace tuile and a green herb sauce" } },
        { name: "Golden Civilisation", desc: "Honey cake, pistachio cream, fig, almond crumble and floral notes.",
          allergens: [{ a: "milk" }, { a: "nuts" }, { a: "gluten", if: "if the cake uses wheat flour" }, { a: "eggs", if: "if the cake recipe uses eggs" }],
          photo: { id: "photo-1774126632203-16553cdb3a0a", alt: "A small tart topped with fig" } }
      ]
    },

    {
      n: 2, numeral: "II",
      era: "The Medieval Era",
      title: "The Medieval Feast",
      focus: "Medieval Europe, trade and spices",
      period: "c. 500 to 1500",
      months: [2, 3],
      accent: "#B0585C",
      featured: 3,
      description: [
        "Travel into the medieval world, where food reflected social hierarchy, trade, agriculture and the growing importance of spices.",
        "Discover the contrast between everyday meals and royal feasts, the influence of merchants and the culinary traditions shaped by changing trade routes."
      ],
      history: [
        "Pepper, ginger, cinnamon and cloves reached Europe along long trade routes from Asia. They were costly, and using them generously was a sign of status.",
        "What people ate depended on who they were. Peasant meals were built on grain, pottage and vegetables, while noble households held feasts served in a series of courses.",
        "Fourteenth-century cookery manuscripts, such as Le Viandier, attributed to the French royal cook Taillevent, and The Forme of Cury from the English royal court, record recipes rich in spices, almonds and sweet-and-sour flavours."
      ],
      inspiration: "The village table and the royal banquet, merchants' spices, orchard fruit, forest mushrooms and slow braises.",
      interpretation: "The menu moves from the village to the palace in six steps. Medieval spice combinations of ginger, cinnamon, clove and pepper appear in measured amounts, balanced for today's palate.",
      atmosphere: "Candlelight, dark wood, parchment, iron details and the warmth of a banquet hall.",
      images: {
        cover:       { id: "photo-1673211364111-6a84b565646c", alt: "A dimly lit hall with stone arches and pillars" },
        atmosphere:  { id: "photo-1606659894125-40824878b6ce", alt: "Lit candles on a dining table" },
        ingredients: { id: "photo-1781728924364-341245a93766", alt: "Sacks of spices at a market" }
      },
      courses: [
        { name: "The Village Harvest", desc: "Rye crisp, mushroom mousse, pickled onion and thyme.",
          allergens: [{ a: "gluten" }],
          photo: { id: "photo-1788538244952-de7dbe58a5ae", alt: "A stuffed mushroom with edible flowers and pea shoots" } },
        { name: "The Forest Table", desc: "Roasted beetroot, smoked goat's cheese, walnut and spiced berry reduction.",
          allergens: [{ a: "milk" }, { a: "nuts" }],
          photo: { id: "assets/images/dishes/the-forest-table.webp", alt: "A stack of roasted beetroot and cheese with pecans, pear and a dark berry glaze" } },
        { name: "The Merchant's Spice", desc: "Handmade poultry-filled pasta in a ginger- and cinnamon-infused broth.",
          allergens: [{ a: "gluten" }, { a: "eggs", if: "if egg pasta is used" }, { a: "celery", if: "if celery is used in the broth" }],
          photo: { id: "assets/images/dishes/the-merchants-spice.webp", alt: "Three filled pasta parcels in a golden broth with a crisp wafer and drops of herb oil" } },
        { name: "The Royal Feast", desc: "Braised beef cheek, parsnip purée, glazed carrots and peppercorn sauce.",
          allergens: [{ a: "celery", if: "if celery is used in the stock or sauce" }],
          photo: { id: "photo-1769773183948-d24e3c5a2b82", alt: "Braised beef with a smooth purée and vegetables" } },
        { name: "Winter Orchard", desc: "Green apple sorbet, clove and honey.",
          allergens: [],
          photo: { id: "assets/images/dishes/winter-orchard.webp", alt: "A quenelle of pale green apple sorbet with herbs on green granita" } },
        { name: "The King's Banquet", desc: "Pear tart, almond cream, cinnamon, dried fruit and vanilla custard.",
          allergens: [{ a: "gluten" }, { a: "milk" }, { a: "eggs" }, { a: "nuts" }],
          photo: { id: "assets/images/dishes/the-kings-banquet.webp", alt: "A slice of almond cake with a glazed poached pear and vanilla ice cream" } }
      ]
    },

    {
      n: 3, numeral: "III",
      era: "The Age of Empires",
      title: "The Imperial Table",
      focus: "The Ottoman Empire and imperial cuisine",
      period: "c. 1450 to 1900",
      months: [4, 5],
      accent: "#4E9A7C",
      featured: 5,
      description: [
        "Explore the culinary world of imperial kitchens, where food became an expression of culture, power, hospitality and artistic refinement.",
        "Inspired by Ottoman palace cuisine and centuries of culinary exchange, this chapter celebrates spices, rice, fruit, herbs and elaborate dining traditions."
      ],
      history: [
        "After 1453, Istanbul became the Ottoman capital, and the kitchens of Topkapı Palace grew into one of the largest culinary operations of their time, preparing food for thousands of people every day.",
        "Palace cooks worked in specialised groups. Confectioners, for example, had their own kitchen for sweets, sherbets and fruit preserves.",
        "Rice pilafs, dishes pairing meat with fruit, stuffed vegetables and layered pastries were refined at court, using ingredients brought from across the empire."
      ],
      inspiration: "Pilaf, saffron, pomegranate, pistachio, rose and the ceremony of hospitality.",
      interpretation: "We read palace cuisine through a contemporary lens. Smoked yogurt, light sorbets and a deconstructed baklava keep the generosity of the imperial table while reducing its weight.",
      atmosphere: "Arches, patterned tiles, brass and copper, rich textiles and warm, low light.",
      images: {
        cover:       { id: "photo-1771245911756-915763046b18", alt: "An ornate hallway with patterned tiles and an arched doorway" },
        atmosphere:  { id: "photo-1771245910300-f0ea9eed3552", alt: "Two ornate towers framing a historic stone gateway" },
        ingredients: { id: "photo-1642359548284-80879b7677dc", alt: "A pomegranate cut in half on a table" }
      },
      courses: [
        { name: "Palace Garden", desc: "Roasted aubergine tartlet, smoked yogurt and pomegranate.",
          allergens: [{ a: "milk" }, { a: "gluten", if: "if the tartlet pastry is made with wheat flour" }],
          photo: { id: "photo-1677889173788-57b871df7b8a", alt: "Grilled aubergine on a white plate" } },
        { name: "The Sultan's Garden", desc: "Seasonal stuffed vegetables, herb yogurt and pomegranate dressing.",
          allergens: [{ a: "milk" }, { a: "gluten", if: "if a wheat-based stuffing is used" }],
          photo: { id: "photo-1782878906030-a1c4b89aefab", alt: "Two baked stuffed aubergines with tomato and parsley" } },
        { name: "The Silk Road Pilaf", desc: "Saffron rice, caramelised onion, toasted almonds, dried apricot and herbs.",
          allergens: [{ a: "nuts" }],
          photo: { id: "assets/images/dishes/the-silk-road-pilaf.webp", alt: "Saffron rice with asparagus, roasted tomatoes, radish, cheese crisps and violas on a dark plate" } },
        { name: "The Imperial Feast", desc: "Slow-cooked lamb, aubergine purée, roasted vegetables and an Ottoman-inspired spiced sauce.",
          allergens: [{ a: "milk", if: "if dairy is used in the purée" }],
          photo: { id: "photo-1766589152485-9aafd9812a19", alt: "Grilled lamb on a platter" } },
        { name: "Rose of the Palace", desc: "Rosewater and lemon sorbet.",
          allergens: [],
          photo: { id: "assets/images/dishes/rose-of-the-palace.webp", alt: "A rose-shaped pink sorbet with pistachio sponge, filo rolls and small meringues" } },
        { name: "The Golden Palace", desc: "Modern baklava-inspired dessert, pistachio mousse, crisp filo, honey and milk cream.",
          allergens: [{ a: "gluten" }, { a: "milk" }, { a: "nuts" }],
          photo: { id: "photo-1778448563279-e7b39093933c", alt: "Golden baklava topped with chopped pistachios" } }
      ]
    },

    {
      n: 4, numeral: "IV",
      era: "The Eastern Culinary World",
      title: "The Art of Balance",
      focus: "China, Japan and Korea",
      period: "Centuries of tradition",
      months: [6, 7],
      accent: "#C46A5C",
      featured: 1,
      description: [
        "Discover the culinary philosophies of East Asia, where balance, seasonality, fermentation, precision and presentation have shaped centuries of food culture.",
        "This journey explores three distinct traditions through a contemporary gastronomic perspective."
      ],
      history: [
        "Fermentation runs through all three cuisines: soy sauce and fermented bean pastes in China, miso and soy sauce in Japan, and doenjang, gochujang and kimchi in Korea.",
        "In 2013 UNESCO added both washoku, the traditional dietary culture of Japan, and kimjang, the Korean tradition of making and sharing kimchi, to its list of Intangible Cultural Heritage.",
        "Tea was first cultivated and drunk in China and later travelled to Japan and Korea, where it developed rituals and aesthetics of its own."
      ],
      inspiration: "Seasonality, fermentation, rice, seafood, tea and the precision of the knife.",
      interpretation: "Most courses draw on one tradition at a time instead of blending all three into one style. The plating is restrained, so the ingredient and its season stay at the centre.",
      atmosphere: "Natural wood and stone, handmade ceramics, paper textures and calm, even light.",
      images: {
        cover:       { id: "photo-1610238115511-81be15284155", alt: "A wooden covered walkway in a Japanese garden in autumn" },
        atmosphere:  { id: "photo-1672599871583-c7fa8c5bcc8a", alt: "An open window looking onto a quiet garden" },
        ingredients: { id: "photo-1608719509659-2741cdefd746", alt: "White ceramic bowls on a black table" }
      },
      courses: [
        { name: "A Taste of the East", desc: "Crispy rice bite, sesame, avocado and soy glaze.",
          allergens: [{ a: "soy" }, { a: "sesame" }, { a: "gluten", if: "if a wheat-based soy sauce is used" }],
          photo: { id: "assets/images/dishes/a-taste-of-the-east.webp", alt: "Crisp rice squares topped with green avocado cream, glossy pearls and cress" } },
        { name: "The Japanese Garden", desc: "Seared tuna, cucumber, wakame, citrus and sesame dressing.",
          allergens: [{ a: "fish" }, { a: "sesame" }],
          photo: { id: "photo-1786520403836-bbb95ed8904f", alt: "Slices of seared tuna with herbs on a scalloped plate" } },
        { name: "The Art of Fermentation", desc: "Silken tofu, Korean-inspired fermented vegetable relish and mushroom broth.",
          allergens: [{ a: "soy" }, { a: "sesame", if: "if sesame is included in the relish" }],
          photo: { id: "photo-1540162621994-4b096ef8523b", alt: "Kimchi in a bowl" } },
        { name: "Three Culinary Traditions", desc: "Miso-glazed black cod, ginger rice, seasonal vegetables and soy reduction.",
          allergens: [{ a: "fish" }, { a: "soy" }, { a: "gluten", if: "if a wheat-based soy sauce is used" }],
          photo: { id: "photo-1767429013002-69b35cb45395", alt: "A fish dish with a light sauce and bok choy" } },
        { name: "Sakura", desc: "Cherry blossom-inspired sorbet, yuzu and citrus.",
          allergens: [],
          photo: { id: "assets/images/dishes/sakura.webp", alt: "Pink raspberry meringue sticks over vanilla cream, with a dark berry sorbet and dried berries" } },
        { name: "The Eastern Harmony", desc: "Matcha mousse, black sesame crumble, white chocolate and rice crisp.",
          allergens: [{ a: "milk" }, { a: "sesame" }, { a: "soy", if: "if soy lecithin is present" }],
          photo: { id: "photo-1769655102909-e8dfef0835c0", alt: "A layered dessert with green matcha cream" } }
      ]
    },

    {
      n: 5, numeral: "V",
      era: "The Birth of Modern Gastronomy",
      title: "The Art of Cuisine",
      focus: "The Renaissance, France and the Mediterranean",
      period: "c. 1400 to 1950",
      months: [8, 9],
      accent: "#A6A464",
      featured: 3,
      description: [
        "Explore the transformation of gastronomy into a refined culinary art.",
        "From Renaissance creativity and Mediterranean ingredients to classical French cuisine and the birth of restaurant culture, this chapter celebrates the evolution of modern gastronomy."
      ],
      history: [
        "Tomatoes reached Europe from the Americas in the sixteenth century and, over the following centuries, became central to Mediterranean cooking.",
        "In 1651 François Pierre de La Varenne published Le Cuisinier françois, a book that helped move French cooking away from heavy medieval spicing towards sauces and the natural flavour of ingredients.",
        "Restaurants in the modern sense took shape in Paris in the second half of the eighteenth century, serving individual dishes from a menu at separate tables.",
        "Auguste Escoffier (1846–1935) organised professional kitchens into the brigade system and set down classical French cuisine in Le Guide culinaire, first published in 1903."
      ],
      inspiration: "Classical sauces, pastry, Mediterranean produce and the still life in art.",
      interpretation: "Each plate is composed like a still life. We work from the classical repertoire of consommé, beurre blanc, bordelaise-style sauces and entremets, with lighter textures and Mediterranean produce.",
      atmosphere: "White linen, fine porcelain and silver, classical paintings and Mediterranean colour.",
      images: {
        cover:       { id: "photo-1745237826674-1fb299b72913", alt: "Visitors admiring paintings and sculptures in a grand gallery" },
        atmosphere:  { id: "photo-1672081471513-1a5abc525ab8", alt: "A table set for a formal dinner with silverware" },
        ingredients: { id: "photo-1605880319800-4f524f05436c", alt: "Sliced tomato and fresh green vegetables" }
      },
      courses: [
        { name: "The Renaissance Palette", desc: "Tomato consommé gel, basil oil and Parmesan crisp.",
          allergens: [{ a: "milk" }] },
        { name: "Mediterranean Composition", desc: "Heirloom tomatoes, burrata, basil, aged balsamic and olive oil.",
          allergens: [{ a: "milk" }, { a: "sulphites", if: "if the balsamic vinegar contains sulphites" }],
          photo: { id: "assets/images/dishes/mediterranean-composition.webp", alt: "Burrata with red and yellow tomatoes, basil, herbs and balsamic" } },
        { name: "The Classical Kitchen", desc: "Ricotta and herb ravioli with beurre blanc.",
          allergens: [{ a: "gluten" }, { a: "milk" }, { a: "eggs", if: "if egg pasta is used" }],
          photo: { id: "assets/images/dishes/the-classical-kitchen.webp", alt: "Ravioli in a pale butter sauce with leek, mushrooms, dill and small flowers" } },
        { name: "Escoffier's Inspiration", desc: "Pan-seared beef tenderloin, bordelaise-inspired sauce, potato fondant and seasonal vegetables.",
          allergens: [{ a: "milk", if: "if butter is used" }, { a: "sulphites", if: "if the sauce is made with wine" }],
          photo: { id: "photo-1755811248299-7a6867dc163d", alt: "A seared steak with vegetables and rosemary" } },
        { name: "The Citrus Interlude", desc: "Lemon and bergamot sorbet with mint.",
          allergens: [],
          photo: { id: "assets/images/dishes/the-citrus-interlude.webp", alt: "Two quenelles of yellow sorbet with passion fruit, edible flowers and gold leaf in a white glass" } },
        { name: "The Art of Pâtisserie", desc: "French entremets with vanilla mousse, raspberry insert, almond sponge and a glossy chocolate finish.",
          allergens: [{ a: "milk" }, { a: "eggs" }, { a: "gluten" }, { a: "nuts" }],
          photo: { id: "assets/images/dishes/the-art-of-patisserie.webp", alt: "A cut entremets showing a berry insert, sponge and crisp base, topped with peach and thyme" } }
      ]
    },

    {
      n: 6, numeral: "VI",
      era: "The Future of Food",
      title: "Beyond Tomorrow",
      focus: "Innovation, technology and sustainability",
      period: "Today and tomorrow",
      months: [10, 11],
      accent: "#AEB6BA",
      featured: 2,
      description: [
        "What will gastronomy look like in the future?",
        "Explore how science, technology, sustainability, new ingredients and innovative techniques may change the way we produce, prepare and experience food. This chapter imagines the possibilities of tomorrow while staying connected to nature and responsible food practices."
      ],
      history: [
        "Food production accounts for a significant share of global greenhouse-gas emissions. This has made plant-based protein, fermentation and the reduction of food waste central topics in food research.",
        "Modernist techniques such as spherification, popularised in fine dining in the early 2000s, showed that texture itself can be designed.",
        "Cultivated meat is regulated differently from country to country. This chapter's menu is plant-based and does not include cultivated or experimental meat products."
      ],
      inspiration: "Plant-based cooking, fermentation, zero-waste thinking and modern technique.",
      interpretation: "This chapter imagines tomorrow using techniques a professional kitchen can use today. The menu is plant-based, and the protein in the main course is named clearly so that guests always know what they are eating.",
      atmosphere: "Clean architecture, glass, sustainable materials, sculptural plating and soft contemporary light.",
      images: {
        cover:       { id: "photo-1769658860769-276993f75149", alt: "Modern concrete architecture against a clear sky" },
        atmosphere:  { id: "photo-1758701958014-32f05d1a660a", alt: "Young green sprouts growing in containers against a black background" },
        ingredients: { id: "photo-1768860371058-b782291437e2", alt: "Fresh microgreens with purple leaves, close up" }
      },
      courses: [
        { name: "The First Innovation", desc: "Transparent tomato sphere, basil essence and olive oil.",
          allergens: [],
          photo: { id: "assets/images/dishes/the-first-innovation.webp", alt: "A red tomato sphere with borage flowers in a pool of green herb oil" } },
        { name: "Reimagining Nature", desc: "Plant-based tartare, beetroot, fermented mushrooms and smoked vegetable cream.",
          allergens: [],
          photo: { id: "assets/images/dishes/reimagining-nature.webp", alt: "Diced beetroot tartare with walnuts, dill and cress on a white cream" } },
        { name: "Texture Laboratory", desc: "Carrot and ginger velouté, crispy quinoa, herb oil and vegetable foam.",
          allergens: [],
          photo: { id: "assets/images/dishes/texture-laboratory.webp", alt: "Orange velouté, green herb oil and white foam with diced vegetables and flowers" } },
        { name: "Future of Protein", desc: "A clearly identified plant-based protein, roasted seasonal vegetables, fermented grain purée and a new sauce.",
          allergens: [{ a: "soy", if: "depending on the plant-based protein selected" }, { a: "gluten", if: "depending on the plant-based protein selected" }],
          photo: { id: "assets/images/dishes/future-of-protein.webp", alt: "Roasted carrots, beetroot, sprouts and potato on a smooth purée with a crisp and herbs" } },
        { name: "Liquid Atmosphere", desc: "Yuzu and green apple granita with an aromatic herbal mist.",
          allergens: [],
          photo: { id: "assets/images/dishes/liquid-atmosphere.webp", alt: "A glossy green apple-shaped dome on a nut crumble with small flowers" } },
        { name: "Tomorrow's Sweetness", desc: "Chocolate, aquafaba mousse, fermented raspberry and a crisp plant-based element.",
          allergens: [{ a: "soy", if: "if soy lecithin is present" }, { a: "milk", if: "if dairy chocolate is used" }],
          photo: { id: "photo-1607688719755-7a7d78d26ca9", alt: "Chocolate being poured over a chocolate dessert" } }
      ]
    }
  ],

  /* ------------------------------------------------------------------
     The film: the promotional video, hosted on YouTube. It plays on the
     page when the site is served over the web (GitHub Pages); opened as
     a local file, the button opens it on YouTube instead.
     ------------------------------------------------------------------ */
  film: {
    youtubeId: "OE03jLAyzwE",
    url: "https://youtu.be/OE03jLAyzwE",
    label: "The film",
    title: "Six chapters in one minute",
    text: "A one-minute journey from the first harvest to the future of food, with every chapter on the table.",
    length: "1:05",
    poster: { id: "assets/images/film-poster.webp", alt: "Roasted beetroot and blue cheese with pear, by candlelight" }
  },

  /* ------------------------------------------------------------------
     Our mark: what each part of the logo stands for. The last part is
     completed on the page with the chapter being served today.
     ------------------------------------------------------------------ */
  mark: {
    label: "Our mark",
    title: "A plate, a clock and a spoon",
    lead: "Our sign is read like a dial. Each part of it stands for something we do.",
    parts: [
      { key: "plate", title: "The plate",
        text: "Seen from above, the circle is a plate with a gilded rim. Every story we tell ends at the table, so the table is where we keep our time." },
      { key: "chapters", title: "Six marks on the rim",
        text: "They divide the year into the six chapters of the journey, from The Origins to Beyond Tomorrow. Each chapter is served for two months." },
      { key: "spoon", title: "A spoon for a hand",
        text: "People ate with spoons long before the fork reached the table, and every era on our menu knew them. Our hand does not tell the hour: it points to the dish of the season." },
      { key: "centre", title: "The centre",
        text: "The point the hand turns on is the present: our kitchen in Konyaaltı, where research into the past becomes a dish for today." },
      { key: "today", title: "Where it points",
        text: "On the printed logo the spoon rests in Chapter I, where the journey begins. On this website it moves with the calendar, so the logo always shows the chapter being served." }
    ]
  },

  /* ------------------------------------------------------------------ */
  values: [
    ["History and cultural heritage", "Every menu begins with research into how people cooked and ate."],
    ["Creativity and artistic expression", "Plates are composed with the care of a gallery hang."],
    ["Innovation and experimentation", "Modern technique serves flavour, never the other way round."],
    ["Authenticity and respect for tradition", "We are clear about where history ends and our interpretation begins."],
    ["Excellence and attention to detail", "From the first welcome to the last stamp in your pass."],
    ["Sustainability and responsible sourcing", "Seasonal produce, careful suppliers and little waste."],
    ["Memorable guest experiences", "An evening you will want to continue, chapter after chapter."]
  ],

  highlights: [
    ["Six-course tasting menu", "From amuse-bouche to dessert, in the order the chapter tells its story."],
    ["About 2–2.5 hours", "An unhurried evening, paced by the kitchen and by you."],
    ["Historical storytelling", "Each course arrives with a short story of where it comes from."],
    ["Contemporary author cuisine", "Original recipes inspired by history, not copies of it."],
    ["Personalised service", "Allergies, occasions and preferences are noted before you arrive."],
    ["Time Traveler Pass", "A collectible passport that records every chapter you visit."]
  ],

  steps: [
    ["Arrival", "0:00", "The reception team welcomes you and introduces the chapter now being served."],
    ["The Time Traveler Pass", "0:05", "You receive your personal passport, or bring the one you already have."],
    ["Introduction to the chapter", "0:15", "Your host sets the scene: the period, its ingredients and what the kitchen has made of them."],
    ["The six-course journey", "0:25", "Each course is presented with a short story about its inspiration, ingredients, techniques and history."],
    ["The final chapter", "1:55", "Dessert brings the journey to its close."],
    ["Collecting the stamp", "2:10", "The chapter's stamp is pressed into your pass."],
    ["Farewell", "2:20", "You leave with the evening's menu card and an invitation to the next chapter."]
  ],

  // Photograph shown beside each step of the evening (keys of `images`).
  stepImages: ["exterior", "interior", "sommelier", "hero", "intro", "pour", "location"],

  policy: [
    ["Requests are not bookings", "A reservation is confirmed only after our team has checked availability and contacted you."],
    ["Cancellations", "Please cancel at least 48 hours before your visit. Later cancellations may be charged."],
    ["Arrival", "Tables are held for 15 minutes after the reserved time."],
    ["Dietary requirements", "Tell us at least 48 hours ahead so the kitchen can prepare alternatives."],
    ["Larger groups", "Our tables seat up to four guests. For five or more, please write to us and we will arrange the private dining room."]
  ],

  future: [
    "Gift cards", "Private dining requests", "Special event bookings", "Corporate dining",
    "Seasonal gastronomic events", "Guest reviews", "Newsletter", "Digital Time Traveler Pass",
    "Loyalty programme", "Turkish-language version"
  ],

  /* ------------------------------------------------------------------ */
  gallery: [
    { cat: "Exterior",          id: "photo-1748063578185-3d68121b11ff", alt: "A modern building glowing with warm light at dusk" },
    { cat: "Exterior",          id: "photo-1676389608621-802649bd5f87", alt: "Antalya and the Taurus Mountains" },
    { cat: "Exterior",          id: "photo-1749972578229-d1f80dc0992b", alt: "Palm trees along a seaside walkway at sunset" },
    { cat: "Interior",          id: "photo-1774989423979-6a7bf5add3f0", alt: "An elegant dining room with warm lighting" },
    { cat: "Interior",          id: "photo-1744776411221-72b8bb5665e6", alt: "A restaurant interior with decorative lighting" },
    { cat: "Interior",          id: "photo-1776993298427-743301e493e3", alt: "A modern dining room with plush seating" },
    { cat: "Dining room",       id: "photo-1744776411222-c8103b0d8b51", alt: "Tables set and ready for service" },
    { cat: "Dining room",       id: "photo-1744776411221-c3b8132d6715", alt: "A restaurant table set for dining" },
    { cat: "Dining room",       id: "photo-1744776411221-678b610cb900", alt: "A table set beside a window" },
    { cat: "Table settings",    id: "photo-1637534371564-458a3a29972f", alt: "A long table set with candles and place settings" },
    { cat: "Table settings",    id: "photo-1649446326441-8f7d9405775c", alt: "A dining table with place settings and candles" },
    { cat: "Table settings",    id: "photo-1695641738244-25e5355e9a42", alt: "Candles on a set table, close up" },
    { cat: "Food presentation", id: "photo-1750943031775-f18a5dba24c3", alt: "A fine-dining dish with wine in dim light" },
    { cat: "Food presentation", id: "photo-1663530761401-15eefb544889", alt: "A chef pouring sauce over a plated dish" },
    { cat: "Food presentation", id: "photo-1775497950071-965cf9e20b2f", alt: "A small dish garnished with fresh greens" },
    { cat: "Food presentation", id: "photo-1786520403836-bbb95ed8904f", alt: "Seared tuna with herbs on a scalloped plate" },
    { cat: "Food presentation", id: "photo-1778448563279-e7b39093933c", alt: "Baklava with chopped pistachios" },
    { cat: "Guest experience",  id: "photo-1737904942495-8612f6b923a6", alt: "Wine being poured at the table" },
    { cat: "Guest experience",  id: "photo-1737904942594-4f1317473c31", alt: "Guests raising their glasses" },
    { cat: "Guest experience",  id: "photo-1761095596627-a9ec41ed313b", alt: "A sommelier presenting a bottle" },
    { cat: "Kitchen and ingredients", id: "photo-1775497950035-38677f62bb3e", alt: "A chef garnishing a dish with fresh herbs" },
    { cat: "Kitchen and ingredients", id: "photo-1506851141243-46bb87f2576c", alt: "A fig on a wooden surface" },
    { cat: "Kitchen and ingredients", id: "photo-1784382265423-d5b445f04405", alt: "Rows of colourful spices in bowls" },
    { cat: "Kitchen and ingredients", id: "photo-1654648742474-7f22ca616d0b", alt: "Pomegranate seeds, close up" }
  ]
};
