/* ------------------------------------------------------------
   NVISION — shared print-frame artwork.
   Each frame is a 400×600 SVG overlay with a transparent
   centre, so the same asset works as a gallery preview,
   a live camera overlay, and a canvas composite.
   Monochrome + silver, to match the booth.
   ------------------------------------------------------------ */

const NV_FRAMES = [
  {
    id: "botanical",
    name: "Botanical",
    theme: "weddings",
    note: "Soft florals · names & date",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
      <defs>
        <g id="rosette">
          <circle r="16" fill="#f4f4f1"/>
          <circle cx="14" cy="10" r="11" fill="#e9e9e5"/>
          <circle cx="-12" cy="13" r="9" fill="#efefeb"/>
          <circle cx="4" cy="-14" r="8" fill="#e2e2dd"/>
          <circle r="4" fill="#d6d6d0"/>
          <ellipse cx="-18" cy="-6" rx="9" ry="4" fill="#a6b09a" transform="rotate(-32 -18 -6)"/>
          <ellipse cx="20" cy="-10" rx="8" ry="3.4" fill="#96a289" transform="rotate(24 20 -10)"/>
        </g>
      </defs>
      <path d="M0 0 H400 V600 H0 Z M18 18 H382 V514 H18 Z" fill="#f7f7f4" fill-rule="evenodd"/>
      <rect x="18" y="514" width="364" height="68" fill="#f7f7f4"/>
      <rect x="18" y="18" width="364" height="496" fill="none" stroke="#dcdcd6" stroke-width="1.5"/>
      <use href="#rosette" transform="translate(36 38)"/>
      <use href="#rosette" transform="translate(74 24) scale(0.62)"/>
      <use href="#rosette" transform="translate(364 556) scale(0.92)"/>
      <use href="#rosette" transform="translate(322 580) scale(0.55)"/>
      <text x="200" y="551" text-anchor="middle" font-family="sans-serif" font-size="17" letter-spacing="6" fill="#2b2b31">AISHATH &amp; YOOSUF</text>
      <text x="200" y="572" text-anchor="middle" font-family="sans-serif" font-size="10" letter-spacing="4" fill="#8a8a91">12 · 09 · 2026</text>
    </svg>`
  },
  {
    id: "fineline",
    name: "Fine Line",
    theme: "weddings",
    note: "Thin double keyline · initials",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
      <rect x="14" y="14" width="372" height="572" fill="none" stroke="#b6bac2" stroke-width="2.4"/>
      <rect x="24" y="24" width="352" height="552" fill="none" stroke="#b6bac2" stroke-width="0.9"/>
      <rect x="118" y="548" width="164" height="30" rx="15" fill="#0c0c0e" opacity="0.9"/>
      <text x="200" y="567" text-anchor="middle" font-family="sans-serif" font-size="11" letter-spacing="4.5" fill="#eef1f6">ZARA &amp; SHAAN</text>
      <path d="M200 30 l6 8 -6 8 -6 -8 Z" fill="#b6bac2"/>
    </svg>`
  },
  {
    id: "confetti",
    name: "Confetti",
    theme: "birthdays",
    note: "Scattered sparkle · big year",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
      <path d="M0 0 H400 V600 H0 Z M20 20 H380 V510 H20 Z" fill="#ffffff" fill-rule="evenodd"/>
      <rect x="20" y="510" width="360" height="70" fill="#ffffff"/>
      <g>
        <circle cx="44" cy="38" r="6" fill="#2b2b31"/>
        <circle cx="86" cy="14" r="4" fill="#b6bac2"/>
        <rect x="140" y="30" width="9" height="9" rx="2" fill="#86868d" transform="rotate(24 144 34)"/>
        <circle cx="212" cy="12" r="5" fill="#c9ccd2"/>
        <rect x="268" y="26" width="8" height="8" rx="2" fill="#2b2b31" transform="rotate(-18 272 30)"/>
        <circle cx="330" cy="36" r="6" fill="#b6bac2"/>
        <circle cx="374" cy="16" r="4" fill="#86868d"/>
        <circle cx="14" cy="120" r="4" fill="#b6bac2"/>
        <circle cx="386" cy="180" r="4" fill="#2b2b31"/>
        <circle cx="12" cy="300" r="4" fill="#86868d"/>
        <circle cx="388" cy="360" r="4" fill="#c9ccd2"/>
        <circle cx="30" cy="560" r="6" fill="#86868d"/>
        <rect x="90" y="576" width="9" height="9" rx="2" fill="#c9ccd2" transform="rotate(20 94 580)"/>
        <circle cx="320" cy="586" r="5" fill="#2b2b31"/>
        <rect x="356" y="550" width="9" height="9" rx="2" fill="#b6bac2" transform="rotate(-24 360 554)"/>
      </g>
      <text x="200" y="547" text-anchor="middle" font-family="sans-serif" font-size="18" letter-spacing="5" fill="#1a1a1f">SARA TURNS 30</text>
      <text x="200" y="568" text-anchor="middle" font-family="sans-serif" font-size="10" letter-spacing="4" fill="#9a9aa0">14 · 11 · 2026</text>
    </svg>`
  },
  {
    id: "corporate",
    name: "Summit",
    theme: "corporate",
    note: "Logo chip · event bar",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
      <rect x="22" y="22" width="110" height="36" rx="4" fill="#ffffff" opacity="0.96"/>
      <text x="77" y="45" text-anchor="middle" font-family="sans-serif" font-size="10" letter-spacing="2.5" fill="#0c0c0e">YOUR LOGO</text>
      <rect x="0" y="530" width="400" height="70" fill="#0c0c0e"/>
      <rect x="0" y="526" width="400" height="4" fill="#b6bac2"/>
      <text x="200" y="560" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="4" fill="#ffffff">OCEAN PLAZA · ANNUAL GALA</text>
      <text x="200" y="580" text-anchor="middle" font-family="sans-serif" font-size="9" letter-spacing="3.5" fill="#9a9aa0">MALÉ · 2026</text>
    </svg>`
  },
  {
    id: "classic",
    name: "Classic",
    theme: "gatherings",
    note: "Plain print · quiet caption",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
      <path d="M0 0 H400 V600 H0 Z M18 18 H382 V508 H18 Z" fill="#ffffff" fill-rule="evenodd"/>
      <rect x="18" y="508" width="364" height="74" fill="#ffffff"/>
      <text x="200" y="552" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="9" fill="#2b2b31">NVISION</text>
      <text x="200" y="572" text-anchor="middle" font-family="sans-serif" font-size="9" letter-spacing="4" fill="#9a9aa0">MALÉ · MMXXVI</text>
    </svg>`
  }
];

function nvFrame(id) {
  return NV_FRAMES.find(f => f.id === id) || NV_FRAMES[0];
}

function nvFrameURI(id) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(nvFrame(id).svg);
}
