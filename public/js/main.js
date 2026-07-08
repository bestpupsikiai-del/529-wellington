(() => {
  "use strict";

  const API_BASE = ""; // same origin as the static assets (the server serves both)

  /* ---------------------------------------------------------
     Preloader
  --------------------------------------------------------- */
  window.addEventListener("load", () => {
    const pre = document.getElementById("preloader");
    setTimeout(() => pre && pre.classList.add("is-hidden"), 350);
  });

  /* ---------------------------------------------------------
     Nav: background on scroll + mobile menu
  --------------------------------------------------------- */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");

  const onScrollNav = () => {
    if (window.scrollY > 40) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  };
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  burger?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      burger?.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------------------------------------------------------
     Reveal on scroll
  --------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  function observeReveals(root = document) {
    root.querySelectorAll(".reveal-up, .reveal-scale").forEach((el) => {
      if (!el.classList.contains("is-visible")) revealObserver.observe(el);
    });
  }
  observeReveals();

  /* ---------------------------------------------------------
     Hero: subtle cursor parallax (desktop only)
  --------------------------------------------------------- */
  const heroBg = document.getElementById("heroBg");
  const heroSeal = document.getElementById("heroSeal");
  const hero = document.querySelector(".hero");
  if (hero && window.matchMedia("(min-width: 900px)").matches) {
    hero.addEventListener("mousemove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      heroBg.style.transform = `translate(${x * -10}px, ${y * -6}px) scale(1.03)`;
      if (heroSeal) heroSeal.style.transform = `translate(${x * 8}px, ${y * 8}px)`;
    });
  }

  /* ---------------------------------------------------------
     Tour de Beef — interactive configurator
  --------------------------------------------------------- */
  const cutOptions = document.getElementById("cutOptions");
  const sideOptions = document.getElementById("sideOptions");
  const donenessRange = document.getElementById("donenessRange");
  const tdbSummary = document.getElementById("tdbSummary");
  const steakImage = document.getElementById("steakImage");

  const CUT_NAMES = {
    ribeye: "ribeye",
    strip: "New York strip",
    filet: "filet mignon",
    tomahawk: "tomahawk",
  };
  const SIDE_NAMES = {
    potato: "Twice-Baked Potato",
    mushroom: "Wild Mushrooms",
    bearnaise: "Béarnaise Sauce",
    foiegras: "Seared Foie Gras",
  };

  // Doneness progression. Each slider step swaps the real ribeye photo.
  const DONENESS = [
    { label: "Rare", image: "img/steaks/ribeye-rare.png" },
    { label: "Medium Rare", image: "img/steaks/ribeye-medium-rare.png" },
    { label: "Medium", image: "img/steaks/ribeye-medium.png" },
    { label: "Medium Well", image: "img/steaks/ribeye-medium-well.png" },
    { label: "Well Done", image: "img/steaks/ribeye-well-done.png" },
  ];

  DONENESS.forEach((d) => {
    const img = new Image();
    img.src = d.image;
  });

  let tdbState = { cut: "ribeye", doneness: 2, sides: ["potato"] };

  function updateSteakVisual() {
    const d = DONENESS[tdbState.doneness];

    if (steakImage) {
      steakImage.src = d.image;
      steakImage.alt = `${capitalize(CUT_NAMES[tdbState.cut])} steak cooked ${d.label.toLowerCase()} on a white plate`;
    }

    if (tdbSummary) {
      const sideText = tdbState.sides.length
        ? "with " + tdbState.sides.map((s) => SIDE_NAMES[s]).join(" and ")
        : "";
      tdbSummary.textContent = `${capitalize(CUT_NAMES[tdbState.cut])}, ${d.label.toLowerCase()} ${sideText}.`;
    }
  }
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  cutOptions?.addEventListener("click", (e) => {
    const btn = e.target.closest(".tdb__chip");
    if (!btn) return;
    cutOptions.querySelectorAll(".tdb__chip").forEach((c) => c.classList.remove("is-active"));
    btn.classList.add("is-active");
    tdbState.cut = btn.dataset.cut;
    updateSteakVisual();
  });

  sideOptions?.addEventListener("click", (e) => {
    const btn = e.target.closest(".tdb__chip");
    if (!btn) return;
    const side = btn.dataset.side;
    btn.classList.toggle("is-active");
    if (tdbState.sides.includes(side)) {
      tdbState.sides = tdbState.sides.filter((s) => s !== side);
    } else {
      tdbState.sides.push(side);
    }
    updateSteakVisual();
  });

  donenessRange?.addEventListener("input", (e) => {
    tdbState.doneness = Number(e.target.value);
    updateSteakVisual();
  });

  updateSteakVisual();

  /* ---------------------------------------------------------
     Menu data — from the official 529 Wellington menu
     (Lunch / Dinner / Dessert / Caviar), prices in CAD
  --------------------------------------------------------- */
  const MENU_DATA = {
    lunch: [
      {
        title: "Soups & Starters",
        items: [
          ["French Onion Soup with Port", 16],
          ["Soup of the Day", "MP"],
          ["Smoked Salmon, Chef's Condiments", 29],
          ["Chicken Liver Pâté, Cornichons, Toast Points", 18],
          ["529 Long Dry Ribs", 25],
          ["Garlic Cheese Bread", 17],
          ["Giant Shrimp Cocktail (2)", 26],
          ["Mini Yorkshires Stuffed with Prime Rib, Au Jus", 24],
          ["Beef Carpaccio, Shaved Parmigiano, Fried Capers", 27],
          ["Tuna Tartare, Sesame Vinaigrette, Wasabi Mayo", 25],
          ["Chef's Selection Oysters on the Half Shell", "$4.85 / each"],
          ["Smoked Manitoba Goldeye, Spicy Cocktail Sauce", 29],
          ["529 Onion Ring Tower", 22],
        ],
      },
      {
        title: "Salads to Start",
        items: [
          ["Beefsteak Tomato Salad", 12],
          ["Spinach Salad, Candied Walnuts, Gorgonzola", 12],
          ["Classic Caesar Salad", 13],
          ["529 Caprese Salad", 12],
        ],
      },
      {
        title: "Main Course Salads",
        items: [
          ["Classic Caesar Salad", 20],
          ["Spinach Salad, Candied Walnuts, Gorgonzola", 20],
          ["Arugula Quinoa Salad", 20],
          ["529 Caprese Salad", 19],
          ["Crescent Salad", 19],
          ["Add Chicken Breast", 10],
          ["Add Jumbo Prawns (2)", 18],
          ["Add Ora King Salmon", 12],
          ["Add Prime Tenderloin", 14],
        ],
      },
      {
        title: "Burgers — 8oz Prime Beef",
        items: [
          ["Steakhouse Burger", 29],
          ["Add Cheddar or Bacon", 3],
          ["French Onion Soup Burger", 30],
          ["Tempura Battered Pickerel Burger", 30],
          ["Burger of the Day", "MP"],
          ["Add Fries or Onion Rings", 5],
        ],
      },
      {
        title: "Old Fashioned Hot Sandwiches",
        items: [
          ["Hot Turkey Breast", 29],
          ["Hot Carved Prime Beef", 31],
          ["Hot Pepper-Crusted Burger", 29],
        ],
      },
      {
        title: "Sandwiches",
        items: [
          ["Classic Reuben", 28],
          ["Salmon Clubhouse", 30],
          ["Blackened Chicken", 26],
          ["Carved Prime Beef (Cold)", 31],
        ],
      },
      {
        title: "Steaks — Certified Canadian Prime",
        items: [
          ["6oz Beef Tenderloin", 55],
          ["8oz Beef Tenderloin", 66],
          ["12oz Beef Tenderloin", 105],
          ["10oz New York Steak", 58],
          ["14oz New York Steak", 80],
          ["22oz Broiled Rib Steak", 120],
          ["14oz Ribeye", 80],
          ["20oz Ribeye", 105],
          ["529 Prime 5oz Ribeye Sandwich", 30],
          ["529 Prime 10oz Ribeye Sandwich", 58],
        ],
      },
      {
        title: "Fresh Fish & Seafood",
        items: [
          ["Grilled or Blackened Ahi Tuna", 32],
          ["Grilled Ora King Salmon", 33],
          ["Garlic Sautéed Giant Prawns (3)", 39],
          ["Poached Canadian Lobster Tails (2)", 96],
          ["Tempura Battered Pickerel & Chips", 29],
          ["Catch of the Day", "MP"],
        ],
      },
      {
        title: "Forever Favourites",
        items: [
          ["Sautéed Beef Tenderloin Tips", 29],
          ["Prime Beef-Stuffed Mini Yorkshires", 28],
          ["529 Meatloaf", 27],
        ],
      },
      {
        title: "Sides for One",
        items: [
          ["Mashed Potatoes", 9],
          ["House-Cut Fries", 8],
          ["Steamed Asparagus, Hollandaise", 16],
          ["Sautéed Snap Peas", 10],
          ["Sautéed Button Mushrooms", 12],
          ["Sautéed Wild Mushrooms", 15],
          ["Sweet Potato Fries", 9],
        ],
      },
    ],
    dinner: [
      {
        title: "Soups & Starters",
        items: [
          ["French Onion Soup with Port", 16],
          ["Lobster Bisque", 26],
          ["Prime Rib-Stuffed Mini Yorkshires", 24],
          ["Hot Giant Shrimp (2)", 28],
          ["529 Long Dry Ribs", 25],
          ["Prosciutto Wrapped Scallops (2)", 39],
          ["Smoked Manitoba Goldeye", 29],
          ["Garlic Cheese Bread", 17],
          ["Chicken Liver Pâté", 18],
          ["Giant Shrimp Cocktail (2)", 26],
          ["Prime Beef Carpaccio", 27],
          ["Oysters on the Half Shell (6)", 29],
          ["Tuna Tartare", 25],
          ["529 Onion Ring Tower", 22],
          ["Smoked Salmon", 29],
        ],
      },
      {
        title: "Salads",
        items: [
          ["Crescent Salad", 19],
          ["Beefsteak Tomato Salad", 19],
          ["Spinach Salad, Candied Walnuts, Gorgonzola", 20],
          ["Classic Caesar Salad", 20],
          ["529 Caprese Salad", 19],
          ["Arugula & Quinoa Salad", 20],
        ],
      },
      {
        title: "529 Steakhouse Combos — 6oz Tenderloin with…",
        items: [
          ["Sautéed Portabella Mushroom", 68],
          ["Giant Prawns (2)", 78],
          ["Lobster Tail", 105],
          ["King Crab & Asparagus", 105],
          ["Scallops (2)", 88],
          ["Seared Foie Gras", 75],
          ["Seafood Trio", 100],
        ],
      },
      {
        title: "Canadian Prime Steaks",
        items: [
          ["8oz Tenderloin", 66],
          ["12oz Tenderloin", 105],
          ["10oz New York Strip", 58],
          ["14oz New York Strip", 80],
          ["14oz Ribeye", 80],
          ["20oz Ribeye", 105],
        ],
      },
      {
        title: "Prime Steaks on the Bone",
        items: [
          ["20oz Tenderloin", 125],
          ["16oz New York", 75],
          ["22oz Porterhouse", 136],
          ["22oz Broiled Rib Steak", 110],
          ["22oz Peppered Rib Steak", 120],
          ["22oz Seared Rib Steak, Marrow Sauce", 120],
        ],
      },
      {
        title: "Sauces for Two",
        items: [
          ["Cabernet Jus", 7],
          ["Classic Béarnaise", 7],
          ["Truffle Jus", 8],
          ["Marrow Sauce", 8],
          ["Cognac Peppercorn", 7],
          ["Chimichurri", 7],
        ],
      },
      {
        title: "Prime Rib — Sundays",
        items: [
          ["10oz English Cut", 68],
          ["16oz Canadian Cut", 98],
          ["20oz Canadian Cut", 120],
        ],
      },
      {
        title: "Chef's Suggestions",
        items: [
          ["16oz Milk Fed Veal Chop", 75],
          ["Quebec Provimi Lamb, Full Rack", 82],
          ["Mixed Grill", 99],
          ["Chef's Stuffed Chicken Breast", 58],
          ["Beef Wellington", 79],
        ],
      },
      {
        title: "Fresh Fish Market",
        items: [
          ["7oz Ora King Salmon", 58],
          ["7oz Ahi Tuna, Rare", 45],
          ["7oz Blackened Ahi Tuna", 45],
          ["7oz Black Cod", 49],
          ["Chef's Fish Trio", 55],
        ],
      },
      {
        title: "Shellfish",
        items: [
          ["Giant Shrimp (4)", 55],
          ["Cajun Shrimp (4)", 55],
          ["Lobster Tails, Pair", 96],
          ["Scallops (5)", 90],
          ["Live Lobster", "MP"],
          ["King Crab", "MP"],
        ],
      },
      {
        title: "Sides to Share",
        items: [
          ["Sweet Potato Fries", 14],
          ["Au Gratin Potatoes", 17],
          ["Mashed Potatoes", 15],
          ["Sweet Potato Mash", 14],
          ["House Cut Fries", 15],
          ["Asparagus, Hollandaise", 29],
          ["Sautéed Spinach", 15],
          ["Broccoli, Béarnaise", 22],
          ["Button Mushrooms", 22],
          ["Wild Mushrooms", 29],
          ["Snap Peas", 20],
          ["Lobster Mac and Cheese", 32],
          ["Twice-Baked Potato", 19],
          ["Jumbo Baked Potato", 18],
        ],
      },
      {
        title: "Seafood Tower — 24hr advance notice",
        items: [
          ["Small", 200],
          ["Medium", 400],
          ["Large", 600],
        ],
      },
    ],
    dessert: [
      {
        title: "Dessert",
        items: [
          ["Bruléed Lemon Tart", 10],
          ["Blueberry Bread Pudding", 14],
          ["Maple Crème Brûlée", 12],
          ["Dark Chocolate Raspberry Cheesecake", 12],
          ["Belgian Chocolate Lava Cake", 13],
          ["Maple Pecan Pie", 10],
          ["Lemon Cheesecake", 12],
          ["Adult Sundae of the Day", 12],
          ["House Made Ice Cream — Vanilla Bean, Salted Caramel, Strawberry White Chocolate, Dark Belgian Chocolate, or Feature Flavour", 12],
        ],
      },
    ],
    caviar: [
      {
        title: "Caviar",
        items: [
          ["Caviar Service — 30g Osetra", 210],
          ["Caviar Bump — 3g", 30],
          ["Fried Chicken and Caviar", 35],
        ],
      },
      {
        title: "Perfect Pairing, by the Glass",
        items: [
          ["Champagne", 45],
          ["Sake", 38],
        ],
      },
    ],
  };

  function formatPrice(p) {
    if (typeof p === "number") return `$${p}`;
    return p;
  }

  function renderMenu(key) {
    const panel = document.getElementById("menuPanel");
    if (!panel) return;
    const categories = MENU_DATA[key] || [];
    panel.innerHTML = categories
      .map(
        (cat, i) => `
      <details class="menu-category" ${i === 0 ? "open" : ""}>
        <summary class="menu-category__summary">${escapeHtml(cat.title)}</summary>
        <div class="menu-category__items">
          ${cat.items
            .map(
              ([name, price]) => `
            <div class="menu-item">
              <span class="menu-item__name">${escapeHtml(name)}</span>
              <span class="menu-item__dots"></span>
              <span class="menu-item__price">${formatPrice(price)}</span>
            </div>
          `
            )
            .join("")}
        </div>
      </details>
    `
      )
      .join("");
    observeReveals(panel);
  }

  const menuTabs = document.getElementById("menuTabs");
  menuTabs?.addEventListener("click", (e) => {
    const btn = e.target.closest(".menu-tab");
    if (!btn) return;
    menuTabs.querySelectorAll(".menu-tab").forEach((t) => {
      t.classList.remove("is-active");
      t.setAttribute("aria-selected", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");
    renderMenu(btn.dataset.menu);
  });
  if (menuTabs) renderMenu("lunch");

  /* ---------------------------------------------------------
     Wine data — curated from the official 529 Wellington
     wine list (November 2024 edition)
  --------------------------------------------------------- */
  const WINE_BY_GLASS = [
    ["Nicolas Feuillatte Brut Réserve", "Champagne, France", 26],
    ["Domaine Ste. Michelle Brut", "Columbia Valley, USA", 14],
    ["Mer Soleil Chardonnay", "Santa Lucia Highlands, USA", 18],
    ["Cloudy Bay Sauvignon Blanc", "Marlborough, New Zealand", 20],
    ["Meiomi Pinot Noir", "California, USA", 17],
    ["Robert Mondavi Cabernet Sauvignon", "Napa Valley, USA", 22],
  ];

  const WINE_RESERVE = [
    ["Dom Pérignon", "Champagne, France"],
    ["Louis Roederer Cristal", "Champagne, France"],
    ["Krug Grande Cuvée", "Champagne, France"],
    ["Opus One", "Napa Valley, USA"],
    ["Château Margaux", "Margaux, France"],
    ["Harlan Estate", "Napa Valley, USA"],
  ];

  function renderWineList(target, rows, { withPrice }) {
    const el = document.getElementById(target);
    if (!el) return;
    el.innerHTML = rows
      .map(
        ([name, region, price]) => `
      <li>
        <span class="wine-name">${escapeHtml(name)}<span class="wine-region">${escapeHtml(region)}</span></span>
        <span class="wine-dots"></span>
        ${withPrice ? `<span class="wine-price">$${price}</span>` : ""}
      </li>
    `
      )
      .join("");
  }
  renderWineList("wineByGlass", WINE_BY_GLASS, { withPrice: true });
  renderWineList("wineReserve", WINE_RESERVE, { withPrice: false });

  /* ---------------------------------------------------------
     Reservation flow
  --------------------------------------------------------- */
  const dateInput = document.getElementById("date");
  const guestsInput = document.getElementById("guests");
  const stepperBtns = document.querySelectorAll(".stepper__btn");
  const timeSlotsWrap = document.getElementById("timeSlots");
  const selectedTimeInput = document.getElementById("selectedTime");
  const reserveForm = document.getElementById("reserveForm");
  const formError = document.getElementById("formError");
  const submitBtn = document.getElementById("submitBtn");
  const confirmation = document.getElementById("confirmation");
  const confCode = document.getElementById("confCode");
  const confDetails = document.getElementById("confDetails");
  const newReservationBtn = document.getElementById("newReservationBtn");

  // Limit the date picker: not before today, not more than 90 days out
  if (dateInput) {
    const today = new Date();
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 90);
    dateInput.min = today.toISOString().slice(0, 10);
    dateInput.max = maxDate.toISOString().slice(0, 10);
  }

  stepperBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const delta = Number(btn.dataset.step);
      let val = Number(guestsInput.value) + delta;
      val = Math.max(1, Math.min(12, val));
      guestsInput.value = val;
      if (dateInput.value) loadAvailability();
    });
  });

  async function loadAvailability() {
    const date = dateInput.value;
    const guests = guestsInput.value;
    if (!date) return;
    timeSlotsWrap.innerHTML = `<p class="time-slots__hint">Loading available times…</p>`;
    selectedTimeInput.value = "";

    try {
      const res = await fetch(`${API_BASE}/api/availability?date=${date}&guests=${guests}`);
      const data = await res.json();

      if (!data.open || !data.slots || data.slots.length === 0) {
        timeSlotsWrap.innerHTML = `<p class="time-slots__hint">We're closed that day. Please choose another date.</p>`;
        return;
      }

      timeSlotsWrap.innerHTML = "";
      data.slots.forEach((slot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "time-slot";
        btn.textContent = slot.time;
        btn.disabled = !slot.available;
        btn.addEventListener("click", () => {
          timeSlotsWrap.querySelectorAll(".time-slot").forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          selectedTimeInput.value = slot.time;
        });
        timeSlotsWrap.appendChild(btn);
      });
    } catch (err) {
      timeSlotsWrap.innerHTML = `<p class="time-slots__hint">Couldn't load times. Please check that the server is running and try again.</p>`;
    }
  }

  dateInput?.addEventListener("change", loadAvailability);

  reserveForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.textContent = "";

    const payload = {
      name: document.getElementById("name").value,
      phone: document.getElementById("phone").value,
      email: document.getElementById("email").value,
      date: dateInput.value,
      time: selectedTimeInput.value,
      guests: guestsInput.value,
      seating: document.getElementById("seating").value,
      occasion: document.getElementById("occasion").value,
      notes: document.getElementById("notes").value,
    };

    if (!payload.date) return (formError.textContent = "Please choose a date.");
    if (!payload.time) return (formError.textContent = "Please choose a time.");

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const res = await fetch(`${API_BASE}/api/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        formError.textContent = (data.errors && data.errors.join(" ")) || "Couldn't create the reservation.";
        submitBtn.disabled = false;
        submitBtn.textContent = "Confirm reservation";
        return;
      }

      const r = data.reservation;
      confCode.textContent = r.confirmationCode;
      const seatingLabel = r.seating === "terrace" ? "Terrace" : "Main dining room";
      confDetails.innerHTML = `
        ${formatDate(r.date)} at ${r.time}<br>
        ${r.guests} ${r.guests === 1 ? "guest" : "guests"} · ${seatingLabel}<br>
        Under the name ${escapeHtml(r.name)}
      `;
      reserveForm.hidden = true;
      confirmation.hidden = false;
      confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      formError.textContent = "The server is unreachable right now. Please try again later or call us.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Confirm reservation";
    }
  });

  newReservationBtn?.addEventListener("click", () => {
    reserveForm.reset();
    guestsInput.value = 2;
    timeSlotsWrap.innerHTML = `<p class="time-slots__hint">Choose a date to see available times.</p>`;
    reserveForm.hidden = false;
    confirmation.hidden = true;
    reserveForm.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  function formatDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" });
  }
  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------------------------------------------------------
     Footer year
  --------------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
