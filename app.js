/**
 * Vyapti Ahalawat's 2nd Birthday - "TWO WILD" Safari RSVP Application
 * Features:
 * - Web Audio API synthesizer (Animals, Balloon Pop, Party Popper)
 * - Poppable Floating Balloons System
 * - Clickable Hero CTA & Mascot Soundboard
 * - Photo Spotlight with Local/Mobile Upload
 * - Public Wishes Wall vs Private PIN-Protected Admin View
 * - Cloud Data Sync (Google Sheets & WhatsApp)
 */

/* ========================================================
   CONFIG & STATE
   ======================================================== */
const CONFIG = {
  TARGET_DATE_ISO: '2026-12-09T17:00:00+05:30',
  DEFAULT_ADMIN_PIN: '2026',
  LOCAL_STORAGE_RSVP_KEY: 'vyapti_birthday_rsvps_v2',
  LOCAL_STORAGE_PHOTO_KEY: 'vyapti_custom_photo_v2',
  LOCAL_STORAGE_SOUND_KEY: 'vyapti_sound_enabled_v2',
  // OPTIONAL: Paste your deployed Google Apps Script Web App URL below
  // to sync RSVPs automatically to your private Google Sheet!
  GOOGLE_SHEETS_WEB_APP_URL: '' 
};

let soundEnabled = true;
let audioCtx = null;

// Initial starter wishes for the public guestbook wall
const INITIAL_PUBLIC_WISHES = [
  {
    author: 'Dada & Dadi',
    wish: 'Happy 2nd Birthday to our dearest Vyapti! May our sweet chatterbox always keep the home filled with laughter and blessings! 🌸💕',
    date: 'Nov 18, 2026'
  },
  {
    author: 'Nana & Nani',
    wish: 'Lots of love, chocolates, and warm hugs for our naughty little princess Vyapti on turning two! 🎂👑',
    date: 'Nov 17, 2026'
  },
  {
    author: 'Chacha & Chachi',
    wish: 'Happy 2nd Birthday Vyapti! Can’t wait to run around and play with you at the party! 🦁🎈',
    date: 'Nov 16, 2026'
  }
];

document.addEventListener('DOMContentLoaded', () => {
  initSoundToggle();
  initCountdown();
  initAnimalSoundboard();
  initPoppableBalloons();
  initPartyPopper();
  initPhotoUpload();
  initFormInteractions();
  initPublicWishesWall();
  initAdminDashboard();
  initCalendarLink();
});

/* ========================================================
   1. WEB AUDIO API SYNTHESIZER
   Zero external audio files needed! Works reliably on mobile Safari & Chrome.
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

// Synthesize Balloon Pop Sound (Burst + Sudden Decay)
function playBalloonPopSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  // 1. Noise burst for the rubber tear
  const bufferSize = ctx.sampleRate * 0.06; // 60ms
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

  // 2. Low-frequency punch for the air release thump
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

// Synthesize Party Horn / Fanfare Chime
function playPartyHornSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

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

// Synthesize Distinct Animal Sounds
function playAnimalSound(animal) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (animal) {
    case 'elephant': {
      // Elephant trumpet: Brass harmonic sweep with rapid vibrato
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      lfo.frequency.setValueAtTime(16, now); // vibrato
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
      // Monkey chatter: 3 rapid staccato chirps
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
      // Playful kitten meow: Gentle frequency glide up and down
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
      // Dolphin high-pitch chirps & water clicks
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
      // Pig snort / oink: Double low resonant grunt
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
      // Friendly bear rumble: Low resonant vibrato growl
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
  }
}

/* ========================================================
   2. ANIMAL SOUNDBOARD MASCOTS
   ======================================================== */
function initAnimalSoundboard() {
  const mascots = document.querySelectorAll('.animal-avatar');
  const speechBubbles = {
    monkey: '🐵 Ooh-ooh-aah!',
    elephant: '🐘 Paooo-trumpet!',
    cat: '🐆 Purr & Rawr!',
    dolphin: '🐬 Click & Splash!',
    pig: '🐷 Oink oink!',
    bear: '🐻 Grrr-bear hug!'
  };

  mascots.forEach(avatar => {
    avatar.addEventListener('click', () => {
      const animal = avatar.getAttribute('data-animal');
      
      // Play sound
      playAnimalSound(animal);

      // Animation & UI bounce
      avatar.classList.add('bouncing');
      setTimeout(() => avatar.classList.remove('bouncing'), 550);

      // Mini confetti
      triggerConfetti(25);

      // Temporary speech label
      const label = document.getElementById(`label-${animal}`);
      if (label && speechBubbles[animal]) {
        const originalText = label.textContent;
        label.textContent = speechBubbles[animal];
        label.style.background = '#ffb703';
        label.style.color = '#1b4332';
        setTimeout(() => {
          label.textContent = originalText;
          label.style.background = '';
          label.style.color = '';
        }, 1500);
      }
    });
  });
}

/* ========================================================
   3. POPPABLE FLOATING BALLOONS SYSTEM
   ======================================================== */
function initPoppableBalloons() {
  const container = document.getElementById('balloonContainer');
  const spawnBtn = document.getElementById('spawnBalloonsBtn');
  if (!container) return;

  const colors = [
    '#ff70a6', '#ffb703', '#52b788', '#29b6f6', '#f4a261', '#e76f51', '#a7c957', '#9d4edd'
  ];

  function createBalloon() {
    const balloon = document.createElement('div');
    balloon.className = 'floating-balloon';
    
    // Random horizontal position (5% to 92%)
    const leftPercent = Math.random() * 85 + 5;
    balloon.style.left = `${leftPercent}%`;

    // Random duration (9s to 16s)
    const duration = Math.random() * 7 + 9;
    balloon.style.animationDuration = `${duration}s`;

    // Pick color
    const color = colors[Math.floor(Math.random() * colors.length)];

    balloon.innerHTML = `
      <div class="balloon-body" style="background:${color};">
        <div class="balloon-knot"></div>
        <div class="balloon-string"></div>
      </div>
    `;

    // Tap to POP!
    function popBalloon(e) {
      e.stopPropagation();
      playBalloonPopSound();
      triggerConfetti(35);

      balloon.classList.add('balloon-popping');
      setTimeout(() => {
        if (balloon.parentNode) {
          balloon.parentNode.removeChild(balloon);
        }
      }, 250);
    }

    balloon.addEventListener('click', popBalloon);
    balloon.addEventListener('touchstart', popBalloon, { passive: true });

    // Clean up when animation ends
    balloon.addEventListener('animationend', () => {
      if (balloon.parentNode) {
        balloon.parentNode.removeChild(balloon);
      }
    });

    container.appendChild(balloon);
  }

  // Initial wave of balloons
  for (let i = 0; i < 4; i++) {
    setTimeout(createBalloon, i * 1600);
  }

  // Continual gentle spawning every 4.5 seconds
  setInterval(createBalloon, 4500);

  // Manual spawn button
  spawnBtn?.addEventListener('click', () => {
    playPartyHornSound();
    for (let i = 0; i < 5; i++) {
      setTimeout(createBalloon, i * 250);
    }
  });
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
   5. PHOTO UPLOAD & PREVIEW
   Allows parents to select Vyapti's photo from mobile/laptop.
   ======================================================== */
function initPhotoUpload() {
  const fileInput = document.getElementById('photoUploadInput');
  const imgElement = document.getElementById('vyaptiPhotoImg');

  // Load custom photo if saved in localStorage
  const savedPhoto = localStorage.getItem(CONFIG.LOCAL_STORAGE_PHOTO_KEY);
  if (savedPhoto && imgElement) {
    imgElement.src = savedPhoto;
  }

  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, etc.)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result;
      if (base64Data && imgElement) {
        imgElement.src = base64Data;
        try {
          localStorage.setItem(CONFIG.LOCAL_STORAGE_PHOTO_KEY, base64Data);
          triggerConfetti(40);
        } catch (err) {
          console.warn('Image too large for localStorage, showing in current session:', err);
        }
      }
    };
    reader.readAsDataURL(file);
  });
}

/* ========================================================
   6. LIVE COUNTDOWN TIMER
   Target: Wednesday, December 9, 2026 @ 5:00 PM IST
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
      if (footnoteEl) footnoteEl.textContent = "🎉 IT'S PARTY DAY! Happy 2nd Birthday Vyapti! 🦁🎂";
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
   7. INTERACTIVE RSVP FORM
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

  // Number steppers for Kids & Adults
  document.querySelectorAll('.stepper-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const min = parseInt(input.getAttribute('min') || '0', 10);
      const max = parseInt(input.getAttribute('max') || '15', 10);
      let val = parseInt(input.value || '0', 10);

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
    const kidsCount = attendance === 'Yes' ? parseInt(document.getElementById('kidsCount')?.value || '0', 10) : 0;
    const adultsCount = attendance === 'Yes' ? parseInt(document.getElementById('adultsCount')?.value || '0', 10) : 0;
    const wish = (wishTextarea?.value || '').trim();

    const rsvpData = {
      id: 'rsvp_' + Date.now(),
      guestName,
      attendance,
      guestPhone,
      kidsCount,
      adultsCount,
      menu: 'Pure Vegetarian',
      wish,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
    };

    // Save locally
    saveRsvp(rsvpData);

    // Sync to Cloud (Google Sheets if URL provided)
    syncToCloud(rsvpData);

    // If there is a wish, add it to public guestbook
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
  const whatsappShareBtn = document.getElementById('whatsappShareBtn');

  form.style.display = 'none';
  successCard.classList.remove('hidden');

  if (rsvp.attendance === 'Yes') {
    successMessageText.textContent = `Woohoo! We have reserved seats for ${rsvp.adultsCount} Adult(s) and ${rsvp.kidsCount} Kid(s)!`;
    summaryBox.innerHTML = `
      <div><strong>Guest / Family:</strong> ${escapeHtml(rsvp.guestName)}</div>
      <div><strong>Status:</strong> Attending with Joy! 🎉</div>
      <div><strong>Party Count:</strong> ${rsvp.adultsCount} Adult(s) + ${rsvp.kidsCount} Kid(s)</div>
      <div><strong>Menu:</strong> 100% Pure Vegetarian Feast 🌱</div>
      ${rsvp.wish ? `<div><strong>Your Wish for Vyapti:</strong> <em>"${escapeHtml(rsvp.wish)}"</em></div>` : ''}
    `;
  } else {
    successMessageText.textContent = `Thank you for your loving wishes for Vyapti! You will be warmly missed! 💌`;
    summaryBox.innerHTML = `
      <div><strong>Guest / Family:</strong> ${escapeHtml(rsvp.guestName)}</div>
      <div><strong>Status:</strong> Celebrating from Afar 💛</div>
      ${rsvp.wish ? `<div><strong>Your Wish for Vyapti:</strong> <em>"${escapeHtml(rsvp.wish)}"</em></div>` : ''}
    `;
  }

  // Pre-fill WhatsApp confirmation message for parents
  let waText = `Hi! Here is our RSVP for Vyapti Ahalawat's 2nd Birthday Party (Two Wild Safari! 🌿):\n\n`;
  waText += `*Family:* ${rsvp.guestName}\n`;
  waText += `*Status:* ${rsvp.attendance === 'Yes' ? 'Attending with joy! 🎉' : 'Regretfully cannot attend 💛'}\n`;
  if (rsvp.attendance === 'Yes') {
    waText += `*Adults:* ${rsvp.adultsCount}\n`;
    waText += `*Kids:* ${rsvp.kidsCount}\n`;
    waText += `*Food:* Pure Vegetarian Feast 🌱\n`;
  }
  if (rsvp.wish) {
    waText += `*Wish for Vyapti:* "${rsvp.wish}"\n`;
  }
  waText += `\nCan't wait to celebrate! 🎂🎈`;

  whatsappShareBtn.onclick = () => {
    const encoded = encodeURIComponent(waText);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };
}

/* ========================================================
   8. PUBLIC BIRTHDAY WISHES WALL
   ======================================================== */
function initPublicWishesWall() {
  const wishesGrid = document.getElementById('wishesGrid');
  if (!wishesGrid) return;

  // Combine initial wishes + any wishes submitted in stored RSVPs
  const storedRsvps = getStoredRsvps();
  const allWishes = [...INITIAL_PUBLIC_WISHES];

  storedRsvps.forEach(r => {
    if (r.wish && r.wish.trim()) {
      allWishes.unshift({
        author: r.guestName,
        wish: r.wish,
        date: r.timestamp || 'Recently'
      });
    }
  });

  renderWishesGrid(allWishes);
}

function renderWishesGrid(wishes) {
  const wishesGrid = document.getElementById('wishesGrid');
  if (!wishesGrid) return;

  const icons = ['🌸', '✨', '🎈', '🦁', '👑', '💖', '🍭', '⭐'];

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

  const cardHtml = `
    <div class="wish-card" style="animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);">
      <div class="wish-card-header">
        <div class="wish-avatar">✨</div>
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
   9. PRIVATE ORGANIZER ADMIN DASHBOARD (PIN PROTECTED)
   ======================================================== */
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

  let isUnlocked = false;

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
    if (enteredPin === CONFIG.DEFAULT_ADMIN_PIN) {
      isUnlocked = true;
      pinGate.classList.add('hidden');
      privateContent.classList.remove('hidden');
      pinErrorMsg.classList.add('hidden');
      renderAdminTable();
      triggerConfetti(40);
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
    isUnlocked = false;
    privateContent.classList.add('hidden');
    pinGate.classList.remove('hidden');
    if (pinInput) pinInput.value = '';
  });

  exportBtn?.addEventListener('click', exportToCsv);

  clearBtn?.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear cached RSVPs from this browser?')) {
      localStorage.removeItem(CONFIG.LOCAL_STORAGE_RSVP_KEY);
      renderAdminTable();
    }
  });

  updateRsvpCounterBadge();
}

function updateRsvpCounterBadge() {
  const rsvps = getStoredRsvps();
  const counterEl = document.getElementById('rsvpTotalCount');
  if (counterEl) counterEl.textContent = rsvps.length;
}

function renderAdminTable() {
  const rsvps = getStoredRsvps();
  const tableBody = document.getElementById('rsvpTableBody');
  const statTotalRSVPs = document.getElementById('statTotalRSVPs');
  const statTotalAdults = document.getElementById('statTotalAdults');
  const statTotalKids = document.getElementById('statTotalKids');

  updateRsvpCounterBadge();

  let totalAdults = 0;
  let totalKids = 0;

  if (statTotalRSVPs) statTotalRSVPs.textContent = rsvps.length;

  if (!tableBody) return;

  if (rsvps.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">No RSVPs recorded yet.</td></tr>`;
    if (statTotalAdults) statTotalAdults.textContent = '0';
    if (statTotalKids) statTotalKids.textContent = '0';
    return;
  }

  let rowsHtml = '';
  rsvps.forEach(item => {
    if (item.attendance === 'Yes') {
      totalAdults += (item.adultsCount || 0);
      totalKids += (item.kidsCount || 0);
    }

    rowsHtml += `
      <tr>
        <td><strong>${escapeHtml(item.guestName)}</strong></td>
        <td>${escapeHtml(item.guestPhone || '-')}</td>
        <td><span style="display:inline-block;padding:2px 8px;border-radius:12px;font-size:0.8rem;background:${item.attendance === 'Yes' ? '#d8f3dc;color:#1b4332' : '#fee2e2;color:#991b1b'}">${item.attendance === 'Yes' ? 'Attending' : 'Decline'}</span></td>
        <td>${item.kidsCount || 0}</td>
        <td>${item.adultsCount || 0}</td>
        <td style="max-width:200px;font-size:0.85rem;">${escapeHtml(item.wish || '-')}</td>
        <td style="font-size:0.8rem;color:#777;">${escapeHtml(item.timestamp || '-')}</td>
      </tr>
    `;
  });

  tableBody.innerHTML = rowsHtml;
  if (statTotalAdults) statTotalAdults.textContent = totalAdults;
  if (statTotalKids) statTotalKids.textContent = totalKids;
}

function exportToCsv() {
  const rsvps = getStoredRsvps();
  if (rsvps.length === 0) {
    alert('No RSVPs to export yet!');
    return;
  }

  const headers = ['Family Name', 'Phone', 'Attendance', 'Kids Count', 'Adults Count', 'Menu', 'Wish', 'Submission Time'];
  const rows = rsvps.map(r => [
    `"${(r.guestName || '').replace(/"/g, '""')}"`,
    `"${(r.guestPhone || '').replace(/"/g, '""')}"`,
    `"${r.attendance || ''}"`,
    r.kidsCount || 0,
    r.adultsCount || 0,
    `"Pure Vegetarian"`,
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
   10. LOCAL STORAGE & CLOUD SYNC
   ======================================================== */
function getStoredRsvps() {
  try {
    const raw = localStorage.getItem(CONFIG.LOCAL_STORAGE_RSVP_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to parse RSVPs:', e);
    return [];
  }
}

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

function syncToCloud(rsvpData) {
  if (!CONFIG.GOOGLE_SHEETS_WEB_APP_URL) {
    // No endpoint specified yet; data remains safely cached locally + ready for WhatsApp send
    return;
  }

  try {
    fetch(CONFIG.GOOGLE_SHEETS_WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rsvpData)
    }).then(() => {
      console.log('Successfully posted RSVP to Google Sheets cloud!');
    }).catch(err => {
      console.warn('Cloud sync error:', err);
    });
  } catch (err) {
    console.warn('Cloud sync failed:', err);
  }
}

/* ========================================================
   11. GOOGLE CALENDAR LINK
   ======================================================== */
function initCalendarLink() {
  const calBtn = document.getElementById('addToCalendarBtn');
  if (!calBtn) return;

  const eventTitle = encodeURIComponent("🎂 Vyapti Ahalawat's 2nd Birthday Party - TWO WILD!");
  const eventDetails = encodeURIComponent("Celebrate Vyapti Ahalawat's 2nd Birthday!\n\nTheme: Two Wild Jungle Safari 🌿\nDress Code: Safari / Jungle Chic\nCake Cutting: 6:45 PM\nMenu: 100% Pure Vegetarian Feast\nDinner & Fun Games!");
  const eventLocation = encodeURIComponent("Apartment Clubhouse / Party Lawn");
  const startTime = "20261209T113000Z";
  const endTime = "20261209T150000Z";

  calBtn.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${eventTitle}&dates=${startTime}/${endTime}&details=${eventDetails}&location=${eventLocation}`;
  calBtn.target = "_blank";
  calBtn.rel = "noopener noreferrer";
}

/* ========================================================
   12. LIGHTWEIGHT CANVAS CONFETTI
   ======================================================== */
function triggerConfetti(particleCount = 80) {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#2d6a4f', '#52b788', '#ffb703', '#fb8500', '#ff70a6', '#29b6f6', '#f4a261'];
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 220,
      y: window.innerHeight * 0.35 + (Math.random() - 0.5) * 120,
      r: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10,
      tiltSpeed: Math.random() * 0.1 + 0.05,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -12 - 4,
      gravity: 0.35,
      opacity: 1
    });
  }

  let animationFrame;
  function updateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = 0;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.tilt += p.tiltSpeed;
      p.opacity -= 0.009;

      if (p.opacity > 0 && p.y < canvas.height + 20) {
        active++;
        ctx.save();
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, false);
        ctx.fill();
        ctx.restore();
      }
    });

    if (active > 0) {
      animationFrame = requestAnimationFrame(updateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationFrame);
    }
  }

  updateConfetti();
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
