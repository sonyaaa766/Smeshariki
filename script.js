/* =========================================================
   Смешарики • Плато — интерактив
   ========================================================= */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Звёздное небо ---------- */
  const starsCanvas = document.getElementById('stars');
  if (starsCanvas && !reduceMotion) {
    const ctx = starsCanvas.getContext('2d');
    let W, H, stars = [];

    function resize() {
      W = starsCanvas.width = window.innerWidth;
      H = starsCanvas.height = window.innerHeight;
      stars = Array.from({ length: 90 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.5 + 0.5,
        a: Math.random() * 0.7 + 0.2,
        s: Math.random() * 0.02 + 0.005
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        s.a += s.s;
        const alpha = 0.2 + Math.abs(Math.sin(s.a)) * 0.6;
        ctx.fillStyle = `rgba(139, 92, 246, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
  }

  /* ---------- 2. Шапка при скролле ---------- */
  const header = document.querySelector('.header');
  const onScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 30);
    toTop?.classList.toggle('is-visible', window.scrollY > 500);
  };

  /* ---------- 3. Reveal-анимация ---------- */
  const revealables = document.querySelectorAll(
    '.hero__content, .hero__scene, .section__head, .card, .hero-card, ' +
    '.timeline__item, .gallery__item, .fact, .video, .quiz'
  );

  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealables.forEach(el => el.classList.add('reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    revealables.forEach(el => observer.observe(el));
  }

  /* ---------- 4. Параллакс пятен за мышкой ---------- */
  const blobs = document.querySelectorAll('.bg-blobs span');
  if (!reduceMotion && blobs.length) {
    window.addEventListener('mousemove', e => {
      const mx = (e.clientX / window.innerWidth - 0.5) * 2;
      const my = (e.clientY / window.innerHeight - 0.5) * 2;
      blobs.forEach((b, i) => {
        const depth = (i + 1) * 10;
        b.style.transform = `translate3d(${mx * depth}px, ${my * depth}px, 0) scale(1.05)`;
      });
    });
  }

  /* ---------- 5. 3D-наклон hero-сцены ---------- */
  const scene = document.querySelector('.hero__scene');
  if (scene && !reduceMotion) {
    scene.addEventListener('mousemove', e => {
      const r = scene.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      scene.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg)`;
    });
    scene.addEventListener('mouseleave', () => { scene.style.transform = ''; });
  }

  /* ---------- 6. Искры за курсором ---------- */
  if (!reduceMotion) {
    let lastSparkle = 0;
    const palette = ['#FF3D9A', '#D946EF', '#8B5CF6', '#3B82F6', '#06B6D4', '#22C55E', '#FACC15'];
    window.addEventListener('mousemove', e => {
      const now = performance.now();
      if (now - lastSparkle < 40) return;
      lastSparkle = now;
      const s = document.createElement('div');
      s.className = 'sparkle';
      s.style.left = (e.clientX - 4) + 'px';
      s.style.top  = (e.clientY - 4) + 'px';
      s.style.background = palette[Math.floor(Math.random() * palette.length)];
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 800);
    });
  }

  /* ---------- 7. Hero-карточки — цвет из data-color ---------- */
  document.querySelectorAll('.hero-card').forEach(card => {
    const color = card.dataset.color;
    if (color) card.style.setProperty('--card-color', color);
  });

  /* ---------- 8. Анимированные счётчики фактов ---------- */
  const counters = document.querySelectorAll('.fact strong[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const counterObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const end = parseInt(el.dataset.count, 10);
        const dur = 1400;
        const t0 = performance.now();
        const step = now => {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.floor(eased * end));
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = String(end);
        };
        requestAnimationFrame(step);
        counterObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObs.observe(c));
  }

  /* ---------- 9. Лайтбокс для галереи ---------- */
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.innerHTML = `
    <button class="lightbox__close" aria-label="Закрыть">×</button>
    <div class="lightbox__body"></div>
  `;
  document.body.appendChild(lightbox);

  const lbBody  = lightbox.querySelector('.lightbox__body');
  const lbClose = lightbox.querySelector('.lightbox__close');

  function openLightbox(item) {
    const img     = item.querySelector('img');
    const svg     = item.querySelector('svg');
    const caption = item.querySelector('figcaption')?.textContent || '';
    lbBody.innerHTML = '';

    if (img) {
      const clone = document.createElement('img');
      clone.src = img.src;
      clone.alt = img.alt || '';
      lbBody.appendChild(clone);
    } else if (svg) {
      const clone = svg.cloneNode(true);
      clone.style.width = '100%';
      clone.style.height = 'auto';
      clone.style.maxHeight = '78vh';
      clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      lbBody.appendChild(clone);
    } else {
      const emoji = item.dataset.emoji || '🌟';
      const div = document.createElement('div');
      div.className = 'lightbox__fallback';
      div.textContent = emoji;
      lbBody.appendChild(div);
    }

    if (caption) {
      const cap = document.createElement('div');
      cap.textContent = caption;
      cap.style.cssText =
        'padding:16px;color:#fff;font-family:"Comfortaa",sans-serif;' +
        'font-weight:700;text-align:center;font-size:1.1rem;';
      lbBody.appendChild(cap);
    }

    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.gallery__item').forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
  });

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
  });

  /* ---------- 10. Видео-плеер ---------- */
  const video = document.querySelector('.video');
  if (video) {
    video.addEventListener('click', () => {
      alert('🎬 Видео скоро появится!\n\nЗдесь можно встроить YouTube-iframe или <video>.');
    });
  }

  /* ---------- 11. Кнопка «наверх» ---------- */
  const toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'Наверх');
  toTop.textContent = '↑';
  document.body.appendChild(toTop);

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  );

  /* ---------- 12. Ripple на кнопках ---------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - r.left - size / 2) + 'px';
      ripple.style.top  = (e.clientY - r.top  - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------- 13. Викторина ---------- */
  const quizData = [
    {
      q: 'Как зовут круглого кролика из Смешариков?',
      options: ['Крош', 'Ёжик', 'Копатыч', 'Пин'],
      answer: 0
    },
    {
      q: 'Кто из героев любит изобретать и чинить механизмы?',
      options: ['Бараш', 'Пин', 'Нюша', 'Совунья'],
      answer: 1
    },
    {
      q: 'Кто из героев — поэт и философ?',
      options: ['Крош', 'Копатыч', 'Бараш', 'Кар-Карыч'],
      answer: 2
    }
  ];

  const quizContent = document.getElementById('quizContent');
  const quizProgress = document.getElementById('quizProgress');
  let currentQ = 0;
  let correct = 0;

  function renderQuestion() {
    if (!quizContent) return;
    const q = quizData[currentQ];
    quizProgress.style.width = ((currentQ) / quizData.length * 100) + '%';

    quizContent.innerHTML = `
      <div class="quiz__question">${q.q}</div>
      <div class="quiz__options">
        ${q.options.map((opt, i) => `
          <button class="quiz__opt" data-i="${i}">
            <span class="quiz__opt-key">${String.fromCharCode(65 + i)}</span>
            <span>${opt}</span>
          </button>
        `).join('')}
      </div>
    `;

    quizContent.querySelectorAll('.quiz__opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.i, 10);
        const isRight = i === q.answer;
        btn.classList.add(isRight ? 'is-correct' : 'is-wrong');
        if (isRight) {
          correct++;
          spawnConfetti(btn, 12);
        }
        quizContent.querySelectorAll('.quiz__opt').forEach(b => b.disabled = true);
        setTimeout(() => {
          currentQ++;
          if (currentQ < quizData.length) renderQuestion();
          else renderDone();
        }, 900);
      });
    });
  }

  function renderDone() {
    quizProgress.style.width = '100%';
    const score = Math.round(correct / quizData.length * 100);
    let title, msg;
    if (score === 100) { title = '🌟 Идеально!'; msg = 'Вы — настоящий знаток Смешариков!'; }
    else if (score >= 50) { title = '👍 Неплохо!'; msg = `Правильных ответов: ${correct} из ${quizData.length}.`; }
    else { title = '😊 Попробуйте ещё!'; msg = `Правильных ответов: ${correct} из ${quizData.length}.`; }

    quizContent.innerHTML = `
      <div class="quiz__done">
        <h3>${title}</h3>
        <p>${msg}</p>
        <button class="btn btn--primary" id="quizRestart">Пройти ещё раз</button>
      </div>
    `;

    document.getElementById('quizRestart')?.addEventListener('click', () => {
      currentQ = 0;
      correct = 0;
      quizProgress.style.width = '0%';
      renderQuestion();
    });

    if (score === 100) {
      for (let i = 0; i < 6; i++) setTimeout(() => spawnConfetti(quizContent, 30), i * 150);
    }
  }

  if (quizContent) renderQuestion();

  /* ---------- 14. Конфетти ---------- */
  function spawnConfetti(anchor, count = 20) {
    if (reduceMotion) return;
    const rect = anchor.getBoundingClientRect();
    const colors = ['#FF3D9A', '#D946EF', '#8B5CF6', '#3B82F6', '#06B6D4', '#22C55E', '#FACC15', '#FB923C'];
    for (let i = 0; i < count; i++) {
      const c = document.createElement('div');
      c.style.cssText = `
        position: fixed;
        left: ${rect.left + rect.width / 2}px;
        top: ${rect.top + rect.height / 2}px;
        width: 8px; height: 8px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        pointer-events: none;
        z-index: 9999;
        transform: translate(0, 0);
        transition: transform 1.1s cubic-bezier(.2,.8,.4,1), opacity 1.1s ease-out;
      `;
      document.body.appendChild(c);
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 160;
      requestAnimationFrame(() => {
        c.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 120}px) rotate(${Math.random() * 720}deg)`;
        c.style.opacity = '0';
      });
      setTimeout(() => c.remove(), 1200);
    }
  }

})()