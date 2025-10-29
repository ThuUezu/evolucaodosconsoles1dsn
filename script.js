// =========================
// Typewriter
// =========================
(function(){
  const words = ['Se preparem.', 'Vamos viajar no tempo.', 'Do pixel ao MMO.'];
  const el = document.getElementById('typewriter');
  let wi = 0, ci = 0;
  function step() {
    const w = words[wi];
    el.textContent = w.slice(0, ci);
    ci++;
    if (ci > w.length) {
      setTimeout(() => { ci = 0; wi = (wi + 1) % words.length; step(); }, 800);
      return;
    }
    setTimeout(step, 80);
  }
  step();
})();

// =========================
// Particles background
// =========================
(function watchDocHeight(){
  let last = 0;
  const ro = new ResizeObserver(() => {
    const hNow = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    if (hNow !== last) {
      last = hNow;
      window.dispatchEvent(new Event('resize'));
    }
  });
  ro.observe(document.documentElement);
})();

(function(){
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = canvas.width = innerWidth;
  let h = canvas.height = innerHeight;
  const particles = [];
  const PARTICLE_COUNT = Math.min(120, Math.floor((w * h) / 80000));

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function Particle() {
    this.x = rand(0, w); this.y = rand(0, h);
    this.vx = rand(-0.35, 0.35); this.vy = rand(-0.35, 0.35);
    this.r = rand(0.6, 2.2); this.alpha = rand(0.2, 0.9);
  }
  Particle.prototype.update = function() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0) this.x = w; if (this.x > w) this.x = 0;
    if (this.y < 0) this.y = h; if (this.y > h) this.y = 0;
  };
  Particle.prototype.draw = function() {
    ctx.beginPath(); ctx.globalAlpha = this.alpha;
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.fill();
  };

  function init() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
  }

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = Math.max(document.body.scrollHeight, window.innerHeight);
    init();
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(0,255,153,0.06)');
    g.addColorStop(1, 'rgba(102,255,179,0.03)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const p of particles) { p.update(); p.draw(); }
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y; const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 110) {
          ctx.beginPath(); ctx.globalAlpha = (1 - d / 110) * 0.08;
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.fillStyle = 'white';
  init(); frame();
  addEventListener('resize', resize, { passive: true });
})();

// =========================
// FX background color transitions
// =========================
(function(){
  const TRANSITION_SEC = 6;
  const HOLD_SEC = 2;
  const PARTICLE_BURST = 300;
  const PARTICLE_SIZE = [2, 10];
  const PARTICLE_SPEED = [20, 160];
  const PARTICLE_SPIN = [-4, 4];
  const PARTICLE_FADE_SEC = [1.0, 2.2];
  const DARKEN_PARTICLES = 0.78;
  const palette = [
    [17, 17, 17],[40, 8, 90],[12, 70, 160],[18, 120, 72],[245, 165, 30],[180, 34, 34],[17, 17, 17]
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mixRGB = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
  const toCSS = ([r, g, b]) => `rgb(${r | 0}, ${g | 0}, ${b | 0})`;
  const USE_SCROLL = true;

  const canvas = document.getElementById('fx');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = innerWidth; canvas.height = Math.max(document.body.scrollHeight, innerHeight); };
  addEventListener('resize', resize, { passive: true });
  resize();

  let idx = 0, nextIdx = 1, t = 0, mode = 'hold';
  let last = performance.now();
  let particles = [];

  function rand(a, b) { return a + Math.random() * (b - a); }

  function spawnBurst(baseColor) {
    const n = PARTICLE_BURST;
    for (let i = 0; i < n; i++) {
      const s = rand(PARTICLE_SIZE[0], PARTICLE_SIZE[1]);
      const angle = rand(0, Math.PI * 2);
      const speed = rand(PARTICLE_SPEED[0], PARTICLE_SPEED[1]);
      const life = rand(PARTICLE_FADE_SEC[0], PARTICLE_FADE_SEC[1]);
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const spin = rand(PARTICLE_SPIN[0], PARTICLE_SPIN[1]);
      const c = baseColor.map(v => v * DARKEN_PARTICLES);
      particles.push({ x, y, s, angle, speed, life, age: 0, spin, rot: 0, color: c });
    }
  }

  function step(ts) {
    const dt = (ts - last) / 1000; last = ts;
    if (USE_SCROLL) {
      const scrollTop = scrollY;
      const docH = document.body.scrollHeight - innerHeight || 1;
      const p = clamp(scrollTop / docH, 0, 1) * (palette.length - 1);
      const i = Math.floor(p);
      const localT = p - i;
      if (i !== idx) { idx = i; nextIdx = Math.min(i + 1, palette.length - 1); spawnBurst(palette[idx]); }
      t = localT;
    }
    const current = mixRGB(palette[idx], palette[nextIdx], t);
    document.documentElement.style.setProperty('--bg', toCSS(current));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      const a = 1 - (p.age / p.life);
      p.x += Math.cos(p.angle) * p.speed * dt;
      p.y += Math.sin(p.angle) * p.speed * dt;
      p.rot += p.spin * dt;
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = `rgb(${p.color[0] | 0}, ${p.color[1] | 0}, ${p.color[2] | 0})`;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
      ctx.restore();
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(ts => { last = ts; step(ts); });
})();

// =========================
// Creeper overlay + scroll lock
// =========================
document.addEventListener("DOMContentLoaded", () => {
  const btn     = document.getElementById("startBtn");
  const overlay = document.getElementById("creeper-overlay");
  const gif     = document.getElementById("creeper-gif");
  const main    = document.querySelector("main");
  const alvo    = document.getElementById("anos70");

  if (!btn || !overlay || !gif || !main || !alvo) return;

  const lockScroll = () => {
  const y   = window.scrollY;
  const sbw = window.innerWidth - document.documentElement.clientWidth; // largura da barra
  document.body.style.position    = "fixed";
  document.body.style.top         = `-${y}px`;
  document.body.style.left        = "0";
  document.body.style.right       = "0";
  document.body.style.width       = "100%";
  document.body.style.paddingRight = sbw ? `${sbw}px` : ""; // compensa o sumiço da barra
  document.body.dataset.scrollLock = String(y);
};

const unlockScroll = () => {
  const y = parseInt(document.body.dataset.scrollLock || "0", 10);
  document.body.style.position     = "";
  document.body.style.top          = "";
  document.body.style.left         = "";
  document.body.style.right        = "";
  document.body.style.width        = "";
  document.body.style.paddingRight = "";
  delete document.body.dataset.scrollLock;
  window.scrollTo(0, y);
};


  // rolar para #anos70 com snap temporariamente desligado
  const smoothScrollToSection = () => {
    const prevSnap = getComputedStyle(main).scrollSnapType;
    main.style.scrollSnapType = "none";
    const y = alvo.getBoundingClientRect().top + window.pageYOffset - 8;
    window.scrollTo({ top: y, behavior: "smooth" });
    setTimeout(() => {
      main.style.scrollSnapType = prevSnap || "y mandatory";
      alvo.classList.add("visible");
    }, 900);
  };

  // garante “uma vez só”
  let alreadyPlayed = false;

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    if (overlay.classList.contains("playing")) return;

    // mostra overlay e anima
    overlay.hidden = false;
    // forçar reflow para reiniciar keyframes caso precise
    overlay.classList.remove("playing"); void overlay.offsetWidth;
    overlay.classList.add("playing");

    // trava scroll durante a vinheta
    lockScroll();

    // timer “duração” do GIF: 3.2s exatos
    const DURATION_MS = 3200;

    // se a imagem ainda não estiver pronta, espera carregar antes de contar
    const startTimer = () => {
      const cleanup = () => {
        overlay.classList.remove("playing");
        overlay.hidden = true;
        unlockScroll();
        smoothScrollToSection();
        alreadyPlayed = true;
      };
      setTimeout(cleanup, DURATION_MS);
    };

    if (gif.complete) {
      startTimer();
    } else {
      // se por alguma razão o load não vier, fallback em 500ms
      let started = false;
      const safeStart = () => { if (!started) { started = true; startTimer(); } };
      gif.addEventListener("load", safeStart, { once: true });
      setTimeout(safeStart, 500);
    }
  }, { passive: false });
});

(function initRevealObserver(){
  try {
    const sections = Array.from(document.querySelectorAll('section.slide.reveal'));
    if (!sections.length) return;

    const obs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target;

        if (entry.isIntersecting) {
          // (re)aparece: força reflow opcional pra garantir restart da transição
          el.classList.remove('visible');
          // força reflow para reiniciar transição se o browser “colar” o estado
          // (não é sempre necessário, mas ajuda a evitar flicker)
          void el.offsetWidth;
          el.classList.add('visible');
        } else {
          // some quando sai do viewport
          el.classList.remove('visible');
        }
      }
    }, {
      threshold: 0.35,
      rootMargin: "0px 0px -10% 0px"
    });

    sections.forEach(s => obs.observe(s));

    // Fallback: só marca visíveis as que JÁ estão na tela (não liga todas)
    setTimeout(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      sections.forEach(el => {
        const r = el.getBoundingClientRect();
        const onScreen = r.top < vh * 0.9 && r.bottom > vh * 0.1;
        el.classList.toggle('visible', onScreen);
      });
    }, 800);
  } catch (err) {
    console.error('[reveal] erro:', err);
    // último recurso: mostra tudo
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }
})();


// Pac-Man: dispara uma vez quando #anos80 entra na tela
(function initPacmanOnce(){
  const anos80 = document.getElementById('anos80');
  const pacSaindo  = document.getElementById('pacman-saindo');
  const pacFugindo = document.getElementById('pacman-fugindo');
  if (!anos80 || !pacSaindo || !pacFugindo) return;

  let played = false;

  const startPacman = () => {
    if (played) return;
    played = true;

    // garante visibilidade
    pacSaindo.style.opacity = '1';
    pacSaindo.classList.add('animate');

    // 4s depois, entra o segundo
    setTimeout(() => {
      pacFugindo.style.opacity = '1';
      pacFugindo.classList.add('animate');
    }, 4000);
  };

  // Observer robusto (dispara um pouco antes de 100% visível)
  const obs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        // também aplica o reveal, caso dependa disso
        e.target.classList.add('visible');
        startPacman();
      }
    }
  }, {
    root: null,
    threshold: 0.35,
    rootMargin: "0px 0px -15% 0px"
  });

  obs.observe(anos80);

  // Fallback: se o observer não funcionar por algum motivo, dispara ao rolar
  let fallbackArmed = true;
  const tryFallback = () => {
    if (!fallbackArmed || played) return;
    const r = anos80.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < vh * 0.65 && r.bottom > vh * 0.2) {
      anos80.classList.add('visible');
      startPacman();
      fallbackArmed = false;
      window.removeEventListener('scroll', tryFallback, {passive:true});
    }
  };
  window.addEventListener('scroll', tryFallback, {passive:true});
  // roda uma vez logo após o load
  setTimeout(tryFallback, 400);
})();
 
// 🔁 Reinicia a animação CSS do Pac-Man sempre que #anos80 entra na tela
(function resetPacmanOnEnter(){
  const sec = document.getElementById('anos80');
  const pacSaindo  = document.getElementById('pacman-saindo');   // tem .pacman-saindo-gif
  const pacFugindo = document.getElementById('pacman-fugindo');  // tem .pacman-fugindo-gif
  if (!sec || !pacSaindo || !pacFugindo) return;

  // reinicia as keyframes removendo & recolocando a classe .animate
  function restartPacman(){
    // limpa estado final
    pacSaindo.classList.remove('animate');
    pacFugindo.classList.remove('animate');
    pacSaindo.style.opacity = '0';
    pacFugindo.style.opacity = '0';

    // força reflow para garantir reset do timeline das keyframes
    void pacSaindo.offsetWidth; 
    void pacFugindo.offsetWidth;

    // recomeça: primeiro o "saindo"…
    pacSaindo.style.opacity = '1';
    pacSaindo.classList.add('animate');

    // …e depois de 4s entra o "fugindo"
    setTimeout(() => {
      pacFugindo.style.opacity = '1';
      pacFugindo.classList.add('animate');
    }, 4000);
  }

  // Dispara só quando a seção volta a ficar visível (borda de entrada)
  let wasVisible = false;
  const obs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const nowVisible = e.isIntersecting;
      if (nowVisible && !wasVisible) {
        restartPacman();
      }
      wasVisible = nowVisible;
    }
  }, {
    threshold: 0.45,
    rootMargin: '0px 0px -10% 0px'
  });

  obs.observe(sec);
})();
