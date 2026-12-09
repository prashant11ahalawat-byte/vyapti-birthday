/**
 * Vyapti Ahalawat's 2nd Birthday - Interactive Kids Party RSVP Application
 * Features:
 * - Pastel birthday scenery with interactive playhouse slide & splash lagoon
 * - Full-body roaming animals with authentic walking/swimming cycles & sounds
 * - Foreground poppable balloons, slide whistle, & pooled canvas confetti
 * - Google Sheets two-way sync & WhatsApp RSVP confirmations
 * - PIN-protected organizer dashboard (Kids-Only party)
 */

const CONFIG = {
  TARGET_DATE_ISO: '2026-12-09T18:30:00+05:30',
  ADMIN_PIN: '2026',
  LOCAL_STORAGE_RSVP_KEY: 'vyapti_birthday_rsvps_v3',
  LOCAL_STORAGE_SOUND_KEY: 'vyapti_sound_enabled_v3',
  PRIMARY_PHONE: '919557046638',
  SECONDARY_PHONE: '919096898002',
  // Live Cloudflare Worker + D1 Cloud RSVP API (replaces Google Apps Script)
  CLOUD_RSVP_API_URL: 'https://vyapti-rsvp-api.vyapti-rsvp.workers.dev',
  GOOGLE_SHEETS_WEB_APP_URL: ''
};

function getCloudApiUrl() {
  return (CONFIG.CLOUD_RSVP_API_URL || CONFIG.GOOGLE_SHEETS_WEB_APP_URL || '').trim();
}

let soundEnabled = true;
let audioCtx = null;

// Empty starter wishes so guestbook starts completely clean for real guests
const INITIAL_PUBLIC_WISHES = [];

document.addEventListener('DOMContentLoaded', () => {
  initSoundToggle();
  initCountdown();
  initFullBodyRoamingAnimals();
  initDolphinLagoonInteraction();
  initPlayhouseSlideInteraction();
  initPoppableBalloons();
  initPartyPopper();
  initFormInteractions();
  initPublicWishesWall();
  initAdminDashboard();
  initCalendarLink();
  updateCloudStatusBanner();
  retryPendingCloudSync();
});

/* ========================================================
   1. WEB AUDIO API SYNTHESIZER
   ======================================================== */
function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function initSoundToggle() {
  const toggleBtn = document.getElementById('soundToggleBtn');
  const icon = document.getElementById('soundIcon');
  const text = document.getElementById('soundText');

  const saved = localStorage.getItem(CONFIG.LOCAL_STORAGE_SOUND_KEY);
  if (saved !== null) {
    soundEnabled = saved === 'true';
  }

  function updateUi() {
    if (icon) icon.textContent = soundEnabled ? '🔊' : '🔇';
    if (text) text.textContent = soundEnabled ? 'Sound ON' : 'Muted';
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
  }

  updateUi();

  toggleBtn?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem(CONFIG.LOCAL_STORAGE_SOUND_KEY, String(soundEnabled));
    updateUi();
    if (soundEnabled) {
      playBalloonPopSound();
    }
  });
}

function playBalloonPopSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  const bufferSize = ctx.sampleRate * 0.06;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.Q.setValueAtTime(2.5, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.85, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  whiteNoise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  whiteNoise.start(now);

  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(130, now);
  osc.frequency.exponentialRampToValueAtTime(35, now + 0.07);

  oscGain.gain.setValueAtTime(0.7, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.08);
}

function playPartyHornSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.50];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + idx * 0.07);

    gain.gain.setValueAtTime(0, now + idx * 0.07);
    gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.07 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.07);
    osc.stop(now + idx * 0.07 + 0.4);
  });
}

function playAnimalSound(animal) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (animal) {
    case 'elephant': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      lfo.frequency.setValueAtTime(16, now);
      lfoGain.gain.setValueAtTime(25, now);
      lfo.connect(osc.frequency);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.55);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.4, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 0.6);
      osc.stop(now + 0.6);
      break;
    }

    case 'monkey': {
      for (let i = 0; i < 3; i++) {
        const time = now + i * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(750 + i * 180, time);
        osc.frequency.linearRampToValueAtTime(1400 + i * 100, time + 0.05);
        osc.frequency.linearRampToValueAtTime(900, time + 0.09);

        gain.gain.setValueAtTime(0.35, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.1);
      }
      break;
    }

    case 'cat': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.55);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.35, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.58);
      break;
    }

    case 'dolphin': {
      for (let i = 0; i < 4; i++) {
        const time = now + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(2400 + (i % 2) * 600, time);
        osc.frequency.exponentialRampToValueAtTime(3400, time + 0.04);

        gain.gain.setValueAtTime(0.2, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.06);
      }
      break;
    }

    case 'pig': {
      for (let i = 0; i < 2; i++) {
        const time = now + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, time);
        osc.frequency.exponentialRampToValueAtTime(85, time + 0.09);

        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.11);
      }
      break;
    }

    case 'bear': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      lfo.frequency.setValueAtTime(22, now);
      lfoGain.gain.setValueAtTime(30, now);
      lfo.connect(osc.frequency);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.linearRampToValueAtTime(65, now + 0.4);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 0.45);
      osc.stop(now + 0.45);
      break;
    }

    case 'slide': {
      // Cheerful PVR Play House slide whistle "Wheee!"
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(1280, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.48);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.52);
      break;
    }
  }
}

/* ========================================================
   2. FULL-BODY ROAMING SAFARI ANIMALS ENGINE
   Animals freely walk and roam across the screen with natural walk cycles.
   ======================================================== */
const ANIMAL_SVGS = {
  elephant: `
    <svg viewBox="0 0 160 120" class="animal-svg">
      <path d="M22 65 Q14 75 16 90" stroke="#78909c" stroke-width="3.5" fill="none"/>
      <rect x="26" y="65" width="16" height="42" rx="6" fill="#607d8b" class="leg leg-bl"/>
      <rect x="40" y="65" width="16" height="44" rx="6" fill="#78909c" class="leg leg-br"/>
      <rect x="88" y="65" width="16" height="42" rx="6" fill="#607d8b" class="leg leg-fl"/>
      <rect x="104" y="65" width="16" height="44" rx="6" fill="#78909c" class="leg leg-fr"/>
      <ellipse cx="68" cy="58" rx="46" ry="34" fill="#78909c" class="animal-torso"/>
      <circle cx="118" cy="46" r="24" fill="#78909c" class="animal-head"/>
      <circle cx="124" cy="42" r="3.5" fill="#263238"/>
      <circle cx="125" cy="40.5" r="1.2" fill="#fff"/>
      <ellipse cx="108" cy="46" rx="16" ry="20" fill="#90a4ae" class="elephant-ear"/>
      <ellipse cx="108" cy="46" rx="10" ry="13" fill="#f8bbd0"/>
      <path d="M130 52 Q144 65 142 82 Q142 90 148 90 Q152 86 148 76 Q145 60 134 46" fill="#78909c" class="elephant-trunk"/>
      <path d="M126 58 Q138 65 142 60" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </svg>
  `,
  cat: `
    <svg viewBox="0 0 160 100" class="animal-svg">
      <path d="M20 52 Q5 40 10 22 Q14 18 18 25 Q14 38 25 50" fill="#e67e22" class="cat-tail"/>
      <path d="M30 55 L25 86 L34 86 L38 58" fill="#d35400" class="leg leg-bl"/>
      <path d="M42 55 L38 88 L47 88 L50 58" fill="#e67e22" class="leg leg-br"/>
      <path d="M102 55 L96 86 L105 86 L110 58" fill="#d35400" class="leg leg-fl"/>
      <path d="M115 55 L112 88 L121 88 L124 58" fill="#e67e22" class="leg leg-fr"/>
      <ellipse cx="75" cy="52" rx="42" ry="20" fill="#f39c12" class="animal-torso"/>
      <circle cx="55" cy="48" r="3.5" fill="#7e3e08"/>
      <circle cx="70" cy="44" r="3" fill="#7e3e08"/>
      <circle cx="85" cy="48" r="3.5" fill="#7e3e08"/>
      <circle cx="62" cy="58" r="2.8" fill="#7e3e08"/>
      <circle cx="80" cy="56" r="3" fill="#7e3e08"/>
      <path d="M110 48 L124 35 L130 46 L118 58 Z" fill="#f39c12"/>
      <ellipse cx="132" cy="38" rx="16" ry="13" fill="#f39c12" class="animal-head"/>
      <polygon points="126,27 132,18 136,27" fill="#d35400"/>
      <ellipse cx="137" cy="35" rx="3" ry="3.5" fill="#27ae60"/>
      <circle cx="138" cy="34" r="1" fill="#fff"/>
      <ellipse cx="143" cy="42" rx="5" ry="4" fill="#fef9e7"/>
      <polygon points="144,39 146,42 142,42" fill="#e74c3c"/>
    </svg>
  `,
  bear: `
    <svg viewBox="0 0 160 110" class="animal-svg">
      <circle cx="18" cy="55" r="7" fill="#4e342e"/>
      <rect x="25" y="60" width="16" height="38" rx="6" fill="#3e2723" class="leg leg-bl"/>
      <rect x="40" y="60" width="18" height="40" rx="6" fill="#5d4037" class="leg leg-br"/>
      <rect x="90" y="60" width="16" height="38" rx="6" fill="#3e2723" class="leg leg-fl"/>
      <rect x="105" y="60" width="18" height="40" rx="6" fill="#5d4037" class="leg leg-fr"/>
      <ellipse cx="70" cy="55" rx="46" ry="30" fill="#5d4037" class="animal-torso"/>
      <ellipse cx="122" cy="45" rx="19" ry="17" fill="#5d4037" class="animal-head"/>
      <circle cx="114" cy="30" r="7" fill="#4e342e"/>
      <circle cx="114" cy="30" r="3.5" fill="#8d6e63"/>
      <ellipse cx="135" cy="50" rx="10" ry="8" fill="#8d6e63"/>
      <ellipse cx="138" cy="47" rx="4" ry="2.5" fill="#1b120c"/>
      <circle cx="126" cy="41" r="3" fill="#1b120c"/>
      <circle cx="127" cy="40" r="1" fill="#fff"/>
    </svg>
  `,
  pig: `
    <svg viewBox="0 0 130 90" class="animal-svg">
      <path d="M16 48 C6 44 8 32 18 36 C22 38 20 45 14 43" stroke="#f48fb1" stroke-width="3" fill="none" class="pig-tail"/>
      <rect x="24" y="50" width="11" height="28" rx="4" fill="#ec407a" class="leg leg-bl"/>
      <rect x="36" y="50" width="12" height="30" rx="4" fill="#f06292" class="leg leg-br"/>
      <rect x="74" y="50" width="11" height="28" rx="4" fill="#ec407a" class="leg leg-fl"/>
      <rect x="86" y="50" width="12" height="30" rx="4" fill="#f06292" class="leg leg-fr"/>
      <ellipse cx="58" cy="46" rx="36" ry="24" fill="#f8bbd0" class="animal-torso"/>
      <circle cx="96" cy="40" r="18" fill="#f8bbd0" class="animal-head"/>
      <polygon points="86,28 92,12 102,24" fill="#f48fb1"/>
      <ellipse cx="112" cy="43" rx="9" ry="7" fill="#f06292"/>
      <circle cx="110" cy="43" r="1.8" fill="#880e4f"/>
      <circle cx="114" cy="43" r="1.8" fill="#880e4f"/>
      <circle cx="100" cy="35" r="3" fill="#3e2723"/>
      <circle cx="101" cy="34" r="1" fill="#fff"/>
    </svg>
  `,
  monkey: `
    <svg viewBox="0 0 140 100" class="animal-svg">
      <path d="M22 55 C6 50 4 20 22 18 C32 16 32 30 20 28" stroke="#8d5524" stroke-width="4.5" fill="none" stroke-linecap="round" class="monkey-tail"/>
      <path d="M36 58 Q28 72 26 86" stroke="#6a3b14" stroke-width="6" stroke-linecap="round" fill="none" class="leg leg-bl"/>
      <path d="M46 58 Q40 72 40 88" stroke="#8d5524" stroke-width="6" stroke-linecap="round" fill="none" class="leg leg-br"/>
      <path d="M82 58 Q88 74 92 86" stroke="#6a3b14" stroke-width="5" stroke-linecap="round" fill="none" class="leg leg-fl"/>
      <path d="M92 58 Q100 74 106 88" stroke="#8d5524" stroke-width="5" stroke-linecap="round" fill="none" class="leg leg-fr"/>
      <ellipse cx="62" cy="54" rx="28" ry="18" fill="#8d5524" class="animal-torso"/>
      <circle cx="98" cy="42" r="16" fill="#8d5524" class="animal-head"/>
      <ellipse cx="94" cy="42" rx="7" ry="9" fill="#ffcba4"/>
      <ellipse cx="104" cy="42" rx="7" ry="9" fill="#ffcba4"/>
      <circle cx="86" cy="38" r="6" fill="#8d5524"/>
      <circle cx="86" cy="38" r="3.5" fill="#ffcba4"/>
      <circle cx="96" cy="39" r="2.2" fill="#2d2118"/>
      <circle cx="103" cy="39" r="2.2" fill="#2d2118"/>
      <path d="M96 46 Q100 50 104 46" stroke="#6a3b14" stroke-width="1.8" fill="none"/>
    </svg>
  `,
  dolphin: `
    <svg viewBox="0 0 160 90" class="animal-svg">
      <path d="M25 50 C40 38 75 22 120 28 C145 32 155 45 152 50 C146 56 128 58 100 58 C70 58 45 68 25 50 Z" fill="#29b6f6" class="dolphin-body"/>
      <path d="M45 52 C65 48 95 46 125 48 C140 50 148 53 145 52 C132 45 105 44 75 48 C55 52 48 55 45 52 Z" fill="#e1f5fe"/>
      <path d="M85 24 Q95 8 108 26 Z" fill="#0288d1"/>
      <path d="M90 48 Q98 64 112 55 Z" fill="#0288d1" class="dolphin-flipper"/>
      <path d="M25 50 Q10 40 8 46 Q14 49 22 51 Q14 53 8 56 Q10 62 25 50 Z" fill="#0288d1" class="dolphin-tail"/>
      <path d="M148 44 Q158 46 156 50 Q150 51 146 48" fill="#29b6f6"/>
      <circle cx="134" cy="38" r="3" fill="#01579b"/>
      <circle cx="135" cy="37" r="1" fill="#fff"/>
      <circle cx="14" cy="38" r="2.5" fill="#81d4fa" opacity="0.7"/>
      <circle cx="6" cy="48" r="1.8" fill="#81d4fa" opacity="0.6"/>
    </svg>
  `
};

const SOUND_BUBBLES = {
  elephant: '🐘 Paoooo-trumpet!',
  cat: '🐆 Rawr & Meow!',
  bear: '🐻 Friendly Bear Hug!',
  pig: '🐷 Oink oink-snort!',
  monkey: '🐵 Ooh-ooh-aah!',
  dolphin: '🐬 Splash in the Lagoon!',
  slide: '🎪 Wheee! Playhouse Slide!'
};

/** Bind accessible click and Enter/Space keyboard activation onto an interactive actor. */
function bindAccessibleActivation(el, handler) {
  el.addEventListener('click', handler);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler(e);
    }
  });
}

/** Play reaction jump, sound, speech bubble, and coordinate-targeted confetti on any habitat actor. */
function triggerActorReaction({ el, soundType, event, durationMs = 1500, onFinish }) {
  el.classList.add('reacting');
  playAnimalSound(soundType);

  const rect = el.getBoundingClientRect();
  const originX = (event && typeof event.clientX === 'number' && event.clientX > 0)
    ? event.clientX
    : rect.left + rect.width / 2;
  const originY = (event && typeof event.clientY === 'number' && event.clientY > 0)
    ? event.clientY
    : rect.top + rect.height / 2;
  triggerConfetti(34, originX, originY);

  const bubble = document.createElement('div');
  bubble.className = 'animal-sound-bubble';
  bubble.textContent = SOUND_BUBBLES[soundType] || '🎉 Yay!';
  el.appendChild(bubble);

  setTimeout(() => {
    if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
  }, 1600);

  setTimeout(() => {
    el.classList.remove('reacting');
    if (typeof onFinish === 'function') onFinish();
  }, durationMs);
}

function initFullBodyRoamingAnimals() {
  const stage = document.getElementById('safariRoamingStage');
  if (!stage) return;

  const animalsConfig = [
    // Monkey climbing & swinging across the top tree canopy
    { type: 'monkey',   habitat: 'canopy', speed: 1.5, direction: 1,  startXPercent: 12 },
    // Land animals roaming along the bottom grassy savanna bank
    { type: 'elephant', habitat: 'ground', bottomOffset: 24, speed: 0.85, direction: 1,  startXPercent: 8 },
    { type: 'bear',     habitat: 'ground', bottomOffset: 44, speed: 0.95, direction: -1, startXPercent: 78 },
    { type: 'cat',      habitat: 'ground', bottomOffset: 62, speed: 1.35, direction: 1,  startXPercent: 35 },
    { type: 'pig',      habitat: 'ground', bottomOffset: 30, speed: 1.45, direction: -1, startXPercent: 62 }
  ];

  animalsConfig.forEach(item => {
    createRoamingAnimal(stage, item);
  });
}

function createRoamingAnimal(stage, config) {
  const el = document.createElement('div');
  el.className = `roaming-animal roaming-${config.type}`;
  el.setAttribute('data-animal', config.type);
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.setAttribute('aria-label', `Tap ${config.type} to hear sound`);
  el.setAttribute('title', `Tap ${config.type} to hear sound!`);
  // Three-layer architecture:
  // Layer 1: el -> handles screen translation (x, y) & speech bubble anchor (NEVER flipped)
  // Layer 2: animal-facing -> handles scaleX(dir) horizontal turnaround
  // Layer 3: animal-sprite -> handles CSS keyframe walk cycles / swings / tap reactions
  el.innerHTML = `<div class="animal-facing"><div class="animal-sprite">${ANIMAL_SVGS[config.type] || ''}</div></div>`;
  const facingEl = el.querySelector('.animal-facing');

  stage.appendChild(el);

  // Position & physics state
  let width = 140;
  let height = 90;
  let x = (window.innerWidth * config.startXPercent) / 100;
  let y = 0;
  let dir = config.direction; // 1 = right, -1 = left
  let speed = config.speed * (0.85 + Math.random() * 0.3);
  let isPaused = false;
  let minX = -width * 0.25;
  let maxX = window.innerWidth - width * 0.6;

  function calcBounds() {
    height = el.offsetHeight || 90;
    width = el.offsetWidth || 140;
    const screenWidth = window.innerWidth;
    const isMobile = screenWidth <= 768;

    if (config.habitat === 'canopy') {
      // Anchored strictly along top canopy border so it stays above hero badge and clear of top-right controls
      y = isMobile ? 4 : Math.max(10, Math.min(window.innerHeight * 0.035, 25));
      minX = 6;
      const fabBox = document.querySelector('.floating-fun-controls')?.getBoundingClientRect();
      const safeRight = (fabBox && fabBox.left > 0) ? (fabBox.left - 8) : (screenWidth - 235);
      maxX = Math.max(minX + 10, safeRight - width);
      if (x > maxX) x = maxX;
      if (x < minX) x = minX;
    } else {
      // Lifted on mobile above the 62px sticky RSVP bar so frosted ground & walking feet remain visible
      const bottomOffset = (config.bottomOffset || 36) + (isMobile ? 54 : 0);
      y = Math.max(10, window.innerHeight - bottomOffset - height);
      minX = -width * 0.25;
      maxX = screenWidth - width * 0.6;
    }
  }

  calcBounds();

  function updateTransform() {
    // el is ONLY translated, NEVER flipped with scaleX so speech bubbles stay un-mirrored
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (facingEl) {
      facingEl.style.transform = `scaleX(${dir})`;
    }
  }

  function handleResize() {
    calcBounds();
  }

  window.addEventListener('resize', handleResize);
  setTimeout(handleResize, 150);

  // Main Walking / Roaming Cycle Loop
  function step() {
    if (!isPaused) {
      x += speed * dir;

      if (dir === 1 && x >= maxX) {
        dir = -1;
      } else if (dir === -1 && x <= minX) {
        dir = 1;
      }

      updateTransform();
    }
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);

  bindAccessibleActivation(el, (e) => {
    e.stopPropagation();
    if (isPaused) return;

    isPaused = true;
    triggerActorReaction({
      el,
      soundType: config.type,
      event: e,
      onFinish: () => { isPaused = false; }
    });
  });
}

function initStaticHabitatActor(elementId, soundType) {
  const actor = document.getElementById(elementId);
  if (!actor) return;

  let isReacting = false;
  bindAccessibleActivation(actor, (e) => {
    e.stopPropagation();
    if (isReacting) return;

    isReacting = true;
    triggerActorReaction({
      el: actor,
      soundType,
      event: e,
      onFinish: () => { isReacting = false; }
    });
  });
}

function initDolphinLagoonInteraction() {
  initStaticHabitatActor('pondDolphinActor', 'dolphin');
}

function initPlayhouseSlideInteraction() {
  initStaticHabitatActor('playhouseSlideActor', 'slide');
}

/* ========================================================
   3. POPPABLE FLOATING BALLOONS SYSTEM
   ======================================================== */
function initPoppableBalloons() {
  const container = document.getElementById('balloonContainer');
  if (!container) return;

  const colors = [
    '#ff70a6', '#ffb703', '#80ed99', '#38bdf8', '#ff9e64', '#e63946', '#cdb4db', '#4cc9f0'
  ];

  function createBalloon() {
    const balloon = document.createElement('div');
    balloon.className = 'floating-balloon';
    
    const leftPercent = Math.random() * 82 + 6;
    balloon.style.left = `${leftPercent}%`;

    const duration = Math.random() * 6 + 9;
    balloon.style.animationDuration = `${duration}s`;

    const color = colors[Math.floor(Math.random() * colors.length)];

    balloon.innerHTML = `
      <div class="balloon-body" style="background:${color};" role="button" aria-label="Pop floating balloon">
        <div class="balloon-knot"></div>
        <div class="balloon-string"></div>
      </div>
    `;

    const balloonBody = balloon.querySelector('.balloon-body');
    let isPopped = false;

    function popBalloon(e) {
      e.stopPropagation();
      if (isPopped) return;
      isPopped = true;

      const rect = balloonBody.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;

      playBalloonPopSound();
      triggerConfetti(32, originX, originY);

      balloon.classList.add('balloon-popping');
      setTimeout(() => {
        if (balloon.parentNode) {
          balloon.parentNode.removeChild(balloon);
        }
      }, 260);
    }

    balloonBody?.addEventListener('click', popBalloon);

    balloon.addEventListener('animationend', (e) => {
      if (e.target === balloon && balloon.parentNode) {
        balloon.parentNode.removeChild(balloon);
      }
    });

    container.appendChild(balloon);
  }

  for (let i = 0; i < 4; i++) {
    setTimeout(createBalloon, i * 1600);
  }

  setInterval(createBalloon, 4200);
}

/* ========================================================
   4. PARTY POPPER QUICK CONTROLS
   ======================================================== */
function initPartyPopper() {
  const popperFab = document.getElementById('partyPopperFab');
  const heroPopperBtn = document.getElementById('heroPopperBtn');

  function blastPopper() {
    playBalloonPopSound();
    playPartyHornSound();
    triggerConfetti(110);
  }

  popperFab?.addEventListener('click', blastPopper);
  heroPopperBtn?.addEventListener('click', blastPopper);
}

/* ========================================================
   5. LIVE COUNTDOWN TIMER
   ======================================================== */
function initCountdown() {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const footnoteEl = document.getElementById('timerFootnote');

  const targetDate = new Date(CONFIG.TARGET_DATE_ISO).getTime();

  function updateTimer() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minutesEl) minutesEl.textContent = '00';
      if (secondsEl) secondsEl.textContent = '00';
      if (footnoteEl) footnoteEl.textContent = "🎉 IT'S PARTY DAY! Happy 2nd Birthday Vyapti! 🎂🎈";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

/* ========================================================
   6. INTERACTIVE RSVP FORM
   ======================================================== */
function initFormInteractions() {
  const form = document.getElementById('rsvpForm');
  const successCard = document.getElementById('rsvpSuccessCard');
  const editRsvpBtn = document.getElementById('editRsvpBtn');
  const attendingFields = document.getElementById('attendingFields');
  const pillYes = document.getElementById('pillYes');
  const pillNo = document.getElementById('pillNo');
  const nameInput = document.getElementById('guestName');
  const nameError = document.getElementById('nameError');
  const wishTextarea = document.getElementById('birthdayWish');
  const quickWishBtns = document.querySelectorAll('.wish-chip');

  // Attendance Toggle
  document.querySelectorAll('input[name="attendance"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'Yes') {
        pillYes.classList.add('active');
        pillNo.classList.remove('active');
        if (attendingFields) attendingFields.style.display = 'block';
      } else {
        pillNo.classList.add('active');
        pillYes.classList.remove('active');
        if (attendingFields) attendingFields.style.display = 'none';
      }
    });
  });

  // Number stepper for Kids Count
  document.querySelectorAll('.stepper-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const min = parseInt(input.getAttribute('min') || '1', 10);
      const max = parseInt(input.getAttribute('max') || '10', 10);
      let val = parseInt(input.value || '1', 10);

      if (btn.classList.contains('plus')) {
        if (val < max) val++;
      } else if (btn.classList.contains('minus')) {
        if (val > min) val--;
      }

      input.value = val;
    });
  });

  // Quick Wish Chips
  quickWishBtns.forEach(chip => {
    chip.addEventListener('click', () => {
      const wish = chip.getAttribute('data-wish');
      if (wishTextarea) {
        if (wishTextarea.value.trim().length > 0) {
          wishTextarea.value += ' ' + wish;
        } else {
          wishTextarea.value = wish;
        }
        wishTextarea.focus();
      }
    });
  });

  // Submit Handler
  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const guestName = (nameInput.value || '').trim();
    if (!guestName) {
      nameError.classList.add('show');
      nameInput.focus();
      return;
    }
    nameError.classList.remove('show');

    const attendance = form.querySelector('input[name="attendance"]:checked')?.value || 'Yes';
    const guestPhone = (document.getElementById('guestPhone')?.value || '').trim();
    const kidsCount = attendance === 'Yes' ? parseInt(document.getElementById('kidsCount')?.value || '1', 10) : 0;
    const wish = (wishTextarea?.value || '').trim();

    const rsvpData = {
      id: 'rsvp_' + Date.now(),
      guestName,
      attendance,
      guestPhone,
      kidsCount,
      wish,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
      syncedToCloud: false
    };

    saveRsvp(rsvpData);
    syncToCloud(rsvpData);

    // Refresh admin table immediately if currently unlocked
    const adminContent = document.getElementById('adminPrivateContent');
    if (adminContent && !adminContent.classList.contains('hidden')) {
      renderAdminTable();
    }

    if (wish) {
      addPublicWish({
        author: guestName,
        wish: wish,
        date: 'Just now'
      });
    }

    displaySuccess(rsvpData);
    playPartyHornSound();
    triggerConfetti(90);

    successCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  editRsvpBtn?.addEventListener('click', () => {
    successCard.classList.add('hidden');
    form.style.display = 'flex';
    form.reset();
    pillYes.classList.add('active');
    pillNo.classList.remove('active');
    if (attendingFields) attendingFields.style.display = 'block';
    nameInput.focus();
  });
}

function displaySuccess(rsvp) {
  const form = document.getElementById('rsvpForm');
  const successCard = document.getElementById('rsvpSuccessCard');
  const summaryBox = document.getElementById('rsvpSummaryBox');
  const successMessageText = document.getElementById('successMessageText');
  const whatsappHintNote = document.getElementById('whatsappHintNote');
  const whatsappShareBtn = document.getElementById('whatsappShareBtn');

  form.style.display = 'none';
  successCard.classList.remove('hidden');

  if (rsvp.attendance === 'Yes') {
    const kidLabel = rsvp.kidsCount === 1 ? '1 Kid' : `${rsvp.kidsCount} Kids`;
    successMessageText.textContent = `Woohoo! We have reserved a spot for ${kidLabel} at Vyapti's Kids-Only Party!`;
    summaryBox.innerHTML = `
      <div><strong>Child / Guest:</strong> ${escapeHtml(rsvp.guestName)}</div>
      <div><strong>Status:</strong> Attending with Joy! 🎉</div>
      <div><strong>Kids Attending:</strong> ${kidLabel}</div>
      <div><strong>Venue:</strong> Party Hall, Hatha Coco Nest, Yamalur</div>
      ${rsvp.wish ? `<div><strong>Your Wish for Vyapti:</strong> <em>"${escapeHtml(rsvp.wish)}"</em></div>` : ''}
    `;
  } else {
    successMessageText.textContent = `Thank you for your loving wishes for Vyapti! You will be warmly missed! 💌`;
    summaryBox.innerHTML = `
      <div><strong>Child / Guest:</strong> ${escapeHtml(rsvp.guestName)}</div>
      <div><strong>Status:</strong> Sending Wishes from Afar 💛</div>
      ${rsvp.wish ? `<div><strong>Your Wish for Vyapti:</strong> <em>"${escapeHtml(rsvp.wish)}"</em></div>` : ''}
    `;
  }

  const hasCloudUrl = Boolean(getCloudApiUrl());
  if (whatsappHintNote) {
    if (hasCloudUrl) {
      whatsappHintNote.classList.add('hidden');
      whatsappHintNote.textContent = '';
    } else {
      whatsappHintNote.textContent = '📲 Important: Tap the green WhatsApp button below to send your RSVP directly to Anshu & Prashant!';
      whatsappHintNote.classList.remove('hidden');
    }
  }

  let waText = `Hi Anshu & Prashant! Here is our RSVP for Vyapti's 2nd Birthday Party (Dec 9 @ Hatha Coco Nest):\n\n`;
  waText += `*Child / Guest:* ${rsvp.guestName}\n`;
  waText += `*Status:* ${rsvp.attendance === 'Yes' ? 'Attending with joy! 🎉' : 'Sending wishes from afar 💛'}\n`;
  if (rsvp.attendance === 'Yes') {
    waText += `*Kids Attending:* ${rsvp.kidsCount}\n`;
  }
  if (rsvp.wish) {
    waText += `*Wish for Vyapti:* "${rsvp.wish}"\n`;
  }
  waText += `\nCan't wait to celebrate! 🎂🎈`;

  whatsappShareBtn.onclick = () => {
    const encoded = encodeURIComponent(waText);
    window.open(`https://api.whatsapp.com/send?phone=${CONFIG.PRIMARY_PHONE}&text=${encoded}`, '_blank');
  };
}

/* ========================================================
   7. PUBLIC BIRTHDAY WISHES WALL
   ======================================================== */
function mergeLocalAndCloudWishes(cloudWishes, localRsvps, cloudLoaded = false) {
  const seen = new Set();
  const combined = [];

  function pushUnique(item) {
    const key = `${(item.author || '').trim().toLowerCase()}::${(item.wish || '').trim().toLowerCase()}`;
    if (!item.wish || seen.has(key)) return;
    seen.add(key);
    combined.push(item);
  }

  cloudWishes.forEach(w => pushUnique(w));
  localRsvps.forEach(r => {
    if (cloudLoaded && r && r.syncedToCloud === true) return;
    if (r && r.wish && r.wish.trim()) {
      pushUnique({ author: r.guestName, wish: r.wish, date: r.timestamp || 'Recently' });
    }
  });
  return combined;
}

function initPublicWishesWall() {
  const wishesGrid = document.getElementById('wishesGrid');
  if (!wishesGrid) return;

  const storedRsvps = getStoredRsvps();
  const localWishes = mergeLocalAndCloudWishes([], storedRsvps, false);
  renderWishesGrid(localWishes);

  const cloudUrl = getCloudApiUrl();
  if (!cloudUrl) return;

  const sep = cloudUrl.includes('?') ? '&' : '?';
  fetch(`${cloudUrl}${sep}action=wishes&_ts=${Date.now()}`, { cache: 'no-store' })
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(payload => {
      if (payload && payload.status === 'success' && Array.isArray(payload.wishes)) {
        renderWishesGrid(mergeLocalAndCloudWishes(payload.wishes, getStoredRsvps(), true));
      }
    })
    .catch(err => console.warn('Could not load cloud wishes:', err));
}

function renderWishesGrid(wishes) {
  const wishesGrid = document.getElementById('wishesGrid');
  if (!wishesGrid) return;

  if (wishes.length === 0) {
    wishesGrid.innerHTML = `
      <div class="empty-wishes-placeholder">
        <span class="empty-icon">✍️</span>
        <p>No wishes posted yet — be the first to send a warm wish for Vyapti in the RSVP form above! 💌</p>
      </div>
    `;
    return;
  }

  const icons = ['🎈', '🎂', '🧁', '🎉', '🌟', '👑', '💕', '✨'];

  wishesGrid.innerHTML = wishes.map((item, idx) => `
    <div class="wish-card">
      <div class="wish-card-header">
        <div class="wish-avatar">${icons[idx % icons.length]}</div>
        <div>
          <div class="wish-author">${escapeHtml(item.author)}</div>
          <div class="wish-date">${escapeHtml(item.date)}</div>
        </div>
      </div>
      <p class="wish-message">"${escapeHtml(item.wish)}"</p>
    </div>
  `).join('');
}

function addPublicWish(newWish) {
  const wishesGrid = document.getElementById('wishesGrid');
  if (!wishesGrid) return;

  const emptyNotice = document.querySelector('.empty-wishes-placeholder');
  if (emptyNotice) {
    emptyNotice.remove();
  }

  const cardHtml = `
    <div class="wish-card" style="animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);">
      <div class="wish-card-header">
        <div class="wish-avatar">🎂</div>
        <div>
          <div class="wish-author">${escapeHtml(newWish.author)}</div>
          <div class="wish-date">${escapeHtml(newWish.date)}</div>
        </div>
      </div>
      <p class="wish-message">"${escapeHtml(newWish.wish)}"</p>
    </div>
  `;

  wishesGrid.insertAdjacentHTML('afterbegin', cardHtml);
}

/* ========================================================
   8. PRIVATE ORGANIZER ADMIN DASHBOARD (PIN PROTECTED)
   ======================================================== */
let cloudAdminRsvpsCache = null;
let activeAdminPin = '';

function pruneDeletedSyncedLocalRsvps(cloudRsvps) {
  const cloudIdSet = new Set((cloudRsvps || []).map(r => r && r.id).filter(Boolean));
  const local = getStoredRsvps();
  const filtered = local.filter(item => {
    if (!item) return false;
    if (item.syncedToCloud !== true) return true;
    return Boolean(item.id && cloudIdSet.has(item.id));
  });
  if (filtered.length !== local.length) {
    try {
      localStorage.setItem(CONFIG.LOCAL_STORAGE_RSVP_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.error('Failed to prune localStorage:', e);
    }
  }
}

function removeLocalRsvpByIdOrMatch(rsvpId, guestName) {
  const local = getStoredRsvps();
  const filtered = local.filter(item => {
    if (!item) return false;
    if (rsvpId && item.id === rsvpId) return false;
    if (!rsvpId && guestName && (item.guestName || '').trim() === guestName.trim()) return false;
    return true;
  });
  try {
    localStorage.setItem(CONFIG.LOCAL_STORAGE_RSVP_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to update localStorage:', e);
  }
}

function unlockAndLoadAdmin(pinGate, privateContent, pinErrorMsg, enteredPin) {
  activeAdminPin = enteredPin;
  pinGate.classList.add('hidden');
  privateContent.classList.remove('hidden');
  pinErrorMsg.classList.add('hidden');
  renderAdminTable();
  triggerConfetti(40);

  const cloudUrl = getCloudApiUrl();
  if (!cloudUrl) return;

  const sep = cloudUrl.includes('?') ? '&' : '?';
  const isGoogleScript = cloudUrl.includes('script.google.com');
  const fetchUrl = isGoogleScript
    ? `${cloudUrl}${sep}action=admin&pin=${encodeURIComponent(enteredPin)}&_ts=${Date.now()}`
    : `${cloudUrl}${sep}action=admin&_ts=${Date.now()}`;
  const fetchOptions = isGoogleScript
    ? { cache: 'no-store' }
    : { cache: 'no-store', headers: { 'X-Organizer-Pin': enteredPin } };

  fetch(fetchUrl, fetchOptions)
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(payload => {
      if (payload && payload.status === 'success' && Array.isArray(payload.rsvps)) {
        cloudAdminRsvpsCache = payload.rsvps;
        pruneDeletedSyncedLocalRsvps(payload.rsvps);
        renderAdminTable();
      }
    })
    .catch(err => console.warn('Could not load cloud admin RSVPs:', err));
}

function getCombinedAdminRsvps() {
  const local = getStoredRsvps();
  if (!Array.isArray(cloudAdminRsvpsCache)) {
    return local;
  }
  const seen = new Set();
  const merged = [];
  function pushUnique(item) {
    const phoneDigits = String(item.guestPhone || '').replace(/\D+/g, '');
    const key = [
      (item.guestName || '').trim().toLowerCase(),
      phoneDigits,
      (item.attendance || '').trim().toLowerCase(),
      String(item.kidsCount || 0),
      (item.wish || '').trim().toLowerCase()
    ].join('::');
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(item);
  }
  cloudAdminRsvpsCache.forEach(pushUnique);
  local.filter(item => item && item.syncedToCloud !== true).forEach(pushUnique);
  return merged;
}

async function handleDeleteRsvp(rsvpId, guestName, btn) {
  if (!confirm(`Remove RSVP entry for "${guestName || 'this guest'}"?`)) return;

  const cloudUrl = getCloudApiUrl();
  const isCloudWorker = Boolean(cloudUrl && !cloudUrl.includes('script.google.com'));
  if (btn) btn.disabled = true;

  try {
    if (isCloudWorker && rsvpId) {
      const sep = cloudUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${cloudUrl}${sep}action=delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Organizer-Pin': activeAdminPin
        },
        body: JSON.stringify({ id: rsvpId })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      if (payload?.status !== 'success') throw new Error(payload?.message || 'Delete failed');
    }

    if (Array.isArray(cloudAdminRsvpsCache)) {
      cloudAdminRsvpsCache = cloudAdminRsvpsCache.filter(r => {
        if (rsvpId && r.id) return r.id !== rsvpId;
        return (r.guestName || '').trim() !== (guestName || '').trim();
      });
    }
    removeLocalRsvpByIdOrMatch(rsvpId, guestName);
    renderAdminTable();
    initPublicWishesWall();
  } catch (err) {
    console.warn('Could not delete RSVP:', err);
    alert('Could not delete entry from cloud. Please try again.');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function initAdminDashboard() {
  const toggleBtn = document.getElementById('toggleDashboardBtn');
  const dashboard = document.getElementById('organizerDashboard');
  const pinGate = document.getElementById('adminPinGate');
  const privateContent = document.getElementById('adminPrivateContent');
  const pinInput = document.getElementById('adminPinInput');
  const pinSubmitBtn = document.getElementById('adminPinSubmitBtn');
  const pinErrorMsg = document.getElementById('pinErrorMsg');
  const lockBtn = document.getElementById('lockDashboardBtn');
  const exportBtn = document.getElementById('exportCsvBtn');
  const clearBtn = document.getElementById('clearAllRsvpsBtn');
  const tableBody = document.getElementById('rsvpTableBody');

  toggleBtn?.addEventListener('click', () => {
    const isHidden = dashboard.classList.contains('hidden');
    if (isHidden) {
      dashboard.classList.remove('hidden');
      toggleBtn.setAttribute('aria-expanded', 'true');
    } else {
      dashboard.classList.add('hidden');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  function unlockAdmin() {
    const enteredPin = (pinInput?.value || '').trim();
    if (enteredPin === CONFIG.ADMIN_PIN) {
      unlockAndLoadAdmin(pinGate, privateContent, pinErrorMsg, enteredPin);
    } else {
      pinErrorMsg.classList.remove('hidden');
      pinInput.value = '';
      pinInput.focus();
    }
  }

  pinSubmitBtn?.addEventListener('click', unlockAdmin);
  pinInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') unlockAdmin();
  });

  lockBtn?.addEventListener('click', () => {
    activeAdminPin = '';
    privateContent.classList.add('hidden');
    pinGate.classList.remove('hidden');
    if (pinInput) pinInput.value = '';
  });

  exportBtn?.addEventListener('click', exportToCsv);

  clearBtn?.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear cached RSVPs from this browser?')) {
      localStorage.removeItem(CONFIG.LOCAL_STORAGE_RSVP_KEY);
      renderAdminTable();
      initPublicWishesWall();
    }
  });

  tableBody?.addEventListener('click', (e) => {
    const btn = e.target.closest('.delete-rsvp-btn');
    if (!btn) return;
    handleDeleteRsvp(btn.dataset.rsvpId || '', btn.dataset.rsvpName || '', btn);
  });

  updateRsvpCounterBadge();
}

function updateRsvpCounterBadge() {
  const rsvps = getCombinedAdminRsvps();
  const counterEl = document.getElementById('rsvpTotalCount');
  if (counterEl) counterEl.textContent = rsvps.length;
}

function renderAdminTable() {
  const rsvps = getCombinedAdminRsvps();
  const tableBody = document.getElementById('rsvpTableBody');
  const statTotalRSVPs = document.getElementById('statTotalRSVPs');
  const statTotalKids = document.getElementById('statTotalKids');

  updateRsvpCounterBadge();

  let totalKids = 0;

  if (statTotalRSVPs) statTotalRSVPs.textContent = rsvps.length;

  if (!tableBody) return;

  if (rsvps.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">No RSVPs recorded yet.</td></tr>`;
    if (statTotalKids) statTotalKids.textContent = '0';
    return;
  }

  let rowsHtml = '';
  rsvps.forEach(item => {
    if (item.attendance === 'Yes') {
      totalKids += (item.kidsCount || 0);
    }

    rowsHtml += `
      <tr>
        <td><strong>${escapeHtml(item.guestName)}</strong></td>
        <td>${escapeHtml(item.guestPhone || '-')}</td>
        <td><span style="display:inline-block;padding:2px 8px;border-radius:12px;font-size:0.8rem;background:${item.attendance === 'Yes' ? '#d8f3dc;color:#1b4332' : '#fee2e2;color:#991b1b'}">${item.attendance === 'Yes' ? 'Attending' : 'Decline'}</span></td>
        <td>${item.kidsCount || 0}</td>
        <td style="max-width:200px;font-size:0.85rem;">${escapeHtml(item.wish || '-')}</td>
        <td style="font-size:0.8rem;color:#777;">${escapeHtml(item.timestamp || '-')}</td>
        <td><button type="button" class="delete-rsvp-btn" data-rsvp-id="${escapeHtml(item.id || '')}" data-rsvp-name="${escapeHtml(item.guestName || '')}" title="Delete RSVP">🗑️</button></td>
      </tr>
    `;
  });

  tableBody.innerHTML = rowsHtml;
  if (statTotalKids) statTotalKids.textContent = totalKids;
}

function exportToCsv() {
  const rsvps = getCombinedAdminRsvps();
  if (rsvps.length === 0) {
    alert('No RSVPs to export yet!');
    return;
  }

  const headers = ['Child Name', 'Parent Phone', 'Attendance', 'Kids Count', 'Wish', 'Submission Time'];
  const rows = rsvps.map(r => [
    `"${(r.guestName || '').replace(/"/g, '""')}"`,
    `"${(r.guestPhone || '').replace(/"/g, '""')}"`,
    `"${r.attendance || ''}"`,
    r.kidsCount || 0,
    `"${(r.wish || '').replace(/"/g, '""')}"`,
    `"${r.timestamp || ''}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Vyapti_2nd_Birthday_Guest_List.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/* ========================================================
   9. LOCAL STORAGE & CLOUD WEBHOOK SYNC
   ======================================================== */
function updateCloudStatusBanner() {
  const box = document.getElementById('cloudSyncInfo');
  const icon = document.getElementById('cloudSyncIcon');
  const text = document.getElementById('cloudSyncText');
  if (!box || !text) return;

  const hasCloudUrl = Boolean(getCloudApiUrl());
  if (hasCloudUrl) {
    box.classList.add('is-connected');
    if (icon) icon.textContent = '☁️';
    text.innerHTML = '<strong>Cloud Sync Connected:</strong> RSVPs &amp; Birthday Wishes automatically save and sync across all phones and devices.';
  } else {
    box.classList.remove('is-connected');
    if (icon) icon.textContent = '💾';
    text.innerHTML = '<strong>Local Browser Mode:</strong> Currently saved in this browser only.';
  }
}

function getStoredRsvps() {
  try {
    const raw = localStorage.getItem(CONFIG.LOCAL_STORAGE_RSVP_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to parse RSVPs:', e);
    return [];
  }
}

const activeCloudSyncIds = new Set();

function saveRsvp(rsvp) {
  const rsvps = getStoredRsvps();
  rsvps.unshift(rsvp);
  try {
    localStorage.setItem(CONFIG.LOCAL_STORAGE_RSVP_KEY, JSON.stringify(rsvps));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
  updateRsvpCounterBadge();
}

function markRsvpSynced(rsvpId) {
  if (!rsvpId) return;
  const rsvps = getStoredRsvps();
  let updated = false;
  rsvps.forEach(item => {
    if (item.id === rsvpId && !item.syncedToCloud) {
      item.syncedToCloud = true;
      updated = true;
    }
  });
  if (updated) {
    try {
      localStorage.setItem(CONFIG.LOCAL_STORAGE_RSVP_KEY, JSON.stringify(rsvps));
    } catch (e) {
      console.error('Failed to update sync flag in localStorage:', e);
    }
  }
}

function syncToCloud(rsvpData) {
  const cloudUrl = getCloudApiUrl();
  if (!cloudUrl) {
    console.log('No cloud API URL provided; RSVP is cached locally and ready via WhatsApp button.');
    return;
  }
  if (rsvpData?.id && activeCloudSyncIds.has(rsvpData.id)) return;
  if (rsvpData?.id) activeCloudSyncIds.add(rsvpData.id);

  const isGoogleScript = cloudUrl.includes('script.google.com');

  try {
    fetch(cloudUrl, {
      method: 'POST',
      mode: isGoogleScript ? 'no-cors' : 'cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(rsvpData)
    }).then(async res => {
      if (isGoogleScript) {
        markRsvpSynced(rsvpData?.id);
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      if (payload?.status === 'success') {
        markRsvpSynced(rsvpData?.id);
        console.log('Successfully saved RSVP to cloud backend!');
      } else {
        throw new Error(payload?.message || 'Unexpected response');
      }
    }).catch(err => {
      console.warn('Cloud sync error:', err);
    }).finally(() => {
      if (rsvpData?.id) activeCloudSyncIds.delete(rsvpData.id);
    });
  } catch (err) {
    if (rsvpData?.id) activeCloudSyncIds.delete(rsvpData.id);
    console.warn('Cloud sync failed:', err);
  }
}

function retryPendingCloudSync() {
  const cloudUrl = getCloudApiUrl();
  if (!cloudUrl) return;
  const pending = getStoredRsvps().filter(item => item && item.syncedToCloud !== true);
  pending.forEach(item => syncToCloud(item));
}

/* ========================================================
   10. GOOGLE CALENDAR LINK
   ======================================================== */
function initCalendarLink() {
  const calBtn = document.getElementById('addToCalendarBtn');
  if (!calBtn) return;

  const eventTitle = encodeURIComponent("🎂 Vyapti Ahalawat's 2nd Birthday Party! 🎈");
  const eventDetails = encodeURIComponent("Celebrate Vyapti Ahalawat's 2nd Birthday Kids Party!\n\nTime: 6:30 PM - 8:00 PM IST\nMenu: 100% Pure Vegetarian\nHosted by Anshu & Prashant (A-307)");
  const eventLocation = encodeURIComponent("Party Hall, Hatha Coco Nest, Kempapura Main Road, Yamalur, Bangalore - 560037");
  const startTime = "20261209T130000Z";
  const endTime = "20261209T143000Z";

  calBtn.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${eventTitle}&dates=${startTime}/${endTime}&details=${eventDetails}&location=${eventLocation}`;
  calBtn.target = "_blank";
  calBtn.rel = "noopener noreferrer";
}

/* ========================================================
   11. LIGHTWEIGHT POOLED CANVAS CONFETTI
   ======================================================== */
const confettiParticles = [];
let confettiRafId = null;

function triggerConfetti(particleCount = 80, originX = null, originY = null) {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  const colors = ['#ff4d6d', '#ffb703', '#80ed99', '#38bdf8', '#ff8fab', '#f4a261', '#cdb4db'];
  const cx = typeof originX === 'number' ? originX : window.innerWidth / 2;
  const cy = typeof originY === 'number' ? originY : window.innerHeight * 0.35;
  const spreadX = typeof originX === 'number' ? 40 : 220;
  const spreadY = typeof originY === 'number' ? 30 : 120;

  for (let i = 0; i < particleCount; i++) {
    confettiParticles.push({
      x: cx + (Math.random() - 0.5) * spreadX,
      y: cy + (Math.random() - 0.5) * spreadY,
      r: Math.random() * 5 + 3.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10,
      tiltSpeed: Math.random() * 0.1 + 0.05,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -11 - 3,
      gravity: 0.35,
      opacity: 1
    });
  }

  if (confettiRafId !== null) return;

  function updateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const p = confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.tilt += p.tiltSpeed;
      p.opacity -= 0.011;

      if (p.opacity <= 0 || p.y >= canvas.height + 20) {
        confettiParticles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.restore();
    }

    if (confettiParticles.length > 0) {
      confettiRafId = requestAnimationFrame(updateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiRafId = null;
    }
  }

  confettiRafId = requestAnimationFrame(updateConfetti);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
