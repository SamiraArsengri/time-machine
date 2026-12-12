# TIME MACHINE — Service Management

HTML program for managing the service area of **TIME MACHINE — The Gastronomic Journey**, a fine-dining restaurant concept in Konyaaltı, Antalya. It is the staff-side companion to the restaurant website.

> University restaurant concept project. Staff names, bookings and earlier days of history are demo data.

## Open it

Open `index.html` in any modern browser, or use the GitHub Pages link for this repository (shown under **About** on the repository page). It is one self-contained file (fonts embedded) and works offline. Data is saved in the browser's `localStorage`, so changes survive a reload on the same device. **Reset demo data** in the sidebar starts the demo service again.

## What it covers

| Area | What staff can do |
|---|---|
| **Floor plan** | Live plan of the 20 tables (10 for two, 10 for four, 60 seats). Each table shows its state: free, reserved, seated, bill requested or being reset, with minutes at the table. Select a table to seat walk-in guests or a booking, choose the waiter, follow the courses and close the bill. |
| **Taking orders** | Seating adds the six-course tasting menu for every guest. Add beverage or non-alcoholic pairings and drinks, remove items not yet sent, and send new items to the kitchen and bar. Running total per table. |
| **Course pacing** | Serve the six courses of the current chapter one by one. A table is flagged when no course has been served for 25 minutes. |
| **Service board** | Every seated table with waiter, seating time, course progress and time since the last course; drinks waiting to be served; bills waiting; tables being reset. |
| **Reservations** | Day-by-day bookings: add and edit, assign tables (tables already booked within 2.5 hours are blocked), seat on arrival, mark no-shows, cancel and restore. |
| **Staff** | Service team with roles, on-shift switch, table sections, tables and guests served today, sales and average turn time. Warns when a table has no waiter on shift. |
| **Statistics** | Table turns, turnover rate (turns per table), average turn time, tables and seats in use, guests, revenue and average spend per guest. Charts: parties per table today, turnover rate and turn time over the last 7 days, sales by waiter. Each chart has a table view. |

The active chapter and its six course names follow the calendar, as on the website (January–February = Chapter I … November–December = Chapter VI).

## Table states

| State | Meaning |
|---|---|
| Free | Ready for guests (outlined) |
| Reserved | A booking for today is assigned to the table |
| Seated | Guests at the table |
| Bill requested | Waiting for payment |
| Being reset | Cleared after payment, to be prepared again |

Each state has its own colour and a text label; the colours were checked for colour-vision deficiency on the dark background.

## Project structure

```
├── index.html             Built program (open or deploy this)
├── build.mjs              Rebuilds index.html from src/ (node build.mjs)
├── src/
│   ├── data.js            Tables and layout, menu catalogue and prices, chapters, roles, demo staff
│   ├── app.js             State, demo data, views and actions
│   ├── styles.css         Interface styles
│   └── index.template.html
├── assets/                EB Garamond and Jost (SIL Open Font License), logo mark
└── website/               The restaurant website (see below)
```

Edit files in `src/`, then run `node build.mjs`.

## The restaurant website

The public website of TIME MACHINE is in `website/`. Open `website/index.html` in a browser, or add `website/` to the GitHub Pages link. It is also one self-contained file; its sources and its own README are in the same folder.

The promotional film (1:05) is on YouTube: https://youtu.be/OE03jLAyzwE. The website embeds it; it plays on the page when the site is opened from GitHub Pages.

## Prototype limits

- Data is stored in one browser only. A real deployment would replace `load()` and `save()` in `src/app.js` with calls to a shared database so every device sees the same floor.
- Payments are recorded, not processed.
- Drink prices and the non-alcoholic pairing price are project assumptions; the tasting menu (3,900 TRY) and beverage pairing (1,400 TRY) follow the restaurant concept.
- Website reservation requests are not connected; the host enters bookings here.

## Data model

Stored under the `localStorage` key `timeMachine.service.v1`:

- `sessions`: one per party at a table, with guests, waiter, seating and closing time, served-course times, order items and payment method
- `reservations`: name, phone, guests, date, time, table, status (booked, seated, no-show, cancelled) and notes
- `staff`: name, role, on-shift flag and table section
- `cleaning`: tables being reset
- `history`: daily totals (turns, guests, revenue, average turn time) for the statistics
