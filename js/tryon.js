/* ------------------------------------------------------------
   NVISION — frame try-on.
   Live camera (getUserMedia) → frame overlay + CSS filter →
   canvas composite on capture. Nothing leaves the browser.
   ------------------------------------------------------------ */

const cam = document.getElementById("cam");
const demoImg = document.getElementById("demoImg");
const stageFrame = document.getElementById("stageFrame");
const stageIdle = document.getElementById("stageIdle");
const stageFlash = document.getElementById("stageFlash");
const shutter = document.getElementById("shutter");
const resultVeil = document.getElementById("resultVeil");
const resultImg = document.getElementById("resultImg");
const downloadBtn = document.getElementById("downloadBtn");

let mode = null; /* "camera" | "demo" */
let stream = null;

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3600);
}

/* ---------- filters ---------- */
const FILTERS = [
  { id: "natural", name: "Natural",   css: "none" },
  { id: "warm",    name: "Warm film", css: "sepia(0.26) saturate(1.22) contrast(0.98) brightness(1.04)" },
  { id: "bw",      name: "B&W",       css: "grayscale(1) contrast(1.1) brightness(1.02)" },
  { id: "glow",    name: "Soft glow", css: "brightness(1.08) contrast(0.9) saturate(1.12)" }
];

let currentFrame = "botanical";
let currentFilter = FILTERS[0];

/* preselect frame from ?frame= */
const urlFrame = new URLSearchParams(location.search).get("frame");
if (urlFrame && NV_FRAMES.some(f => f.id === urlFrame)) currentFrame = urlFrame;

/* persist the pick so the booking portal can carry it back (see booking.js) */
function saveSelection() {
  const f = nvFrame(currentFrame);
  const sel = JSON.parse(localStorage.getItem("nv_selection") || "{}");
  sel.frame = currentFrame;
  if (f.theme && !sel.theme) sel.theme = f.theme;
  localStorage.setItem("nv_selection", JSON.stringify(sel));
}
saveSelection();

/* ---------- chips ---------- */
const frameChips = document.getElementById("frameChips");
NV_FRAMES.forEach(f => {
  const b = document.createElement("button");
  b.className = "tp-chip" + (f.id === currentFrame ? " active" : "");
  b.textContent = f.name;
  b.addEventListener("click", () => {
    currentFrame = f.id;
    frameChips.querySelectorAll(".tp-chip").forEach(c => c.classList.remove("active"));
    b.classList.add("active");
    applyFrame();
    saveSelection();
  });
  frameChips.appendChild(b);
});

const filterChips = document.getElementById("filterChips");
FILTERS.forEach((f, i) => {
  const b = document.createElement("button");
  b.className = "tp-chip" + (i === 0 ? " active" : "");
  b.textContent = f.name;
  b.addEventListener("click", () => {
    currentFilter = f;
    filterChips.querySelectorAll(".tp-chip").forEach(c => c.classList.remove("active"));
    b.classList.add("active");
    applyFilter();
  });
  filterChips.appendChild(b);
});

function applyFrame() {
  stageFrame.src = nvFrameURI(currentFrame);
}
function applyFilter() {
  const v = currentFilter.css === "none" ? "" : currentFilter.css;
  cam.style.filter = v;
  demoImg.style.filter = v;
}
applyFrame();
applyFilter();

/* ---------- start camera / demo ---------- */
document.getElementById("startCam").addEventListener("click", async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast("This browser can't open the camera — try the demo photo instead.");
    return;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } },
      audio: false
    });
    cam.srcObject = stream;
    await cam.play();
    mode = "camera";
    demoImg.hidden = true;
    stageIdle.style.display = "none";
    shutter.disabled = false;
  } catch (err) {
    toast("Camera blocked. If you're opening this as a local file, camera needs HTTPS — the demo photo still works.");
  }
});

document.getElementById("startDemo").addEventListener("click", () => {
  mode = "demo";
  demoImg.hidden = false;
  stageIdle.style.display = "none";
  shutter.disabled = false;
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
});

/* ---------- capture ---------- */
const OUT_W = 800, OUT_H = 1200; /* 2:3 print */

function drawCover(ctx, source, sw, sh, mirror) {
  /* crop the source to cover a 2:3 canvas */
  const targetRatio = OUT_W / OUT_H;
  const srcRatio = sw / sh;
  let cw, ch, cx, cy;
  if (srcRatio > targetRatio) {
    ch = sh; cw = sh * targetRatio; cx = (sw - cw) / 2; cy = 0;
  } else {
    cw = sw; ch = sw / targetRatio; cx = 0; cy = (sh - ch) / 2;
  }
  ctx.save();
  if (mirror) { ctx.translate(OUT_W, 0); ctx.scale(-1, 1); }
  if (currentFilter.css !== "none") ctx.filter = currentFilter.css;
  ctx.drawImage(source, cx, cy, cw, ch, 0, 0, OUT_W, OUT_H);
  ctx.restore();
}

shutter.addEventListener("click", () => {
  if (!mode) return;

  stageFlash.classList.remove("go");
  void stageFlash.offsetWidth;
  stageFlash.classList.add("go");

  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext("2d");

  if (mode === "camera") {
    drawCover(ctx, cam, cam.videoWidth, cam.videoHeight, true);
  } else {
    drawCover(ctx, demoImg, demoImg.naturalWidth, demoImg.naturalHeight, false);
  }

  /* composite the frame, then show the print */
  const frameImg = new Image();
  frameImg.onload = () => {
    ctx.drawImage(frameImg, 0, 0, OUT_W, OUT_H);
    const url = canvas.toDataURL("image/png");
    resultImg.src = url;
    downloadBtn.href = url;
    setTimeout(() => resultVeil.classList.add("open"), 260);
  };
  frameImg.onerror = () => toast("Couldn't compose the frame — try another one.");
  frameImg.src = nvFrameURI(currentFrame);
});

document.getElementById("retakeBtn").addEventListener("click", () => {
  resultVeil.classList.remove("open");
});
resultVeil.addEventListener("click", e => {
  if (e.target === resultVeil) resultVeil.classList.remove("open");
});

/* stop the camera when leaving */
window.addEventListener("pagehide", () => {
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
});

/* if the page is restored from the back/forward cache, the camera track is
   dead — reset to the idle state so the shutter isn't live over a black stage */
window.addEventListener("pageshow", e => {
  const camLive = stream && stream.getVideoTracks().some(t => t.readyState === "live");
  if (mode === "camera" && !camLive) {
    mode = null;
    stream = null;
    cam.srcObject = null;
    shutter.disabled = true;
    stageIdle.style.display = "";
    resultVeil.classList.remove("open");
  }
});
