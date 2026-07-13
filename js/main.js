/* ------------------------------------------------------------
   NVISION — index page behaviour
   ------------------------------------------------------------ */

/* ---------- nav ---------- */
const nav = document.getElementById("nav");
const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 10);
}, { passive: true });

if (burger) {
  burger.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    burger.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    burger.classList.remove("open");
    document.body.style.overflow = "";
  }));
}

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".rv").forEach(el => io.observe(el));

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
}

/* ============================================================
   02 · THE SETUP — interactive scene
   ============================================================ */

const scene = document.getElementById("scene");

if (scene) {
  const BACKDROPS = {
    "pat-flowers": { name: "Blossom wall",  cls: "sw-flowers" },
    "pat-sequin":  { name: "Silver sequin", cls: "sw-sequin" },
    "pat-linen":   { name: "Linen",         cls: "sw-linen" },
    "pat-green":   { name: "Greenery",      cls: "sw-green" }
  };
  let currentBackdrop = "pat-flowers";

  const INFO = {
    default:  { t: "This is the exact kit we bring", d: "Tap the + markers on the scene, swap the backdrop below, or drop the venue lights to see how the set holds up after dark." },
    booth:    { t: "The mirror booth", d: "A 21″ touch screen in a matte-black shell on a slim metal stand. DSLR camera and beauty-dish flash built in — guests tap, pose, and follow the countdown." },
    printer:  { t: "The print console", d: "A dye-sub printer inside a matching black cabinet. Prints land in the tray about 8 seconds after the shot — guests rarely make it back to their table first." },
    flash:    { t: "The studio flash", d: "Umbrella-diffused and aimed past the booth, so the light is even and flattering however dim the hall gets. Try the dimmer to see why it matters." },
    backdrop: { t: "The backdrop", d: "A 2.4 m panel behind the posing area. Pick from our library — blossom wall, silver sequin, linen, greenery — or brief us for a custom build." },
    canopy:   { t: "The fairy-light canopy", d: "An optional string-light canopy we rig above the set. It reads beautifully once the venue lights drop — most weddings say yes to this one." }
  };

  const infoCard = document.getElementById("infoCard");
  const hotspots = scene.querySelectorAll(".hotspot");

  function showInfo(key, spot) {
    const i = INFO[key] || INFO.default;
    infoCard.innerHTML = `<h4>${i.t}</h4><p>${i.d}</p>`;
    hotspots.forEach(h => h.classList.remove("active"));
    if (spot) spot.classList.add("active");
  }

  hotspots.forEach(h => {
    h.addEventListener("click", () => showInfo(h.dataset.info, h));
    h.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showInfo(h.dataset.info, h); }
    });
  });

  /* backdrop swatches */
  const backdropRect = document.getElementById("backdropRect");
  document.querySelectorAll(".swatch").forEach(sw => {
    sw.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
      sw.classList.add("active");
      currentBackdrop = sw.dataset.backdrop;
      backdropRect.setAttribute("fill", `url(#${currentBackdrop})`);
    });
  });

  /* toggles */
  function wireSwitch(id, cls, onChange) {
    const btn = document.getElementById(id);
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", on);
      scene.classList.toggle(cls, on);
      if (onChange) onChange(on);
    });
  }
  /* the canopy hotspot is hidden until the canopy is on — keep it out of the
     tab order (and unclickable) while invisible */
  const canopyHotspot = scene.querySelector('.hotspot[data-info="canopy"]');
  if (canopyHotspot) canopyHotspot.setAttribute("tabindex", "-1");
  wireSwitch("canopyToggle", "canopy-on", on => {
    if (canopyHotspot) canopyHotspot.setAttribute("tabindex", on ? "0" : "-1");
  });
  wireSwitch("dimsToggle", "dims-on");

  /* venue dimmer */
  const dimmer = document.getElementById("dimmer");
  const dimVeil = document.getElementById("dimVeil");
  dimmer.addEventListener("input", () => {
    const v = +dimmer.value;
    dimVeil.style.opacity = (v / 100) * 0.72;
    scene.classList.toggle("lights-low", v > 35);
  });

  /* test shot */
  const sceneFlash = document.getElementById("sceneFlash");
  const tray = document.getElementById("printsTray");
  let shotCount = 0;
  const ROTS = ["-2.4deg", "1.8deg", "-1.2deg", "2.6deg"];

  document.getElementById("testShot").addEventListener("click", () => {
    sceneFlash.classList.remove("go");
    void sceneFlash.offsetWidth; /* restart the animation */
    sceneFlash.classList.add("go");

    shotCount++;
    tray.querySelectorAll(".tray-hint, .tray-ghost").forEach(el => el.remove());

    const bd = BACKDROPS[currentBackdrop];
    const print = document.createElement("div");
    print.className = "mini-print";
    print.style.setProperty("--rot", ROTS[shotCount % ROTS.length]);
    print.dataset.cap = `${bd.name} · ${String(shotCount).padStart(3, "0")}`;
    print.innerHTML = `<div class="mp-img ${bd.cls}"></div>`;
    tray.prepend(print);
    while (tray.children.length > 4) tray.lastElementChild.remove();
  });
}

/* ============================================================
   03 · THEMES & FRAMES
   ============================================================ */

const THEMES = {
  weddings: {
    label: "Weddings",
    intro: "Soft whites, warm light, and a frame that matches your stationery. These shots are from real Malé weddings — the black booth quietly holds the corner while the night fills the frame.",
    palette: ["#f7f7f4", "#dcdcd6", "#b6bac2", "#96a289"],
    photoBg: "url('assets/p5.jpg')",
    gallery: [
      { img: "assets/p5.jpg", tag: "The bridal party lines up" },
      { img: "assets/p7.jpg", tag: "Garden fairy-light set" },
      { img: "assets/p2.jpg", tag: "Family, masks on" }
    ],
    frames: ["botanical", "fineline", "classic"]
  },
  birthdays: {
    label: "Birthdays",
    intro: "Brighter props, a light-curtain backdrop, and a print your friends actually keep. Works for 5th birthdays and 50ths alike — bring the heart-shaped glasses.",
    palette: ["#ffffff", "#c9ccd2", "#86868d", "#2b2b31"],
    photoBg: "url('assets/p1.jpg')",
    gallery: [
      { img: "assets/p1.jpg", tag: "Light-curtain backdrop" },
      { img: "assets/p3.jpg", tag: "After-dark, blue wash" },
      { img: "assets/p6.jpg", tag: "The queue forms itself" }
    ],
    frames: ["confetti", "classic", "fineline"]
  },
  corporate: {
    label: "Corporate",
    intro: "Your logo on every print, a branded start screen, and a backdrop that photographs like a press wall. Quietly professional — the booth is matte black, so it disappears into any set.",
    palette: ["#0c0c0e", "#e9e9e5", "#b6bac2", "#47474e"],
    photoBg: "url('assets/p4.jpg')",
    gallery: [
      { img: "assets/p4.jpg", tag: "Grad night, suited up" },
      { bg: "repeating-linear-gradient(45deg, rgba(12,12,14,0.85) 0 2px, transparent 2px 36px), repeating-linear-gradient(-45deg, rgba(12,12,14,0.85) 0 2px, transparent 2px 36px), #e9e9e5", tag: "Step-and-repeat wall" },
      { bg: "linear-gradient(160deg,#1c1c21 0%,#0c0c0e 70%), #0c0c0e", tag: "Ink panel, silver keyline" }
    ],
    frames: ["corporate", "classic", "fineline"]
  },
  gatherings: {
    label: "Gatherings",
    intro: "Eid nights, family reunions, farewells. A quieter frame, a soft backdrop, and portraits everyone's grandmother approves of.",
    palette: ["#e8e8e4", "#9aa58f", "#b6bac2", "#2b2b31"],
    photoBg: "url('assets/p6.jpg')",
    gallery: [
      { img: "assets/p2.jpg", tag: "Three generations, one frame" },
      { img: "assets/p6.jpg", tag: "Greenery + string lights" },
      { img: "assets/p1.jpg", tag: "Props out, everyone in" }
    ],
    frames: ["classic", "botanical", "confetti"]
  }
};

const tabsEl = document.getElementById("themeTabs");
const bodiesEl = document.getElementById("themeBodies");

if (tabsEl) {
  const saved = JSON.parse(localStorage.getItem("nv_selection") || "null");

  Object.entries(THEMES).forEach(([key, th], idx) => {
    /* tab */
    const tab = document.createElement("button");
    tab.className = "theme-tab" + (idx === 0 ? " active" : "");
    tab.textContent = th.label;
    tab.id = "tab-" + key;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "theme-" + key);
    tab.setAttribute("aria-selected", idx === 0 ? "true" : "false");
    tab.addEventListener("click", () => {
      tabsEl.querySelectorAll(".theme-tab").forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
      bodiesEl.querySelectorAll(".theme-body").forEach(b => b.classList.remove("active"));
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      document.getElementById("theme-" + key).classList.add("active");
    });
    tabsEl.appendChild(tab);

    /* body */
    const body = document.createElement("div");
    body.className = "theme-body" + (idx === 0 ? " active" : "");
    body.id = "theme-" + key;
    body.setAttribute("role", "tabpanel");
    body.setAttribute("aria-labelledby", "tab-" + key);

    const galleryHTML = th.gallery.map(g => {
      if (g.img) {
        return `<figure class="tg-photo grain"><img src="${g.img}" alt="${g.tag}" loading="lazy"><span class="photo-tag">${g.tag}</span></figure>`;
      }
      return `<div class="tg-swatchcard" style="background:${g.bg.replace(/"/g, "&quot;")}"><span class="photo-tag">${g.tag}</span></div>`;
    }).join("");

    const framesHTML = th.frames.map(fid => {
      const f = nvFrame(fid);
      const isSaved = saved && saved.frame === fid && saved.theme === key;
      const bgStyle = th.photoBg.startsWith("url")
        ? `background-image:${th.photoBg};background-size:cover;background-position:50% 28%`
        : `background:${th.photoBg}`;
      const hint = th.photoBg.startsWith("url") ? "" : `<span class="fp-hint">Your photo</span>`;
      return `
        <div class="frame-card${isSaved ? " selected" : ""}" data-frame="${fid}" data-theme="${key}">
          <div class="frame-preview">
            <div class="fp-photo" style="${bgStyle}">${hint}</div>
            <img class="fp-overlay" src="${nvFrameURI(fid)}" alt="${f.name} frame design">
          </div>
          <div class="frame-meta">
            <div><h4>${f.name}</h4><small>${f.note}</small></div>
          </div>
          <div class="frame-actions">
            <a class="chip-btn primary" href="tryon.html?frame=${fid}">Try on camera</a>
            <button class="chip-btn use-frame${isSaved ? " selected" : ""}">${isSaved ? "Saved ✓" : "Use for booking"}</button>
          </div>
        </div>`;
    }).join("");

    body.innerHTML = `
      <div class="theme-intro">
        <p>${th.intro}</p>
        <div class="palette"><small>Palette</small>${th.palette.map(c => `<i style="background:${c}"></i>`).join("")}</div>
      </div>
      <div class="theme-grid">${galleryHTML}</div>
      <div class="frame-row-label"><span>Print frames in this theme</span><span class="rule"></span></div>
      <div class="frame-row">${framesHTML}</div>`;

    bodiesEl.appendChild(body);
  });

  /* "use for booking" buttons */
  bodiesEl.querySelectorAll(".use-frame").forEach(btn => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".frame-card");
      const fid = card.dataset.frame;
      const theme = card.dataset.theme;
      localStorage.setItem("nv_selection", JSON.stringify({ theme, frame: fid }));
      bodiesEl.querySelectorAll(".frame-card").forEach(c => c.classList.remove("selected"));
      bodiesEl.querySelectorAll(".use-frame").forEach(b => { b.classList.remove("selected"); b.textContent = "Use for booking"; });
      card.classList.add("selected");
      btn.classList.add("selected");
      btn.textContent = "Saved ✓";
      toast(`${nvFrame(fid).name} saved — we'll preselect it in your booking.`);
    });
  });
}

/* ---------- try-on teaser frame ---------- */
const teaserFrame = document.getElementById("teaserFrame");
if (teaserFrame) teaserFrame.src = nvFrameURI("botanical");
