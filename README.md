# 529 Wellington — website & table reservation system

A full website for the "529 Wellington" steakhouse (Winnipeg) with a
backend for online table reservations. Fully responsive, English-language,
built for Canadian guests.

## Project layout

```
529-wellington/
├── server.js              ← Express server: serves the site + REST API
├── package.json
├── data/
│   └── reservations.json  ← reservation storage (JSON file, auto-created)
└── public/
    ├── index.html
    ├── css/style.css
    └── js/main.js
```

## Running it

Requires Node.js 18+.

```bash
cd 529-wellington
npm install
npm start
```

The site will be available at **http://localhost:3000**.

Change the port with the `PORT` environment variable:
```bash
PORT=8080 npm start
```

## How the reservation flow works

1. The guest picks a date on the site → the frontend calls
   `GET /api/availability?date=YYYY-MM-DD&guests=N` and gets back available
   30-minute slots, based on the restaurant's real opening hours per day
   of the week.
2. On submit, the frontend sends `POST /api/reservations` with the guest's
   details. The server re-checks capacity (protecting against two requests
   racing for the same slot), saves the reservation to
   `data/reservations.json`, and returns a confirmation code like
   `529-A1B2C3`.
3. A reservation can be cancelled via
   `POST /api/reservations/:confirmationCode/cancel` with the phone number
   used at booking (wire this up to a "My Reservation" page if you need one).

### Capacity rules (tune these in `server.js`)

- `HOURS` — opening hours by day of week.
- `SLOT_STEP_MIN` — interval between bookable slots (30 min by default).
- `LAST_SEATING_BUFFER_MIN` — how long before close the last seating is.
- `MAX_GUESTS_PER_SLOT` — total guests that can be seated in one slot (a
  simple capacity model — swap in a real table map if you need it to be
  more precise).
- `MAX_PARTY_SIZE` — largest party the online form accepts (larger groups
  are asked to call).

## Staff / admin access

A simple protected route for viewing and managing reservations:

```bash
# List all reservations
curl -H "x-admin-key: 529admin" http://localhost:3000/api/admin/reservations

# List reservations for a specific date
curl -H "x-admin-key: 529admin" "http://localhost:3000/api/admin/reservations?date=2026-07-10"

# Update a reservation's status (confirmed / cancelled / seated / no-show)
curl -X PATCH -H "x-admin-key: 529admin" -H "Content-Type: application/json" \
  -d '{"status":"seated"}' \
  http://localhost:3000/api/admin/reservations/<ID>
```

**Important:** change `ADMIN_KEY` (currently `529admin`) before going live:

```bash
ADMIN_KEY=your-secret-key npm start
```

## Content sources

All factual details — address, phone, hours, the Ashdown House history,
awards, and the Menu / Wine List sections — were pulled from the official
529wellington.ca website and its published PDF menus (July 2026). Please
confirm current pricing, hours, and menu items with the restaurant before
using this content publicly, as they can change.

The steak graphic in the Tour de Beef section is an original SVG
illustration, not a licensed photograph (I can't embed copyrighted stock
photography into a deliverable). To swap in a real photo, add an image to
`public/img/` and replace the `.steak-photo` SVG markup in `index.html`
with an `<img>` tag, or set a `background-image` on `.steak-photo` in
`style.css`.

## What to harden before a real launch

- Replace the JSON-file storage with a real database (Postgres/MySQL/
  SQLite) — the API shape can stay the same.
- Add email/SMS confirmations (e.g. via SendGrid/Twilio).
- Build a proper staff-facing admin dashboard (today it's API-only).
- Replace the illustrated gallery tiles and steak graphic with real
  photography.
- Set up HTTPS and real authentication for the admin routes (the current
  static key is fine for an internal/VPN demo only).
- Double check menu items, prices, and hours against the restaurant before
  publishing — these change over time.

## Design

- Fonts: **Fraunces** (headings), **Inter** (body copy), **JetBrains Mono**
  (data — prices, hours, labels).
- Signature mark: a brass "529" seal with an orbiting inscription, reused
  across the nav, hero, and footer.
- Interactive "Tour de Beef" configurator — choose a cut, doneness (with a
  live-updating steak illustration), and side, echoing the restaurant's
  real tableside ritual.
- Fully responsive: tested breakpoints at ~1440px, ~1024px, ~768px, ~480px,
  and ~360px, with touch-friendly tap targets on mobile.
