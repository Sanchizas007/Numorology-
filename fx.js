/* NUMEN · визуальные эффекты: фон, ритуал расчёта, счётчики, подсветка карточек. Всё отключается при prefers-reduced-motion. */
window.NumenFX = (() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ───── Фоновое небо: пыль, мерцание, редкие кометы ───── */
  function ambient() {
    const c = document.getElementById('bg');
    if (!c) return;
    const g = c.getContext('2d');
    let w = 0, h = 0, ox = 0, oy = 0, tx = 0, ty = 0, comet = null, nextComet = performance.now() + 5000;
    const stars = Array.from({ length: 110 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: rnd(.15, 1), p: rnd(0, 6.28), warm: i % 6 === 0 }));
    const resize = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      if (reduced) draw(0);
    };
    function draw(t) {
      g.clearRect(0, 0, w, h);
      ox += (tx - ox) * .04; oy += (ty - oy) * .04;
      for (const s of stars) {
        if (!reduced) { s.y -= .00002 * s.z * 16; if (s.y < -.02) s.y = 1.02; }
        const x = ((s.x * w + ox * s.z * 26) % w + w) % w, y = s.y * h + oy * s.z * 18;
        g.globalAlpha = (.25 + .55 * (Math.sin(t / 900 + s.p) + 1) / 2) * s.z;
        g.fillStyle = s.warm ? '#e6b98a' : '#d6e2cc';
        g.beginPath(); g.arc(x, y, .4 + s.z * 1.05, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
      if (!reduced) {
        if (!comet && t > nextComet) {
          const x = rnd(w * .35, w * 1.05), y = rnd(-20, h * .25);
          comet = { x, y, vx: rnd(-9, -6), vy: rnd(3.5, 5.5), life: 0 };
        }
        if (comet) {
          const k = comet; k.x += k.vx; k.y += k.vy; k.life++;
          const grad = g.createLinearGradient(k.x, k.y, k.x - k.vx * 14, k.y - k.vy * 14);
          grad.addColorStop(0, 'rgba(219,249,135,.9)'); grad.addColorStop(1, 'rgba(219,249,135,0)');
          g.strokeStyle = grad; g.lineWidth = 1.4; g.beginPath(); g.moveTo(k.x, k.y); g.lineTo(k.x - k.vx * 14, k.y - k.vy * 14); g.stroke();
          if (k.x < -80 || k.y > h + 80 || k.life > 160) { comet = null; nextComet = t + rnd(7000, 14000); }
        }
      }
    }
    const loop = t => { if (!document.hidden) draw(t); requestAnimationFrame(loop); };
    resize(); addEventListener('resize', resize);
    if (!reduced) {
      addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
      requestAnimationFrame(loop);
    }
  }

  /* ───── Числа: «барабан» для 1–33 и счётчик для больших ───── */
  function roll(el, final, dur = 780) {
    final = String(final);
    if (reduced || !el) { if (el) { el.textContent = final; el.classList.add('landed'); } return; }
    const t0 = performance.now(); let last = 0;
    el.classList.add('rolling');
    (function f(t) {
      if (!el.isConnected) return;
      if (t - t0 >= dur) { el.textContent = final; el.classList.remove('rolling'); el.classList.add('landed'); return; }
      if (t - last > 55) { last = t; el.textContent = final.length > 1 ? String(Math.floor(rnd(10, 40))) : String(Math.floor(rnd(1, 10))); }
      requestAnimationFrame(f);
    })(t0);
  }
  function countUp(el, to, dur = 1100, suffix = '') {
    if (reduced || !el) { if (el) el.textContent = to + suffix; return; }
    const t0 = performance.now();
    (function f(t) {
      if (!el.isConnected) return;
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e) + suffix;
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  // Запускает все [data-roll] и [data-count] внутри root
  function play(root = document) {
    root.querySelectorAll('[data-roll]').forEach((el, i) => setTimeout(() => roll(el, el.dataset.roll), reduced ? 0 : 120 + i * 90));
    root.querySelectorAll('[data-count]').forEach(el => countUp(el, +el.dataset.count, 1100, el.dataset.suffix || ''));
  }

  function scramble(el) {
    if (reduced || !el) return;
    const final = el.textContent, glyphs = '0123456789ΣΔ∴·'; let f = 0; const total = 22;
    const id = setInterval(() => {
      f++;
      el.textContent = [...final].map((ch, i) => (ch === ' ' || i < (f / total) * final.length * 1.15 ? ch : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
      if (f >= total || !el.isConnected) { clearInterval(id); el.textContent = final; }
    }, 34);
  }

  const stagger = root => root.querySelectorAll('[data-stagger]').forEach(p => [...p.children].forEach((el, i) => el.style.setProperty('--i', Math.min(i, 24))));

  /* ───── Подсветка карточек, наклон, свечение курсора, параллакс героя ───── */
  function pointerFX() {
    if (coarse) return;
    const glow = document.createElement('div'); glow.className = 'cursor-glow'; document.body.appendChild(glow);
    let gx = 0, gy = 0, ticking = false;
    const tilt = el => el.matches('.metric,.atlas-card,.matrixcell,.yearbox,.statline');
    document.addEventListener('pointermove', e => {
      gx = e.clientX; gy = e.clientY;
      if (!ticking) { ticking = true; requestAnimationFrame(() => { glow.style.transform = `translate(${gx}px,${gy}px)`; ticking = false; }); }
      const card = e.target.closest?.('.card,.matrixcell,.statline,.yearbox,.calday');
      if (card) {
        const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
        if (!reduced && tilt(card)) { card.style.setProperty('--rx', ((y / r.height - .5) * -7).toFixed(2) + 'deg'); card.style.setProperty('--ry', ((x / r.width - .5) * 9).toFixed(2) + 'deg'); }
      }
      const hero = e.target.closest?.('.hero');
      if (hero && !reduced) { const r = hero.getBoundingClientRect(); hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const card = e.target.closest?.('.card,.matrixcell,.statline,.yearbox');
      if (card && !card.contains(e.relatedTarget)) { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); }
    });
  }

  /* ───── Ритуал расчёта: гиперпрыжок + реальные шаги формул ─────
     steps: [строки формул], final: {n, label}; возвращает Promise, который завершается по окончании или по пропуску. */
  function ritual(steps, final, labels = {}) {
    if (reduced) return Promise.resolve();
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'ritual';
      el.innerHTML = '<canvas></canvas><div class="ritual-core"><div class="ritual-kicker">' + (labels.kicker || '') + '</div><div class="ritual-number" id="ritualNumber">·</div><div class="ritual-label" id="ritualLabel"></div><div class="ritual-log" id="ritualLog" aria-live="polite"></div></div><button class="ritual-skip" type="button">' + (labels.skip || '') + '</button>';
      document.body.appendChild(el);
      document.body.classList.add('noscroll');
      const c = el.querySelector('canvas'), g = c.getContext('2d'), num = el.querySelector('#ritualNumber'), log = el.querySelector('#ritualLog'), label = el.querySelector('#ritualLabel');
      let w, h, speed = .0045, alive = true, done = false;
      const resize = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = c.width = innerWidth * d; h = c.height = innerHeight * d; g.setTransform(1, 0, 0, 1, 0, 0); };
      resize();
      const pts = Array.from({ length: 220 }, () => ({ a: rnd(0, 6.283), z: rnd(.05, 1), r: rnd(.05, 1) }));
      (function warp() {
        if (!alive) return;
        g.fillStyle = 'rgba(8,11,8,.30)'; g.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy);
        for (const p of pts) {
          const pz = p.z; p.z -= speed; if (p.z <= .01) { p.z = 1; p.a = rnd(0, 6.283); p.r = rnd(.05, 1); }
          const x0 = cx + Math.cos(p.a) * p.r * R / pz * .16, y0 = cy + Math.sin(p.a) * p.r * R / pz * .16;
          const x1 = cx + Math.cos(p.a) * p.r * R / p.z * .16, y1 = cy + Math.sin(p.a) * p.r * R / p.z * .16;
          g.strokeStyle = p.r > .7 ? 'rgba(226,170,120,.85)' : 'rgba(219,249,135,.8)'; g.lineWidth = Math.max(.6, (1 - p.z) * 2.2 * (w / 1400 + .4));
          g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        }
        requestAnimationFrame(warp);
      })();
      const finish = async () => {
        if (done) return; done = true;
        el.classList.add('out');
        await sleep(520);
        alive = false; el.remove(); document.body.classList.remove('noscroll');
        removeEventListener('keydown', onKey); resolve();
      };
      const onKey = e => { if (['Escape', 'Enter', ' '].includes(e.key)) finish(); };
      addEventListener('keydown', onKey);
      el.addEventListener('click', finish);
      (async () => {
        const flick = setInterval(() => { if (!done) num.textContent = String(Math.floor(rnd(1, 10))); }, 70);
        await sleep(350);
        for (const s of steps) {
          if (done) return;
          const line = document.createElement('div'); line.className = 'ritual-line'; log.appendChild(line);
          while (log.children.length > 6) log.firstChild.remove();
          for (let i = 1; i <= s.length; i++) { if (done) return; line.textContent = s.slice(0, i); await sleep(i % 3 ? 7 : 14); }
          await sleep(210);
        }
        if (done) return;
        speed = .03; await sleep(380);
        clearInterval(flick); num.textContent = final.n; num.classList.add('locked'); label.textContent = final.label;
        speed = .0035; el.classList.add('burst');
        await sleep(1050);
        finish();
      })();
    });
  }

  return { ambient, roll, countUp, play, scramble, stagger, pointerFX, ritual, reduced, sleep };
})();
