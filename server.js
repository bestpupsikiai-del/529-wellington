/**
 * 529 Wellington — server
 * Serves the static site and exposes a REST API for table reservations.
 *
 * Storage: a simple JSON file (data/reservations.json).
 * For production, swap this for a real database (Postgres/SQLite) —
 * the API surface (routes and response shapes) can stay the same.
 */

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "reservations.json");
const ADMIN_KEY = process.env.ADMIN_KEY || "529admin"; // change this via env var in production

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------- Storage helpers ----------

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify({ reservations: [] }, null, 2));
  }
}

function readData() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    return { reservations: [] };
  }
}

// A simple write queue so concurrent requests don't clobber each other
let writeQueue = Promise.resolve();
function writeData(data) {
  writeQueue = writeQueue.then(
    () =>
      new Promise((resolve, reject) => {
        fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), (err) => {
          if (err) reject(err);
          else resolve();
        });
      })
  );
  return writeQueue;
}

// ---------- Restaurant business rules ----------

// Opening hours by day of week (0 = Sunday ... 6 = Saturday)
// Based on 529 Wellington's official reservation hours.
const HOURS = {
  0: [{ open: "16:30", close: "21:00" }], // Sunday
  1: [{ open: "11:00", close: "22:00" }], // Monday
  2: [{ open: "11:00", close: "22:00" }],
  3: [{ open: "11:00", close: "22:00" }],
  4: [{ open: "11:00", close: "22:00" }],
  5: [{ open: "11:00", close: "23:00" }], // Friday
  6: [{ open: "16:00", close: "23:00" }], // Saturday
};

const SLOT_STEP_MIN = 30; // interval between bookable slots
const LAST_SEATING_BUFFER_MIN = 60; // last seating one hour before close
const MAX_GUESTS_PER_SLOT = 60; // total guests that can be seated per slot
const MAX_PARTY_SIZE = 12; // larger groups are asked to call directly

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
function toHHMM(mins) {
  const h = Math.floor(mins / 60)
    .toString()
    .padStart(2, "0");
  const m = (mins % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function getSlotsForDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  if (isNaN(d.getTime())) return [];
  const windows = HOURS[d.getDay()] || [];
  const slots = [];
  for (const w of windows) {
    const openMin = toMinutes(w.open);
    const closeMin = toMinutes(w.close) - LAST_SEATING_BUFFER_MIN;
    for (let t = openMin; t <= closeMin; t += SLOT_STEP_MIN) {
      slots.push(toHHMM(t));
    }
  }
  return slots;
}

function isRestaurantOpen(dateStr) {
  return getSlotsForDate(dateStr).length > 0;
}

// ---------- Validation ----------

function validateReservationInput(body) {
  const errors = [];
  const { name, phone, email, date, time, guests } = body;

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    errors.push("Please enter a name for the reservation.");
  }
  if (!phone || typeof phone !== "string" || phone.replace(/\D/g, "").length < 7) {
    errors.push("Please enter a valid phone number.");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("That email address doesn't look right.");
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push("Please provide a date in YYYY-MM-DD format.");
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const requested = new Date(date + "T00:00:00");
    if (requested < today) {
      errors.push("The date can't be in the past.");
    }
    if (!isRestaurantOpen(date)) {
      errors.push("The restaurant is closed on the selected day.");
    }
  }
  if (!time || !/^\d{2}:\d{2}$/.test(time)) {
    errors.push("Please choose a time.");
  } else if (date && isRestaurantOpen(date)) {
    const slots = getSlotsForDate(date);
    if (!slots.includes(time)) {
      errors.push("That time isn't available for booking.");
    }
  }
  const guestsNum = Number(guests);
  if (!guestsNum || guestsNum < 1 || guestsNum > MAX_PARTY_SIZE) {
    errors.push(
      `Party size must be between 1 and ${MAX_PARTY_SIZE} guests. For larger groups, please call us directly.`
    );
  }
  return errors;
}

// ---------- API ----------

// Available slots for a given date
app.get("/api/availability", (req, res) => {
  const { date, guests } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    return res.status(400).json({ error: "The date parameter is required, format YYYY-MM-DD." });
  }
  const guestsNum = Number(guests) || 2;
  const allSlots = getSlotsForDate(date);
  if (allSlots.length === 0) {
    return res.json({ date, open: false, slots: [] });
  }

  const data = readData();
  const bookingsForDate = data.reservations.filter(
    (r) => r.date === date && r.status !== "cancelled"
  );

  const slots = allSlots.map((time) => {
    const bookedGuests = bookingsForDate
      .filter((r) => r.time === time)
      .reduce((sum, r) => sum + Number(r.guests), 0);
    const remaining = MAX_GUESTS_PER_SLOT - bookedGuests;
    return {
      time,
      available: remaining >= guestsNum,
      remaining: Math.max(remaining, 0),
    };
  });

  res.json({ date, open: true, slots });
});

// Create a reservation
app.post("/api/reservations", async (req, res) => {
  const errors = validateReservationInput(req.body);
  if (errors.length) {
    return res.status(400).json({ errors });
  }

  const { name, phone, email, date, time, guests, occasion, notes, seating } = req.body;
  const guestsNum = Number(guests);

  const data = readData();

  // Re-check capacity right before writing (protects against a request race)
  const bookedGuests = data.reservations
    .filter((r) => r.date === date && r.time === time && r.status !== "cancelled")
    .reduce((sum, r) => sum + Number(r.guests), 0);

  if (bookedGuests + guestsNum > MAX_GUESTS_PER_SLOT) {
    return res.status(409).json({
      errors: [
        "Sorry, that time is fully booked. Please choose another time.",
      ],
    });
  }

  const reservation = {
    id: crypto.randomUUID(),
    confirmationCode: "529-" + crypto.randomBytes(3).toString("hex").toUpperCase(),
    name: name.trim(),
    phone: phone.trim(),
    email: (email || "").trim(),
    date,
    time,
    guests: guestsNum,
    occasion: occasion || "",
    seating: seating === "terrace" ? "terrace" : "dining-room",
    notes: (notes || "").trim(),
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  data.reservations.push(reservation);
  await writeData(data);

  res.status(201).json({ reservation });
});

// Cancel a reservation (by confirmation code + phone — no admin key needed)
app.post("/api/reservations/:confirmationCode/cancel", async (req, res) => {
  const { confirmationCode } = req.params;
  const { phone } = req.body;
  const data = readData();
  const reservation = data.reservations.find(
    (r) => r.confirmationCode === confirmationCode
  );
  if (!reservation) {
    return res.status(404).json({ error: "Reservation not found." });
  }
  if (!phone || reservation.phone.replace(/\D/g, "") !== String(phone).replace(/\D/g, "")) {
    return res.status(403).json({ error: "That phone number doesn't match this reservation." });
  }
  reservation.status = "cancelled";
  await writeData(data);
  res.json({ reservation });
});

// ---------- Admin routes (for restaurant staff) ----------

function requireAdmin(req, res, next) {
  const key = req.header("x-admin-key");
  if (key !== ADMIN_KEY) {
    return res.status(401).json({ error: "Invalid admin key." });
  }
  next();
}

app.get("/api/admin/reservations", requireAdmin, (req, res) => {
  const { date } = req.query;
  const data = readData();
  let list = data.reservations;
  if (date) list = list.filter((r) => r.date === date);
  list = [...list].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  res.json({ reservations: list });
});

app.patch("/api/admin/reservations/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const data = readData();
  const reservation = data.reservations.find((r) => r.id === id);
  if (!reservation) return res.status(404).json({ error: "Not found." });
  if (!["confirmed", "cancelled", "seated", "no-show"].includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }
  reservation.status = status;
  await writeData(data);
  res.json({ reservation });
});

// SPA fallback
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

ensureDataFile();
app.listen(PORT, () => {
  console.log(`529 Wellington — server running: http://localhost:${PORT}`);
});
