/* =====================================================================
   TIME MACHINE — Service Management
   Configuration: tables, menu catalogue, staff roles and demo staff.
   Live data (sessions, orders, reservations, staff shifts) is kept in
   the browser's localStorage by app.js and starts from demo data.
   ===================================================================== */

window.TMS = {
  storageKey: "timeMachine.service.v1",

  restaurant: {
    name: "TIME MACHINE",
    hours: "Tuesday to Sunday, 17:00–23:00",
    seatings: ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"],
    pacingMinutes: 25,      // flag a table when a course has not been served for this long
    currency: "TRY"
  },

  /* Floor plan: same layout as the website. 10 tables for two along the
     window wall, 8 tables for four in the main room, 2 in private dining.
     x and y are the table centre in a 1000 × 680 plan. */
  tables: [
    ...Array.from({ length: 10 }, (_, i) => ({ id: `T${i + 1}`, seats: 2, zone: "Window", x: 252 + i * 76, y: 604 })),
    { id: "T11", seats: 4, zone: "Main room", x: 330, y: 300 },
    { id: "T12", seats: 4, zone: "Main room", x: 500, y: 300 },
    { id: "T13", seats: 4, zone: "Main room", x: 670, y: 300 },
    { id: "T14", seats: 4, zone: "Main room", x: 840, y: 300 },
    { id: "T15", seats: 4, zone: "Main room", x: 330, y: 452 },
    { id: "T16", seats: 4, zone: "Main room", x: 500, y: 452 },
    { id: "T17", seats: 4, zone: "Main room", x: 670, y: 452 },
    { id: "T18", seats: 4, zone: "Main room", x: 840, y: 452 },
    { id: "T19", seats: 4, zone: "Private dining", x: 735, y: 128 },
    { id: "T20", seats: 4, zone: "Private dining", x: 895, y: 128 }
  ],

  /* The six chapters. The active one follows the calendar, as on the
     website (January–February = I … November–December = VI). */
  chapters: [
    { n: 1, numeral: "I",   title: "The Origins",        months: [0, 1],   courses: ["The First Harvest", "Gift of the Nile", "Bread of the Ancients", "The Roman Table", "Honey of the Gods", "Golden Civilisation"] },
    { n: 2, numeral: "II",  title: "The Medieval Feast", months: [2, 3],   courses: ["The Village Harvest", "The Forest Table", "The Merchant's Spice", "The Royal Feast", "Winter Orchard", "The King's Banquet"] },
    { n: 3, numeral: "III", title: "The Imperial Table", months: [4, 5],   courses: ["Palace Garden", "The Sultan's Garden", "The Silk Road Pilaf", "The Imperial Feast", "Rose of the Palace", "The Golden Palace"] },
    { n: 4, numeral: "IV",  title: "The Art of Balance", months: [6, 7],   courses: ["A Taste of the East", "The Japanese Garden", "The Art of Fermentation", "Three Culinary Traditions", "Sakura", "The Eastern Harmony"] },
    { n: 5, numeral: "V",   title: "The Art of Cuisine", months: [8, 9],   courses: ["The Renaissance Palette", "Mediterranean Composition", "The Classical Kitchen", "Escoffier's Inspiration", "The Citrus Interlude", "The Art of Pâtisserie"] },
    { n: 6, numeral: "VI",  title: "Beyond Tomorrow",    months: [10, 11], courses: ["The First Innovation", "Reimagining Nature", "Texture Laboratory", "Future of Protein", "Liquid Atmosphere", "Tomorrow's Sweetness"] }
  ],
  courseTypes: ["Amuse-bouche", "Starter", "Intermediate", "Main course", "Pre-dessert", "Dessert"],

  /* Menu catalogue. The tasting menu and pairing prices come from the
     restaurant concept; drink prices are project assumptions. */
  catalogue: [
    { id: "menu",     group: "Tasting menu", name: "Six-course tasting menu", price: 3900, perGuest: true, to: "kitchen" },
    { id: "pairing",  group: "Tasting menu", name: "Beverage pairing",        price: 1400, perGuest: true, to: "bar" },
    { id: "na-pair",  group: "Tasting menu", name: "Non-alcoholic pairing",   price: 900,  perGuest: true, to: "bar", assumed: true },
    { id: "water",    group: "Drinks", name: "Still or sparkling water, 75 cl", price: 180, to: "bar", assumed: true },
    { id: "wine",     group: "Drinks", name: "Wine by the glass",               price: 650, to: "bar", assumed: true },
    { id: "bottle",   group: "Drinks", name: "Bottle of house selection",       price: 2900, to: "bar", assumed: true },
    { id: "cocktail", group: "Drinks", name: "Signature cocktail",              price: 550, to: "bar", assumed: true },
    { id: "coffee",   group: "Drinks", name: "Turkish coffee",                  price: 220, to: "bar", assumed: true },
    { id: "tea",      group: "Drinks", name: "Tea selection",                   price: 200, to: "bar", assumed: true }
  ],

  roles: ["Maître d'", "Head waiter", "Waiter", "Sommelier", "Runner", "Host"],

  // Fictional demo team for the university project.
  staff: [
    { id: "s1", name: "Selin Kaya",    role: "Maître d'",   onShift: true,  section: [] },
    { id: "s2", name: "Mert Aydın",    role: "Head waiter", onShift: true,  section: ["T19", "T20"] },
    { id: "s3", name: "Elif Demir",    role: "Waiter",      onShift: true,  section: ["T1", "T2", "T3", "T4", "T5", "T11", "T15"] },
    { id: "s4", name: "Can Öztürk",    role: "Waiter",      onShift: true,  section: ["T6", "T7", "T8", "T9", "T10", "T12", "T16"] },
    { id: "s5", name: "Zeynep Arslan", role: "Waiter",      onShift: true,  section: ["T13", "T14", "T17", "T18"] },
    { id: "s6", name: "Deniz Yıldız",  role: "Sommelier",   onShift: true,  section: [] },
    { id: "s7", name: "Emre Şahin",    role: "Runner",      onShift: true,  section: [] },
    { id: "s8", name: "Ayla Koç",      role: "Host",        onShift: false, section: [] }
  ]
};
