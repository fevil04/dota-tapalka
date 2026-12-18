// Dota Clicker — оригинальная векторная графика (без внешних изображений).
// Все иллюстрации нарисованы кодом специально для проекта.

let artSeq = 0;
const nid = (prefix = 'a') => `${prefix}${(++artSeq).toString(36)}`;

const ICONS = {
  sword: '<path d="M20 4 9 15"/><path d="M14 4h6v6l-8.5 8.5-6-6L14 4Z"/><path d="m3 21 5.5-5.5"/><path d="m4.5 16.5 3 3"/>',
  swords: '<g><path d="M18 3h3v3L9.5 17.5 6 14 18 3Z"/><path d="m14 18 4-4M17 21l4-4M5 14l5 5M16 19l3 3"/><path d="m4 4 5 5"/></g><g transform="matrix(-1 0 0 1 24 0)"><path d="M18 3h3v3L9.5 17.5 6 14 18 3Z"/><path d="m14 18 4-4M17 21l4-4M5 14l5 5M16 19l3 3"/><path d="m4 4 5 5"/></g>',
  blade: '<path d="M19 3 9 13"/><path d="M14 3h7v7l-9 9-7-7 9-9Z"/><path d="m4 21 4-4"/><path d="m4 16 4 4"/>',
  dagger: '<path d="m12 2 3 7-2 8h-2L9 9l3-7Z"/><path d="M7 17h10M12 17v5"/>',
  banner: '<path d="M6 21V3"/><path d="M6 4h12l-2.5 4.5L18 13H6"/><path d="M3 21h7"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  burst: '<path d="m12 2 2.3 6.2L20.5 6l-3.7 5.5 5.2 3.2-6.4.8L14 22l-2-6.3-6.4 1.2 3.8-5.2L4 8.5l6.1-.7L12 2Z"/><path d="m12 8 1 3 3 .5-2.2 1.8.5 3-2.3-1.7-2.5 1.5.7-3L8 11.5l3-.5L12 8Z" fill="currentColor" stroke="none"/>',
  rhythm: '<path d="M3 13h3l2-8 4 15 3-11 2 4h4"/><circle cx="20" cy="13" r="1" fill="currentColor"/>',
  coins: '<circle cx="8.5" cy="8.5" r="5.5"/><path d="M8.5 5v7M6 7h5M6 10h5"/><path d="M15 10.5a5.5 5.5 0 1 1-4.2 8.8"/><path d="M13.5 15.5h4M15.5 13.5v6"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.2" opacity=".45"/><path d="m12 7.5 1.3 3 3.2.5-2.3 2.2.5 3.3-2.7-1.5-2.7 1.5.5-3.3-2.3-2.2 3.2-.5 1.3-3Z"/>',
  book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1V5Z"/><path d="M12 6v14"/><path d="M7 9h2M15 9h2M7 12h2M15 12h2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/><path d="M12 2v1.5M22 12h-1.5"/>',
  clover: '<circle cx="8.5" cy="8.5" r="3.3"/><circle cx="15.5" cy="8.5" r="3.3"/><circle cx="8.5" cy="15.5" r="3.3"/><circle cx="15.5" cy="15.5" r="3.3"/><path d="M12 12c0 4 2 6.5 4.5 8.5"/>',
  drop: '<path d="M12 2.5S5.5 9.5 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 9.5 12 2.5 12 2.5Z"/><path d="M9 15.5c.3 1.5 1.2 2.3 2.5 2.5" opacity=".6"/>',
  steel: '<path d="M12 2 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-4Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  crown: '<path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7Z"/><path d="M5 19h14"/><circle cx="12" cy="14" r="1.5" fill="currentColor" stroke="none"/>',
  dance: '<path d="M4 20c5-1 8-5 11-10M20 20c-5-1-8-5-11-10"/><path d="m13 5 4-2 2 4M11 5 7 3 5 7"/><path d="M8 15h8M12 15v5"/>',
  orb: '<circle cx="12" cy="12" r="7.5"/><path d="M7.5 10c1.2-2.5 3.5-4 6-4" opacity=".7"/><circle cx="15.2" cy="15.6" r="1.4" fill="currentColor" stroke="none"/>',
  echo: '<path d="M3 10v4M7 6v12M11 3v18M15 7v10M19 9v6M22 11v2"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9 0 3-5 4-5 9M17 3c0 5-5 6-5 9 0 3 5 4 5 9"/><path d="M9 5h6M9 19h6" opacity=".5"/>',
  gem: '<path d="m6 4-4 6 10 11L22 10l-4-6H6Z"/><path d="M2 10h20M9 4l-1 6 4 11 4-11-1-6"/>',
  chest: '<path d="M3 10h18v10H3z"/><path d="M3 10c0-4 4-6 9-6s9 2 9 6"/><path d="M3 13h18M10 12v5h4v-5"/><circle cx="12" cy="9" r="1.2" fill="currentColor" stroke="none"/>',
  helmet: '<path d="M4 15a8 8 0 0 1 16 0v5H4v-5Z"/><path d="M7 15h10M12 6v8"/><path d="M4 17H2M20 17h2"/><path d="M9 15v2M15 15v2"/>',
  bag: '<path d="M5 9h14l1.5 11h-17L5 9Z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/><path d="M9 14h6"/><path d="M8 17h8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/><path d="M8 14h2M14 14h2M8 17h2"/>',
  wrath: '<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-6 1-9Z"/><path d="M7 20c1.5 1.2 3 1.8 5 1.8s3.5-.6 5-1.8"/>',
  phoenix: '<path d="M12 22c-5-3-7-7-5-11 1 2 2 3 3 3-1-4 2-9 6-11-1 4 1 6 2 9 2 5-1 8-6 10Z"/><path d="m9 16 3 3 3-4"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 13v5M8 21h8M9 18h6"/>',
  skull: '<path d="M5 11a7 7 0 1 1 14 0c0 2-1 3-2 4v3H7v-3c-1-1-2-2-2-4Z"/><circle cx="9" cy="11" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.5" fill="currentColor" stroke="none"/><path d="M10 18v2M14 18v2M12 15v2"/>',
  roshan: '<path d="M5 8 2 3c4 1 6 3 7 5M19 8l3-5c-4 1-6 3-7 5"/><path d="M5 8c1-2 4-3 7-3s6 1 7 3l1 7-4 6H8l-4-6 1-7Z"/><path d="M8 11h2M14 11h2M9 16l3 2 3-2M9 13l-1 3M15 13l1 3"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8C10 3 4 4 7 8M12 8c2-5 8-4 5 0"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h6M14 18h6"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="12" cy="18" r="2"/>',
  upgrade: '<path d="M4 19h16v2H4zM5 13h14l3 4H2l3-4Z"/><path d="M8 9V4h6l2 5M11 4v9M10 13h2"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.2"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  vibrate: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 9v6M2 11v2M20 9v6M22 11v2"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2M9 5h6"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 8.5A7 7 0 0 1 19.5 10M17.9 15.5A7 7 0 0 1 4.5 14"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17v.2"/>',
  save: '<path d="M5 3h11l3 3v15H5V3Z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  play: '<path d="m7 4 13 8-13 8V4Z"/>',
  snowflake: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2M4 10l3.5-1M20 10l-3.5-1M4 14l3.5 1M20 14l-3.5 1"/>',
  meteor: '<path d="m14 3 7 7-8 2-4 7-5-5 7-4 3-7Z"/><path d="M3 21l6-6M2 15l7-7M13 22l6-6" opacity=".7"/>',
  spirit: '<path d="M12 3c-2 4-6 5-6 10a6 6 0 0 0 12 0c0-3-2-5-3-7-1 2-2 3-3 3 0-2 0-4 0-6Z"/><circle cx="10" cy="14" r="1" fill="currentColor" stroke="none"/><circle cx="14" cy="14" r="1" fill="currentColor" stroke="none"/>',
  rupture: '<path d="M3 20 10 4l4 8 3-5 4 13H3Z"/><path d="m10 12 4 8M14 13l-3 7"/>',
  midas: '<path d="M8 21V11c0-3 2-5 5-5h3v1.5c0 1.3-.7 2.2-2 2.8V21H8Z"/><path d="M8 15H5.5A2.5 2.5 0 0 1 3 12.5v-2c2 0 3.5.5 5 2M16 13h2.5c1.2 1.4 2 3 2 5v1h-4.5"/><circle cx="14" cy="4" r="2.2"/>',
  flame: '<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-6 1-9Z"/><path d="M9 17c.5 1.5 1.5 2.3 3 2.3s2.5-.8 3-2.3"/>',
  bolt: '<path d="m13 2-8 11h6l-1 9 9-12h-6l0-8Z"/>',
  shield: '<path d="M12 2 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-4Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  heart: '<path d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 3.3C20.5 15.5 12 20.5 12 20.5Z"/>',
  star: '<path d="m12 2.5 2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20 7.6 13.6 2.7 9.2l6.5-.7 2.8-6Z"/>',
  sparkles: '<path d="m12 2 1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15ZM5 15l.7 1.8L7.5 18l-1.8.7L5 21l-.7-2.3L2.5 18l1.8-.2L5 15Z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3M14 9l2 2"/>',
  wifiOff: '<path d="M3 9a15 15 0 0 1 4-2.6M10 5.2A15 15 0 0 1 21 9M6.5 12.5a10 10 0 0 1 3-1.8M13.5 10.4a10 10 0 0 1 4 2.1M9.7 16a4.5 4.5 0 0 1 4.6 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none"/><path d="m3 3 18 18"/>',
  tap: '<path d="M9 11V5a2 2 0 0 1 4 0v6"/><path d="M13 10a2 2 0 0 1 4 0v1M17 12a2 2 0 0 1 4 0v3c0 4-2.5 6-6 6h-2c-2.5 0-4-1-5.5-3L4 14a2 2 0 0 1 3-2l2 2"/><path d="M8 4 6 2M12 1v2M5 8H3" opacity=".7"/>',
  flameArrow: '<path d="M5 19c2-5 6-8 14-8M13 5l6 6-6 6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M10 6H4v14h14v-6"/>',
};

export function icon(name, cls = '') {
  const body = ICONS[name] || ICONS.gem;
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function brandMark() {
  const u = nid('bm');
  return `<svg class="brand-mark-svg" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1c2"/><stop offset=".45" stop-color="#e8b75e"/><stop offset="1" stop-color="#9a5429"/></linearGradient>
      <radialGradient id="${u}r" cx="50%" cy="35%" r="75%"><stop stop-color="#9b2e1b"/><stop offset=".6" stop-color="#2b1410"/><stop offset="1" stop-color="#0e0d11"/></radialGradient>
    </defs>
    <path d="M24 1.8 43 9.8v14.7c0 10.7-8 18.3-19 22.2C13 42.8 5 35.2 5 24.5V9.8L24 1.8Z" fill="url(#${u}r)" stroke="url(#${u}g)" stroke-width="1.7"/>
    <path d="M24 6.8 38.3 12.8v11.5c0 7.8-5.8 13.4-14.3 16.7-8.5-3.3-14.3-8.9-14.3-16.7V12.8L24 6.8Z" fill="none" stroke="#f4d18a" stroke-opacity=".25"/>
    <path d="M24 9.5 27.3 20.6 38.5 24 27.3 27.3 24 38.5 20.7 27.3 9.5 24 20.7 20.6 24 9.5Z" fill="url(#${u}g)"/>
    <path d="M24 15.5 26.2 22.1 32.5 24 26.2 26.2 24 32.5 21.8 26.2 15.5 24 21.8 22.1 24 15.5Z" fill="#1a0d0c"/>
    <circle cx="24" cy="24" r="2.6" fill="#ffe3a0"/>
    <path d="M16.5 37.8 24 33l7.5 4.8" fill="none" stroke="#f6d595" stroke-opacity=".65" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;
}

// ───────────────────────────── Фоны арен ─────────────────────────────
export function arenaBackdrop(zoneId = 'forest') {
  const u = nid('bg');
  const palettes = {
    forest: ['#0c1b1b', '#18362c', '#0a1012', '#4a2c22', '#ffe3a2', '#7fcf99'],
    mine: ['#1e0e0e', '#4a2420', '#130b0c', '#3b2420', '#ffbd7a', '#ff8e55'],
    swamp: ['#071716', '#12352f', '#071012', '#292b22', '#d7ffe6', '#6be1bb'],
    ice: ['#09162a', '#1b3c64', '#070e1d', '#2d4966', '#d3efff', '#8bd8ff'],
    hell: ['#200a11', '#571a20', '#0e070b', '#321419', '#ffcf9a', '#ff7359'],
  };
  const [c0, c1, c2, c3, moon, accent] = palettes[zoneId] || palettes.forest;
  let scene = '';
  if (zoneId === 'forest') {
    scene = `
      <g opacity=".78">
        <path d="M0 440V262l25-48 18 37 27-92 31 96 27-55 34 83 29-38 38 76 28-47 36 82 35-57 35 78 37-49 37 68 27-37 23 46V440Z" fill="#0b1c18"/>
        <path d="M0 460V348l30-34 27 24 31-58 34 51 29-24 42 55 42-41 37 52 42-66 44 64 30-27 35 44 34-33 32 38v60H0Z" fill="#0d211b"/>
      </g>
      <g fill="none" stroke="#0a1815" stroke-linecap="round">
        <path d="M30 530V235M30 316l-26-42M30 290l30-48M30 370l24-34M451 530V260M451 338l27-44M451 380l-24-39M448 300l-15-36" stroke-width="19"/>
        <path d="M4 266c18-10 39-11 51 0M3 232c14-15 35-20 55-13M420 258c22-17 45-18 61-3M413 321c17-14 36-18 55-10" stroke-width="8"/>
        <path d="M64 462Q65 339 116 270Q166 329 170 462" stroke-width="22" opacity=".75"/>
        <path d="M88 462Q88 352 116 298Q144 352 146 462" stroke="#17352a" stroke-width="5" opacity=".55"/>
      </g>
      <g fill="#8ad39c" opacity=".32">
        <circle cx="92" cy="378" r="2.5"/><circle cx="142" cy="402" r="2"/><circle cx="77" cy="324" r="1.8"/><circle cx="157" cy="362" r="1.8"/>
      </g>
      <g fill="none" stroke="#0a1714" stroke-width="5" stroke-linecap="round" opacity=".9">
        <path d="M399 535q-8-50 3-95M394 460q-17-8-23-28M397 484q19-10 27-31M404 440q-8-14-4-30"/>
        <path d="M48 535q-7-42 1-74M48 485q-15-8-18-22M50 499q14-7 20-22"/>
      </g>`;
  } else if (zoneId === 'mine') {
    scene = `
      <path d="M0 0h480v170l-37-19-26 44-33-75-29 52-31-39-38 82-33-54-29 41-35-88-36 75-34-36-30 46-32-50-29 36-32-33Z" fill="#170b0c"/>
      <g fill="#0e0809">
        <path d="M24 520V178l24-10 13 25v327Z"/><path d="M432 520V175l22-12 19 24v333Z"/>
        <path d="M64 214h360v19H64zM92 238h24v282H92zM374 238h24v282h-24z"/>
      </g>
      <g fill="none" stroke="#9e5e37" stroke-opacity=".45" stroke-width="2">
        <path d="M74 231h346M100 246v260M382 246v260M16 180l32 20M440 180l28 20"/>
      </g>
      <path d="M178 520V330Q179 228 240 204Q301 228 302 330V520" fill="none" stroke="#120a0b" stroke-width="22"/>
      <path d="M190 520V335Q191 250 240 231Q289 250 290 335V520" fill="none" stroke="#c7582e" stroke-opacity=".32" stroke-width="3" stroke-dasharray="8 11"/>
      <g fill="none" stroke="#ff7a35" stroke-linecap="round" filter="url(#${u}blur)">
        <path d="M34 506 89 475 126 493 178 469" stroke-width="9" opacity=".8"/>
        <path d="M305 490 365 470 402 483 456 459" stroke-width="7" opacity=".65"/>
        <path d="M14 522q102-33 211-9t241-4v60H14Z" fill="#ff6e2c" stroke="none" opacity=".38"/>
      </g>
      <g fill="#31191a" stroke="#502a25" stroke-width="2">
        <polygon points="96,184 121,142 145,182"/><polygon points="154,178 172,137 190,174"/><polygon points="310,178 329,140 347,182"/><polygon points="360,190 382,146 405,190"/>
      </g>
      <g fill="#f5a15e" opacity=".55"><circle cx="143" cy="432" r="2.2"/><circle cx="332" cy="412" r="1.8"/><circle cx="107" cy="384" r="1.6"/><circle cx="381" cy="352" r="2"/></g>`;
  } else if (zoneId === 'swamp') {
    scene = `
      <g fill="#0a1c19">
        <path d="M0 480V330l24-30 10 26 17-66 16 56 18-27 17 39 21-18 34 58 28-34 45 51 33-62 37 55 35-35 31 49 32-44 24 30 27-53 16 42V480Z"/>
        <path d="M0 490V405l44-21 38 19 38-35 40 26 56-29 38 25 49-20 39 28 43-35 52 29 43-24v108H0Z" fill="#0a1514"/>
      </g>
      <g fill="none" stroke="#07120f" stroke-linecap="round">
        <path d="M34 530V230q-22-38-4-76M34 275q25-18 33-50M30 310q-18-6-24-29M447 530V210q21-29 7-70M447 266q-25-16-29-44M451 327q21-13 24-39" stroke-width="15"/>
        <path d="M6 140q19-17 36-13M6 162q20-10 32-2M446 126q18-13 34-8M453 147q15-11 27-7" stroke-width="5" opacity=".8"/>
      </g>
      <g fill="#0a1514" opacity=".95">
        <path d="M96 512q-4-43 23-56 30 14 24 56Z"/><path d="M324 518q-4-47 26-62 31 16 26 62Z"/>
        <rect x="96" y="440" width="48" height="10" rx="2"/><rect x="96" y="467" width="48" height="10" rx="2"/>
        <rect x="324" y="446" width="52" height="11" rx="2"/><rect x="324" y="475" width="52" height="11" rx="2"/>
      </g>
      <g fill="none" stroke="#69dcb9" stroke-opacity=".35" stroke-width="2" stroke-dasharray="5 7"><path d="M57 173v176M441 153v198M468 174v133M20 176v145"/></g>
      <g fill="#8ef3cf" opacity=".4"><circle cx="108" cy="409" r="2.5"/><circle cx="352" cy="397" r="2"/><circle cx="396" cy="427" r="2.2"/><circle cx="70" cy="460" r="1.6"/></g>`;
  } else if (zoneId === 'ice') {
    scene = `
      <g fill="none" stroke-linecap="round" filter="url(#${u}blur)">
        <path d="M-20 180Q100 80 220 155T500 120" stroke="#6fe6d1" stroke-width="27" opacity=".25"/>
        <path d="M-10 210Q120 120 250 180T500 162" stroke="#8db9ff" stroke-width="17" opacity=".25"/>
        <path d="M20 105Q140 45 250 110T480 66" stroke="#b18aff" stroke-width="15" opacity=".18"/>
      </g>
      <g fill="#0c1c33">
        <path d="M0 520V360l27-98 21 51 24-118 31 112 21-44 28 82v170Z"/>
        <path d="M480 520V350l-26-90-18 48-27-126-29 108-24-47-24 96v181Z"/>
        <path d="M70 520V432l38-86 35 87v87Z" fill="#122b49"/><path d="M336 520V422l42-98 39 97v99Z" fill="#102644"/>
      </g>
      <g fill="#bceaff" opacity=".35">
        <polygon points="48,250 54,360 42,360"/><polygon points="72,198 81,344 66,344"/><polygon points="406,188 419,352 400,352"/><polygon points="442,280 452,366 435,366"/>
      </g>
      <g fill="none" stroke="#a7dfff" stroke-linecap="round" opacity=".42">
        <path d="M174 520Q176 330 240 270Q304 330 306 520" stroke-width="4" stroke-dasharray="3 13"/>
        <path d="M152 520V344Q155 252 206 230M328 520V344Q325 252 274 230" stroke-width="8" stroke="#102a45"/>
      </g>`;
  } else {
    scene = `
      <g fill="#12080d">
        <path d="M0 490V310l30-22 21-92 23 59 26-152 31 127 24-39 31 94 29-60 38 85 35-39 37 70 32-75 28 69 38-102 22 93 29-33V490Z"/>
        <path d="M184 505V315l16-78 21 47 19-84 21 86 17-39 19 82v176Z" fill="#190a10"/>
      </g>
      <path d="M196 500V380Q197 288 240 267Q283 288 284 380V500" fill="none" stroke="#ff693d" stroke-opacity=".55" stroke-width="9" filter="url(#${u}blur)"/>
      <path d="M206 500V384Q207 305 240 289Q273 305 274 384V500" fill="none" stroke="#ffb46d" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="5 9"/>
      <g fill="none" stroke="#ff6b3b" stroke-linecap="round">
        <path d="M12 499 78 478l43 12 50-26" stroke-width="10" opacity=".8" filter="url(#${u}blur)"/>
        <path d="M292 484l48-19 53 13 54-22 33 10" stroke-width="8" opacity=".8" filter="url(#${u}blur)"/>
        <path d="M0 520q124 18 248 3t232 5v60H0Z" fill="#bf3f24" stroke="none" opacity=".5"/>
      </g>
      <g fill="#ff9a61" opacity=".55"><circle cx="86" cy="406" r="2"/><circle cx="117" cy="325" r="1.3"/><circle cx="368" cy="387" r="2.2"/><circle cx="402" cy="321" r="1.5"/><circle cx="337" cy="250" r="1.4"/><circle cx="143" cy="273" r="1.2"/></g>`;
  }
  return `<svg class="arena-bg-svg" viewBox="0 0 480 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c0}"/><stop offset=".48" stop-color="${c1}"/><stop offset=".86" stop-color="${c2}"/></linearGradient>
      <radialGradient id="${u}moon" cx="50%" cy="50%" r="50%"><stop stop-color="${moon}" stop-opacity=".9"/><stop offset=".28" stop-color="${moon}" stop-opacity=".38"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}ground" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c3}"/><stop offset=".28" stop-color="${c2}"/><stop offset="1" stop-color="#05070a"/></linearGradient>
      <radialGradient id="${u}stage" cx="50%" cy="50%" r="50%"><stop stop-color="${accent}" stop-opacity=".26"/><stop offset=".7" stop-color="${c2}" stop-opacity=".26"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
      <filter id="${u}blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    <rect width="480" height="660" fill="url(#${u}sky)"/>
    <circle cx="354" cy="112" r="180" fill="url(#${u}moon)"/>
    <circle cx="354" cy="112" r="47" fill="${moon}" opacity=".76"/>
    <circle cx="337" cy="101" r="10" fill="#000" opacity=".09"/><circle cx="370" cy="129" r="15" fill="#000" opacity=".07"/><circle cx="362" cy="91" r="6" fill="#000" opacity=".07"/>
    <g fill="#fff" opacity=".35">
      <circle cx="34" cy="48" r="1.3"/><circle cx="92" cy="88" r=".9"/><circle cx="148" cy="39" r="1.1"/><circle cx="222" cy="76" r=".9"/><circle cx="284" cy="34" r="1.2"/><circle cx="428" cy="63" r="1"/><circle cx="456" cy="164" r=".9"/><circle cx="58" cy="145" r=".8"/>
    </g>
    ${scene}
    <path d="M0 524Q86 492 182 514T360 507T480 523V660H0Z" fill="url(#${u}ground)"/>
    <ellipse cx="240" cy="564" rx="190" ry="42" fill="url(#${u}stage)"/>
    <ellipse cx="240" cy="568" rx="138" ry="24" fill="none" stroke="${accent}" stroke-opacity=".22" stroke-width="1.5" stroke-dasharray="2 12"/>
    <ellipse cx="240" cy="570" rx="68" ry="11" fill="#000" opacity=".42"/>
    <g fill="none" stroke="#030608" stroke-linecap="round" opacity=".95">
      <path d="M0 584q38-22 69-19l-16 35-24 52H0Z" fill="#05080b"/><path d="M480 590q-44-29-83-19l19 27 35 55h29Z" fill="#05080b"/>
      <path d="M38 590q8-30-4-48M54 606q12-21 10-41M444 596q-10-33 2-52M425 606q-13-19-13-37" stroke-width="4"/>
    </g>
    <rect width="480" height="660" fill="url(#${u}vignette)"/>
    <defs><radialGradient id="${u}vignette" cx="50%" cy="46%" r="75%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#020306" stop-opacity=".72"/></radialGradient></defs>
  </svg>`;
}

// ───────────────────────────── Сундук ─────────────────────────────
export function lootChestArt(cls = '') {
  const u = nid('ch');
  return `<svg class="chest-svg ${cls}" viewBox="0 0 180 132" aria-hidden="true">
    <defs>
      <radialGradient id="${u}glow" cx="50%" cy="55%" r="55%"><stop stop-color="#ffc567" stop-opacity=".5"/><stop offset="1" stop-color="#ffc567" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}wood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a2c24"/><stop offset=".5" stop-color="#321b1b"/><stop offset="1" stop-color="#190e12"/></linearGradient>
      <linearGradient id="${u}gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0ba"/><stop offset=".45" stop-color="#e2aa56"/><stop offset="1" stop-color="#8c5129"/></linearGradient>
      <linearGradient id="${u}lid" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6b3528"/><stop offset="1" stop-color="#371c1c"/></linearGradient>
    </defs>
    <ellipse cx="90" cy="72" rx="88" ry="64" fill="url(#${u}glow)"/>
    <g fill="none" stroke="#ffd27c" stroke-opacity=".5" stroke-width="1.3" stroke-linecap="round">
      <path d="M18 42 25 31M12 55h9M162 42l-7-11M168 55h-9"/><path d="M42 20 46 12M138 20l-4-8"/>
    </g>
    <ellipse cx="90" cy="119" rx="63" ry="10" fill="#000" opacity=".55"/>
    <path d="M32 59C32 36 54 25 90 25s58 11 58 34v11H32V59Z" fill="url(#${u}lid)" stroke="url(#${u}gold)" stroke-width="3"/>
    <path d="M42 53C45 38 62 32 90 32s45 6 48 21" fill="none" stroke="#d39c54" stroke-width="2"/>
    <path d="M28 68h124v45H28z" fill="url(#${u}wood)" stroke="url(#${u}gold)" stroke-width="3.4"/>
    <path d="M28 79h124M28 102h124" stroke="#b77d43" stroke-width="2" opacity=".75"/>
    <rect x="74" y="58" width="32" height="42" rx="5" fill="url(#${u}gold)" stroke="#5e321f" stroke-width="2"/>
    <path d="M90 66 99 79l-3 11 3 3H81l3-3-3-11 9-13Z" fill="#2a171c" stroke="#ffeab9" stroke-width="1.2"/>
    <circle cx="90" cy="83" r="4" fill="#ffd677"/>
    <g fill="url(#${u}gold)"><rect x="24" y="63" width="9" height="54" rx="2"/><rect x="147" y="63" width="9" height="54" rx="2"/><circle cx="28.5" cy="89" r="2" fill="#5e321f"/><circle cx="151.5" cy="89" r="2" fill="#5e321f"/></g>
    <path d="M46 43C55 34 70 31 82 31" fill="none" stroke="#ffdb9e" stroke-opacity=".42" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

// ───────────────────────────── Портреты героев ─────────────────────────────
function heroDefs(u, a, b, c, d) {
  return `<defs>
    <radialGradient id="${u}bg" cx="50%" cy="38%" r="76%"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="#090b10"/></radialGradient>
    <linearGradient id="${u}skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe1c4"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
    <filter id="${u}glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;
}

const HERO_ART = {
  jugger: (u) => `${heroDefs(u, '#b24a28', '#351613', '#e8c59d', '#8b674b')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g opacity=".8"><path d="M16 95C8 69 12 35 28 11l5 2c-12 27-12 55-3 80Z" fill="#e6d0aa"/><path d="M28 11c8 19 9 47 3 72" fill="none" stroke="#ffb35b" stroke-width="1.4"/></g>
    <g fill="#ff9a54" opacity=".25"><circle cx="22" cy="24" r="2"/><circle cx="82" cy="16" r="1.3"/><circle cx="88" cy="40" r="2.2"/><circle cx="13" cy="56" r="1.2"/></g>
    <path d="M2 104C7 81 22 75 37 72h27c18 3 31 14 37 32Z" fill="#4a2018"/>
    <path d="M8 92c13-12 24-17 34-18l-8 24-6 8H7Z" fill="#a74423"/>
    <path d="M92 92c-13-12-25-17-36-18l8 24 6 8h20Z" fill="#7d321f"/>
    <path d="M31 71c7-7 15-8 20-3l3 14-13 1-11-4Z" fill="#d5b68d" opacity=".85"/>
    <path d="M49 72c6-5 13-4 19 1l1 12H46Z" fill="#efd3ab" opacity=".8"/>
    <path d="M29 52C29 31 39 17 51 17s22 15 21 37c-1 15-9 25-21 27-13-2-21-13-22-29Z" fill="#84331d"/>
    <path d="M34 48c2-18 9-26 17-27 10 1 16 10 17 26l-4-9-4 9-5-10-5 11-5-9-4 8Z" fill="#bf5329"/>
    <path d="M37 48c1-9 6-15 13-17 8 1 13 7 15 17l-2 16c-3 8-8 12-13 12s-10-4-12-12l-1-16Z" fill="url(#${u}skin)"/>
    <path d="M38 42c7-4 22-4 29 0" fill="none" stroke="#6d4c32" stroke-width="1.2"/>
    <g filter="url(#${u}glow)" fill="#ff8d32"><path d="M41 46c3-3 7-3 10 0-3 3-7 3-10 0Z"/><path d="M55 46c3-3 7-3 10 0-3 3-7 3-10 0Z"/></g>
    <path d="M47 55c2-1 5-1 7 0M49 63c3 1 7 1 9-1" fill="none" stroke="#684632" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M51 25c0 5-1 9-2 12 3 2 7 2 10 0-2-3-3-7-3-12Z" fill="#7d2e1a" opacity=".7"/>
    <path d="M13 98h74v6H13z" fill="#000" opacity=".18"/>`,

  cm: (u) => `${heroDefs(u, '#2f8bb9', '#102038', '#f0d9cf', '#a2788c')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="#c4f2ff" opacity=".55"><polygon points="50,5 55,25 45,25"/><polygon points="27,17 37,33 29,38 21,25"/><polygon points="73,17 63,33 71,38 79,25"/><polygon points="10,44 24,44 20,55 12,55"/><polygon points="90,44 76,44 80,55 88,55"/></g>
    <g fill="none" stroke="#b6efff" stroke-opacity=".32" stroke-width="1"><circle cx="50" cy="43" r="34"/><path d="M16 43h68M50 9v68" stroke-dasharray="1 6"/></g>
    <g fill="#e6f8ff" opacity=".7"><circle cx="18" cy="25" r="1.4"/><circle cx="86" cy="18" r="1.1"/><circle cx="89" cy="65" r="1.4"/><circle cx="10" cy="70" r="1"/></g>
    <path d="M2 104C7 83 22 77 37 74h26c17 3 31 12 36 30Z" fill="#d7edf6"/>
    <path d="M7 97c9-10 19-17 31-20l-7 19-5 9H6Z" fill="#93bdd4"/><path d="M93 97c-10-11-21-17-32-20l7 19 5 9h21Z" fill="#7ca8c2"/>
    <path d="M26 68c5-18 13-29 22-31 11-9 25-6 33 3 4 16 1 29-5 40l-5-20c-9 3-23 4-35 0l-4 19Z" fill="#eaf9ff"/>
    <path d="M34 44c5-8 12-12 20-12 8 0 15 5 18 15" fill="none" stroke="#99cbdf" stroke-width="2"/>
    <path d="M34 27 50 6l17 21-9-3-8 11-9-11Z" fill="#b6ecff" stroke="#edfbff" stroke-width="1"/>
    <path d="M37 51c2-5 7-8 13-8 7 0 12 3 15 8l-2 17c-3 8-7 12-13 12s-10-4-13-12l-2-17Z" fill="url(#${u}skin)"/>
    <path d="M28 57c3-22 11-34 23-34 13 0 21 11 25 33-7-7-10-15-11-21-6 12-24 20-37 22Z" fill="#eaf9ff"/>
    <path d="M41 51c3-2 7-2 10 0M57 51c3-2 7-2 10 0" fill="none" stroke="#7ca5bb" stroke-width="1.2" stroke-linecap="round"/>
    <g filter="url(#${u}glow)" fill="#3bdbff"><ellipse cx="44" cy="56" rx="3.5" ry="2"/><ellipse cx="64" cy="56" rx="3.5" ry="2"/></g>
    <path d="M51 60l-2 7 5 1M46 72c4 2 9 2 13-1" fill="none" stroke="#9d7180" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M72 61c4 3 5 8 3 12" fill="none" stroke="#bfe8f5" stroke-width="2.2" stroke-linecap="round"/>`,

  lina: (u) => `${heroDefs(u, '#c54722', '#391313', '#f8d2b6', '#a56358')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="none" stroke-linecap="round"><path d="M18 88C4 68 7 42 22 25c-4 18 1 32 9 43 8 12 6 23-2 34" stroke="#ffbc56" stroke-width="7" opacity=".35"/><path d="M83 85c14-20 12-46-2-64 5 18 0 33-8 45-8 12-5 25 2 35" stroke="#ff6938" stroke-width="8" opacity=".32"/><path d="M22 78c-9-13-7-31 4-44" stroke="#ffe19b" stroke-width="2"/></g>
    <g fill="#ffd36c" opacity=".7"><circle cx="19" cy="24" r="1.5"/><circle cx="84" cy="34" r="1.8"/><circle cx="77" cy="13" r="1.2"/><circle cx="12" cy="53" r="1.2"/></g>
    <path d="M1 104C7 83 22 77 36 74h28c16 3 31 12 36 30Z" fill="#571a1d"/>
    <path d="M23 83c8-12 18-18 28-20l-5 34-16 1Z" fill="#bc3926"/><path d="M77 83c-8-12-18-18-28-20l5 34 16 1Z" fill="#932b22"/>
    <path d="M37 68 49 78l13-10 13 9-5 10H40l-6-9Z" fill="#efb657"/>
    <path d="M25 52C23 29 37 14 51 14c17 0 29 16 25 40-1 11-4 22-13 29L50 91 38 82c-8-7-12-18-13-30Z" fill="#ec5e2e"/>
    <path d="M35 49c2-18 9-26 16-27 9-1 16 7 19 27l-5-8-4 8-6-11-6 11-5-9-4 9Z" fill="#ff9a42"/>
    <path d="M38 50c2-9 7-15 14-16 7 1 12 7 14 16l-2 17c-3 8-7 12-12 12s-10-4-13-12l-1-17Z" fill="url(#${u}skin)"/>
    <path d="M41 51c3-2 7-2 9 0M56 51c3-2 6-2 9 0" fill="none" stroke="#7d382b" stroke-width="1.4" stroke-linecap="round"/>
    <g filter="url(#${u}glow)" fill="#ffd55a"><ellipse cx="45" cy="56" rx="3.2" ry="2"/><ellipse cx="62" cy="56" rx="3.2" ry="2"/></g>
    <path d="M51 60l-2 7 5 1M45 72c4 3 10 3 14-1" fill="none" stroke="#8b3e3e" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="80" cy="34" r="8" fill="#ff8b39" opacity=".28" filter="url(#${u}glow)"/><circle cx="80" cy="34" r="4.5" fill="#ffd36c" filter="url(#${u}glow)"/>
    <path d="M80 28c4 2 4 8 0 11-3-3-3-8 0-11Z" fill="#ff7036"/>`,

  sven: (u) => `${heroDefs(u, '#357bc4', '#101c37', '#d8e4ed', '#718ba6')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="none" stroke="#8bc5ff" stroke-opacity=".28" stroke-width="2"><path d="M8 36h84M50 8l16 38M50 8 34 46" stroke-dasharray="2 7"/></g>
    <g fill="#b6dcff" opacity=".5"><circle cx="17" cy="22" r="1.4"/><circle cx="86" cy="28" r="1.8"/><circle cx="80" cy="11" r="1.2"/><circle cx="11" cy="58" r="1.1"/></g>
    <path d="M0 104C5 82 20 74 35 72h30c17 3 31 12 36 32Z" fill="#182b49"/>
    <path d="M6 92c10-12 21-18 33-19l-7 27-5 5H5Z" fill="#3d6da3"/><path d="M94 92c-10-12-21-18-34-19l8 27 5 5h21Z" fill="#2d5685"/>
    <g fill="#95b3cc"><path d="M7 78 22 66l8 11-9 12-12 3Z"/><path d="M93 78 78 66l-8 11 9 12 12 3Z"/></g>
    <path d="M31 46C31 25 40 13 51 13c13 0 21 13 20 34l-3 32H34l-3-33Z" fill="#3d6187"/>
    <path d="M35 43c2-17 8-25 16-26 9 1 15 10 16 27L61 57l-8-6-9 8-8-10Z" fill="#7398bd"/>
    <path d="M37 45c3-3 9-3 12 0l-1 4-10 1Z" fill="#10233d"/><path d="M53 45c4-3 9-2 12 1l-2 4-10-1Z" fill="#10233d"/>
    <g filter="url(#${u}glow)" fill="#7fdcff"><path d="M40 46h7l1 3-8 1Z"/><path d="M54 46h7l1 4-8-1Z"/></g>
    <path d="M50 33v39M44 74h13" fill="none" stroke="#aac9e1" stroke-width="2" stroke-linecap="round"/>
    <path d="M32 68c11 5 27 5 38 0l3 8H29Z" fill="#b28b55"/>
    <path d="M44 22 51 5l8 17-8 4Z" fill="#8bb6dc" stroke="#d5edff" stroke-width="1.2"/>
    <path d="M43 19c-3-7 3-12 8-9 5-3 11 2 8 9" fill="none" stroke="#dceeff" stroke-width="3" stroke-linecap="round"/>`,

  pa: (u) => `${heroDefs(u, '#6847b8', '#171128', '#d8bfe4', '#77578f')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="none" stroke-linecap="round"><path d="M23 91C6 74 4 48 18 24c-2 20 7 33 15 42Z" stroke="#70eedb" stroke-width="3" opacity=".85"/><path d="M77 91c17-17 19-43 5-67 2 20-7 33-15 42Z" stroke="#70eedb" stroke-width="3" opacity=".85"/><path d="M17 26c-1 18 5 31 15 41M83 26c1 18-5 31-15 41" fill="none" stroke="#d7fff8" stroke-width="1"/></g>
    <g fill="#78e5d7" opacity=".35"><circle cx="13" cy="45" r="1.2"/><circle cx="88" cy="52" r="1.6"/><circle cx="83" cy="15" r="1.1"/></g>
    <path d="M2 104c5-22 20-29 37-32h24c17 3 31 10 36 32Z" fill="#221b38"/>
    <path d="M11 93c10-10 21-16 32-18l-4 18-8 8H8Z" fill="#564180"/><path d="M89 93c-10-10-21-16-33-18l5 18 7 8h23Z" fill="#44336a"/>
    <path d="M25 57C25 31 37 14 52 13c17 2 26 20 24 47L72 80 51 90 31 78Z" fill="#2c2148"/>
    <path d="M33 49c2-12 8-20 17-22 10 0 17 9 18 22l-3 20-17 16-15-18Z" fill="url(#${u}skin)"/>
    <path d="M37 40c4-9 11-14 18-15 7 2 12 9 14 19-7-5-10-9-12-14-5 9-12 13-20 16Z" fill="#e8dcf1"/>
    <path d="M39 52c3-2 7-2 10 0M55 52c3-3 8-3 11-1" fill="none" stroke="#50416e" stroke-width="1.5"/>
    <g filter="url(#${u}glow)"><path d="M43 56c3-2 6-2 8 0-2 3-6 3-8 0Z" fill="#73f2e1"/></g>
    <path d="M57 56c2-2 6-2 8 0-2 3-5 3-8 0Z" fill="#30243f"/>
    <path d="M35 67c10 6 24 7 35 0l-2 12-17 10-14-10Z" fill="#3c2b5c"/>
    <path d="M42 72c5 2 13 2 19-1" fill="none" stroke="#6e5993" stroke-width="1.2"/>
    <path d="M51 40c-2 5-3 9-1 13" fill="none" stroke="#bca4d5" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M72 63c4 7 3 16-2 23" fill="none" stroke="#7865a1" stroke-width="3" stroke-linecap="round"/>`,

  invoker: (u) => `${heroDefs(u, '#8e55cf', '#201133', '#f2d4c5', '#9d708f')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="none" stroke="#dcb9ff" stroke-opacity=".32" stroke-width="1"><circle cx="50" cy="46" r="38" stroke-dasharray="2 5"/><ellipse cx="50" cy="46" rx="38" ry="14"/><ellipse cx="50" cy="46" rx="14" ry="38"/></g>
    <g filter="url(#${u}glow)"><circle cx="17" cy="30" r="5.5" fill="#ff9d4d"/><circle cx="84" cy="28" r="5.5" fill="#70ddff"/><circle cx="81" cy="68" r="4.5" fill="#d094ff"/></g>
    <g fill="#fff" opacity=".65"><circle cx="15" cy="28" r="1.3"/><circle cx="82" cy="26" r="1.3"/><circle cx="79" cy="66" r="1"/></g>
    <path d="M0 104c6-22 21-29 36-32h29c17 3 30 11 35 32Z" fill="#321b4e"/>
    <path d="M20 78 38 63l12 17 12-17 19 15-6 17H26Z" fill="#d6a757"/>
    <path d="M28 78 38 67l9 12-8 10-10-2Z" fill="#702a49"/><path d="M72 78 62 67l-9 12 8 10 10-2Z" fill="#57213e"/>
    <path d="M32 46C32 25 41 14 51 13c13 1 21 12 20 33l-3 26H35Z" fill="#8f6ba8"/>
    <path d="M24 48C25 27 36 11 52 9c12 5 21 18 24 38-7-6-12-15-15-25-8 14-22 23-37 26Z" fill="#f1e5f0"/>
    <path d="M36 49c3-9 8-13 15-14 8 1 13 6 15 15l-3 19c-2 7-7 11-12 11s-10-4-13-11l-2-20Z" fill="url(#${u}skin)"/>
    <path d="M40 50c3-2 6-2 9 0M56 50c3-2 6-2 9 0" fill="none" stroke="#76506c" stroke-width="1.2"/>
    <g filter="url(#${u}glow)" fill="#d797ff"><ellipse cx="44.5" cy="55" rx="3" ry="1.8"/><ellipse cx="60.5" cy="55" rx="3" ry="1.8"/></g>
    <path d="M51 59l-2 6 4 1M46 71c4 2 8 2 12-1" fill="none" stroke="#8c5b74" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M43 33c5-3 12-3 17 0" fill="none" stroke="#d2c3dc" stroke-width="1.6" stroke-linecap="round"/>`,

  drow: (u) => `${heroDefs(u, '#394e9c', '#11162f', '#c0bfe6', '#646696')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="none" stroke="#c5d7ff" stroke-linecap="round"><path d="M19 93C6 66 8 34 24 12" stroke-width="2.2"/><path d="M24 12c18 21 18 57 1 81" stroke-width="1" opacity=".5"/><path d="M19 93 11 84M24 12 32 7" stroke-width="2"/></g>
    <g fill="#dbe9ff" opacity=".5"><circle cx="84" cy="19" r="1.4"/><circle cx="77" cy="43" r="1"/><circle cx="89" cy="62" r="1.6"/><circle cx="10" cy="34" r="1"/></g>
    <path d="M1 104c6-23 21-29 36-32h27c17 3 31 11 36 32Z" fill="#131c3a"/>
    <path d="M18 69C22 43 35 25 51 14c17 12 29 29 32 55l-15 20-17-7-18 7Z" fill="#1c294e"/>
    <path d="M34 46c3-11 9-18 17-20 9 2 15 9 17 20l-3 22c-3 8-8 12-14 12s-11-4-14-12l-3-22Z" fill="url(#${u}skin)"/>
    <path d="M29 47C33 25 42 14 52 13c11 3 19 14 21 33-5-6-9-12-11-19-7 12-18 19-33 20Z" fill="#edf0ff"/>
    <path d="M46 49c3-2 7-2 10 0M60 51c3-2 6-2 9 0" fill="none" stroke="#545985" stroke-width="1.3"/>
    <g filter="url(#${u}glow)" fill="#c5f1ff"><ellipse cx="45" cy="55" rx="3" ry="1.8"/><ellipse cx="64" cy="55" rx="3" ry="1.8"/></g>
    <path d="M53 59l-3 8 5 1M48 72c4 2 8 1 11-2" fill="none" stroke="#525682" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M33 45c5-4 11-4 16-1M53 44c5-3 10-2 15 2" fill="none" stroke="#303d72" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M74 73c4 6 4 14 0 20" fill="none" stroke="#5168a0" stroke-width="3" stroke-linecap="round"/>`,

  axe: (u) => `${heroDefs(u, '#b4382b', '#2c1010', '#dc7452', '#762c2a')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g opacity=".6"><path d="M9 89 2 49c8 13 18 20 29 21l-7 18Z" fill="#b9a38b"/><path d="M91 89l7-40c-8 13-18 20-29 21l7 18Z" fill="#b9a38b"/><path d="M5 52c8 9 16 14 25 16M95 52c-8 9-16 14-25 16" fill="none" stroke="#f2d7ae" stroke-width="2"/></g>
    <path d="M0 104c5-22 19-29 35-32h30c17 3 31 11 35 32Z" fill="#311917"/>
    <path d="M6 91c11-12 22-18 34-20l-5 21-7 8H5Z" fill="#785447"/><path d="M94 91c-11-12-22-18-34-20l5 21 7 8h22Z" fill="#614137"/>
    <path d="M23 72c6-7 13-9 20-6M77 72c-6-7-13-9-20-6" fill="none" stroke="#b89870" stroke-width="3" stroke-linecap="round"/>
    <path d="M33 45C32 27 40 16 51 15c13 0 21 12 19 31l-3 25H35Z" fill="#6c2c2c"/>
    <path d="M39 47c2-10 7-16 13-18 7 2 12 8 14 18l-3 22c-3 7-7 11-12 11s-10-4-12-11l0-22Z" fill="url(#${u}skin)"/>
    <path d="M39 48c4-3 9-3 12-1M55 47c4-2 8-1 11 2" fill="none" stroke="#482020" stroke-width="2.4" stroke-linecap="round"/>
    <g filter="url(#${u}glow)" fill="#ffbf43"><ellipse cx="44.5" cy="54" rx="3.2" ry="1.8"/><ellipse cx="61.5" cy="54" rx="3.2" ry="1.8"/></g>
    <path d="M51 58c-1 4-3 7-5 8 3 2 6 2 9 0-2-1-3-4-4-8Z" fill="#9f4b3c"/>
    <path d="M43 73c6 3 14 3 20 0" fill="none" stroke="#401b1b" stroke-width="2" stroke-linecap="round"/>
    <g fill="#f3dfb9"><path d="m42 75 3 9 2-10Z"/><path d="m59 75-3 9-2-10Z"/></g>
    <path d="M44 29c-3-11 3-21 11-23 3 9 10 10 15 6-2 10-9 17-18 18Z" fill="#191317"/>
    <circle cx="73" cy="63" r="4" fill="none" stroke="#e9b553" stroke-width="2"/>
    <path d="M29 83 37 74l5 11-6 8Z" fill="#d0a160"/><path d="M71 83 63 74l-5 11 6 8Z" fill="#b88a50"/>`,

  zeus: (u) => `${heroDefs(u, '#3a7dbe', '#121b3e', '#e6ba96', '#8e6659')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="none" stroke-linecap="round"><path d="M13 22 27 42l-9 3 16 23" stroke="#aee6ff" stroke-width="1.7" opacity=".6"/><path d="M87 17 75 38l8 4-13 19" stroke="#ffe29a" stroke-width="1.7" opacity=".6"/><path d="M7 68h13M82 75h11M80 17l5-6" stroke="#fff" stroke-width="1.2" opacity=".5"/></g>
    <path d="M0 104c6-22 21-29 35-32h30c17 3 31 11 35 32Z" fill="#14254e"/>
    <path d="M6 91c11-12 22-18 34-20l-5 21-7 8H5Z" fill="#315d99"/><path d="M94 91c-11-12-22-18-34-20l5 21 7 8h22Z" fill="#254a80"/>
    <path d="M27 70c8-7 16-9 24-9s17 2 24 9l-6 15-18 8-19-8Z" fill="#e9e7df"/>
    <path d="M35 50c2-12 8-19 16-20 9 1 15 8 17 20l-3 20c-4 8-8 11-14 11s-11-3-14-11l-2-20Z" fill="url(#${u}skin)"/>
    <path d="M26 45C28 26 39 15 51 14c13 2 22 13 25 33-7-4-13-12-16-22-7 10-19 17-34 20Z" fill="#edf1f4"/>
    <path d="M39 60c3-2 6-2 9-1M57 59c3-1 6 0 9 2" fill="none" stroke="#eef1f0" stroke-width="5" stroke-linecap="round"/>
    <path d="M36 69c1 17 8 28 16 33 9-6 16-17 17-34-5 6-10 9-17 9-6 0-11-3-16-8Z" fill="#eef1f4"/>
    <path d="M40 67c4 4 8 6 12 6s8-2 12-6" fill="none" stroke="#a38574" stroke-width="1.6"/>
    <g filter="url(#${u}glow)" fill="#bfefff"><ellipse cx="45" cy="55" rx="3.2" ry="1.8"/><ellipse cx="61" cy="55" rx="3.2" ry="1.8"/></g>
    <path d="M42 42c3-3 8-3 11 0M56 42c3-3 8-3 11 0" fill="none" stroke="#f4f8ff" stroke-width="2.3" stroke-linecap="round"/>
    <path d="m59 42 4 6-5-1" fill="#ffe08b"/><path d="m60 48 3 5-4-1" fill="#ffe08b"/>
    <path d="M44 28c3-7 9-11 15-12 4 7 3 13-2 19M57 35c4-7 10-10 15-9" fill="none" stroke="#f4f7fb" stroke-width="4" stroke-linecap="round"/>
    <path d="M36 38c7-5 22-5 29 0" fill="none" stroke="#e8bb5b" stroke-width="3" stroke-linecap="round"/>
    <g fill="#e8bb5b"><ellipse cx="38" cy="36" rx="4" ry="2.2" transform="rotate(-28 38 36)"/><ellipse cx="50" cy="32" rx="4" ry="2.2"/><ellipse cx="63" cy="36" rx="4" ry="2.2" transform="rotate(28 63 36)"/></g>`,
  void: (u) => `${heroDefs(u, '#8e4dca', '#1a1034', '#c6a2db', '#5c3a80')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="none" stroke="#d8b8ff" stroke-opacity=".55"><ellipse cx="50" cy="48" rx="39" ry="17" transform="rotate(-24 50 48)"/><ellipse cx="50" cy="48" rx="39" ry="17" transform="rotate(28 50 48)"/><ellipse cx="50" cy="48" rx="22" ry="42"/></g>
    <g fill="#caa8ff" opacity=".55"><circle cx="11" cy="37" r="1.7"/><circle cx="89" cy="34" r="1.4"/><circle cx="73" cy="8" r="1.2"/><circle cx="27" cy="83" r="1.2"/></g>
    <path d="M0 104c6-22 21-28 35-31h30c17 3 31 10 35 31Z" fill="#21132f"/>
    <path d="M7 90c11-12 22-17 34-19l-5 22-7 7H6Z" fill="#9d7a4d"/><path d="M93 90c-11-12-22-17-34-19l5 22 7 7h22Z" fill="#80623f"/>
    <path d="M25 50C24 27 35 12 51 11c17 1 27 18 24 44l-5 26-19 10-20-10Z" fill="#493167"/>
    <path d="M35 48c1-10 7-18 16-19 10 1 16 9 17 20l-3 22-14 12-14-12Z" fill="url(#${u}skin)"/>
    <path d="M35 38c7-12 23-15 31-2-9-4-15-3-18 2-4-4-8-4-13 0Z" fill="#6a448b"/>
    <path d="M50 35c-2 12-2 24 0 36" fill="none" stroke="#8057a4" stroke-width="2" stroke-linecap="round"/>
    <g fill="none" stroke="#e2c8ff" opacity=".48" stroke-width="1.2"><ellipse cx="45" cy="58" rx="5" ry="2.3"/><ellipse cx="61" cy="58" rx="5" ry="2.3"/><path d="M43 71c5 3 11 3 16 0"/></g>
    <path d="M41 70c6 3 12 3 18-1" fill="none" stroke="#3d255a" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M45 77c4 1 8 1 12-1" fill="none" stroke="#c39dde" stroke-width="1.3"/>
    <path d="M27 46c-4-5-5-11-4-16M74 46c4-5 5-11 4-16" fill="none" stroke="#ad8bcf" stroke-width="2" stroke-linecap="round"/>
    <circle cx="50" cy="49" r="33" fill="none" stroke="#d8b7ff" stroke-opacity=".2" stroke-dasharray="2 8"/>`,

  qop: (u) => `${heroDefs(u, '#c14386', '#311036', '#ef9fce', '#8e457f')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="#5e1c58" opacity=".8"><path d="M10 82C-2 59 6 33 27 18c-10 18-3 34 12 45 4 9 2 17-6 24Z"/><path d="M90 82c12-23 4-49-17-64 10 18 3 34-12 45-4 9-2 17 6 24Z"/></g>
    <g fill="none" stroke="#f58cc1" stroke-opacity=".45" stroke-width="1.3"><path d="M10 82C0 57 8 32 27 18M90 82c10-25 2-50-17-64M13 66c3 9 8 14 15 17M87 66c-3 9-8 14-15 17"/></g>
    <g fill="#ffc0e4" opacity=".55"><circle cx="86" cy="16" r="1.4"/><circle cx="11" cy="18" r="1.2"/><circle cx="90" cy="49" r="1.4"/></g>
    <path d="M0 104c6-22 20-29 35-32h30c17 3 31 11 35 32Z" fill="#3b153c"/>
    <path d="M25 73c8-13 18-19 26-19 10 0 20 6 26 20l-10 16H33Z" fill="#c89a4b"/>
    <path d="M39 68 50 80l12-13-5 20H44Z" fill="#5a1b4d"/>
    <path d="M27 48C26 26 38 15 52 14c12 7 21 20 22 39l-5 19-18 11-20-10Z" fill="#71306e"/>
    <path d="M34 26c-6-12-2-22 5-23 0 11 8 15 15 14 6-6 10-14 9-21 9 10 7 24-1 35Z" fill="#2a1631"/>
    <path d="M37 49c1-11 6-17 14-18 8 1 14 7 15 18l-3 21c-3 7-7 10-12 10s-10-3-12-10l-2-21Z" fill="url(#${u}skin)"/>
    <path d="M35 35c4-13 12-20 22-19 6 3 11 9 14 18-8-6-12-7-16-4-6 4-12 5-20 5Z" fill="#361b3e"/>
    <g filter="url(#${u}glow)" fill="#ffe46a"><ellipse cx="45" cy="55" rx="3.3" ry="2"/><ellipse cx="62" cy="55" rx="3.3" ry="2"/></g>
    <path d="M40 50c3-2 7-2 10 0M56 50c3-2 7-2 10 0" fill="none" stroke="#5e224f" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M46 71c3 2 8 2 11-1-1 5-3 8-6 8s-4-3-5-7Z" fill="#9c245f"/>
    <circle cx="50" cy="35" r="3" fill="#ffca62"/><path d="M50 28l1.5 4 3 1-3 1-1.5 4-1.5-4-3-1 3-1Z" fill="#ffe7a0"/>
    <path d="M18 28c-2 7-1 14 3 20M82 28c2 7 1 14-3 20" fill="none" stroke="#ffca62" stroke-width="2.4" stroke-linecap="round"/>`,

  es: (u) => `${heroDefs(u, '#9c6435', '#271b14', '#c88c5e', '#6c412d')}
    <rect width="100" height="100" fill="url(#${u}bg)"/>
    <g fill="#c4a271" opacity=".38"><polygon points="17,83 7,50 24,60 29,29 40,58 41,84"/><polygon points="83,83 93,50 76,60 71,29 60,58 59,84"/></g>
    <g fill="#f1d297" opacity=".3"><circle cx="15" cy="24" r="1.5"/><circle cx="85" cy="18" r="1.3"/><circle cx="88" cy="46" r="2"/><circle cx="11" cy="53" r="1.2"/></g>
    <path d="M0 104c5-22 20-29 35-32h31c17 3 30 11 34 32Z" fill="#352319"/>
    <path d="M7 92c10-12 22-18 34-20l-5 22-8 8H5Z" fill="#75543b"/><path d="M93 92c-10-12-22-18-34-20l5 22 8 8h22Z" fill="#5d4230"/>
    <path d="M22 62c-8 3-11 11-6 17l17-6Z" fill="#c5a474"/><path d="M78 62c8 3 11 11 6 17l-17-6Z" fill="#b18e62"/>
    <path d="M28 47c1-15 10-25 23-26 14 1 23 11 24 27l-4 23-20 13-20-13Z" fill="#855d3f"/>
    <path d="M35 49c2-11 8-17 16-18 9 1 15 7 17 18l-3 21c-3 8-8 11-14 11s-11-3-14-11l-2-21Z" fill="url(#${u}skin)"/>
    <path d="M30 45c-6-5-9-15-5-24 4 2 8 7 9 13 4-7 11-12 19-12 8 0 15 5 19 12 2-6 5-10 9-12 4 9 1 19-7 25-8-8-20-11-34-7l-10 5Z" fill="#594536"/>
    <path d="M34 36c-6-3-12-11-12-19 7 2 14 8 17 14M66 36c6-3 12-11 12-19-7 2-14 8-17 14" fill="#d4bb8e" stroke="#6f563b" stroke-width="1.3"/>
    <g filter="url(#${u}glow)" fill="#ffd35d"><ellipse cx="44.5" cy="56" rx="3.4" ry="2"/><ellipse cx="61.5" cy="56" rx="3.4" ry="2"/></g>
    <path d="M38 49c4-3 9-3 12-1M55 48c4-2 8-1 12 2" fill="none" stroke="#4d3324" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M51 59c-2 4-4 7-7 8 4 2 9 2 13 0-3-1-5-4-6-8Z" fill="#6c4230"/>
    <path d="M40 74c6 3 15 3 22-1" fill="none" stroke="#3e281c" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#ead8b4"><path d="m39 73 3 11 4-10Z"/><path d="m65 73-3 11-4-10Z"/></g>
    <g fill="#c9aa77" opacity=".7"><path d="m50 83 5 5 6-5-5 13Z"/><path d="m44 85 5 4-3 8Z"/><path d="m61 86-5 4 3 8Z"/></g>`,
};

export function heroArt(id) {
  const draw = HERO_ART[id] || HERO_ART.jugger;
  const u = nid('hp');
  return `<svg class="hero-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${draw(u)}</svg>`;
}

// ───────────────────────────── Противники ─────────────────────────────
function enemyWrap(u, defs, body) {
  return `<svg class="enemy-svg" viewBox="0 0 320 330" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${defs}<filter id="${u}glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g class="creature">${body}</g></svg>`;
}

function artGhoul() {
  const u = nid('e');
  const defs = `
    <linearGradient id="${u}body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#607d67"/><stop offset=".55" stop-color="#2c4539"/><stop offset="1" stop-color="#101b17"/></linearGradient>
    <linearGradient id="${u}head" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#91aa84"/><stop offset=".5" stop-color="#4e6b54"/><stop offset="1" stop-color="#22372e"/></linearGradient>
    <linearGradient id="${u}cloak" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4b2d24"/><stop offset=".55" stop-color="#251a1a"/><stop offset="1" stop-color="#0a0d0d"/></linearGradient>
    <linearGradient id="${u}bone" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0cf"/><stop offset="1" stop-color="#a7885f"/></linearGradient>`;
  const body = `
    <path d="M98 158C82 123 65 102 46 88c22 9 44 29 63 62Z" fill="#1c2a24"/>
    <path d="M223 158c18-35 35-56 55-72-23 11-44 31-61 65Z" fill="#1c2a24"/>
    <path d="M76 322c12-64 31-108 58-138 20-20 48-22 72-3 34 31 49 80 59 143-26 6-52 1-76-4-25 7-53 11-78 7-12 0-24-1-35-5Z" fill="url(#${u}cloak)"/>
    <path d="M84 316c3-47 16-84 42-112-17 28-25 65-25 114Z" fill="#17241f"/>
    <path d="M102 300c-2-47 17-81 57-97 42 16 66 50 64 98-19 9-41 11-65 8-20 2-39 0-56-9Z" fill="url(#${u}body)"/>
    <path d="M127 250c19-12 44-12 65 0M119 272c26-12 57-11 82 1M112 295c26-7 54-6 77 2" fill="none" stroke="#13221c" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M128 248c16-8 42-9 61-1M121 271c22-7 50-7 75 0" fill="none" stroke="#8ca889" stroke-width="2" opacity=".35"/>
    <path d="M94 221c-28 10-45 43-56 92 13 4 30-2 48-16 12-10 20-25 24-42 3-14 1-25-16-34Z" fill="url(#${u}body)"/>
    <path d="M41 303c-7 6-16 11-25 15 15 1 25-2 38-10-5 7-11 12-19 17 13-1 25-7 35-16l-7 14c12-5 21-13 28-23Z" fill="url(#${u}bone)" stroke="#5c4938" stroke-width="1.5"/>
    <path d="M221 221c28 10 46 43 57 92-15 3-32-4-51-18-11-10-18-24-21-40-3-14 0-25 15-34Z" fill="url(#${u}body)"/>
    <path d="M273 300c8 6 18 10 28 13-15 2-26 0-39-7 6 6 12 10 21 14-14 0-26-5-37-14l8 13c-13-5-23-13-30-22Z" fill="url(#${u}bone)" stroke="#5c4938" stroke-width="1.5"/>
    <path d="M104 147c-20-7-38-25-50-51 25 9 49 26 65 45Z" fill="url(#${u}body)"/>
    <path d="M103 143c-14-12-25-24-31-38 15 10 27 23 37 38Z" fill="#9b655f" opacity=".5"/>
    <path d="M216 143c17-25 36-42 61-49-15 22-33 38-55 50Z" fill="url(#${u}body)"/>
    <path d="M222 141c10-15 21-27 37-35-9 15-20 26-36 36Z" fill="#9b655f" opacity=".45"/>
    <path d="M114 129c-1-29 18-51 46-53 32-2 55 20 54 54-2 29-21 50-51 53-27-1-46-21-49-54Z" fill="url(#${u}head)"/>
    <path d="M116 121c11-18 31-22 44-12-13-3-24 0-35 13ZM204 120c-10-18-31-22-44-11 14-4 25 0 35 11Z" fill="#16241e"/>
    <g class="eye" filter="url(#${u}glow)"><path d="M130 128c8-9 20-8 28 0-8 9-19 10-28 0Z" fill="#ff8745"/><circle cx="146" cy="127" r="3.5" fill="#ffe7a7"/></g>
    <g class="eye" filter="url(#${u}glow)"><path d="M169 127c8-8 20-8 28 1-9 8-20 8-28-1Z" fill="#ff8745"/><circle cx="181" cy="127" r="3.5" fill="#ffe7a7"/></g>
    <path d="M150 140c7-8 16-8 24 0l-3 15c-6 7-12 7-18 0Z" fill="#16241e"/>
    <path d="M148 155c9 8 21 8 29-1l-4 15-8-4-6 8-8-8-6 4Z" fill="#3b1d1c"/>
    <path d="m149 157 4 11 4-9 4 11 4-9 4 10 5-12 4 9 4-12Z" fill="url(#${u}bone)" stroke="#5f4b36" stroke-width="1"/>
    <path d="M130 172c19 14 45 15 64 0-17 24-46 26-64 0Z" fill="#15231e"/>
    <path d="M114 192c24 16 70 18 99 0" fill="none" stroke="#7e7460" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>
    <path d="M147 203c-2-13 4-20 14-19 11 0 17 8 15 21l-7 19-11-7-11 8Z" fill="url(#${u}bone)" stroke="#5e4c39" stroke-width="2.5"/>
    <circle cx="155" cy="201" r="4" fill="#201714"/><circle cx="169" cy="201" r="4" fill="#201714"/>
    <path d="M157 211v9M164 210v9" stroke="#5e4c39" stroke-width="2"/>
    <path d="M107 237c31 13 76 14 114 0" fill="none" stroke="#8a6a45" stroke-width="5" stroke-linecap="round"/>
    <path d="M119 232 108 219l-5 11M204 232l12-14 5 11" fill="none" stroke="#a9875a" stroke-width="4"/>
    <path d="M133 287c-9 5-20 6-31 1M170 292c10 5 20 4 29-3" fill="none" stroke="#0c1512" stroke-width="2.5" opacity=".7"/>`;
  return enemyWrap(u, defs, body);
}

function artGolem() {
  const u = nid('e');
  const defs = `
    <linearGradient id="${u}rock" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#716460"/><stop offset=".45" stop-color="#3d3435"/><stop offset="1" stop-color="#171316"/></linearGradient>
    <linearGradient id="${u}rockL" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9d7a6a"/><stop offset=".45" stop-color="#5e4742"/><stop offset="1" stop-color="#2a2023"/></linearGradient>
    <linearGradient id="${u}dark" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4a3a3a"/><stop offset="1" stop-color="#140f12"/></linearGradient>
    <radialGradient id="${u}lava" cx="50%" cy="50%" r="50%"><stop stop-color="#ffd388"/><stop offset=".35" stop-color="#ff843e"/><stop offset="1" stop-color="#b72f1e"/></radialGradient>`;
  const body = `
    <path d="M47 287 23 231l28-54 55-15 29 39-13 89Z" fill="url(#${u}dark)" stroke="#1b1416" stroke-width="5"/>
    <path d="M273 288 298 233l-27-57-58-14-25 40 13 89Z" fill="url(#${u}dark)" stroke="#1b1416" stroke-width="5"/>
    <path d="M109 302 95 216l24-46 35-33 40 34 21 52-13 84Z" fill="url(#${u}rock)" stroke="#191316" stroke-width="6"/>
    <path d="M127 213 155 183l27 23-17 24-29-3Z" fill="url(#${u}rockL)" opacity=".6"/>
    <path d="M132 147l-9-37 24 11 6-37 13 31 13-38 9 37 20-23 1 48-31 20Z" fill="#423437" stroke="#201719" stroke-width="5"/>
    <path d="M140 128l8-38 6 27 13-27 6 24 16-24 6 38-28 20Z" fill="url(#${u}rockL)" opacity=".75"/>
    <path d="M132 141c1-26 14-44 32-44s33 18 34 44l-10 29-48 1Z" fill="url(#${u}rockL)" stroke="#23191b" stroke-width="5"/>
    <path d="M139 150c1-22 11-36 25-36s26 13 27 36l-8 22-38 1Z" fill="#362b2d"/>
    <path d="M143 153c8-8 20-8 27 0-6 9-20 9-27 0Z" fill="#160f0e"/>
    <path d="M168 153c8-8 20-7 27 1-8 8-20 8-27-1Z" fill="#160f0e"/>
    <g class="eye" filter="url(#${u}glow)" fill="#ffb45e"><path d="M146 153c6-5 14-5 20 0-5 6-14 6-20 0Z"/><path d="M172 153c5-5 13-5 19 0-5 5-13 5-19 0Z"/></g>
    <path d="M155 168c8 4 18 4 25 0l-4 13-8-4-7 5-8-6Z" fill="#ff8a42" filter="url(#${u}glow)"/>
    <g fill="none" stroke="url(#${u}lava)" stroke-linecap="round" stroke-linejoin="round" filter="url(#${u}glow)">
      <path d="M153 199 168 225 151 245 163 276 183 288" stroke-width="7"/>
      <path d="M168 225 192 214 201 231M151 245 134 261M163 276 144 291" stroke-width="5"/>
      <path d="M90 238 111 248 103 269 122 280" stroke-width="6"/>
      <path d="M244 236 226 247 233 268 215 281" stroke-width="6"/>
      <path d="M131 111 144 118 151 134M190 108 180 120 184 137" stroke-width="3.5"/>
    </g>
    <g fill="none" stroke="#1a1416" stroke-linecap="round" opacity=".85">
      <path d="M108 230 121 252 122 280M216 222 205 249 207 280M148 207 158 212M117 191 130 199M201 184 213 203" stroke-width="4"/>
      <path d="M73 244 59 280M257 242 270 273M153 291 161 305M178 288 190 304" stroke-width="5"/>
    </g>
    <path d="M62 251 31 290l17 28 43-13 12-34-17-24Z" fill="url(#${u}rockL)" stroke="#1b1215" stroke-width="6"/>
    <path d="M257 251 289 289l-18 29-43-14-11-34 17-24Z" fill="url(#${u}rockL)" stroke="#1b1215" stroke-width="6"/>
    <g fill="#8b6760" opacity=".55"><path d="m44 290 18-27 25 8-8 25-20 8Z"/><path d="m277 290-17-27-25 9 7 24 21 9Z"/></g>
    <g fill="none" stroke="#191316" stroke-width="4"><path d="M41 299l19-7 13 10M56 307l15-12M279 301l-21-8-14 10M261 311l-16-12"/></g>
    <g fill="none" stroke="#e2a65e" stroke-width="3" opacity=".55"><circle cx="161" cy="237" r="17"/><path d="m161 225 8 12-8 12-8-12 8-12ZM161 216v42M144 237h34"/></g>
    <path d="M31 311c58 13 133 15 206 5l52 9-69 10c-64 7-128 3-187-5Z" fill="#130e11" opacity=".9"/>`;
  return enemyWrap(u, defs, body);
}

function artWraith() {
  const u = nid('e');
  const defs = `
    <linearGradient id="${u}robe" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#294e4c"/><stop offset=".45" stop-color="#142b2d"/><stop offset="1" stop-color="#070f12"/></linearGradient>
    <linearGradient id="${u}bone" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e2f15e"/><stop offset=".45" stop-color="#b8d87e"/><stop offset="1" stop-color="#708457"/></linearGradient>
    <linearGradient id="${u}gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffec9c"/><stop offset=".5" stop-color="#c99c43"/><stop offset="1" stop-color="#654422"/></linearGradient>
    <linearGradient id="${u}steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e7f4f4"/><stop offset=".45" stop-color="#7da0aa"/><stop offset="1" stop-color="#253b48"/></linearGradient>
    <linearGradient id="${u}green" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b3ffe6"/><stop offset="1" stop-color="#25b894"/></linearGradient>`;
  const body = `
    <path d="M255 52c-39-38-109-37-155 13 46-21 91-20 127 1l13 16Z" fill="url(#${u}steel)" stroke="#263c46" stroke-width="4"/>
    <path d="M105 61c37-26 91-28 137-4" fill="none" stroke="#e1fffc" stroke-width="2" opacity=".6"/>
    <path d="M257 46 277 299" stroke="#754e34" stroke-width="10" stroke-linecap="round"/>
    <path d="M257 46 277 299" stroke="#d2a26a" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    <path d="M254 46c7-6 15-5 21 2" fill="none" stroke="url(#${u}gold)" stroke-width="7" stroke-linecap="round"/>
    <g fill="none" stroke="#72f0d0" stroke-width="4" opacity=".42" filter="url(#${u}glow)"><path d="M63 215c-14-16-20-35-18-54M52 243c-17-12-24-29-25-48M80 200c-10-17-11-34-3-50"/></g>
    <path d="M83 184c8-22 26-34 49-38 16-21 38-27 59-16 33 10 55 41 54 83l-8 104c-21-1-35-9-49-24-13 15-27 28-44 37-12-14-23-28-32-45-12 15-24 25-40 35-5-40-2-87 11-136Z" fill="url(#${u}robe)" stroke="#0b1418" stroke-width="5"/>
    <path d="M104 195c24-21 76-25 113-1M95 228c33-19 95-22 134 3M86 267c37-20 101-17 141 2M83 301c31-10 54-5 77 2M187 312c24-13 43-11 61-5" fill="none" stroke="#3f716d" stroke-width="2.5" opacity=".55"/>
    <path d="M106 177c5-24 20-41 42-50l22 19 21-23c23 13 36 30 41 56-34 22-88 22-126-2Z" fill="#1b3438"/>
    <path d="M65 170c6-23 24-38 49-41l15 27-20 36-39 6Z" fill="#243e42" stroke="#c69c4d" stroke-width="4"/>
    <path d="M259 173c-6-23-24-39-49-42l-15 27 20 36 39 6Z" fill="#243e42" stroke="#c69c4d" stroke-width="4"/>
    <path d="M128 101 124 72l20 15 8-34 14 28 16-36 9 35 23-23-2 44Z" fill="url(#${u}gold)" stroke="#4d321a" stroke-width="4"/>
    <path d="M134 112c2-24 15-40 33-41 20 0 34 18 36 43l-7 31-28 20-28-19Z" fill="url(#${u}bone)" stroke="#3b4233" stroke-width="4"/>
    <path d="M136 133c10-11 23-11 33-1-8 13-24 14-33 1Z" fill="#071412"/>
    <path d="M172 133c10-11 23-11 32 0-8 13-23 13-32 0Z" fill="#071412"/>
    <g class="eye" filter="url(#${u}glow)" fill="#7fffe1"><circle cx="153" cy="133" r="5"/><circle cx="188" cy="133" r="5"/></g>
    <path d="M162 146c5-4 10-4 15 0l-7 15Z" fill="#14231d"/>
    <path d="M149 164c12 6 29 6 42 0l-4 15H155Z" fill="#11201a"/>
    <path d="M151 166v10M158 168v11M166 169v11M174 169v10M182 167v11M189 165v10" stroke="#d3e18c" stroke-width="4" stroke-linecap="round"/>
    <path d="M143 199c22 12 46 12 69 1M135 226c27 11 60 9 86-2" fill="none" stroke="url(#${u}gold)" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <circle cx="168" cy="261" r="26" fill="#1b6761" opacity=".4" filter="url(#${u}glow)"/>
    <path d="M167 238c10 5 19 15 22 26l-13 4 11 14-20 26-20-24 11-15-13-5c4-12 11-21 22-26Z" fill="url(#${u}green)" opacity=".88" filter="url(#${u}glow)"/>
    <g fill="none" stroke="url(#${u}bone)" stroke-linecap="round" stroke-width="6">
      <path d="M70 169c-8 15-12 30-13 44M78 172c-5 15-7 27-7 39M263 169c8 15 11 30 12 44M255 172c5 15 7 27 7 39"/>
      <path d="M54 214c-7 6-12 13-14 21M70 214c-4 8-6 14-6 21M277 213c5 8 8 15 9 22M262 213c3 8 5 15 5 22"/>
    </g>
    <path d="M37 244c19 2 36 8 51 20M42 268c15-2 29 1 42 8M281 245c-19 2-36 8-51 20M277 268c-15-2-29 1-42 8" fill="none" stroke="#64dcc1" stroke-width="5" stroke-linecap="round" opacity=".45" filter="url(#${u}glow)"/>`;
  return enemyWrap(u, defs, body);
}

function artYeti() {
  const u = nid('e');
  const defs = `
    <linearGradient id="${u}fur" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f4fbff"/><stop offset=".42" stop-color="#b2d2e6"/><stop offset=".8" stop-color="#587b9e"/><stop offset="1" stop-color="#253d5a"/></linearGradient>
    <linearGradient id="${u}furD" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b6d8ed"/><stop offset=".55" stop-color="#6689ad"/><stop offset="1" stop-color="#273f5e"/></linearGradient>
    <linearGradient id="${u}skin" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8ec4e1"/><stop offset="1" stop-color="#3b608b"/></linearGradient>
    <linearGradient id="${u}horn" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6f4e8"/><stop offset=".5" stop-color="#b4ac97"/><stop offset="1" stop-color="#4d4d55"/></linearGradient>
    <linearGradient id="${u}ice" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d3f7ff"/><stop offset=".45" stop-color="#68bfe6"/><stop offset="1" stop-color="#275381"/></linearGradient>`;
  const body = `
    <g fill="none" stroke="#d7f6ff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"><path d="M38 74 24 57M26 58l5 17M34 70l15-1M277 58l17-15M294 43l-7 22M287 50l-14-2M58 40l8-18M66 22l2 15M260 41l-6-18M254 23l-1 15"/></g>
    <g fill="#e8fbff" opacity=".55"><circle cx="81" cy="58" r="3"/><circle cx="243" cy="75" r="2.5"/><circle cx="225" cy="27" r="2"/><circle cx="51" cy="96" r="2"/><circle cx="292" cy="94" r="2.4"/><circle cx="34" cy="139" r="1.7"/></g>
    <path d="M96 147C48 170 28 228 25 296c19 15 49 18 79 4l23-90Z" fill="url(#${u}furD)" stroke="#1d324a" stroke-width="5"/>
    <path d="M224 147c48 23 68 81 71 149-19 15-49 18-79 4l-23-90Z" fill="url(#${u}furD)" stroke="#1d324a" stroke-width="5"/>
    <g fill="none" stroke="#31506f" stroke-linecap="round" stroke-width="4" opacity=".75"><path d="M54 224c8 15 13 31 13 48M66 219c8 17 11 31 11 45M75 231c5 11 7 23 7 35M264 221c-8 15-11 31-13 48M251 218c-7 16-10 30-10 45M243 231c-5 11-7 23-7 34"/></g>
    <path d="M99 184c15-44 51-70 95-61 46 9 69 46 62 96-5 39-31 74-71 86-43-6-76-43-86-121Z" fill="url(#${u}fur)" stroke="#213951" stroke-width="6"/>
    <path d="M103 153c12-28 28-44 45-45 15 0 22 11 12 35-21 11-39 17-57 10ZM217 153c-11-28-27-44-44-45-15 0-22 11-12 35 21 11 38 17 56 10Z" fill="#d8eef9" opacity=".6"/>
    <g fill="none" stroke="#5d80a0" stroke-linecap="round" stroke-width="4" opacity=".7"><path d="M97 218c6 11 7 24 4 36M108 224c5 9 6 18 4 27M112 253c4 8 3 16-1 23M226 221c-6 11-7 24-4 36M215 226c-5 9-6 18-4 27M211 253c-4 8-3 16 1 23"/></g>
    <path d="M94 103c-21-10-40-29-50-54 25 7 45 23 59 45Z" fill="url(#${u}horn)" stroke="#424653" stroke-width="4"/>
    <path d="M226 103c21-10 39-30 49-55-25 8-44 23-58 45Z" fill="url(#${u}horn)" stroke="#424653" stroke-width="4"/>
    <path d="M108 147c0-34 20-62 54-64 36 1 59 28 61 67l-14 51-48 27-45-24Z" fill="url(#${u}skin)" stroke="#213850" stroke-width="5"/>
    <path d="M113 136c13-30 37-47 60-34 22-12 45 5 56 34-18-12-33-15-43-10-15-15-36-15-53 0-8-4-15-1-20 10Z" fill="#effaff"/>
    <path d="M123 133c10-10 24-10 34-1M178 133c11-10 24-9 34 2" fill="none" stroke="#365675" stroke-width="5" stroke-linecap="round"/>
    <g class="eye" filter="url(#${u}glow)" fill="#7be6ff"><ellipse cx="143" cy="146" rx="8" ry="5"/><ellipse cx="192" cy="146" rx="8" ry="5"/></g>
    <circle cx="145" cy="146" r="2.6" fill="#f6ffff"/><circle cx="194" cy="146" r="2.6" fill="#f6ffff"/>
    <path d="M144 162c8-7 18-8 29-2l16-2c9 6 11 17 2 26l-22 9-21-9c-9-8-9-17-4-22Z" fill="#31557e"/>
    <path d="M162 175c4-3 10-3 14 0" fill="none" stroke="#162b48" stroke-width="4" stroke-linecap="round"/>
    <path d="M144 193c10 10 27 11 40 0-5 21-14 29-21 34-9-5-16-15-19-34Z" fill="#172a47" stroke="#172a47" stroke-width="3"/>
    <g fill="#f8f3e4" stroke="#766c5b" stroke-width="1.5"><path d="m148 191 4 16 7-12 1 19 7-16 5 15 7-14 4 12 7-15-3 19-14 12-15-10Z"/></g>
    <path d="M123 197c8 30 31 54 66 63M205 198c-8 31-30 55-66 62" fill="none" stroke="#bfdff0" stroke-width="5" stroke-linecap="round" opacity=".6"/>
    <path d="M98 218c20 18 42 25 62 24 24 1 46-7 65-24l-8 51-56 35-55-35Z" fill="#42506b" stroke="#1b2a40" stroke-width="4"/>
    <g fill="none" stroke="#d0a965" stroke-width="5"><path d="M112 225c33 24 67 25 98 1M126 261c22 14 49 14 72 0"/></g>
    <path d="M153 246 164 263l14-17-3 25-11 7-12-7Z" fill="url(#${u}ice)" stroke="#1a3e66" stroke-width="3"/>
    <path d="M35 292c9 12 25 19 45 17l20-37-47-10-17 9Z" fill="url(#${u}furD)" stroke="#1b2c43" stroke-width="5"/>
    <path d="M285 292c-9 12-25 19-45 17l-20-37 47-10 17 9Z" fill="url(#${u}furD)" stroke="#1b2c43" stroke-width="5"/>
    <path d="M34 302c13 9 30 12 46 7M286 302c-13 9-30 12-46 7" fill="none" stroke="#d7f4ff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  return enemyWrap(u, defs, body);
}

function artDemon() {
  const u = nid('e');
  const defs = `
    <linearGradient id="${u}wing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8d2f3c"/><stop offset=".55" stop-color="#421523"/><stop offset="1" stop-color="#130a12"/></linearGradient>
    <linearGradient id="${u}skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d25d45"/><stop offset=".45" stop-color="#8e2f31"/><stop offset="1" stop-color="#401521"/></linearGradient>
    <linearGradient id="${u}armor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6c5864"/><stop offset=".45" stop-color="#332631"/><stop offset="1" stop-color="#150e17"/></linearGradient>
    <linearGradient id="${u}horn" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffdc9f"/><stop offset=".45" stop-color="#b8865d"/><stop offset="1" stop-color="#4b2b29"/></linearGradient>
    <linearGradient id="${u}metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe2a7"/><stop offset=".35" stop-color="#dc8843"/><stop offset=".7" stop-color="#7a3529"/><stop offset="1" stop-color="#2d1720"/></linearGradient>`;
  const body = `
    <path d="M105 196C64 159 34 116 25 60c33 16 56 39 75 68 20 29 25 47 23 70Z" fill="url(#${u}wing)" stroke="#220d18" stroke-width="5"/>
    <path d="M113 191C80 142 58 98 48 53c17 22 44 44 70 86 11 20 11 36 4 55Z" fill="#a34248" opacity=".32"/>
    <path d="M215 196c41-37 71-80 80-136-33 16-55 39-75 68-20 29-25 47-23 70Z" fill="url(#${u}wing)" stroke="#220d18" stroke-width="5"/>
    <path d="M207 191c33-49 55-93 65-138-17 22-44 44-70 86-11 20-11 36-4 55Z" fill="#a34248" opacity=".32"/>
    <g fill="none" stroke="#f18a61" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"><path d="M71 144c11 15 24 28 38 38M50 96c16 25 38 52 57 74M249 144c-11 15-24 28-38 38M270 96c-16 25-38 52-57 74"/></g>
    <path d="M257 270c28 6 43 20 38 37-7 13-27 14-43 4 14 17 8 36-9 39-23 4-35-19-42-39-10-29-42-34-64-48l29-33 35-6Z" fill="url(#${u}skin)" stroke="#2d0d1b" stroke-width="5"/>
    <path d="M239 287c17 9 30 21 36 35M247 322c-10-14-22-23-40-31" fill="none" stroke="#eb8e68" stroke-width="3" opacity=".4"/>
    <path d="M79 282c-6-56 14-97 50-122 26 8 52 8 78 0 34 28 50 67 43 121l-24 34-109 5Z" fill="url(#${u}skin)" stroke="#310f1b" stroke-width="6"/>
    <path d="M117 218c24 15 60 16 86 0" fill="none" stroke="#5c1d26" stroke-width="4" opacity=".7"/>
    <path d="M107 257c26 14 65 14 94 0M113 282c25 11 54 10 80-1" fill="none" stroke="#571b26" stroke-width="4" opacity=".65"/>
    <path d="M77 216c-24 19-37 53-37 91 18 14 43 15 65 2l13-53-8-33Z" fill="url(#${u}skin)" stroke="#2c0e1a" stroke-width="5"/>
    <path d="M236 218c25 18 38 52 39 91-18 14-43 15-65 2l-12-53 10-33Z" fill="url(#${u}skin)" stroke="#2c0e1a" stroke-width="5"/>
    <path d="M58 207c20-15 43-15 62-1l-7 35-49 13-20-19Z" fill="url(#${u}armor)" stroke="#160d16" stroke-width="5"/>
    <path d="M258 208c-20-15-43-15-62-1l7 35 49 13 20-20Z" fill="url(#${u}armor)" stroke="#160d16" stroke-width="5"/>
    <g fill="url(#${u}horn)" stroke="#34191e" stroke-width="3"><path d="m55 221-23-24 10 33Z"/><path d="m265 221 24-25-11 34Z"/><path d="m71 205 24 1-9 22Z"/><path d="m245 205-25 1 9 22Z"/></g>
    <g fill="url(#${u}metal)" stroke="#32191e" stroke-width="4"><path d="M48 272c-18 14-25 37-17 58 19 4 39-5 49-23l7-22-19-15Z"/><path d="M268 272c18 14 25 37 17 58-19 4-39-5-49-23l-7-22 19-15Z"/></g>
    <g fill="none" stroke="#301019" stroke-width="4" stroke-linecap="round"><path d="M40 303c-4 9-5 16-3 23M46 301c-3 9-3 17-1 25M56 298c-1 9 0 17 3 25M266 303c4 9 5 16 3 23M260 301c3 9 3 17 1 25M250 298c1 9 0 17-3 25"/></g>
    <g fill="url(#${u}horn)" stroke="#372023" stroke-width="3"><path d="m46 324 6-25 8 23 8-24 8 24 8-19-2 24Z"/><path d="m273 324-6-25-8 23-8-24-8 24-8-19 2 24Z"/></g>
    <path d="M111 152c-16-25-25-55-22-87 17 20 34 40 46 67Z" fill="url(#${u}horn)" stroke="#32181c" stroke-width="4"/>
    <path d="M209 152c16-25 25-55 22-87-17 20-34 40-46 67Z" fill="url(#${u}horn)" stroke="#32181c" stroke-width="4"/>
    <path d="M113 149c2-32 18-54 47-56 31 2 49 23 51 56l-11 34-39 20-39-21Z" fill="url(#${u}skin)" stroke="#2b0c19" stroke-width="5"/>
    <path d="M119 141c12-29 32-45 44-28 13-18 34-2 46 28-15-11-26-13-35-8-11-13-27-10-38-1-6-2-11 1-17 9Z" fill="#32131e"/>
    <path d="M125 148c10-9 22-9 31-1M174 147c10-8 22-8 32 2" fill="none" stroke="#34101b" stroke-width="4.5" stroke-linecap="round"/>
    <g class="eye" filter="url(#${u}glow)" fill="#ffd06a"><path d="M131 153c8-6 17-6 24 0-6 8-17 8-24 0Z"/><path d="M177 153c7-6 17-6 24 0-7 8-17 8-24 0Z"/></g>
    <path d="M151 164c6-4 14-4 19 0l-5 16-5 4-5-5Z" fill="#4e1824"/>
    <path d="M137 186c14 8 34 9 49-1-3 15-11 24-23 30-14-6-22-15-26-29Z" fill="#1e0c16"/>
    <g fill="#ffe5b0" stroke="#563328" stroke-width="1.2"><path d="m140 186 3 13 6-10 4 13 7-13 5 13 7-12 3 10 6-12-4 23-22 13-19-12Z"/></g>
    <path d="M98 206c32 15 75 16 112 0l17 26-53 43-64-44Z" fill="url(#${u}armor)" stroke="#180e17" stroke-width="5"/>
    <path d="M136 232 160 254l26-23-8 35h-36Z" fill="#d49042" stroke="#3a1b21" stroke-width="3"/>
    <circle cx="160" cy="249" r="8" fill="#ffb34f" filter="url(#${u}glow)"/>
    <g fill="none" stroke="#ff913e" stroke-linecap="round" filter="url(#${u}glow)"><path d="M160 253 148 273 158 291 149 307M160 253 174 276 169 299" stroke-width="4"/><path d="M169 207 190 191 209 201" stroke-width="3"/></g>`;
  return enemyWrap(u, defs, body);
}

function artRoshan() {
  const u = nid('e');
  const defs = `
    <linearGradient id="${u}hide" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7b5440"/><stop offset=".4" stop-color="#473039"/><stop offset="1" stop-color="#17111a"/></linearGradient>
    <linearGradient id="${u}plate" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9a7865"/><stop offset=".45" stop-color="#5a4447"/><stop offset="1" stop-color="#241b25"/></linearGradient>
    <linearGradient id="${u}horn" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe0ae"/><stop offset=".5" stop-color="#b48f6c"/><stop offset="1" stop-color="#4a3434"/></linearGradient>
    <radialGradient id="${u}core" cx="50%" cy="50%" r="50%"><stop stop-color="#fff0b0"/><stop offset=".35" stop-color="#ff9c4f"/><stop offset="1" stop-color="#b53a24"/></radialGradient>
    <linearGradient id="${u}gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffebad"/><stop offset=".5" stop-color="#c48e44"/><stop offset="1" stop-color="#5b3525"/></linearGradient>`;
  const body = `
    <path d="M0 280 64 249l47 13 49-24 51 20 52-21 46 25 25-9v48l-52 7-44-10-35 9-41-9-44 11-39-10-49 11-31-12Z" fill="#171117" opacity=".95"/>
    <path d="M92 256 69 197l31-51 57-15 29 42-12 85Z" fill="url(#${u}plate)" stroke="#1a1218" stroke-width="6"/>
    <path d="M232 258 253 195l-29-50-56-15-30 41 13 88Z" fill="url(#${u}plate)" stroke="#1a1218" stroke-width="6"/>
    <path d="M112 302 101 216l26-52 35-35 40 34 25 52-14 88Z" fill="url(#${u}hide)" stroke="#190f18" stroke-width="7"/>
    <path d="M128 200 154 171l27 23-18 31-30-1Z" fill="url(#${u}plate)" opacity=".7"/>
    <path d="M95 161C66 137 41 103 26 62c26 14 47 34 65 57M225 162c29-25 54-58 69-100-26 14-47 34-65 58" fill="url(#${u}plate)" stroke="#1a1119" stroke-width="6"/>
    <path d="M109 125c-16-14-30-33-38-56 24 10 44 28 58 49Z" fill="url(#${u}horn)" stroke="#302027" stroke-width="5"/>
    <path d="M211 125c16-14 30-33 38-56-24 10-44 28-58 49Z" fill="url(#${u}horn)" stroke="#302027" stroke-width="5"/>
    <path d="M122 148c-3-31 10-51 38-52 29 1 43 22 40 52l-9 33-32 20-31-21Z" fill="url(#${u}hide)" stroke="#1a1018" stroke-width="6"/>
    <path d="M125 129c12-19 23-23 35-15 13-9 25-5 37 15l-6 14c-8-14-19-17-31-9-11-8-21-5-30 8Z" fill="url(#${u}plate)"/>
    <path d="M136 142c8-7 18-7 25-1M166 141c8-6 18-6 26 1" fill="none" stroke="#1a1015" stroke-width="5" stroke-linecap="round"/>
    <g class="eye" filter="url(#${u}glow)" fill="#ffc260"><path d="M141 147c6-5 13-5 18 0-5 7-13 7-18 0Z"/><path d="M169 147c6-5 12-5 18 0-5 7-12 7-18 0Z"/></g>
    <path d="M153 159c5-4 12-4 17 0l-4 13-5 3-5-4Z" fill="#2b151c"/>
    <path d="M141 177c11 9 29 9 41-1l-4 14-17 11-18-11Z" fill="#24131b"/>
    <g fill="url(#${u}horn)" stroke="#342229" stroke-width="2.5"><path d="M135 183c-24-6-42 6-40 27 12 15 33 17 50 6 10-7 16-16 17-27Z"/><path d="M187 183c24-6 42 6 40 27-12 15-33 17-50 6-10-7-16-16-17-27Z"/></g>
    <g fill="none" stroke="#ffe1a8" stroke-width="2" opacity=".62"><path d="M121 196c12-8 25-8 35 0M201 196c-12-8-25-8-35 0"/></g>
    <g fill="none" stroke="#ffc16d" stroke-linecap="round" filter="url(#${u}glow)"><path d="M154 208 168 232 151 251 168 271 160 294" stroke-width="8"/><path d="M168 233 194 222 204 242M152 251 129 266M168 271 194 286" stroke-width="5"/><path d="M103 233 124 247 117 266 135 277" stroke-width="5"/><path d="M220 232 203 247 213 267 200 279" stroke-width="5"/></g>
    <g fill="none" stroke="#1a1118" stroke-linecap="round" opacity=".8"><path d="M100 225 113 245 109 275M220 223 208 245 213 276M145 213 134 225M188 211 202 219M117 183 112 207M204 183 210 208" stroke-width="5"/></g>
    <circle cx="164" cy="235" r="20" fill="none" stroke="url(#${u}gold)" stroke-width="5"/>
    <circle cx="164" cy="235" r="13" fill="url(#${u}core)" filter="url(#${u}glow)"/>
    <path d="M164 223 176 235 164 247 152 235Z" fill="none" stroke="#fff0b4" stroke-width="2" opacity=".8"/>
    <path d="M58 248 26 292l13 33 52-12 18-40-19-23Z" fill="url(#${u}plate)" stroke="#1b1219" stroke-width="7"/>
    <path d="M268 248 302 289l-14 35-53-12-17-41 19-23Z" fill="url(#${u}plate)" stroke="#1b1219" stroke-width="7"/>
    <g fill="#2a1b22" stroke="#e2b56a" stroke-width="2.5"><path d="m17 307 7-19 9 15 8-17 8 17 7-14 1 21Z"/><path d="m306 307-7-19-9 15-8-17-8 17-7-14-1 21Z"/></g>
    <g fill="none" stroke="#725149" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="m43 295 17-22 20 6M278 295l-18-22-20 6M101 297l11 10M226 296l-11 10"/></g>
    <g fill="#171117" stroke="#6f5047" stroke-width="3"><path d="m68 249-7 26 13-6 7 17 9-27 11-12-20 4Z"/><path d="m257 249 7 25-13-6-7 17-9-27-11-12 20 4Z"/></g>`;
  return enemyWrap(u, defs, body);
}

function artDragon() {
  const u = nid('e');
  const defs = `
    <linearGradient id="${u}scale" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffb66a"/><stop offset=".28" stop-color="#d45a3e"/><stop offset=".65" stop-color="#842b35"/><stop offset="1" stop-color="#351326"/></linearGradient>
    <linearGradient id="${u}dark" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7d2c35"/><stop offset=".5" stop-color="#421529"/><stop offset="1" stop-color="#150a17"/></linearGradient>
    <linearGradient id="${u}wing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#bb4b3e"/><stop offset=".45" stop-color="#6d2237"/><stop offset="1" stop-color="#1f0c21"/></linearGradient>
    <linearGradient id="${u}horn" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b6"/><stop offset=".45" stop-color="#c89864"/><stop offset="1" stop-color="#573335"/></linearGradient>
    <linearGradient id="${u}belly" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffc786"/><stop offset=".55" stop-color="#c37451"/><stop offset="1" stop-color="#6c3437"/></linearGradient>
    <radialGradient id="${u}fire" cx="50%" cy="50%" r="50%"><stop stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffc45f"/><stop offset=".75" stop-color="#f06637"/><stop offset="1" stop-color="#b02b27"/></radialGradient>`;
  const wing = `
    <path d="M137 178C102 143 68 106 31 59c13 27 19 53 22 76-17-5-31-6-46-3 24 16 47 31 73 44-21 1-37 7-52 17 29 7 57 10 88 13Z" fill="url(#${u}wing)" stroke="#1d0c19" stroke-width="5" stroke-linejoin="round"/>
    <path d="M130 174C101 135 73 99 43 66M130 175C102 152 74 131 43 116M129 180C101 179 73 181 47 183" fill="none" stroke="#ec9a6e" stroke-width="3" opacity=".48"/>
    <path d="M43 66c19 30 33 61 45 96M43 116c25 12 46 24 65 46M47 183c22-4 43-4 63-2" fill="none" stroke="#260c1c" stroke-width="2.5" opacity=".72"/>`;
  const body = `
    <path d="M105 317c-46-7-76-34-73-64 3-25 25-38 45-29 9 5 15 14 14 25-10-11-24-8-27 6-4 24 19 42 51 46Z" fill="url(#${u}dark)" stroke="#1b0b17" stroke-width="5"/>
    <path d="M57 253c5-6 13-7 20-2M46 273c6 4 13 5 20 2" fill="none" stroke="#f0a36e" stroke-width="2.5" opacity=".45" stroke-linecap="round"/>
    ${wing}
    <g transform="matrix(-1 0 0 1 320 0)">${wing}</g>
    <path d="M126 317c-20-43-15-91 15-127 22-27 44-29 67-4 38 42 40 88 21 132Z" fill="url(#${u}scale)" stroke="#1d0b18" stroke-width="6"/>
    <path d="M154 315c-13-43-9-86 18-124 16-23 38-31 55-26 15 9 30 35 27 69-2 29-12 57-26 82Z" fill="url(#${u}belly)" opacity=".9"/>
    <g fill="none" stroke="#683335" stroke-width="4" stroke-linecap="round" opacity=".62">
      <path d="M144 274c25-12 55-12 84 0M149 249c22-11 48-11 70 0M154 224c18-9 39-9 56 0M162 198c13-6 28-6 40 0"/>
    </g>
    <g fill="none" stroke="#ffe0a1" stroke-width="2" opacity=".4">
      <path d="M151 277c22-8 47-8 69 0M157 252c17-7 37-7 53 0M162 226c13-5 28-5 40 0"/>
    </g>
    <path d="M112 232c-24 5-41 25-50 53 9 11 26 15 42 5 9-11 15-25 18-42Z" fill="url(#${u}dark)" stroke="#1c0b17" stroke-width="5"/>
    <path d="M225 231c24 5 42 24 52 52-10 11-27 15-43 5-9-11-16-24-19-41Z" fill="url(#${u}dark)" stroke="#1c0b17" stroke-width="5"/>
    <g fill="url(#${u}horn)" stroke="#3d2424" stroke-width="2"><path d="m73 274-16-8 10 19-14-2 18 14 17-6Z"/><path d="m264 274 16-8-10 19 14-2-18 14-17-6Z"/><path d="m93 249-18-3 15 13-12 5 16 5 10-9Z"/><path d="m245 249 18-3-15 13 12 5-16 5-10-9Z"/></g>
    <g fill="none" stroke="#f0c27e" stroke-width="4" opacity=".72"><path d="M89 309c10 7 23 11 37 12M234 309c-10 7-23 11-37 12"/></g>
    <circle cx="169" cy="211" r="22" fill="none" stroke="url(#${u}horn)" stroke-width="6"/>
    <circle cx="169" cy="211" r="15" fill="url(#${u}fire)" filter="url(#${u}glow)"/>
    <path d="M169 198c7 7 8 14 3 19-2-5-5-7-8-7 1 5-1 9-5 12-5-8-1-18 10-24Z" fill="#fff0b0"/>
    <!-- Шея и голова -->
    <path d="M146 152c-8-25 0-48 19-62 20-15 46-7 60 12 16 21 10 47-8 62Z" fill="url(#${u}scale)" stroke="#1d0b18" stroke-width="6"/>
    <path d="M136 118c-28-15-41-39-43-66 20 13 43 29 57 51Z" fill="url(#${u}horn)" stroke="#392022" stroke-width="5"/>
    <path d="M203 118c28-15 41-39 43-66-20 13-43 29-57 51Z" fill="url(#${u}horn)" stroke="#392022" stroke-width="5"/>
    <path d="M147 128c-11-27-2-52 19-60 23-9 47 1 55 24l-7 35-21 24-30-5Z" fill="url(#${u}scale)" stroke="#1d0b18" stroke-width="6"/>
    <path d="M153 112c9-17 25-20 38-15-11-1-20 2-27 11 13-4 25-3 36 3-16-1-27 2-36 10Z" fill="#5c1e2d"/>
    <g class="eye" filter="url(#${u}glow)" fill="#ffd45e"><path d="M165 109c7-6 16-6 23 0-6 8-16 8-23 0Z"/><path d="M196 108c6-5 14-5 20 0-6 7-14 7-20 0Z"/></g>
    <path d="M169 123c8-5 17-5 24 0l-5 8-8 3-8-4Z" fill="#35121d"/>
    <path d="M156 139c15-6 32-5 48 4-6 20-21 31-37 32-14-8-19-20-11-36Z" fill="#1a0a16" stroke="#260d1b" stroke-width="4"/>
    <path d="M167 152c7 3 14 3 21 0l-3 17c-6 5-12 5-17 0Z" fill="url(#${u}fire)" filter="url(#${u}glow)"/>
    <g fill="#fff0c7" stroke="#60402c" stroke-width="1.3"><path d="m160 141 5 13 5-11 5 14 6-12 4 10 7-12-2 22-16 10-15-11Z"/></g>
    <g fill="none" stroke="#ffd28a" stroke-width="3" stroke-linecap="round" opacity=".85" filter="url(#${u}glow)">
      <path d="M190 152c15 4 24 14 26 28M196 143c20 4 33 14 39 29M183 160c8 8 11 19 9 32"/>
    </g>
    <g fill="#ffd278" opacity=".65"><circle cx="215" cy="172" r="3"/><circle cx="232" cy="164" r="2"/><circle cx="229" cy="187" r="2.5"/><circle cx="209" cy="191" r="1.8"/></g>
    <path d="M132 196c-17 12-23 30-19 49M216 196c17 12 23 30 19 49" fill="none" stroke="url(#${u}horn)" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  return enemyWrap(u, defs, body);
}

const ENEMY_ART = { ghoul: artGhoul, golem: artGolem, wraith: artWraith, yeti: artYeti, demon: artDemon, roshan: artRoshan, dragon: artDragon };

export function enemyArt(kind = 'ghoul') {
  const draw = ENEMY_ART[kind] || ENEMY_ART.ghoul;
  return draw();
}

// ───────────────────────────── Артефакты ─────────────────────────────
function itemWrap(inner, viewBox = '0 0 64 64') {
  return `<svg class="item-svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${inner}</svg>`;
}

const ITEM_ART = {
  dawn_blade() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff6d5"/><stop offset=".45" stop-color="#ffc866"/><stop offset="1" stop-color="#a55c2a"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.3"/></filter></defs>
      <circle cx="23" cy="18" r="14" fill="#ffc864" opacity=".25" filter="url(#${u}g)"/>
      <path d="M53 7 25 35l-5-5L48 2Z" fill="url(#${u}s)" stroke="#6c3d24" stroke-width="2"/><path d="m49 7-18 18" stroke="#fff7df" stroke-width="1.5"/>
      <path d="m18 30 16 16M13 33l18 18" stroke="#e9b75c" stroke-width="5" stroke-linecap="round"/><path d="m20 44-12 13" stroke="#85502e" stroke-width="5" stroke-linecap="round"/><circle cx="8" cy="57" r="4.5" fill="#e8b65c" stroke="#6b3e24" stroke-width="2"/>
      <path d="M20 10c4 2 7 5 9 9M13 15c4 1 7 4 9 7" fill="none" stroke="#fff0b3" stroke-width="2" stroke-linecap="round" opacity=".7"/>`);
  },
  titan_gauntlet() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e5f5ff"/><stop offset=".4" stop-color="#7eb7e8"/><stop offset="1" stop-color="#354a77"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2"/></filter></defs>
      <circle cx="32" cy="32" r="24" fill="#70bcff" opacity=".2" filter="url(#${u}g)"/>
      <path d="M20 54 13 32l7-6 6 7V14c0-4 7-4 7 0v14-16c0-4 7-4 7 0v17-13c0-4 7-4 7 0v17-7c0-4 7-4 7 0v16c0 10-7 16-15 19H26Z" fill="url(#${u}m)" stroke="#1b2c4c" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M18 34c9 5 19 5 28 0l5 8c-12 10-28 10-39 1Z" fill="#d5ad61" stroke="#63432a" stroke-width="2.2"/>
      <path d="M32 24v17M24 22v13M40 21v14" stroke="#355380" stroke-width="2.4" stroke-linecap="round"/><path d="M27 45h10v10H27Z" fill="#82cafe" stroke="#233e66" stroke-width="2"/>`);
  },
  wind_boots() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#baf9ec"/><stop offset=".45" stop-color="#3b9c98"/><stop offset="1" stop-color="#173445"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="1.5"/></filter></defs>
      <g fill="#8df0de" opacity=".45"><path d="M10 26C2 19 4 13 13 13c8 0 10 7 4 13Z"/><path d="M8 35C0 31 0 24 7 23c5 0 7 5 5 10Z"/><path d="M13 20 19 11M7 30 11 22" stroke="#d0fff8" stroke-width="2" stroke-linecap="round"/></g>
      <path d="M25 16c5-2 10-1 12 3l3 15 13 7c5 3 4 11-3 11H24c-6 0-9-4-9-10l1-11-6-7 4-7 7 4Z" fill="url(#${u}b)" stroke="#122e3c" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M17 40c9 4 19 4 32 0M25 20l3 16M34 23l3 14" fill="none" stroke="#e4d8a5" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M16 48h35" stroke="#8ce6d6" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="24" r="2.3" fill="#fff1b5"/>`);
  },
  greed_medal() {
    const u = nid('i');
    return itemWrap(`<defs><radialGradient id="${u}m" cx="35%" cy="30%" r="75%"><stop stop-color="#fff4b1"/><stop offset=".4" stop-color="#efbb4d"/><stop offset="1" stop-color="#8a4c23"/></radialGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2"/></filter></defs>
      <circle cx="32" cy="33" r="26" fill="#ffd15e" opacity=".25" filter="url(#${u}g)"/>
      <path d="M21 5h22l6 10-7 9H22l-7-9Z" fill="#a73339" stroke="#471c25" stroke-width="2.3"/><path d="M20 9h24M21 15h22" stroke="#eabf65" stroke-width="2.2"/>
      <circle cx="32" cy="34" r="20" fill="url(#${u}m)" stroke="#59351f" stroke-width="2.6"/><circle cx="32" cy="34" r="15.2" fill="none" stroke="#ffe9a2" stroke-width="1.5" stroke-dasharray="2 4"/>
      <path d="M32 22 36 31l9 2-7 6 2 9-8-5-8 5 2-9-7-6 9-2Z" fill="#5e341d" stroke="#ffefb5" stroke-width="1.4"/><circle cx="32" cy="34" r="3" fill="#ffe590"/>`);
  },
  blood_ruby() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffb2a9"/><stop offset=".3" stop-color="#ef4f63"/><stop offset=".7" stop-color="#991d43"/><stop offset="1" stop-color="#3d102c"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.3"/></filter></defs>
      <ellipse cx="32" cy="32" rx="25" ry="27" fill="#ff4d62" opacity=".23" filter="url(#${u}g)"/>
      <path d="M32 5 48 15 57 31 44 52 32 60 20 52 7 31 16 15Z" fill="url(#${u}r)" stroke="#40152e" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M32 5 22 22l10 11 10-11ZM16 15l6 7-1 15M48 15l-6 7 1 15M7 31l15-2 10-7M57 31l-15-2-10-7M22 22l-3 21 13 17 13-17-3-21" fill="none" stroke="#ffd2c8" stroke-width="1.4" opacity=".55"/>
      <path d="M24 14 32 7l8 7-8 9Z" fill="#fff0e7" opacity=".3"/><path d="M13 34c5 9 11 15 19 20" fill="none" stroke="#ff9b9e" stroke-width="2" opacity=".5"/>`);
  },
  battle_fury() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0bd"/><stop offset=".35" stop-color="#f28d45"/><stop offset=".75" stop-color="#a12e29"/><stop offset="1" stop-color="#421723"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2"/></filter></defs>
      <circle cx="32" cy="32" r="26" fill="#ff6d3c" opacity=".24" filter="url(#${u}g)"/>
      <path d="M32 7c6 12 14 14 19 22 2 5 1 10-2 15-4-7-6-10-10-13 1 5 0 9-2 13-4-6-7-9-9-14-2 6-6 10-10 15-2-5-3-9-2-14-4 3-7 7-10 13-4-6-5-11-2-16 6-7 13-10 19-21Z" fill="url(#${u}b)" stroke="#4a1b21" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M31 6 34 27 29 59" stroke="#f5cf8a" stroke-width="4.5" stroke-linecap="round"/><path d="M31 6 34 27 29 59" stroke="#61321f" stroke-width="1.1" opacity=".7"/>
      <path d="M20 44c8 4 16 4 24 0" fill="none" stroke="#ffd58a" stroke-width="2" opacity=".75"/><circle cx="32" cy="25" r="3.3" fill="#ffe291" stroke="#7a3522" stroke-width="1.5"/>`);
  },
  desolator() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3d6ff"/><stop offset=".35" stop-color="#bb77f2"/><stop offset=".7" stop-color="#5a2b8d"/><stop offset="1" stop-color="#271545"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <circle cx="34" cy="27" r="24" fill="#b56cff" opacity=".25" filter="url(#${u}g)"/>
      <path d="M15 13c12-9 29-7 37 4 3 5 3 11 1 17-5-8-9-12-17-15 2 6 2 11 0 16-8-7-11-14-12-22-4 2-7 0-9 0Z" fill="url(#${u}b)" stroke="#29143f" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M48 24 31 59" stroke="#d9b879" stroke-width="5" stroke-linecap="round"/><path d="M48 24 31 59" stroke="#513563" stroke-width="1.3"/>
      <path d="M23 11c8 5 18 5 27 0M20 18c11 3 22 0 31-5" fill="none" stroke="#f2ddff" stroke-width="1.6" opacity=".6"/>
      <circle cx="48" cy="23" r="4.2" fill="#e0a2ff" stroke="#41215f" stroke-width="1.6"/><path d="m25 62 6-8 6 8-6 1Z" fill="#532c85"/>`);
  },
  midas() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff6bd"/><stop offset=".4" stop-color="#eab54f"/><stop offset=".78" stop-color="#9e5b2c"/><stop offset="1" stop-color="#4d2a25"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <circle cx="32" cy="33" r="26" fill="#ffd05b" opacity=".24" filter="url(#${u}g)"/>
      <path d="M20 58 15 38l8-6 6 6V18c0-4 7-4 7 0v14-17c0-4 7-4 7 0v18-12c0-4 7-4 7 0v17-5c0-4 7-4 7 0v14c0 9-6 17-15 21Z" fill="url(#${u}g)" stroke="#52301f" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M16 39c10 5 23 5 33 0l5 7c-11 8-28 9-42 2Z" fill="#a9333d" stroke="#421c28" stroke-width="2.2"/><path d="M27 45h10v10H27Z" fill="#ffe38b" stroke="#6c4126" stroke-width="1.8"/>
      <g fill="#fff0a8" opacity=".85"><circle cx="49" cy="11" r="3.2"/><circle cx="9" cy="19" r="2.3"/><circle cx="54" cy="31" r="2"/></g>
      <path d="M45 8c3 0 5 2 6 5M8 16c3 0 5 2 6 5" fill="none" stroke="#ffe8a0" stroke-width="1.3" stroke-linecap="round"/>`);
  },
  black_king() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#756277"/><stop offset=".45" stop-color="#2d2336"/><stop offset="1" stop-color="#0c0c15"/></linearGradient><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0ad"/><stop offset=".5" stop-color="#c99a43"/><stop offset="1" stop-color="#634125"/></linearGradient><filter id="${u}b"><feGaussianBlur stdDeviation="2"/></filter></defs>
      <ellipse cx="32" cy="33" rx="24" ry="27" fill="#ffcc6a" opacity=".16" filter="url(#${u}b)"/>
      <path d="M32 4 55 13v19c0 13-9 23-23 29C18 55 9 45 9 32V13L32 4Z" fill="url(#${u}s)" stroke="url(#${u}g)" stroke-width="3.2"/>
      <path d="M32 10 49 16v16c0 10-7 18-17 23-10-5-17-13-17-23V16L32 10Z" fill="#191523" stroke="#e6b961" stroke-width="1.3" stroke-dasharray="2 3"/>
      <path d="M32 17 36 28l10 4-10 4-4 11-4-11-10-4 10-4 4-11Z" fill="url(#${u}g)" stroke="#5a3c24" stroke-width="1.3"/><circle cx="32" cy="32" r="3" fill="#fff0aa"/>
      <path d="M12 18 8 11l8 3M52 18l4-7-8 3" fill="none" stroke="#e9bd68" stroke-width="2.5" stroke-linejoin="round"/>`);
  },
  radiance() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffde1"/><stop offset=".35" stop-color="#ffd16f"/><stop offset=".72" stop-color="#e38636"/><stop offset="1" stop-color="#853b26"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
      <g fill="none" stroke="#ffd169" stroke-linecap="round" opacity=".65" filter="url(#${u}g)"><circle cx="32" cy="31" r="22" stroke-width="5"/><path d="M32 2v9M32 52v9M3 31h9M52 31h9M11 10l6 7M53 10l-6 7M11 52l6-7M53 52l-6-7" stroke-width="3"/></g>
      <circle cx="32" cy="27" r="13" fill="#ffe08a" opacity=".32"/>
      <path d="M32 3 37 21 53 10 42 27 61 32 42 37 53 54 37 43 32 61 27 43 11 54 22 37 3 32 22 27 11 10 27 21Z" fill="url(#${u}b)" stroke="#6d3924" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="32" cy="32" r="9" fill="#fff5c4" stroke="#f0a34d" stroke-width="2.2"/><path d="M32 25 34 30l5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffbf56"/><path d="M27 32h10M32 27v10" stroke="#a65c2d" stroke-width="1.2" opacity=".65"/>`);
  },
  daedalus() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff5c2"/><stop offset=".4" stop-color="#efb752"/><stop offset=".75" stop-color="#9e572d"/><stop offset="1" stop-color="#4d2925"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2"/></filter></defs>
      <circle cx="30" cy="32" r="25" fill="#ffc761" opacity=".18" filter="url(#${u}g)"/>
      <path d="M8 46C14 29 28 18 51 13c-6 10-9 20-9 31-13 0-23-1-34 2Z" fill="url(#${u}b)" stroke="#54311f" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M9 46C24 34 32 26 50 14" fill="none" stroke="#ffeab0" stroke-width="2"/><path d="M10 46c22-4 33-12 40-30M18 46c12-6 19-11 24-20" fill="none" stroke="#7f472a" stroke-width="1.6"/>
      <path d="M9 46 52 32M11 52l37-14" stroke="#ffe8ab" stroke-width="1.5"/><path d="m12 48-4 9 9-2" fill="#d59a47" stroke="#5a3522" stroke-width="2"/>
      <path d="m42 18 15-10-5 17-9 4Z" fill="#fff3c6" stroke="#674126" stroke-width="2"/><circle cx="51" cy="17" r="2.6" fill="#e0633f"/><path d="M55 8c2 4 4 6 7 7" fill="none" stroke="#ffe296" stroke-width="2.2" stroke-linecap="round"/>`);
  },
  butterfly() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d3fff8"/><stop offset=".35" stop-color="#60d9c8"/><stop offset=".72" stop-color="#2e7995"/><stop offset="1" stop-color="#17334f"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <g filter="url(#${u}g)" opacity=".55"><path d="M30 30C16 10 4 13 6 26c1 9 11 13 22 11-12 4-18 13-11 20 7 7 15-2 15-18Z" fill="#6ee9da"/><path d="M34 30C48 10 60 13 58 26c-1 9-11 13-22 11 12 4 18 13 11 20-7 7-15-2-15-18Z" fill="#6ee9da"/></g>
      <path d="M29 32C18 15 8 12 7 22c-1 8 8 14 20 14-11 4-15 13-9 20 6 6 13-2 13-17Z" fill="url(#${u}b)" stroke="#122f45" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M35 32c11-17 21-20 22-10 1 8-8 14-20 14 11 4 15 13 9 20-6 6-13-2-13-17Z" fill="url(#${u}b)" stroke="#122f45" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M10 22c6 2 11 6 15 11M54 22c-6 2-11 6-15 11M11 50c5-2 9-5 12-10M53 50c-5-2-9-5-12-10" fill="none" stroke="#e4fff9" stroke-width="1.5" opacity=".7"/>
      <path d="M32 9v46" stroke="#e5fff9" stroke-width="3.5" stroke-linecap="round"/><path d="M32 55 27 61h10Z" fill="#e8bd68" stroke="#503124" stroke-width="1.5"/><circle cx="32" cy="25" r="4.5" fill="#ffd16d" stroke="#503224" stroke-width="1.8"/><path d="m29 15-5-6M35 15l5-6" stroke="#aeffff" stroke-width="1.8" stroke-linecap="round"/>`);
  },
  heart() {
    const u = nid('i');
    return itemWrap(`<defs><radialGradient id="${u}h" cx="38%" cy="30%" r="78%"><stop stop-color="#ffc0a3"/><stop offset=".3" stop-color="#f45e5b"/><stop offset=".7" stop-color="#a32643"/><stop offset="1" stop-color="#4a1236"/></radialGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
      <circle cx="32" cy="33" r="26" fill="#ff5a5a" opacity=".25" filter="url(#${u}g)"/>
      <path d="M32 58C19 48 7 39 7 25 7 12 20 7 32 19 44 7 57 12 57 25c0 14-12 23-25 33Z" fill="url(#${u}h)" stroke="#45132f" stroke-width="2.8"/>
      <path d="M12 22c3-7 12-7 17-2M52 22c-3-7-12-7-17-2M20 42c7 5 18 4 25-2M27 13c-3 7-2 16 3 22M39 12c4 8 4 17 0 25" fill="none" stroke="#ffb197" stroke-width="1.8" stroke-linecap="round" opacity=".65"/>
      <g fill="none" stroke="#5d1a3c" stroke-width="2.2" stroke-linecap="round"><path d="M32 25c-4 4-4 9 0 12M24 34c2 4 5 6 8 8M40 34c-2 4-5 6-8 8"/></g>
      <path d="M53 39c5 4 6 9 2 12-3 2-7 0-8-3M12 43c-4 3-5 7-2 10" fill="none" stroke="#f78f74" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="50" r="2.2" fill="#ffc6a9"/><circle cx="14" cy="54" r="1.7" fill="#ffb899"/>`);
  },
  mjollnir() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e8f6ff"/><stop offset=".35" stop-color="#7cbbe0"/><stop offset=".7" stop-color="#3f5f99"/><stop offset="1" stop-color="#202c59"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="1.8"/></filter></defs>
      <g fill="none" stroke="#a6e4ff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" filter="url(#${u}g)"><path d="m11 11 8 2-5 7 9 1-4 8 7 1"/><path d="m52 44-5 5 3 5-7 3"/></g>
      <path d="M33 22 24 58" stroke="#a67b52" stroke-width="4.5" stroke-linecap="round"/><path d="M33 22 24 58" stroke="#e9c68a" stroke-width="1.2"/>
      <path d="M15 12c6 7 12 11 21 13l11-7c-8-1-17-5-23-12l-8 6ZM15 12l-5 8 8 4 5-7M46 18l8-6-4 9-6 4Z" fill="url(#${u}m)" stroke="#1e2b50" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M13 14c9 4 17 9 24 16M39 16l6-5M46 23l6 6" fill="none" stroke="#d6f1ff" stroke-width="1.6" opacity=".7"/><circle cx="24" cy="56" r="5" fill="#6aa7d2" stroke="#24345a" stroke-width="2"/>
      <path d="M44 34c3 3 6 3 8 1M42 47c4 2 7 1 9-1" fill="none" stroke="#b3e8ff" stroke-width="2.2" stroke-linecap="round"/>`);
  },
  aghanim() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8e9ad"/><stop offset=".4" stop-color="#d1a24e"/><stop offset="1" stop-color="#644028"/></linearGradient><radialGradient id="${u}g" cx="40%" cy="32%" r="75%"><stop stop-color="#dcffe0"/><stop offset=".3" stop-color="#66e39e"/><stop offset=".75" stop-color="#1e8765"/><stop offset="1" stop-color="#0a3a37"/></radialGradient><filter id="${u}b"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <circle cx="32" cy="23" r="21" fill="#67efae" opacity=".24" filter="url(#${u}b)"/>
      <path d="M23 60 31 28" stroke="url(#${u}s)" stroke-width="5" stroke-linecap="round"/><path d="M23 60 31 28" stroke="#ffefba" stroke-width="1.2"/>
      <path d="M20 58c3-3 8-3 11 1l2 4H19Z" fill="#c89843" stroke="#57381f" stroke-width="2"/>
      <path d="M32 3 39 12 45 21 42 31 33 37 24 32 20 21 25 12Z" fill="url(#${u}g)" stroke="#113e3e" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M32 3 26 13l6 6 6-6ZM20 21l8 4 4-6 4 6 8-4M24 32l9 5 9-5M32 3v34" fill="none" stroke="#d6ffdf" stroke-width="1.3" opacity=".6"/>
      <path d="M18 19c-6-3-8-8-7-13M46 19c6-3 8-8 7-13" fill="none" stroke="#ddb05b" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="6" r="2.4" fill="#6fe8a7"/><circle cx="53" cy="6" r="2.4" fill="#6fe8a7"/>
      <path d="M16 42c2-6 6-11 12-15" fill="none" stroke="#d5ffdf" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>`);
  },
  skadi() {
    const u = nid('i');
    return itemWrap(`<defs><radialGradient id="${u}i" cx="40%" cy="35%" r="72%"><stop stop-color="#f3fdff"/><stop offset=".3" stop-color="#89ddf8"/><stop offset=".7" stop-color="#2f7db5"/><stop offset="1" stop-color="#153861"/></radialGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <circle cx="32" cy="32" r="26" fill="#6bd6ff" opacity=".25" filter="url(#${u}g)"/>
      <path d="M32 1 37 9 45 5 46 15 56 13 53 23 62 27 55 35 62 43 52 46 55 56 45 54 43 64 35 57 31 64 27 56 18 62 17 52 7 54 11 44 2 40 10 32 3 24 12 21 10 11 20 14 22 4 29 10Z" fill="#bfefff" stroke="#1c496d" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="32" cy="32" r="19" fill="url(#${u}i)" stroke="#e0f9ff" stroke-width="2.2"/><circle cx="32" cy="32" r="12.5" fill="#173f68" stroke="#9eddf7" stroke-width="2"/>
      <ellipse cx="32" cy="32" rx="8.5" ry="10.5" fill="#d3f6ff"/><ellipse cx="32" cy="32" rx="4.4" ry="8.8" fill="#4bb9e5"/><ellipse cx="32" cy="32" rx="1.9" ry="6.3" fill="#0d3a61"/><circle cx="28" cy="26" r="2.4" fill="#fff" opacity=".85"/>
      <path d="M32 10v8M32 46v8M10 32h8M46 32h8" stroke="#f2fdff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <g fill="#e4faff"><circle cx="10" cy="11" r="2"/><circle cx="55" cy="14" r="1.6"/><circle cx="53" cy="56" r="2"/><circle cx="9" cy="52" r="1.6"/></g>`);
  },
  satanic() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffb6ad"/><stop offset=".35" stop-color="#e64e5e"/><stop offset=".72" stop-color="#8d1e3b"/><stop offset="1" stop-color="#35112e"/></linearGradient><linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0bd"/><stop offset=".5" stop-color="#d7a049"/><stop offset="1" stop-color="#5a3526"/></linearGradient><filter id="${u}g"><feGaussianBlur stdDeviation="2.3"/></filter></defs>
      <ellipse cx="32" cy="34" rx="25" ry="26" fill="#ff4056" opacity=".24" filter="url(#${u}g)"/>
      <path d="M17 17C9 12 7 5 8 2c8 3 14 8 17 14M47 17c8-5 10-12 9-15-8 3-14 8-17 14" fill="url(#${u}h)" stroke="#4b2a26" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M16 22c5-7 11-10 16-10s12 3 17 10l6 18-12 7-11 13-11-13-12-7Z" fill="url(#${u}s)" stroke="#40122e" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M19 27c7-6 19-6 26 0l-5 5c-5-3-11-3-16 0Z" fill="#2a0e23"/>
      <g class="eye" filter="url(#${u}g)" fill="#ffd16c"><path d="M21 33c4-3 8-3 11 0-3 4-8 4-11 0Z"/><path d="M38 33c3-3 7-3 11 0-3 4-7 4-11 0Z"/></g>
      <path d="M32 37c-3 4-5 8-3 12 2 3 5 5 8 8 2-3 5-5 6-8 1-4-1-8-4-12Z" fill="#291023"/>
      <g fill="#fff0c0" stroke="#513024" stroke-width="1"><path d="m23 44 4 11 4-8 3 13 4-12 5 8 3-12-10-3Z"/></g>
      <path d="M12 38c-5 2-8 7-7 12M52 38c5 2 8 7 7 12" fill="none" stroke="#ff9b91" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      <path d="M23 12c5 3 12 3 18 0" fill="none" stroke="#ffd7a2" stroke-width="1.6" opacity=".55"/>`);
  },
  aegis() {
    const u = nid('i');
    return itemWrap(`<defs><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff5c5"/><stop offset=".35" stop-color="#efc266"/><stop offset=".72" stop-color="#a96532"/><stop offset="1" stop-color="#573323"/></linearGradient><radialGradient id="${u}c" cx="50%" cy="42%" r="65%"><stop stop-color="#fff6bd"/><stop offset=".35" stop-color="#76e1c4"/><stop offset=".8" stop-color="#246b71"/><stop offset="1" stop-color="#113245"/></radialGradient><filter id="${u}b"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <ellipse cx="32" cy="33" rx="25" ry="27" fill="#ffd36c" opacity=".2" filter="url(#${u}b)"/>
      <path d="M32 3 56 11v22c0 13-10 22-24 29C18 55 8 46 8 33V11L32 3Z" fill="url(#${u}g)" stroke="#4e2f20" stroke-width="2.8"/>
      <path d="M32 9 51 15v17c0 10-8 18-19 24-11-6-19-14-19-24V15L32 9Z" fill="url(#${u}c)" stroke="#fff0b5" stroke-width="1.6"/>
      <path d="M32 16 36 26l11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1Z" fill="#ffd473" stroke="#5e3a22" stroke-width="1.6"/>
      <circle cx="32" cy="30" r="3.4" fill="#e7ffef"/><path d="M25 49c4 4 9 7 14 9M39 49c-4 4-9 7-14 9" fill="none" stroke="#e6bd69" stroke-width="1.6" opacity=".65"/>
      <path d="M14 17 10 10l8 3M50 17l4-7-8 3M32 3v5" fill="none" stroke="#ffecae" stroke-width="2.2" stroke-linecap="round"/>
      <g fill="#baffea" opacity=".8"><circle cx="19" cy="27" r="1.4"/><circle cx="45" cy="37" r="1.2"/><circle cx="24" cy="41" r="1.1"/></g>`);
  },
};

export function itemArt(id) {
  const draw = ITEM_ART[id] || ITEM_ART.heart;
  return draw();
}
