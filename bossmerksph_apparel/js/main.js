const root = document.documentElement;
const storedTheme = localStorage.getItem('bossmerksphTheme');
const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
const initialTheme = storedTheme || (prefersLight ? 'light' : 'dark');
root.setAttribute('data-theme', initialTheme);

function syncThemeButtons() {
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    const activeTheme = root.getAttribute('data-theme') || 'dark';
    button.setAttribute('aria-label', `Switch to ${activeTheme === 'dark' ? 'light' : 'dark'} mode`);
    button.setAttribute('title', `Switch to ${activeTheme === 'dark' ? 'light' : 'dark'} mode`);
  });
}

syncThemeButtons();

document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nextTheme);
    localStorage.setItem('bossmerksphTheme', nextTheme);
    syncThemeButtons();
  });
});

const menuToggle = document.querySelector('[data-menu-toggle]');
const nav = document.querySelector('.nav');

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    nav.classList.toggle('open');
  });
}

document.querySelectorAll('.nav-links a, .product-card a').forEach((link) => {
  link.addEventListener('click', () => nav?.classList.remove('open'));
});

const yearTarget = document.querySelector('[data-year]');
if (yearTarget) yearTarget.textContent = new Date().getFullYear();

const productSelect = document.querySelector('#productType');
const fabricSelect = document.querySelector('#fabricType');
const styleSelect = document.querySelector('#styleDirection');
const primaryColor = document.querySelector('#primaryColor');
const secondaryColor = document.querySelector('#secondaryColor');
const accentColor = document.querySelector('#accentColor');
const designBrief = document.querySelector('#designBrief');
const printText = document.querySelector('#printText');
const generatedPrompt = document.querySelector('#generatedPrompt');
const generateBtn = document.querySelector('#generatePromptBtn');
const swatchPreview = document.querySelector('[data-swatch-preview]');
const previewTitle = document.querySelector('[data-preview-title]');
const mockupStage = document.querySelector('#mockupStage');

const logoPath = 'assets/brand-logo.png';

const productDetails = {
  'Basketball Jerseys': {
    shape: 'basketball',
    title: 'BASKETBALL JERSEY',
    defaultName: 'PLAYER',
    productCode: 'BASKETBALL',
    build: 'Sleeveless V-cut uniform',
    uses: 'Teams, leagues, intramurals'
  },
  'Volleyball Jerseys': {
    shape: 'shirt',
    title: 'VOLLEYBALL JERSEY',
    defaultName: 'PLAYER',
    productCode: 'VOLLEYBALL',
    build: 'Lightweight crew-neck cut',
    uses: 'School, club, company teams'
  },
  'Round Neck Shirts': {
    shape: 'shirt',
    title: 'ROUND NECK SHIRT',
    defaultName: 'CUSTOM',
    productCode: 'ROUND NECK',
    build: 'Event-ready round neck tee',
    uses: 'Events, batches, merch drops'
  },
  'Polo Shirts': {
    shape: 'polo',
    title: 'SUBLIMATION POLO',
    defaultName: 'CUSTOM NAME',
    productCode: 'POLO',
    build: 'Collared semi-formal uniform',
    uses: 'Corporate, school, organization'
  },
  'Jackets & Hoodies': {
    shape: 'hoodie',
    title: 'JACKET / HOODIE',
    defaultName: 'CUSTOM NAME',
    productCode: 'OUTERWEAR',
    build: 'Premium full-sublimation outerwear',
    uses: 'Teams, orgs, staff uniforms'
  },
  'Custom Merchandise': {
    shape: 'merch',
    title: 'CUSTOM MERCHANDISE',
    defaultName: 'BOSS MERCH',
    productCode: 'MERCH',
    build: 'Logo-ready brand items',
    uses: 'Caps, mugs, bags, giveaways'
  }
};

function escapeHTML(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function hexToRgb(hex) {
  const clean = String(hex || '#000000').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')}`;
}

function mix(hex, percent) {
  const rgb = hexToRgb(hex);
  const target = percent >= 0 ? 255 : 0;
  const amount = Math.abs(percent);
  return rgbToHex({
    r: rgb.r + (target - rgb.r) * amount,
    g: rgb.g + (target - rgb.g) * amount,
    b: rgb.b + (target - rgb.b) * amount
  });
}

function getConfig() {
  const product = productSelect?.value || 'Basketball Jerseys';
  const details = productDetails[product] || productDetails['Basketball Jerseys'];
  const rawText = (printText?.value || '24').trim();
  const number = (rawText.match(/\d+/)?.[0] || rawText || '24').slice(0, 3);
  const name = rawText.replace(/\d+/g, '').trim().toUpperCase() || details.defaultName;

  return {
    product,
    details,
    fabric: fabricSelect?.value || 'Dry Fit',
    style: styleSelect?.value || 'Modern Streetwear',
    primary: primaryColor?.value || '#0d0d0d',
    secondary: secondaryColor?.value || '#f2f2f2',
    accent: accentColor?.value || '#777777',
    number: number || '24',
    name: name.slice(0, 16),
    brief: (designBrief?.value || '').trim()
  };
}

function defs(cfg) {
  const lightPrimary = mix(cfg.primary, 0.16);
  const darkPrimary = mix(cfg.primary, -0.24);
  const softSecondary = mix(cfg.secondary, -0.12);
  const lightAccent = mix(cfg.accent, 0.22);

  return `
    <defs>
      <linearGradient id="baseGrad" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="${lightPrimary}"/>
        <stop offset="0.45" stop-color="${cfg.primary}"/>
        <stop offset="1" stop-color="${darkPrimary}"/>
      </linearGradient>
      <linearGradient id="sideGrad" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="${cfg.secondary}"/>
        <stop offset="0.5" stop-color="${softSecondary}"/>
        <stop offset="1" stop-color="${cfg.accent}"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.42"/>
        <stop offset="0.48" stop-color="#ffffff" stop-opacity="0.05"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0.22"/>
      </linearGradient>
      <filter id="softShadow" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity="0.48"/>
      </filter>
      <filter id="textShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity="0.5"/>
      </filter>
      <pattern id="fabric" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="18" height="18" fill="transparent"/>
        <path d="M0 0H18" stroke="#ffffff" stroke-opacity="0.055" stroke-width="2"/>
        <path d="M0 8H18" stroke="#000000" stroke-opacity="0.16" stroke-width="1"/>
      </pattern>
      <pattern id="micro" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="1.5" cy="1.5" r="1" fill="${lightAccent}" fill-opacity="0.13"/>
        <circle cx="7" cy="7" r="1" fill="#ffffff" fill-opacity="0.055"/>
      </pattern>
    </defs>`;
}

function apparelPath(shape, x) {
  if (shape === 'basketball') {
    return `M${x + 23} 68 L${x + 96} 41 L${x + 124} 108 L${x + 188} 108 L${x + 216} 41 L${x + 289} 68 L${x + 257} 184 L${x + 237} 370 L${x + 75} 370 L${x + 55} 184 Z`;
  }

  if (shape === 'polo') {
    return `M${x + 12} 96 L${x + 93} 56 L${x + 128} 92 L${x + 184} 92 L${x + 219} 56 L${x + 300} 96 L${x + 270} 180 L${x + 239} 164 L${x + 239} 372 L${x + 73} 372 L${x + 73} 164 L${x + 42} 180 Z`;
  }

  if (shape === 'hoodie') {
    return `M${x + 30} 118 C${x + 55} 78 ${x + 91} 55 ${x + 156} 54 C${x + 221} 55 ${x + 257} 78 ${x + 282} 118 L${x + 307} 205 L${x + 265} 218 L${x + 245} 375 L${x + 67} 375 L${x + 47} 218 L${x + 5} 205 Z`;
  }

  return `M${x + 11} 100 L${x + 91} 58 L${x + 128} 94 L${x + 184} 94 L${x + 221} 58 L${x + 301} 100 L${x + 269} 183 L${x + 238} 168 L${x + 238} 371 L${x + 74} 371 L${x + 74} 168 L${x + 43} 183 Z`;
}

function collar(shape, x, y = 0, back = false, cfg) {
  const s = cfg.secondary;
  const p = cfg.primary;
  if (shape === 'basketball') {
    return `
      <path d="M${x + 123} ${y + 57} C${x + 135} ${y + 101} ${x + 178} ${y + 101} ${x + 190} ${y + 57}" fill="none" stroke="${s}" stroke-width="12"/>
      <path d="M${x + 122} ${y + 57} C${x + 135} ${y + 91} ${x + 178} ${y + 91} ${x + 191} ${y + 57}" fill="none" stroke="${p}" stroke-width="5"/>
      <path d="M${x + 79} ${y + 52} L${x + 100} ${y + 115}" stroke="${s}" stroke-width="10" stroke-linecap="round"/>
      <path d="M${x + 233} ${y + 52} L${x + 212} ${y + 115}" stroke="${s}" stroke-width="10" stroke-linecap="round"/>`;
  }
  if (shape === 'polo') {
    return `
      <path d="M${x + 122} ${y + 72} L${x + 154} ${y + 116} L${x + 190} ${y + 72}" fill="${p}" stroke="${s}" stroke-width="7"/>
      <path d="M${x + 104} ${y + 58} L${x + 151} ${y + 103} L${x + 122} ${y + 130} Z" fill="${s}" opacity=".94"/>
      <path d="M${x + 208} ${y + 58} L${x + 161} ${y + 103} L${x + 190} ${y + 130} Z" fill="${s}" opacity=".94"/>`;
  }
  if (shape === 'hoodie') {
    return `
      <path d="M${x + 83} ${y + 114} C${x + 92} ${y + 55} ${x + 220} ${y + 55} ${x + 229} ${y + 114} C${x + 200} ${y + 93} ${x + 112} ${y + 93} ${x + 83} ${y + 114}Z" fill="${mix(p, -0.1)}" stroke="${s}" stroke-width="7"/>
      <path d="M${x + 139} ${y + 116} L${x + 139} ${y + 196}" stroke="${s}" stroke-width="3" opacity=".9"/>
      <path d="M${x + 173} ${y + 116} L${x + 173} ${y + 196}" stroke="${s}" stroke-width="3" opacity=".9"/>`;
  }
  return `
    <path d="M${x + 114} ${y + 65} C${x + 128} ${y + 102} ${x + 183} ${y + 102} ${x + 198} ${y + 65}" fill="none" stroke="${s}" stroke-width="12"/>
    <path d="M${x + 118} ${y + 65} C${x + 132} ${y + 91} ${x + 180} ${y + 91} ${x + 194} ${y + 65}" fill="none" stroke="${p}" stroke-width="6"/>`;
}

function styleGraphics(cfg, x, clipId, back = false) {
  const a = cfg.accent;
  const s = cfg.secondary;
  const shape = cfg.details.shape;
  const sideLeft = shape === 'basketball' ? 68 : 78;
  const sideRight = shape === 'basketball' ? 226 : 226;
  const yTop = shape === 'hoodie' ? 158 : 132;

  if (cfg.style === 'Modern Sidewave') {
    return `
      <g clip-path="url(#${clipId})" opacity=".98">
        <path d="M${x + sideLeft} ${yTop} C${x + 115} 178 ${x + 74} 255 ${x + 116} 370 L${x + 74} 370 C${x + 33} 260 ${x + 63} 165 ${x + sideLeft} ${yTop}Z" fill="url(#sideGrad)"/>
        <path d="M${x + sideRight} ${yTop} C${x + 184} 178 ${x + 226} 255 ${x + 184} 370 L${x + 229} 370 C${x + 271} 260 ${x + 241} 165 ${x + sideRight} ${yTop}Z" fill="url(#sideGrad)"/>
        <path d="M${x + 22} 290 C${x + 98} 248 ${x + 202} 248 ${x + 290} 294" fill="none" stroke="${s}" stroke-width="8" stroke-opacity=".82"/>
        <path d="M${x + 35} 318 C${x + 116} 280 ${x + 214} 278 ${x + 279} 318" fill="none" stroke="${a}" stroke-width="5" stroke-opacity=".68"/>
      </g>`;
  }

  if (cfg.style === 'Premium Monochrome') {
    return `
      <g clip-path="url(#${clipId})">
        <path d="M${x + 156} 125 L${x + 238} 371 H${x + 74} Z" fill="#fff" opacity=".055"/>
        ${Array.from({ length: 7 }).map((_, i) => {
          const y = 185 + i * 27;
          return `<path d="M${x + 79} ${y} L${x + 156} ${y + 24} L${x + 233} ${y}" fill="none" stroke="#fff" stroke-width="3" stroke-opacity="${0.11 - i * 0.008}"/>`;
        }).join('')}
        <path d="M${x + 63} 147 L${x + 98} 370" stroke="${s}" stroke-width="12" stroke-opacity=".86"/>
        <path d="M${x + 249} 147 L${x + 214} 370" stroke="${s}" stroke-width="12" stroke-opacity=".86"/>
      </g>`;
  }

  if (cfg.style === 'Classic Varsity') {
    return `
      <g clip-path="url(#${clipId})">
        <rect x="${x + 64}" y="158" width="184" height="42" fill="${s}" opacity=".9"/>
        <rect x="${x + 64}" y="205" width="184" height="12" fill="${a}" opacity=".92"/>
        <rect x="${x + 64}" y="346" width="184" height="18" fill="${s}" opacity=".88"/>
        <path d="M${x + 73} 80 L${x + 98} 370" stroke="${s}" stroke-width="10" opacity=".75"/>
        <path d="M${x + 239} 80 L${x + 214} 370" stroke="${s}" stroke-width="10" opacity=".75"/>
      </g>`;
  }

  if (cfg.style === 'Bold Esports') {
    return `
      <g clip-path="url(#${clipId})">
        <path d="M${x + 44} 147 L${x + 136} 198 L${x + 78} 242 L${x + 155} 281 L${x + 80} 371 L${x + 36} 371 Z" fill="url(#sideGrad)"/>
        <path d="M${x + 268} 147 L${x + 176} 198 L${x + 234} 242 L${x + 157} 281 L${x + 232} 371 L${x + 276} 371 Z" fill="url(#sideGrad)"/>
        <path d="M${x + 44} 171 L${x + 138} 218 L${x + 70} 273" fill="none" stroke="#fff" stroke-width="4" stroke-opacity=".8"/>
        <path d="M${x + 268} 171 L${x + 174} 218 L${x + 242} 273" fill="none" stroke="#fff" stroke-width="4" stroke-opacity=".8"/>
      </g>`;
  }

  return `
    <g clip-path="url(#${clipId})">
      <path d="M${x + 58} 129 L${x + 107} 377 H${x + 69} L${x + 39} 185 Z" fill="url(#sideGrad)"/>
      <path d="M${x + 254} 129 L${x + 205} 377 H${x + 243} L${x + 273} 185 Z" fill="url(#sideGrad)"/>
      <path d="M${x + 70} 164 L${x + 116} 208 L${x + 88} 235 L${x + 132} 279" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".75"/>
      <path d="M${x + 242} 164 L${x + 196} 208 L${x + 224} 235 L${x + 180} 279" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".75"/>
    </g>`;
}

function productAccentExtras(cfg, x, clipId) {
  if (cfg.details.shape === 'hoodie') {
    return `<g clip-path="url(#${clipId})"><path d="M${x + 94} 250 H${x + 218} L${x + 201} 313 H${x + 111} Z" fill="#000" opacity=".22" stroke="${cfg.secondary}" stroke-opacity=".38"/></g>`;
  }
  if (cfg.details.shape === 'polo') {
    return `<g clip-path="url(#${clipId})"><path d="M${x + 156} 103 L${x + 156} 220" stroke="${cfg.secondary}" stroke-width="5" stroke-opacity=".52"/></g>`;
  }
  return '';
}

function renderApparelMockup(cfg) {
  const frontX = 118;
  const backX = 476;
  const shape = cfg.details.shape;
  const frontPath = apparelPath(shape, frontX);
  const backPath = apparelPath(shape, backX);
  const brandText = shape === 'polo' ? 'BOSSMERKS' : 'BOSSMERKSPH';
  const title = escapeHTML(cfg.details.title);
  const name = escapeHTML(cfg.name);
  const number = escapeHTML(cfg.number);
  const secondary = cfg.secondary;
  const accent = cfg.accent;

  return `
    <svg class="mockup-svg" viewBox="0 0 900 430" role="img" aria-label="Live ${escapeHTML(cfg.product)} mockup preview">
      ${defs(cfg)}
      <clipPath id="frontClip"><path d="${frontPath}"/></clipPath>
      <clipPath id="backClip"><path d="${backPath}"/></clipPath>

      <text x="450" y="30" text-anchor="middle" class="tiny-label" fill="${secondary}" font-size="15">CUSTOM SUBLIMATION ${title}</text>
      <ellipse cx="450" cy="392" rx="300" ry="26" fill="#000" opacity=".35"/>

      <g filter="url(#softShadow)">
        <path d="${frontPath}" fill="url(#baseGrad)" stroke="${secondary}" stroke-width="4"/>
        <path d="${frontPath}" fill="url(#fabric)" opacity=".95"/>
        <path d="${frontPath}" fill="url(#micro)" opacity=".5"/>
        ${styleGraphics(cfg, frontX, 'frontClip')}
        ${productAccentExtras(cfg, frontX, 'frontClip')}
        ${collar(shape, frontX, 0, false, cfg)}
        <path d="${frontPath}" fill="url(#shine)" opacity=".14"/>
        <image href="${logoPath}" x="${frontX + 199}" y="${shape === 'hoodie' ? 139 : 112}" width="42" height="42" preserveAspectRatio="xMidYMid meet"/>
        <text x="${frontX + 84}" y="${shape === 'hoodie' ? 155 : 127}" fill="${secondary}" stroke="#000" stroke-width="2" font-size="16" text-anchor="middle" filter="url(#textShadow)">ES 20</text>
        <text x="${frontX + 84}" y="${shape === 'hoodie' ? 174 : 146}" fill="${secondary}" stroke="#000" stroke-width="2" font-size="16" text-anchor="middle" filter="url(#textShadow)">TD 24</text>
        <text x="${frontX + 156}" y="${shape === 'hoodie' ? 242 : 218}" fill="${secondary}" stroke="#111" stroke-width="4" font-size="42" text-anchor="middle" filter="url(#textShadow)">${brandText}</text>
        <text x="${frontX + 156}" y="${shape === 'hoodie' ? 305 : 285}" fill="${secondary}" stroke="#111" stroke-width="6" font-size="74" text-anchor="middle" filter="url(#textShadow)">${number}</text>
        <rect x="${frontX + 116}" y="346" width="80" height="22" rx="4" fill="#050505" opacity=".72" stroke="${secondary}" stroke-opacity=".35"/>
        <text x="${frontX + 156}" y="361" fill="${secondary}" font-size="8" text-anchor="middle" class="tiny-label">BOSS APPAREL</text>
      </g>

      <g filter="url(#softShadow)">
        <path d="${backPath}" fill="url(#baseGrad)" stroke="${secondary}" stroke-width="4"/>
        <path d="${backPath}" fill="url(#fabric)" opacity=".95"/>
        <path d="${backPath}" fill="url(#micro)" opacity=".5"/>
        ${styleGraphics(cfg, backX, 'backClip', true)}
        ${productAccentExtras(cfg, backX, 'backClip')}
        ${collar(shape, backX, 0, true, cfg)}
        <path d="${backPath}" fill="url(#shine)" opacity=".12"/>
        <image href="${logoPath}" x="${backX + 136}" y="${shape === 'hoodie' ? 122 : 88}" width="40" height="40" preserveAspectRatio="xMidYMid meet"/>
        <text x="${backX + 156}" y="${shape === 'hoodie' ? 200 : 178}" fill="${secondary}" stroke="#111" stroke-width="4" font-size="42" text-anchor="middle" filter="url(#textShadow)">${name}</text>
        <text x="${backX + 156}" y="${shape === 'hoodie' ? 292 : 280}" fill="${secondary}" stroke="#111" stroke-width="8" font-size="104" text-anchor="middle" filter="url(#textShadow)">${number}</text>
        <path d="M${backX + 72} 370 H${backX + 240}" stroke="${accent}" stroke-width="3" stroke-opacity=".52"/>
      </g>
    </svg>`;
}

function renderMerchMockup(cfg) {
  const p = cfg.primary;
  const s = cfg.secondary;
  const a = cfg.accent;
  const name = escapeHTML(cfg.name);
  const number = escapeHTML(cfg.number);

  return `
    <svg class="mockup-svg" viewBox="0 0 900 430" role="img" aria-label="Live merchandise mockup preview">
      ${defs(cfg)}
      <text x="450" y="30" text-anchor="middle" class="tiny-label" fill="${s}" font-size="15">CUSTOM SUBLIMATION MERCHANDISE SET</text>
      <ellipse cx="450" cy="392" rx="315" ry="24" fill="#000" opacity=".34"/>

      <g filter="url(#softShadow)">
        <path d="M92 210 C128 126 284 126 319 210 L338 260 H72 Z" fill="url(#baseGrad)" stroke="${s}" stroke-width="4"/>
        <path d="M92 210 C139 190 276 190 319 210 L338 260 H72 Z" fill="url(#sideGrad)" opacity=".75"/>
        <path d="M78 260 C154 294 280 294 348 260" fill="none" stroke="${s}" stroke-width="9"/>
        <image href="${logoPath}" x="173" y="181" width="62" height="62" preserveAspectRatio="xMidYMid meet"/>
        <text x="207" y="292" text-anchor="middle" fill="${s}" stroke="#000" stroke-width="3" font-size="24">${name}</text>
      </g>

      <g filter="url(#softShadow)">
        <path d="M392 147 H552 V314 C552 338 532 358 508 358 H436 C412 358 392 338 392 314 Z" fill="url(#baseGrad)" stroke="${s}" stroke-width="4"/>
        <path d="M552 200 C620 198 617 306 552 304" fill="none" stroke="${s}" stroke-width="18"/>
        <path d="M420 160 H528" stroke="${s}" stroke-width="7" opacity=".65"/>
        <path d="M405 318 H539" stroke="${a}" stroke-width="8" opacity=".85"/>
        <image href="${logoPath}" x="432" y="205" width="78" height="78" preserveAspectRatio="xMidYMid meet"/>
        <text x="472" y="300" text-anchor="middle" fill="${s}" stroke="#000" stroke-width="3" font-size="26">${number}</text>
      </g>

      <g filter="url(#softShadow)">
        <path d="M670 94 C735 75 804 94 826 148 L795 366 H653 L622 148 C634 121 650 105 670 94Z" fill="url(#baseGrad)" stroke="${s}" stroke-width="4"/>
        <path d="M650 132 C706 157 757 157 812 132" fill="none" stroke="${s}" stroke-width="8"/>
        <path d="M648 132 C650 244 671 306 712 366" fill="none" stroke="${a}" stroke-width="6" opacity=".7"/>
        <path d="M812 132 C810 244 789 306 748 366" fill="none" stroke="${a}" stroke-width="6" opacity=".7"/>
        <image href="${logoPath}" x="697" y="182" width="70" height="70" preserveAspectRatio="xMidYMid meet"/>
        <text x="732" y="286" text-anchor="middle" fill="${s}" stroke="#000" stroke-width="3" font-size="29">BOSS</text>
        <text x="732" y="318" text-anchor="middle" fill="${s}" stroke="#000" stroke-width="2" font-size="18">MERCH</text>
      </g>
    </svg>`;
}

function renderMockup() {
  if (!mockupStage) return;
  const cfg = getConfig();
  const svg = cfg.details.shape === 'merch' ? renderMerchMockup(cfg) : renderApparelMockup(cfg);

  mockupStage.innerHTML = `
    <div class="mockup-display">${svg}</div>
    <div class="mockup-card">
      <div class="mockup-spec"><span>Product</span><strong>${escapeHTML(cfg.product)}</strong></div>
      <div class="mockup-spec"><span>Fabric</span><strong>${escapeHTML(cfg.fabric)}</strong></div>
      <div class="mockup-spec"><span>Style</span><strong>${escapeHTML(cfg.style)}</strong></div>
      <div class="mockup-spec"><span>Use Case</span><strong>${escapeHTML(cfg.details.uses)}</strong></div>
    </div>`;
}

function updateTemplateButtons() {
  const active = styleSelect?.value;
  document.querySelectorAll('[data-template]').forEach((button) => {
    button.classList.toggle('active-template', button.getAttribute('data-template') === active);
  });
}

function updateStudioPreview() {
  const cfg = getConfig();

  if (swatchPreview) {
    swatchPreview.style.background = `linear-gradient(90deg, ${cfg.primary} 0 33%, ${cfg.secondary} 33% 66%, ${cfg.accent} 66% 100%)`;
  }

  if (previewTitle) {
    previewTitle.textContent = `${cfg.product} / ${cfg.style}`;
  }

  renderMockup();
  updateTemplateButtons();
}

function buildPrompt() {
  const cfg = getConfig();
  const details = cfg.brief || 'black and white bulldog-inspired full sublimation design, aggressive sports typography, front and back view, professional mockup presentation, realistic fabric texture';

  return `AI MOCKUP PROMPT\nCreate a premium full-sublimation ${cfg.product} mockup for Bossmerksph Apparel.\nFabric: ${cfg.fabric}.\nStyle direction: ${cfg.style}.\nMain colors: ${cfg.primary}, ${cfg.secondary}, and ${cfg.accent}.\nName/number/text: ${cfg.name} ${cfg.number}.\nDesign details: ${details}.\nUse a professional sportswear presentation with front and back views, clean placement for logo, name, number, and sponsor-ready areas. Output should look realistic, polished, and suitable for client approval.`;
}

if (generateBtn && generatedPrompt) {
  generateBtn.addEventListener('click', () => {
    updateStudioPreview();
    generatedPrompt.textContent = buildPrompt();
    generatedPrompt.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

[productSelect, fabricSelect, styleSelect, primaryColor, secondaryColor, accentColor, designBrief, printText].forEach((field) => {
  if (!field) return;
  field.addEventListener('input', updateStudioPreview);
  field.addEventListener('change', updateStudioPreview);
});

document.querySelectorAll('[data-template]').forEach((button) => {
  button.addEventListener('click', () => {
    const template = button.getAttribute('data-template');
    if (styleSelect && template) styleSelect.value = template;
    updateStudioPreview();
  });
});

updateStudioPreview();

const productCards = document.querySelectorAll('[data-product-card]');
productCards.forEach((card) => {
  card.addEventListener('click', () => {
    const product = card.getAttribute('data-product-card');
    if (productSelect && product) {
      productSelect.value = product;
      updateStudioPreview();
    }
    document.querySelector('#studio')?.scrollIntoView({ behavior: 'smooth' });
  });
});

const quoteForm = document.querySelector('#quoteForm');
if (quoteForm) {
  quoteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = document.querySelector('#quoteResult');
    const formData = new FormData(quoteForm);
    const qty = Math.max(Number(formData.get('quantity') || 1), 1);
    const product = formData.get('quoteProduct');
    const deadline = formData.get('deadline');

    const basePrices = {
      'Basketball Jerseys': 650,
      'Volleyball Jerseys': 620,
      'Round Neck Shirts': 420,
      'Polo Shirts': 550,
      'Jackets & Hoodies': 980,
      'Custom Merchandise': 300
    };

    const base = basePrices[product] || 650;
    const discount = qty >= 50 ? 0.85 : qty >= 20 ? 0.9 : qty >= 10 ? 0.95 : 1;
    const estimate = qty * base * discount;

    if (result) {
      result.className = 'form-message success show';
      result.innerHTML = `<strong>Estimated project range:</strong> ₱${Math.round(estimate).toLocaleString('en-PH')}+<br>Product: ${product || 'Custom item'} | Quantity: ${qty} | Target deadline: ${deadline || 'To be discussed'}<br><span class="hint">Final price may change based on fabric, layout complexity, sizes, and rush schedule.</span>`;
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  // Kunin ang pangalan ng kasalukuyang file mula sa URL (e.g., "products.html")
  const currentPath = window.location.pathname.split("/").pop();
  
  // Hanapin ang lahat ng link sa loob ng iyong navigation bar
  const navLinks = document.querySelectorAll("nav ul li a");

  navLinks.forEach(link => {
    // Kunin ang href attribute ng link (e.g., "products.html")
    const linkPath = link.getAttribute("href");

    // Kung nagtutugma ang URL at ang href, doon natin ipupatong ang 'nav-active' class
    if (currentPath === linkPath || (currentPath === "" && linkPath === "index.html")) {
      link.classList.add("nav-active");
    } else {
      link.classList.remove("nav-active");
    }
  });
});