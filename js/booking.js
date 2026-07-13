/* ------------------------------------------------------------
   NVISION — booking portal.
   Two flows (personal / corporate), four steps each, live
   summary, localStorage "My bookings". Mockup only — nothing
   is sent anywhere.
   ------------------------------------------------------------ */

let type = "personal";
let step = 1;

const STEP_TITLES = {
  personal: ["Event details", "Package", "Theme & frame", "Contact & confirm"],
  corporate: ["Company", "Event brief", "Branding & extras", "Review & send"]
};

const formView = document.getElementById("formView");
const confirmView = document.getElementById("confirmView");
const flowP = document.getElementById("flow-personal");
const flowC = document.getElementById("flow-corporate");
const stepsBar = document.getElementById("stepsBar");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3400);
}

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const activeOpt = id => {
  const el = $(id) && $(id).querySelector(".opt.active");
  return el ? el.textContent.trim() : "—";
};
const fmtDate = v => {
  if (!v) return "—";
  const d = new Date(v + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const fmtMVR = n => "MVR " + n.toLocaleString("en-US");

/* ---------- flow / step display ---------- */
function activeFlow() { return type === "personal" ? flowP : flowC; }

function showStep() {
  flowP.hidden = type !== "personal";
  flowC.hidden = type !== "corporate";

  [flowP, flowC].forEach(flow => {
    flow.querySelectorAll(".form-card").forEach(card => {
      card.hidden = flow.hidden || +card.dataset.step !== step;
    });
  });

  stepsBar.querySelectorAll(".step-dot").forEach((d, i) => {
    d.classList.toggle("done", i + 1 < step);
    d.classList.toggle("now", i + 1 === step);
  });

  $("stepTitle").textContent = STEP_TITLES[type][step - 1];
  $("stepCount").textContent = `Step ${step} of 4`;
  backBtn.style.visibility = step === 1 ? "hidden" : "visible";
  nextBtn.innerHTML = step === 4
    ? (type === "personal" ? 'Confirm booking <span class="arr">→</span>' : 'Send quote request <span class="arr">→</span>')
    : 'Continue <span class="arr">→</span>';

  renderSummary();
}

/* ---------- type cards ---------- */
$("typePersonal").addEventListener("click", () => switchType("personal"));
$("typeCorporate").addEventListener("click", () => switchType("corporate"));

function switchType(t) {
  type = t;
  step = 1;
  $("typePersonal").classList.toggle("active", t === "personal");
  $("typeCorporate").classList.toggle("active", t === "corporate");
  showStep();
}

/* ---------- option pills (single-select groups) ---------- */
["p-occasion", "p-theme", "p-backdrop", "c-type", "c-urgency"].forEach(id => {
  const group = $(id);
  if (!group) return;
  group.querySelectorAll(".opt").forEach(btn => {
    btn.addEventListener("click", () => {
      group.querySelectorAll(".opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderSummary();
    });
  });
});

/* ---------- packages (single) & add-ons (multi) ---------- */
$("p-package").querySelectorAll(".pkg").forEach(btn => {
  btn.addEventListener("click", () => {
    $("p-package").querySelectorAll(".pkg").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderSummary();
  });
});
["p-addons", "c-addons"].forEach(id => {
  $(id).querySelectorAll(".addon").forEach(btn => {
    btn.addEventListener("click", () => { btn.classList.toggle("active"); renderSummary(); });
  });
});

/* ---------- frame mini-picker ---------- */
const saved = JSON.parse(localStorage.getItem("nv_selection") || "null");
let currentFrame = saved ? saved.frame : "classic";

/* keep the "try them on your camera" link pointed at the current pick */
const tryonLink = document.getElementById("tryonLink");
function syncTryonLink() {
  if (tryonLink) tryonLink.href = "tryon.html?frame=" + currentFrame;
}

const pFrames = $("p-frames");
const frameButtons = {};
NV_FRAMES.forEach(f => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bk-frame" + (f.id === currentFrame ? " active" : "");
  b.innerHTML = `<div class="bkf-img"><img src="${nvFrameURI(f.id)}" alt="${f.name} frame"></div><span>${f.name}</span>`;
  b.addEventListener("click", () => {
    currentFrame = f.id;
    pFrames.querySelectorAll(".bk-frame").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    syncTryonLink();
    renderSummary();
  });
  pFrames.appendChild(b);
  frameButtons[f.id] = b;
});
syncTryonLink();

/* preselect theme pill from the saved selection ("corporate" has no personal
   pill, so fall back to "custom" rather than silently leaving Weddings) */
function applySavedTheme(themeKey) {
  if (!themeKey) return;
  const pills = [...$("p-theme").querySelectorAll(".opt")];
  const pill = pills.find(o => o.dataset.theme === themeKey)
    || pills.find(o => o.dataset.theme === "custom");
  if (pill) {
    $("p-theme").querySelectorAll(".opt").forEach(b => b.classList.remove("active"));
    pill.classList.add("active");
  }
}
if (saved) applySavedTheme(saved.theme);

/* returning from the try-on page (incl. bfcache) re-reads the pick */
window.addEventListener("pageshow", () => {
  const now = JSON.parse(localStorage.getItem("nv_selection") || "null");
  if (!now || !now.frame || !frameButtons[now.frame]) return;
  if (now.frame === currentFrame) return;
  currentFrame = now.frame;
  pFrames.querySelectorAll(".bk-frame").forEach(x => x.classList.remove("active"));
  frameButtons[now.frame].classList.add("active");
  applySavedTheme(now.theme);
  syncTryonLink();
  renderSummary();
});

/* live summary on typed input */
formView.addEventListener("input", renderSummary);

/* ---------- summary ---------- */
function personalTotals() {
  const pkg = $("p-package").querySelector(".pkg.active");
  const addons = [...$("p-addons").querySelectorAll(".addon.active")];
  const total = (pkg ? +pkg.dataset.price : 0) + addons.reduce((s, a) => s + (+a.dataset.price), 0);
  return { pkg, addons, total };
}

function summaryRows() {
  if (type === "personal") {
    const { pkg, addons } = personalTotals();
    return [
      ["Occasion", activeOpt("p-occasion")],
      ["Date", fmtDate($("p-date").value) + ($("p-slot").value && $("p-date").value ? " · " + $("p-slot").value.split("·")[0].trim() : "")],
      ["Venue", $("p-venue").value ? `${$("p-venue").value}, ${$("p-location").value}` : "—"],
      ["Package", pkg ? `${pkg.dataset.name} · ${fmtMVR(+pkg.dataset.price)}` : "—"],
      ["Add-ons", addons.length ? addons.map(a => a.dataset.name).join(", ") : "—"],
      ["Frame", nvFrame(currentFrame).name + " · " + activeOpt("p-backdrop") + " backdrop"]
    ];
  }
  const extras = [...$("c-addons").querySelectorAll(".addon.active")].map(a => a.dataset.name);
  return [
    ["Company", $("c-company").value || "—"],
    ["Contact", $("c-person").value || "—"],
    ["Event", activeOpt("c-type")],
    ["Dates", fmtDate($("c-date").value) + " · " + $("c-days").value],
    ["Venue", $("c-venue").value || "To be confirmed"],
    ["Guests", $("c-guests").value + " / day"],
    ["Extras", extras.length ? extras.join(", ") : "—"]
  ];
}

function renderSummary() {
  const rows = summaryRows();
  $("sumRows").innerHTML = rows.map(([k, v]) =>
    `<div class="sum-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join("");

  if (type === "personal") {
    const { pkg, total } = personalTotals();
    $("sumTitle").textContent = "Your booking so far";
    $("sumTotalK").textContent = "Estimate";
    $("sumTotalV").textContent = pkg ? fmtMVR(total) : "—";
    $("sumNote").textContent = "Estimate only — we confirm on WhatsApp. A 50% deposit reserves the date.";
  } else {
    $("sumTitle").textContent = "Your brief so far";
    $("sumTotalK").textContent = "Quote";
    $("sumTotalV").textContent = "Custom";
    $("sumNote").textContent = "Multi-day and campaign rates are always quoted, never listed. Written quote within one working day.";
  }
}

/* ---------- validation ---------- */
function need(input) {
  const el = typeof input === "string" ? $(input) : input;
  const ok = el.value.trim() !== "";
  el.classList.toggle("err", !ok);
  if (!ok) el.addEventListener("input", () => el.classList.remove("err"), { once: true });
  return ok;
}

function validateStep() {
  if (type === "personal") {
    if (step === 1) {
      const ok = [need("p-date"), need("p-venue")].every(Boolean);
      if (!ok) toast("We need the date and the venue to check availability.");
      return ok;
    }
    if (step === 2) {
      if (!$("p-package").querySelector(".pkg.active")) { toast("Pick a package to continue — Signature is the usual answer."); return false; }
    }
    if (step === 4) {
      const ok = [need("p-name"), need("p-phone")].every(Boolean);
      if (!ok) toast("A name and a WhatsApp number, and you're done.");
      return ok;
    }
  } else {
    if (step === 1) {
      const ok = [need("c-company"), need("c-person"), need("c-email")].every(Boolean);
      if (!ok) toast("Company, contact person and a work email get the quote to the right desk.");
      return ok;
    }
    if (step === 2) {
      if (!need("c-date")) { toast("Give us the first event day — even a tentative one."); return false; }
    }
  }
  return true;
}

/* ---------- step nav ---------- */
backBtn.addEventListener("click", () => {
  if (step > 1) { step--; showStep(); window.scrollTo({ top: 0, behavior: "smooth" }); }
});
nextBtn.addEventListener("click", () => {
  if (!validateStep()) return;
  if (step < 4) {
    step++;
    showStep();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    submitBooking();
  }
});

/* ---------- submit & confirmation ---------- */
function submitBooking() {
  const ref = `NVS-${type === "personal" ? "P" : "C"}-${Math.floor(100 + Math.random() * 900)}`;
  const rows = summaryRows();
  const { total, pkg } = type === "personal" ? personalTotals() : { total: 0, pkg: null };

  /* save locally */
  const bookings = JSON.parse(localStorage.getItem("nv_bookings") || "[]");
  bookings.unshift({
    ref, type,
    headline: type === "personal"
      ? `${activeOpt("p-occasion")} · ${fmtDate($("p-date").value)}`
      : `${$("c-company").value} · ${fmtDate($("c-date").value)}`,
    amount: type === "personal" && pkg ? fmtMVR(total) : "Custom quote"
  });
  localStorage.setItem("nv_bookings", JSON.stringify(bookings));
  updateMbCount();

  /* render confirmation */
  $("confRef").textContent = ref;
  $("confRows").innerHTML = rows.map(([k, v]) =>
    `<div class="sum-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join("")
    + (type === "personal" && pkg
      ? `<div class="sum-row"><span class="k">Estimate</span><span class="v">${fmtMVR(total)}</span></div>` : "");

  if (type === "personal") {
    $("confKicker").textContent = "Request received";
    $("confTitle").textContent = "Hold that date.";
    $("confLede").textContent = "We'll check availability and confirm on WhatsApp within the day. Your reference:";
  } else {
    $("confKicker").textContent = "Brief received";
    $("confTitle").textContent = "The quote is being typed.";
    $("confLede").textContent = "A written quote lands in your inbox within one working day. Your reference:";
  }

  const waText = type === "personal"
    ? `Hi NVISION — just sent booking ${ref} (${activeOpt("p-occasion")}, ${fmtDate($("p-date").value)}).`
    : `Hi NVISION — just sent quote request ${ref} for ${$("c-company").value}.`;
  $("confWhatsApp").href = `https://wa.me/9607770000?text=${encodeURIComponent(waText)}`;

  formView.hidden = true;
  confirmView.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("confAgain").addEventListener("click", () => {
  location.hash = type;
  location.reload();
});

/* ---------- my bookings ---------- */
function updateMbCount() {
  const n = JSON.parse(localStorage.getItem("nv_bookings") || "[]").length;
  $("mbCount").textContent = n;
}
updateMbCount();

$("myBookingsBtn").addEventListener("click", () => {
  const bookings = JSON.parse(localStorage.getItem("nv_bookings") || "[]");
  $("mbList").innerHTML = bookings.length
    ? bookings.map(b => `
        <div class="mb-item">
          <div><div class="ref">${b.ref}</div><div class="sub">${b.headline} · ${b.amount}</div></div>
          <span class="tagchip${b.type === "corporate" ? " corp" : ""}">${b.type}</span>
        </div>`).join("")
    : `<div class="mb-item"><div class="sub">Nothing yet — your confirmed requests will appear here.</div></div>`;
  $("mbVeil").classList.add("open");
});
$("mbClose").addEventListener("click", () => $("mbVeil").classList.remove("open"));
$("mbVeil").addEventListener("click", e => { if (e.target === $("mbVeil")) $("mbVeil").classList.remove("open"); });

/* ---------- init from hash ---------- */
if (location.hash === "#corporate") switchType("corporate");
else showStep();
