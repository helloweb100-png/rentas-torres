/* ==========================================================================
   RENTAS TORRES · script.js
   Un solo motor de scroll (onScroll → rAF → update). Sin librerías.
   ========================================================================== */
(() => {
  'use strict';

  /* ---- Constantes de contacto (único lugar donde viven los números) ---- */
  const WHATSAPP_NUMBER = '526645687973';
  const TEL_PRINCIPAL = '+526633218800';

  if (window.__rtT) clearTimeout(window.__rtT);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const safe = fn => { try { fn(); } catch (e) { console.warn(e); } };

  let vw = root.clientWidth, vh = innerHeight;
  const measure = () => { vw = root.clientWidth; vh = innerHeight; };

  /* ---- WhatsApp ---- */
  const waLink = texto => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;

  safe(() => {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(a => {
      a.href = waLink(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    $$('a[data-tel]').forEach(a => { a.href = 'tel:' + TEL_PRINCIPAL; });
  });

  /* ---- Pines solo si no hay movimiento reducido ---- */
  const pinOn = !reduce;
  if (pinOn) root.classList.add('pin');

  /* ==========================================================================
     CARGADOR
     ========================================================================== */
  let started = false;
  function startPage() {
    if (started) return;
    started = true;
    root.classList.remove('is-loading');
    root.classList.add('go');
    heroGo();
  }

  safe(function loader() {
    const L = $('#loader');
    if (!L) { startPage(); return; }
    root.classList.add('is-loading');
    const num = $('#ld-n'), lab = $('#ld-l'), bar = $('#ld-bar');
    const dur = reduce ? 150 : 1200;
    const t0 = performance.now();
    let done = false;
    const exit = () => {
      if (done) return;
      done = true;
      clearTimeout(hard);
      L.classList.add('out');
      setTimeout(startPage, reduce ? 0 : 380);
      setTimeout(() => { L.remove(); root.classList.remove('is-loading'); }, reduce ? 200 : 900);
    };
    const hard = setTimeout(exit, 1900);
    const step = now => {
      const k = clamp((now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      num.textContent = pad(Math.round(e * 100), 3);
      bar.style.transform = `scaleX(${e})`;
      if (k < 1) requestAnimationFrame(step);
      else { lab.textContent = 'LISTO PARA TRABAJAR'; setTimeout(exit, reduce ? 20 : 90); }
    };
    requestAnimationFrame(step);
  });

  function heroGo() { /* la entrada del héroe es CSS bajo html.go */ }

  /* ==========================================================================
     INYECCIONES (camión SVG, engrane 3D, dots)
     ========================================================================== */
  const TRUCK = `<svg class="tk" viewBox="0 0 120 64" aria-hidden="true" focusable="false">
    <polygon points="4,8 74,8 74,44 4,44" fill="#FFB81C"/>
    <polygon points="4,8 74,8 74,14 4,14" fill="#E39B00"/>
    <polygon points="76,22 98,22 112,36 112,48 76,48" fill="#EA6A1F"/>
    <polygon points="81,26 96,26 106,36 81,36" fill="#1F2124"/>
    <rect x="2" y="44" width="112" height="6" rx="2" fill="#1F2124"/>
    <circle cx="110" cy="42" r="2.2" fill="#FFB81C"/>
    <g class="wh"><circle cx="24" cy="52" r="9" fill="#1F2124"/><circle cx="24" cy="52" r="3.4" fill="#E7E4DF"/><path d="M24 44v16M16 52h16" stroke="#E7E4DF" stroke-width="1.6"/></g>
    <g class="wh"><circle cx="54" cy="52" r="9" fill="#1F2124"/><circle cx="54" cy="52" r="3.4" fill="#E7E4DF"/><path d="M54 44v16M46 52h16" stroke="#E7E4DF" stroke-width="1.6"/></g>
    <g class="wh"><circle cx="95" cy="52" r="9" fill="#1F2124"/><circle cx="95" cy="52" r="3.4" fill="#E7E4DF"/><path d="M95 44v16M87 52h16" stroke="#E7E4DF" stroke-width="1.6"/></g>
  </svg>`;
  safe(() => $$('[data-truck]').forEach(el => { el.innerHTML = TRUCK; }));

  safe(() => {
    const g = $('#gear3d');
    if (!g) return;
    const n = 16;
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '-10 -10 220 220');
      s.setAttribute('aria-hidden', 'true');
      const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      u.setAttribute('href', '#gear');
      s.appendChild(u);
      const a = i === n - 1 ? 1 : .12 + (i / n) * .5;
      s.style.color = i === n - 1 ? '#FFB81C' : `rgba(234,106,31,${a.toFixed(2)})`;
      s.style.transform = `translateZ(${i * 4}px)`;
      g.appendChild(s);
    }
  });

  /* ==========================================================================
     REVELADO GENÉRICO (IntersectionObserver + respaldo por geometría)
     ========================================================================== */
  let pending = [];
  const reveal = el => { el.classList.add('in'); };
  safe(() => {
    pending = $$('[data-rv]');
    $$('.gi img').forEach(im => { im.loading = 'eager'; });
    $$('.gi').forEach((g, i) => {
      g.style.setProperty('--d', ((i % 4) * 0.09).toFixed(2) + 's');
      pending.push(g);
    });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
      pending.forEach(el => io.observe(el));
    }
  });
  function revealVisible() {
    if (!pending.length) return;
    pending = pending.filter(el => {
      if (el.classList.contains('in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0) { reveal(el); return false; }
      return true;
    });
  }
  setTimeout(revealVisible, 2000);
  setTimeout(() => {
    revealVisible();
    // a los 4 s: cualquier cosa que siga oculta y esté en pantalla
    $$('[data-rv]:not(.in),.gi:not(.in)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) reveal(el);
    });
  }, 4000);

  /* ==========================================================================
     ELEMENTOS DEL MOTOR DE SCROLL
     ========================================================================== */
  const hdr = $('#hdr'), prog = $('#prog'), odo = $('#odo');

  // Manifiesto
  const M = { sec: $('#nosotros'), words: [], wm: $('.wm'), stats: $('#stats') };
  function splitWords(el, cls) {
    const out = [];
    const nodes = Array.from(el.childNodes);
    el.textContent = '';
    nodes.forEach(n => {
      const acc = n.nodeType === 1;
      n.textContent.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { el.append(' '); return; }
        const s = document.createElement('span');
        s.className = cls + (acc ? ' acc' : '');
        s.textContent = tok;
        el.append(s);
        out.push(s);
      });
    });
    return out;
  }
  safe(() => {
    const t = $('#mani-t');
    if (t) M.words = splitWords(t, 'mw');
    // conteo de cifras
    const c = $('[data-count]');
    if (c) c.textContent = '0';
  });

  // Flota
  const F = { sec: $('#flota'), track: $('#f-track'), cards: $$('.fc-ph img'), fill: $('#f-fill'), cnt: $('#f-cnt'), dots: $('#f-dots'), pin: false };
  safe(() => {
    if (!F.track) return;
    const n = $$('.fc:not(.fc-end)', F.track).length;
    for (let i = 0; i < n; i++) F.dots.appendChild(document.createElement('i'));
    F.dots.firstChild && F.dots.firstChild.classList.add('on');
    F.track.addEventListener('scroll', () => {
      if (F.pin) return;
      const c = $('.fc', F.track);
      const w = c.getBoundingClientRect().width + 16;
      const idx = clamp(Math.round(F.track.scrollLeft / w), 0, n - 1);
      Array.from(F.dots.children).forEach((d, i) => d.classList.toggle('on', i === idx));
    }, { passive: true });
  });
  function layoutFlota() {
    if (!F.sec || !F.track) return;
    const want = pinOn && vw >= 1024;
    F.pin = want;
    F.sec.classList.toggle('is-pin', want);
    F.track.style.transform = '';
    if (want) {
      const dist = F.track.scrollWidth - vw;
      F.sec.style.setProperty('--pin-h', Math.max(vh, dist + vh) + 'px');
      F.dist = dist;
    } else {
      F.sec.style.removeProperty('--pin-h');
    }
  }
  function flota() {
    if (!F.pin) return;
    const r = F.sec.getBoundingClientRect();
    if (r.bottom < -120 || r.top > vh + 120) return;
    const range = F.sec.offsetHeight - vh;
    const p = clamp(range > 0 ? -r.top / range : 0);
    F.track.style.transform = `translate3d(${(-p * F.dist).toFixed(1)}px,0,0)`;
    F.cards.forEach(img => {
      const b = img.parentElement.getBoundingClientRect();
      const cx = b.left + b.width / 2;
      img.style.setProperty('--px', (clamp((cx - vw / 2) / vw, -1, 1) * -40).toFixed(1) + 'px');
    });
    F.fill.style.transform = `scaleX(${p.toFixed(4)})`;
    F.cnt.textContent = `${pad(Math.round(p * 5) + 1)} / 06`;
  }

  // Servicios
  const V = { rows: $$('.srv-row'), imgs: $$('.srv-img'), cnt: $('#srv-count'), cur: 0, sec: $('#servicios') };
  function setSrv(i) {
    V.cur = i;
    V.rows.forEach((r, k) => r.classList.toggle('on', k === i));
    V.imgs.forEach((m, k) => m.classList.toggle('on', k === i));
    if (V.cnt) V.cnt.textContent = `${pad(i + 1)} / ${pad(V.rows.length)}`;
  }
  function servicios() {
    if (!V.rows.length) return;
    const sr = V.sec.getBoundingClientRect();
    if (sr.bottom < 0 || sr.top > vh) return;
    const target = vw < 1024 ? vh * .68 : vh * .5;
    let best = 0, bd = 1e9;
    V.rows.forEach((r, i) => {
      const b = r.getBoundingClientRect();
      const d = Math.abs(b.top + b.height / 2 - target);
      if (d < bd) { bd = d; best = i; }
    });
    if (best !== V.cur) setSrv(best);
  }

  // Zoom
  const Z = { sec: $('#obras'), frame: $('#zoom-frame'), txt: $('#zoom-txt'), labels: $$('.zl') };
  safe(() => {
    if (!Z.txt) return;
    const h2 = $('h2', Z.txt);
    const words = splitWords(h2, 'zw');
    words.forEach((w, i) => w.style.setProperty('--i', i + 2));
    $$('.zw', Z.txt).forEach(el => { if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', 0); });
    const btn = $('.btn.zw', Z.txt); if (btn) btn.style.setProperty('--i', words.length + 4);
  });
  function zoom() {
    if (!pinOn || !Z.sec) return;
    const r = Z.sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = clamp(-r.top / (r.height - vh));
    const e = ease(clamp(p / .7));
    const mob = vw < 768;
    const w0 = vw * (mob ? .78 : .62), h0 = vh * (mob ? .5 : .46);
    const st = Z.frame.style;
    st.setProperty('--w', lerp(w0, vw, e).toFixed(1) + 'px');
    st.setProperty('--h', lerp(h0, vh, e).toFixed(1) + 'px');
    st.setProperty('--r', lerp(28, 0, e).toFixed(1) + 'px');
    st.setProperty('--s', lerp(1.25, 1, e).toFixed(3));
    st.setProperty('--veil', lerp(.35, .55, e).toFixed(3));
    Z.labels.forEach(l => l.style.setProperty('--lo', clamp(1 - e * 1.8).toFixed(2)));
    Z.frame.classList.toggle('full', e > .98);
    Z.txt.classList.toggle('on', p > .6);
  }

  // Proceso
  const P = { wrap: $('#proc-wrap'), steps: $$('.step') };
  function proceso() {
    if (!P.wrap) return;
    const r = P.wrap.getBoundingClientRect();
    if (r.bottom < -120 || r.top > vh + 120) return;
    const ty = vh * .55;
    const p = clamp((ty - r.top) / r.height);
    P.wrap.style.setProperty('--p', p.toFixed(4));
    P.steps.forEach(s => {
      const b = s.getBoundingClientRect();
      s.classList.toggle('on', b.top + 40 <= ty);
    });
  }

  // Galería: parallax por columna
  const G = { items: $$('.gi'), sec: $('#galeria') };
  function galeria() {
    if (!G.sec || reduce) return;
    const sr = G.sec.getBoundingClientRect();
    if (sr.bottom < -50 || sr.top > vh + 50) return;
    G.items.forEach((g, i) => {
      const b = g.getBoundingClientRect();
      if (b.bottom < -40 || b.top > vh + 40) return;
      const c = (b.top + b.height / 2 - vh / 2) / vh;
      g.style.setProperty('--py', (c * 18 * (i % 2 ? 1 : -1)).toFixed(1) + 'px');
    });
  }

  // Manifiesto
  let mDone = false;
  function manifiesto() {
    if (!pinOn || !M.sec || !M.words.length) return;
    const r = M.sec.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = clamp(-r.top / (r.height - vh));
    const q = clamp(p / .72);
    const n = M.words.length;
    M.words.forEach((w, i) => {
      const o = clamp(q * (n + 3) - i, 0, 1);
      w.style.opacity = (.16 + .84 * o).toFixed(3);
      w.classList.toggle('lit', o >= 1);
    });
    if (M.wm) M.wm.style.setProperty('--wx', ((.5 - p) * 40).toFixed(1) + 'vw');
    const show = p > .85;
    M.stats.classList.toggle('show', show);
    if (show && !mDone) { mDone = true; countUp(); }
  }
  function countUp() {
    const c = $('[data-count]');
    if (!c) return;
    const to = +c.dataset.count, t0 = performance.now();
    const f = now => { const k = clamp((now - t0) / 900); c.textContent = Math.round(to * k); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  safe(() => { // sin pin, el conteo se hace al ver la fila
    if (pinOn) return;
    const c = $('[data-count]');
    if (c) { c.textContent = c.dataset.count; }
  });

  /* ==========================================================================
     MOTOR: onScroll → rAF → update
     ========================================================================== */
  let ticking = false, lastY = scrollY, fmV = 0, lastFY = scrollY;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  function update() {
    ticking = false;
    const y = scrollY;
    const max = root.scrollHeight - vh;
    const p = max > 0 ? clamp(y / max) : 0;
    if (prog) prog.style.transform = `scaleX(${p.toFixed(4)})`;
    if (odo) { const m = Math.round(p * 2400); odo.textContent = `EST. ${Math.floor(m / 1000)}+${pad(m % 1000, 3)}`; }

    if (hdr) {
      const dy = y - lastY;
      hdr.classList.toggle('solid', y > 40);
      if (!root.classList.contains('menu-open')) {
        if (y > 220 && dy > 4) hdr.classList.add('hide');
        else if (dy < -4 || y < 220) hdr.classList.remove('hide');
      }
    }
    fmV += Math.abs(y - lastFY); lastFY = y;
    lastY = y;

    manifiesto(); flota(); servicios(); zoom(); proceso(); galeria();
    revealVisible();
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); layoutFlota(); onScroll(); });
  addEventListener('load', () => { measure(); layoutFlota(); update(); });

  safe(() => { measure(); layoutFlota(); update(); });

  /* ==========================================================================
     HÉROE: topografía animada + partículas + tilt del escenario + baraja
     ========================================================================== */
  safe(function hero() {
    const c = $('#topo'); if (!c) return;
    const hero = c.parentElement;
    const ctx = c.getContext('2d');
    const stage = $('#stage');
    const coarse = !fine || vw < 768;
    let W = 0, H = 0, dpr = 1, t = 0, visible = true, last = performance.now();
    let mx = .5, my = .5, tmx = .5, tmy = .5;
    let parts = [];
    const LINES = 26;

    function size() {
      const r = c.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = coarse ? 32 : 70;
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 1 + Math.random() * 2, a: .15 + Math.random() * .45,
        vx: 6 + Math.random() * 16, vy: -(5 + Math.random() * 14),
        ph: Math.random() * 6.28,
        col: ['255,184,28', '234,106,31', '255,255,255'][Math.floor(Math.random() * 3)]
      }));
    }
    function draw(dt) {
      t += dt;
      ctx.clearRect(0, 0, W, H);
      const A = [H * .028, H * .016, H * .008], Fq = [.004, .011, .023], Sp = [.5, .8, -1.1];
      const ph = (mx - .5) * 2;
      for (let i = 0; i < LINES; i++) {
        const k = i / (LINES - 1);
        const base = H * (.3 + .7 * k);
        const master = i % 5 === 0;
        ctx.beginPath();
        for (let x = 0; x <= W + 12; x += 12) {
          let y = base;
          for (let j = 0; j < 3; j++) y += A[j] * Math.sin(x * Fq[j] + t * Sp[j] + i * .35 + ph * (j + 1) * .6);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        if (master) { ctx.strokeStyle = 'rgba(255,184,28,.3)'; ctx.lineWidth = 1.8; }
        else { ctx.strokeStyle = `rgba(234,106,31,${(.06 + .39 * k).toFixed(3)})`; ctx.lineWidth = 1; }
        ctx.stroke();
      }
      parts.forEach(p => {
        p.x += (p.vx + Math.sin(t * 1.3 + p.ph) * 8) * dt;
        p.y += p.vy * dt;
        if (p.x > W + 10 || p.y < -10) { p.x = Math.random() * W * .8 - 10; p.y = H + 10; }
        ctx.fillStyle = `rgba(${p.col},${p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      });
    }

    // baraja
    const cards = $$('.dk');
    let shift = 0;
    function rotateDeck() {
      shift = (shift + 1) % 3;
      cards.forEach((k, i) => k.style.setProperty('--p', String((i + shift * 2) % 3)));
    }
    // p_i = (i + 2*shift) % 3  → el frontal (p0) pasa a p2, los demás avanzan
    let deckT = 0;

    function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (visible && !document.hidden) {
        draw(dt);
        // tilt
        if (stage) {
          let tx = tmx, ty = tmy;
          if (!fine) { tx = .5 + Math.sin(now / 2400) * .35; ty = .5 + Math.cos(now / 3100) * .25; }
          mx += (tx - mx) * .06; my += (ty - my) * .06;
          stage.style.setProperty('--ry', ((mx - .5) * 16).toFixed(2) + 'deg');
          stage.style.setProperty('--rx', ((.5 - my) * 12).toFixed(2) + 'deg');
        }
        deckT += dt;
        if (deckT > 4.2) { deckT = 0; rotateDeck(); }
      }
      requestAnimationFrame(loop);
    }

    size();
    addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      tmx = clamp((e.clientX - r.left) / r.width); tmy = clamp((e.clientY - r.top) / r.height);
    });
    if (reduce) { draw(0); return; }
    requestAnimationFrame(loop);
  });

  /* ==========================================================================
     MENÚ MÓVIL
     ========================================================================== */
  safe(() => {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    const links = $$('a', m);
    const set = open => {
      root.classList.toggle('menu-open', open);
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      m.setAttribute('aria-hidden', String(!open));
      links.forEach(a => a.tabIndex = open ? 0 : -1);
      if (open) hdr.classList.remove('hide');
    };
    b.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    links.forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) set(false); });
    addEventListener('resize', () => { if (vw >= 1024) set(false); });
  });

  /* ==========================================================================
     CURSOR PERSONALIZADO + BOTONES MAGNÉTICOS
     ========================================================================== */
  safe(() => {
    if (!fine) return;
    const c = $('.cur'), lab = $('.cur-l');
    let x = 0, y = 0, tx = 0, ty = 0, shown = false;
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; x = tx; y = ty; root.classList.add('has-cur'); requestAnimationFrame(tick); }
      const t = e.target.closest && e.target.closest('[data-cursor]');
      if (t) { c.classList.add('big'); lab.textContent = t.dataset.cursor; } else c.classList.remove('big');
    }, { passive: true });
    function tick() {
      x += (tx - x) * .2; y += (ty - y) * .2;
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      requestAnimationFrame(tick);
    }
    $$('.btn-p').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * .22, dy = (e.clientY - (r.top + r.height / 2)) * .3;
        b.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  });

  /* ==========================================================================
     BENTO: foco de luz que sigue al puntero + contador de m³
     ========================================================================== */
  safe(() => {
    $$('.bt').forEach(t => t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
    const m3 = $('#m3'); if (!m3 || reduce) { if (m3) m3.textContent = '12'; return; }
    let n = 0;
    setInterval(() => { if (document.hidden) return; n = (n + 1) % 13; m3.textContent = n; }, 330);
  });

  /* ==========================================================================
     LIGHTBOX
     ========================================================================== */
  safe(() => {
    const dlg = $('#lb'); if (!dlg) return;
    const img = $('#lb-img'), cnt = $('#lb-c');
    const items = $$('.gi');
    let idx = 0, lastFocus = null;
    const pre = i => { const im = new Image(); im.src = $('img', items[(i + items.length) % items.length]).src; };
    function show(i) {
      idx = (i + items.length) % items.length;
      const src = $('img', items[idx]);
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      cnt.textContent = `${pad(idx + 1)} / ${pad(items.length)}`;
      pre(idx + 1); pre(idx - 1);
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      document.body.classList.add('lb-open');
    }
    function close() {
      if (typeof dlg.close === 'function' && dlg.open) dlg.close(); else dlg.removeAttribute('open');
      document.body.classList.remove('lb-open');
      if (lastFocus) lastFocus.focus();
    }
    items.forEach((g, i) => g.addEventListener('click', () => open(i)));
    $('#lb-x').addEventListener('click', close);
    $('#lb-p').addEventListener('click', () => show(idx - 1));
    $('#lb-n').addEventListener('click', () => show(idx + 1));
    dlg.addEventListener('close', () => document.body.classList.remove('lb-open'));
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let sx = 0;
    dlg.addEventListener('pointerdown', e => { sx = e.clientX; });
    dlg.addEventListener('pointerup', e => {
      const d = e.clientX - sx;
      if (Math.abs(d) > 60) show(idx + (d < 0 ? 1 : -1));
    });
  });

  /* ==========================================================================
     COTIZADOR → WHATSAPP (+ ticket en vivo con efecto de máquina de escribir)
     ========================================================================== */
  safe(() => {
    const form = $('#form'); if (!form) return;
    const fields = {
      fecha: $('#t-fecha'), cli: $('#t-cli'), srv: $('#t-srv'), ciu: $('#t-ciu'), cuando: $('#t-cuando')
    };
    function typeTo(el, txt) {
      if (el._t === txt) return;
      el._t = txt;
      clearInterval(el._i);
      if (reduce || !txt || txt === '—') { el.textContent = txt || '—'; return; }
      let i = 0;
      el._i = setInterval(() => {
        i += 2;
        el.textContent = txt.slice(0, i);
        if (i >= txt.length) clearInterval(el._i);
      }, 18);
    }
    const data = () => {
      const fd = new FormData(form);
      return {
        nombre: (fd.get('nombre') || '').toString().trim(),
        srv: fd.getAll('srv'),
        ciudad: fd.get('ciudad') || '',
        cuando: fd.get('cuando') || '',
        det: (fd.get('detalles') || '').toString().trim()
      };
    };
    function refresh() {
      const d = data();
      typeTo(fields.cli, d.nombre || '—');
      typeTo(fields.srv, d.srv.length ? d.srv.join(', ') : '—');
      typeTo(fields.ciu, d.ciudad || '—');
      typeTo(fields.cuando, d.cuando || '—');
    }
    fields.fecha.textContent = new Date().toLocaleDateString('es-MX');
    form.addEventListener('input', refresh);
    form.addEventListener('change', refresh);

    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = data();
      const en = $('#e-nombre'), es = $('#e-srv');
      en.textContent = ''; es.textContent = '';
      let ok = true;
      if (!d.nombre) { en.textContent = 'Dinos cómo te llamas para armar tu orden.'; ok = false; }
      if (!d.srv.length) { es.textContent = 'Elige al menos un servicio o máquina.'; ok = false; }
      if (!ok) { (!d.nombre ? $('#f-nombre') : $('.chip2 input')).focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      let msg = `Hola, soy ${d.nombre}. Necesito: ${d.srv.join(', ')}.`;
      if (d.ciudad) msg += ` Ciudad: ${d.ciudad}.`;
      if (d.cuando) msg += ` Para: ${d.cuando}.`;
      if (d.det) msg += ` Detalles: ${d.det}.`;
      const url = waLink(msg);
      const w = window.open(url, '_blank', 'noopener');
      const fb = $('#wa-fb'), fa = $('#wa-fb-a');
      fa.href = url;
      if (!w) fb.hidden = false;
      else setTimeout(() => { fb.hidden = false; }, 2500);
      const st = $('#stamp');
      st.classList.remove('drop'); void st.offsetWidth; st.classList.add('drop');
    });
  });

  /* ==========================================================================
     PREGUNTAS: apertura suave
     ========================================================================== */
  safe(() => {
    const all = $$('.faq-r details');
    all.forEach(d => {
      const s = $('summary', d), a = $('.faq-a', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (d.open && d.classList.contains('is-open')) {
          d.classList.remove('is-open');
          const end = () => { d.removeAttribute('open'); a.removeEventListener('transitionend', end); };
          a.addEventListener('transitionend', end);
          setTimeout(end, 600);
        } else {
          all.forEach(o => { if (o !== d && o.open) { o.classList.remove('is-open'); setTimeout(() => o.removeAttribute('open'), 480); } });
          d.setAttribute('open', '');
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
        }
      });
    });
  });

  /* ==========================================================================
     FOOTER: marquesina cuya velocidad se suma al scroll
     ========================================================================== */
  safe(() => {
    const t = $('#fm-t'); if (!t || reduce) return;
    root.classList.add('js-fm');
    let x = 0, vis = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0 }).observe(t.parentElement);
    else vis = true;
    const loop = () => {
      if (vis && !document.hidden) {
        const half = t.scrollWidth / 2;
        x -= .6 + Math.min(fmV, 120) * .08;
        fmV *= .9;
        if (half && x <= -half) x += half;
        t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      } else fmV = 0;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  /* ==========================================================================
     WHATSAPP FLOTANTE + VOLVER ARRIBA
     ========================================================================== */
  safe(() => {
    const tip = $('#wa-tip');
    if (tip && WHATSAPP_NUMBER) {
      setTimeout(() => { tip.classList.add('show'); setTimeout(() => tip.classList.remove('show'), 5000); }, 6000);
    }
    const top = $('#to-top');
    if (top) top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  });
})();
