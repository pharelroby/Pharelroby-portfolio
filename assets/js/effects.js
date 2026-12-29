/* Pharel Fofe — Portfolio · effets visuels
   Tech Text, texte qui change, fonds animés, rideau, grilles interactives.
   Vanilla JS, aucune dépendance. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const SVG = 'http://www.w3.org/2000/svg';

  /* ═════════════ TECH TEXT ═════════════
     Sous le curseur, la lettre devient un contour en pointillés,
     encadrée d'un repère de sélection qui glisse de lettre en lettre.
     Les lettres se déplacent à la souris et reviennent avec un ressort ;
     un clic les fait sauter. Intro « type » à l'apparition. */
  function techText(root) {
    // 1. Découpage en mots puis en lettres (les éléments comme <em> sont conservés)
    const letters = [];
    const split = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.ELEMENT_NODE) { split(child); return; }
        if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const word = document.createElement('span');
          word.className = 'tt-word';
          word.setAttribute('aria-hidden', 'true');
          [...part].forEach((ch) => {
            const l = document.createElement('span');
            l.className = 'tt-l';
            l.textContent = ch;
            word.append(l);
            letters.push(l);
          });
          frag.append(word);
        });
        child.replaceWith(frag);
      });
    };
    split(root);
    if (!letters.length) return;

    // 2. Calque d'annotation : contour SVG, cadre, étiquette, points
    const layer = document.createElement('span');
    layer.className = 'tt-layer';
    layer.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS(SVG, 'svg');
    const outline = document.createElementNS(SVG, 'text');
    svg.append(outline);
    const frame = document.createElement('span');
    frame.className = 'tt-frame';
    frame.innerHTML = '<i></i><i></i><i></i><i></i><span class="tt-label"></span>';
    const label = $('.tt-label', frame);
    layer.append(svg, frame);
    root.append(layer);

    const metrics = new Map();
    const ctx = document.createElement('canvas').getContext('2d');
    function measure(l) {
      // Position de la ligne de base pour dessiner le contour exactement sur la lettre
      const cs = getComputedStyle(l);
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if (!metrics.has(font)) {
        ctx.font = font;
        const m = ctx.measureText('Hg');
        metrics.set(font, { a: m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * .8, d: m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * .2 });
      }
      const { a, d } = metrics.get(font);
      const lh = l.getBoundingClientRect().height;
      return { cs, baseline: (lh - (a + d)) / 2 + a };
    }

    let active = null, specks = [];
    function clearSpecks() { specks.forEach((s) => s.remove()); specks = []; }
    function select(l) {
      if (l === active) return;
      if (active) active.classList.remove('is-out');
      active = l;
      clearSpecks();
      if (!l) { frame.classList.remove('is-on'); outline.textContent = ''; return; }
      const box = root.getBoundingClientRect();
      const r = l.getBoundingClientRect();
      const { cs, baseline } = measure(l);
      const x = r.left - box.left, y = r.top - box.top;
      // Contour en pointillés
      outline.textContent = l.textContent;
      outline.setAttribute('x', x);
      outline.setAttribute('y', y + baseline);
      outline.style.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      outline.style.letterSpacing = '0';
      l.classList.add('is-out');
      // Cadre de sélection
      const pad = 3;
      frame.style.transform = `translate(${x - pad}px, ${y - pad + r.height * .12}px)`;
      frame.style.width = `${r.width + pad * 2}px`;
      frame.style.height = `${r.height * .8 + pad * 2}px`;
      frame.classList.add('is-on');
      label.textContent = `${l.textContent} · ${Math.round(r.width)} × ${Math.round(r.height * .8)}`;
      // Points qui clignotent autour de la lettre
      if (!reduceMotion) {
        for (let i = 0; i < 7; i++) {
          const s = document.createElement('i');
          s.className = 'tt-speck';
          s.style.left = `${x + (Math.random() * 1.6 - .3) * r.width}px`;
          s.style.top = `${y + (Math.random() * 1.2 - .1) * r.height}px`;
          s.style.animationDelay = `${(Math.random() * -1.4).toFixed(2)}s`;
          layer.append(s);
          specks.push(s);
        }
      }
    }

    // 3. Survol
    root.addEventListener('pointermove', (e) => {
      if (dragging) return;
      const l = e.target.closest('.tt-l');
      if (l && root.contains(l)) select(l);
    });
    root.addEventListener('pointerleave', () => { if (!dragging) select(null); });

    // 4. Ressorts : glisser-déposer et saut au clic
    const springs = new Map();
    let raf = null;
    const K = 0.08, DAMP = 0.78;
    function tick() {
      raf = null;
      let alive = false;
      springs.forEach((s, l) => {
        if (s.held) { alive = true; return; }
        s.vx = (s.vx - s.x * K) * DAMP; s.vy = (s.vy - s.y * K) * DAMP;
        s.x += s.vx; s.y += s.vy;
        if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) + Math.abs(s.vy) < 0.05) {
          s.x = s.y = 0; l.style.transform = ''; springs.delete(l);
        } else {
          l.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.x * 0.15}deg)`;
          alive = true;
        }
      });
      if (alive) raf = requestAnimationFrame(tick);
      if (active && !dragging && springs.size === 0) { const a = active; active = null; select(a); }
    }
    const spring = (l) => { if (!springs.has(l)) springs.set(l, { x: 0, y: 0, vx: 0, vy: 0, held: false }); return springs.get(l); };
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };

    let dragging = null, sx = 0, sy = 0, moved = false;
    if (!reduceMotion) {
      root.addEventListener('pointerdown', (e) => {
        const l = e.target.closest('.tt-l');
        if (!l || e.button !== 0) return;
        e.preventDefault();
        dragging = l; moved = false; sx = e.clientX; sy = e.clientY;
        const s = spring(l); s.held = true; s.ox = s.x; s.oy = s.y;
        l.classList.add('is-grab');
        l.setPointerCapture(e.pointerId);
        frame.classList.remove('is-on'); clearSpecks(); outline.textContent = '';
      });
      root.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const s = spring(dragging);
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        s.x = s.ox + dx; s.y = s.oy + dy;
        dragging.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.x * 0.15}deg)`;
      });
      const release = () => {
        if (!dragging) return;
        const l = dragging, s = spring(l);
        s.held = false; l.classList.remove('is-grab');
        if (!moved) {
          // Clic : la lettre saute et entraîne ses voisines
          const i = letters.indexOf(l);
          letters.forEach((n, j) => {
            const dist = Math.abs(j - i);
            if (dist > 4) return;
            setTimeout(() => { const t = spring(n); t.vy -= 9 / (dist + 1); run(); }, dist * 45);
          });
        }
        dragging = null; active = null;
        run();
      };
      root.addEventListener('pointerup', release);
      root.addEventListener('pointercancel', release);
    }

    // 5. Intro « type » : chaque lettre apparaît en contour sous le cadre, puis se remplit
    const intro = () => {
      if (reduceMotion) return;
      letters.forEach((l) => l.classList.add('is-pending'));
      let i = 0;
      const step = () => {
        if (i > 0) letters[i - 1].classList.remove('is-out');
        if (i >= letters.length) { select(null); return; }
        const l = letters[i];
        l.classList.remove('is-pending');
        active = null; select(l);
        i++;
        setTimeout(step, Math.max(28, 1100 / letters.length));
      };
      step();
    };
    if (root.dataset.techIntro === 'view' && 'IntersectionObserver' in window) {
      letters.forEach((l) => l.classList.add('is-pending'));
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); intro(); } }, { threshold: 0.5 });
      io.observe(root);
    } else {
      const start = () => setTimeout(intro, 350);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
    }

    window.addEventListener('resize', () => { metrics.clear(); select(null); });
  }
  $$('[data-tech-text]').forEach(techText);

  /* ═════════════ TEXTE QUI CHANGE (morph) ═════════════ */
  $$('[data-morph]').forEach((el) => {
    const words = el.dataset.morph.split('|');
    if (words.length < 2 || reduceMotion) return;
    let i = 0;
    setInterval(() => {
      el.classList.add('is-out');
      setTimeout(() => {
        i = (i + 1) % words.length;
        el.textContent = words[i];
        el.classList.remove('is-out');
        el.classList.add('is-in');
        void el.offsetWidth;
        el.classList.remove('is-in');
      }, 350);
    }, 2600);
  });

  /* ═════════════ TITRES : MOT À MOT ═════════════ */
  $$('h2').forEach((h2) => {
    let index = 0;
    [...h2.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const outer = document.createElement('span'); outer.className = 'w';
        const inner = document.createElement('span'); inner.style.setProperty('--wi', index++); inner.textContent = part;
        outer.append(inner); frag.append(outer);
      });
      node.replaceWith(frag);
    });
  });

  /* ═════════════ ÉTIQUETTES : DÉCODAGE ═════════════ */
  const GLYPHS = '01<>/{}[]#$_=+*';
  function scramble(el) {
    const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!node) return;
    const final = node.textContent, t0 = performance.now(), dur = 700;
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / dur), shown = Math.floor(final.length * p);
      let out = final.slice(0, shown);
      for (let i = shown; i < final.length; i++) out += final[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      node.textContent = out;
      if (p < 1) requestAnimationFrame(frame); else node.textContent = final;
    };
    requestAnimationFrame(frame);
  }
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { scramble(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
    $$('.eyebrow').forEach((el) => io.observe(el));
  }

  /* ═════════════ BOUTONS À COINS ═════════════ */
  $$('.btn-corner').forEach((b) => { for (let i = 0; i < 4; i++) { const c = document.createElement('i'); c.className = 'cn'; c.setAttribute('aria-hidden', 'true'); b.append(c); } });

  /* ═════════════ NAVIGATION : HALO ═════════════ */
  const navInner = $('#nav-inner');
  if (navInner && finePointer) {
    navInner.addEventListener('pointermove', (e) => {
      const r = navInner.getBoundingClientRect();
      navInner.style.setProperty('--sx', `${e.clientX - r.left}px`);
      navInner.style.setProperty('--sy', `${e.clientY - r.top}px`);
    });
  }

  /* ═════════════ GRILLE À SURBRILLANCE ═════════════ */
  const hl = $('#hl-grid');
  if (hl) {
    const glow = $('.hl-glow', hl);
    const cells = $$(':scope > li:not(.hl-glow)', hl);
    const moveTo = (c) => {
      glow.style.transform = `translate(${c.offsetLeft}px, ${c.offsetTop}px)`;
      glow.style.width = `${c.offsetWidth}px`;
      glow.style.height = `${c.offsetHeight}px`;
      glow.classList.add('is-on');
    };
    cells.forEach((c) => { c.addEventListener('pointerenter', () => moveTo(c)); });
    hl.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
  }

  /* ═════════════ BANDEAU : BOUCLE CONTINUE ═════════════ */
  const marquee = $('#marquee-track');
  if (marquee && !reduceMotion) $$('li', marquee).forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); marquee.append(c); });

  /* ═════════════ FONDS ═════════════ */
  if (!reduceMotion) {
    $$('.section-tint').forEach((section, s) => {
      const bg = document.createElement('div');
      bg.className = 'tech-bg'; bg.setAttribute('aria-hidden', 'true');
      [2, 7, 12, 17].forEach((col, i) => {
        const b = document.createElement('i');
        b.style.setProperty('--col', col);
        b.style.setProperty('--dur', `${8 + ((i * 3 + s) % 5) * 1.6}s`);
        b.style.setProperty('--delay', `${-i * 2.3}s`);
        bg.append(b);
      });
      const h = document.createElement('i'); h.className = 'h'; h.style.setProperty('--col', 3); h.style.setProperty('--dur', '12s'); bg.append(h);
      section.prepend(bg);
    });

    const contact = $('.contact-card');
    if (contact) {
      const wrap = document.createElement('div');
      wrap.className = 'glyphs'; wrap.setAttribute('aria-hidden', 'true');
      ['{ }', '</>', '=>', '[ ]', '&&', '01', '( )', '::', '#', '/*'].forEach((g, i) => {
        const span = document.createElement('span');
        span.textContent = g;
        span.style.setProperty('--x', `${4 + i * 9.6}%`);
        span.style.setProperty('--s', `${13 + (i % 4) * 4}px`);
        span.style.setProperty('--dur', `${12 + (i % 5) * 2.5}s`);
        span.style.setProperty('--delay', `${-i * 1.7}s`);
        span.style.setProperty('--rot', `${(i % 2 ? -1 : 1) * (12 + i * 3)}deg`);
        wrap.append(span);
      });
      contact.prepend(wrap);
    }
  }

  /* Réseau de nœuds animé derrière le hero */
  const canvas = $('#hero-net');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    const LINK = 132;
    let w = 0, h = 0, nodes = [], running = false, raf = null;
    const mouse = { x: -9999, y: -9999 };
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(22, Math.min(70, Math.round((w * h) / 17000)));
      nodes = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32, r: 1 + Math.random() * 1.4 }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) { n.x += n.vx; n.y += n.vy; if (n.x < 0 || n.x > w) n.vx *= -1; if (n.y < 0 || n.y > h) n.vy *= -1; }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) { ctx.strokeStyle = `rgba(29, 77, 255,${(1 - Math.sqrt(d2) / LINK) * .2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 190) { ctx.strokeStyle = `rgba(29, 77, 255,${(1 - md / 190) * .42})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.fillStyle = 'rgba(29, 77, 255,.5)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) raf = requestAnimationFrame(draw);
    }
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    resize();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }

  /* ═════════════ RIDEAU ENTRE LES SECTIONS ═════════════ */
  const curtain = $('#curtain');
  const curtainLabel = $('#curtain-label');
  const LABELS = { accueil: 'accueil', projets: 'projets', formules: 'formules', 'a-propos': 'a-propos', certification: 'parcours', ressources: 'ressources', contact: 'contact' };
  let sliding = false;
  function goTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const jump = () => {
      const top = id === 'accueil' ? 0 : target.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top, behavior: 'instant' });
      history.replaceState(null, '', `#${id}`);
    };
    if (reduceMotion || !curtain || !curtain.animate || sliding) { jump(); return; }
    sliding = true;
    curtain.classList.add('is-active');
    curtainLabel.textContent = LABELS[id] || id;
    const easing = 'cubic-bezier(.76, 0, .24, 1)';
    curtain.animate([{ transform: 'translateX(110%)' }, { transform: 'translateX(0)' }], { duration: 460, easing, fill: 'forwards' });
    setTimeout(() => {
      jump();
      setTimeout(() => {
        curtain.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-104%)' }], { duration: 500, easing, fill: 'forwards' });
        setTimeout(() => { curtain.getAnimations().forEach((a) => a.cancel()); curtain.classList.remove('is-active'); sliding = false; }, 520);
      }, 140);
    }, 470);
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('skip-link') || link.closest('.editor-terminal, #case')) return;
    const id = link.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    goTo(id);
  });

  /* ═════════════ BOUTONS MAGNÉTIQUES ═════════════ */
  if (finePointer && !reduceMotion) {
    $$('.hero-actions .btn, .nav-cta, .lead-send .btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ═════════════ À PROPOS : DIAPORAMA ═════════════ */
  const gallery = $('#gallery');
  if (gallery) {
    const track = $('#gallery-track');
    const dotsWrap = $('#gallery-dots');
    const slides = [...track.children];
    const DELAY = 4500;
    let index = 0, timer = null, inView = false, hover = false;
    gallery.style.setProperty('--gallery-delay', `${DELAY}ms`);
    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', `Photo ${i + 1}`);
      b.addEventListener('click', () => go(i));
      dotsWrap.append(b);
      return b;
    });
    function render() {
      track.style.transform = `translateX(${-index * 100}%)`;
      dots.forEach((d, i) => { d.classList.remove('is-active'); d.classList.toggle('is-done', i < index); });
      void dotsWrap.offsetWidth;
      dots[index].classList.add('is-active');
      slides.forEach((s, i) => {
        s.setAttribute('aria-hidden', String(i !== index));
        const v = s.querySelector('video');
        if (v) { if (i === index && !reduceMotion) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }
      });
    }
    function schedule() {
      clearTimeout(timer);
      const playing = inView && !hover && !reduceMotion && !document.hidden;
      gallery.classList.toggle('is-paused', !playing);
      if (playing) timer = setTimeout(() => go(index + 1), DELAY);
    }
    function go(i) { index = (i + slides.length) % slides.length; render(); schedule(); }
    $('#gallery-prev').addEventListener('click', () => go(index - 1));
    $('#gallery-next').addEventListener('click', () => go(index + 1));
    gallery.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
    gallery.addEventListener('pointerleave', () => { hover = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    let tx = null;
    track.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1)); }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; schedule(); }, { threshold: 0.4 }).observe(gallery);
    else inView = true;
    render(); schedule();
  }

  /* ═════════════ CARTES EN 3D + REFLET HOLOGRAPHIQUE ═════════════ */
  if (finePointer && !reduceMotion) {
    $$('[data-tilt3d]').forEach((el) => {
      const strong = el.dataset.tilt3d === 'strong';
      const max = strong ? 16 : 7;
      let rq = 0;
      el.addEventListener('pointermove', (ev) => {
        if (rq) return;
        rq = requestAnimationFrame(() => {
          rq = 0;
          const r = el.getBoundingClientRect();
          const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
          el.style.setProperty('--tx', `${(y - .5) * -max}deg`);
          el.style.setProperty('--ty', `${(x - .5) * max}deg`);
          el.style.setProperty('--gx', `${x * 100}%`);
          el.style.setProperty('--gy', `${y * 100}%`);
          el.classList.add('is-tilting');
        });
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg');
        el.classList.remove('is-tilting');
      });
    });
  }

  /* ═════════════ BOUTON FLOTTANT ═════════════ */
  const fab = $('#fab');
  const contactSection = $('#contact');
  if (fab) {
    const toggleFab = () => {
      const past = window.scrollY > window.innerHeight * .7;
      const atContact = contactSection && contactSection.getBoundingClientRect().top < window.innerHeight * .6;
      fab.classList.toggle('is-visible', past && !atContact);
    };
    window.addEventListener('scroll', toggleFab, { passive: true });
    toggleFab();
  }
})();
