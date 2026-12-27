// === Preloader ===
window.addEventListener('DOMContentLoaded', () => {
  const preloader = document.getElementById('preloader');
  const fill = document.getElementById('preloaderFill');
  const count = document.getElementById('preloaderCount');
  let p = 0;
  const timer = setInterval(() => {
    p = Math.min(100, p + Math.floor(Math.random() * 14 + 8));
    if (fill) fill.style.width = `${p}%`;
    if (count) count.textContent = `${p}%`;
    if (p >= 100) {
      clearInterval(timer);
      setTimeout(() => preloader && preloader.classList.add('is-done'), 220);
    }
  }, 45);
});

// === Navbar scroll state ===
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 30) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
}, { passive: true });

// === Cursor Aura ===
const aura = document.getElementById('cursorAura');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
window.addEventListener('pointermove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  if (aura) {
    aura.style.left = `${mouseX}px`;
    aura.style.top = `${mouseY}px`;
  }
}, { passive: true });

// === Interactive Pixel Canvas Starfield ===
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let cw = 0, ch = 0;
const particles = [];
const COUNT = 48;

function resizeCanvas() {
  cw = canvas.width = window.innerWidth;
  ch = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for (let i = 0; i < COUNT; i++) {
  const isRed = Math.random() < 0.32;
  particles.push({
    x: Math.random() * cw,
    y: Math.random() * ch,
    size: Math.random() < 0.5 ? 2 : Math.random() < 0.85 ? 3 : 5,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.15 - Math.random() * 0.4,
    alpha: 0.14 + Math.random() * 0.45,
    color: isRed ? '217, 30, 54' : '255, 255, 255',
  });
}

function drawParticles() {
  ctx.clearRect(0, 0, cw, ch);
  for (const pt of particles) {
    // Gentle repel near cursor
    const dx = pt.x - mouseX;
    const dy = pt.y - mouseY;
    const dist = Math.hypot(dx, dy);
    if (dist < 130 && dist > 1) {
      const push = (130 - dist) / 130;
      pt.x += (dx / dist) * push * 1.4;
      pt.y += (dy / dist) * push * 1.4;
    }

    pt.x += pt.vx;
    pt.y += pt.vy;
    if (pt.y < -10) { pt.y = ch + 10; pt.x = Math.random() * cw; }
    if (pt.x < -10) pt.x = cw + 10;
    if (pt.x > cw + 10) pt.x = -10;

    ctx.fillStyle = `rgba(${pt.color}, ${pt.alpha})`;
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
  }
  requestAnimationFrame(drawParticles);
}
drawParticles();

// === Hero Portrait 3D Tilt + Dynamic Glare ===
const tiltWrap = document.getElementById('portraitTilt');
const glare = document.getElementById('portraitGlare');
if (tiltWrap) {
  window.addEventListener('pointermove', (e) => {
    const rect = tiltWrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 380));
    const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 380));
    tiltWrap.style.transform = `rotateY(${dx * 12}deg) rotateX(${-dy * 10}deg)`;
    if (glare) {
      const gx = ((e.clientX - rect.left) / rect.width) * 100;
      const gy = ((e.clientY - rect.top) / rect.height) * 100;
      glare.style.background = `radial-gradient(280px circle at ${gx}% ${gy}%, rgba(255,255,255,0.28), transparent 65%)`;
    }
  }, { passive: true });
}

// === Scroll Reveal Observer ===
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('in-view');
  });
}, { threshold: 0.14 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// === Scroll-linked Parallax for Ghost "ابدع بلا حدود" Text ===
const abdaGhost = document.getElementById('abdaGhost');
window.addEventListener('scroll', () => {
  if (!abdaGhost) return;
  const rect = abdaGhost.parentElement.getBoundingClientRect();
  const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.18;
  abdaGhost.style.transform = `translate(calc(-50% + ${offset}px), -50%)`;
}, { passive: true });

// === Logo Cards Interactive Backdrop Switcher ===
document.querySelectorAll('.logo-card').forEach((card) => {
  const stage = card.querySelector('.logo-stage');
  const img = stage.querySelector('img');
  const baseName = img.dataset.logo;
  card.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const theme = dot.dataset.theme;
      stage.dataset.theme = theme;
      card.querySelectorAll('.theme-dot').forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
      img.src = `./assets/${baseName}-${theme === 'light' ? 'dark' : 'white'}.png`;
    });
  });

  // Dino click hop Easter Egg
  if (baseName === 'dino') {
    stage.addEventListener('click', () => {
      img.classList.remove('hop-now');
      void img.offsetWidth;
      img.classList.add('hop-now');
    });
  }
});

// === Copy Color Swatch HEX ===
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

document.querySelectorAll('.swatch').forEach((sw) => {
  sw.addEventListener('click', () => {
    const hex = sw.dataset.hex;
    if (navigator.clipboard) navigator.clipboard.writeText(hex).catch(() => {});
    showToast(`تم نسخ اللون ${hex}`);
  });
});

// === Process Timeline Click Highlight ===
const processSteps = document.querySelectorAll('.process-step');
processSteps.forEach((step) => {
  step.addEventListener('click', () => {
    processSteps.forEach((s) => s.classList.remove('active'));
    step.classList.add('active');
  });
});

// === Interactive Logo & Monogram Spotlight Showcase ===
const showcaseStage = document.getElementById('showcaseStage');
const showcaseImg = document.getElementById('showcaseImg');
const showcaseCaption = document.getElementById('showcaseCaption');
const toggleGridBtn = document.getElementById('toggleGridBtn');
const toggleAnimBtn = document.getElementById('toggleAnimBtn');

let currentAsset = 'mebixel';
let currentScTheme = 'dark';
let isAnimOn = true;

const assetMeta = {
  mebixel: { tag: 'ARABIC WORDMARK', title: 'مبكسل — دمج البكسل مع الخط العربي' },
  mp: { tag: 'MONOGRAM LOGO', title: 'MP — هندسة الزوايا الحادة مع الديناصور' },
  dino: { tag: 'PIXEL ICON', title: 'Pixel T-Rex — الروح البصرية المميزة للعلامة' },
};

function updateShowcase() {
  if (!showcaseImg || !showcaseStage) return;
  showcaseImg.classList.add('is-switching');
  showcaseStage.dataset.theme = currentScTheme;
  setTimeout(() => {
    const variant = currentScTheme === 'light' ? 'dark' : 'white';
    showcaseImg.src = `./assets/${currentAsset}-${variant}.png`;
    showcaseImg.classList.toggle('dino-mode', currentAsset === 'dino');
    showcaseImg.classList.toggle('is-animated', isAnimOn);
    if (showcaseCaption) {
      const m = assetMeta[currentAsset];
      showcaseCaption.innerHTML = `<span class="cap-tag">${m.tag}</span><strong>${m.title}</strong>`;
    }
    showcaseImg.classList.remove('is-switching');
  }, 180);
}

document.querySelectorAll('.sc-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.sc-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    currentAsset = tab.dataset.asset;
    updateShowcase();
  });
});

document.querySelectorAll('[data-sc-theme]').forEach((dot) => {
  dot.addEventListener('click', () => {
    document.querySelectorAll('[data-sc-theme]').forEach((d) => d.classList.remove('active'));
    dot.classList.add('active');
    currentScTheme = dot.dataset.scTheme;
    updateShowcase();
  });
});

if (toggleGridBtn && showcaseStage) {
  toggleGridBtn.addEventListener('click', () => {
    const on = showcaseStage.classList.toggle('show-grid');
    toggleGridBtn.classList.toggle('active', on);
    toggleGridBtn.textContent = on ? 'شبكة البناء ✓' : 'شبكة البناء';
  });
}

if (toggleAnimBtn && showcaseImg) {
  toggleAnimBtn.addEventListener('click', () => {
    isAnimOn = !isAnimOn;
    showcaseImg.classList.toggle('is-animated', isAnimOn);
    toggleAnimBtn.classList.toggle('active', isAnimOn);
    toggleAnimBtn.textContent = isAnimOn ? 'حركة العرض ✓' : 'حركة العرض';
  });
}
