/* Pharel Fofe — Portfolio · effets visuels
   Fonds animés, carrousel, rideau de transition, micro-interactions. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ─────────── Titres : découpage mot à mot ─────────── */
  $$('h2').forEach((h2) => {
    let index = 0;
    [...h2.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const outer = document.createElement('span');
        outer.className = 'w';
        const inner = document.createElement('span');
        inner.style.setProperty('--wi', index++);
        inner.textContent = part;
        outer.append(inner);
        frag.append(outer);
      });
      node.replaceWith(frag);
    });
  });

  /* ─────────── Étiquettes : effet de décodage ─────────── */
  const GLYPHS = '01<>/{}[]#$_=+*';
  function scramble(el) {
    const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!node) return;
    const final = node.textContent;
    const start = performance.now();
    const duration = 700;
    const frame = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const shown = Math.floor(final.length * p);
      let out = final.slice(0, shown);
      for (let i = shown; i < final.length; i++) {
        out += final[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      node.textContent = out;
      if (p < 1) requestAnimationFrame(frame); else node.textContent = final;
    };
    requestAnimationFrame(frame);
  }
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { scramble(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('.eyebrow').forEach((el) => io.observe(el));
  }

  /* ─────────── Bandeau défilant : duplication pour une boucle continue ─────────── */
  const marquee = $('#marquee-track');
  if (marquee && !reduceMotion) {
    $$('li', marquee).forEach((li) => {
      const clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      marquee.append(clone);
    });
  }

  /* ─────────── Fonds tech : grille + faisceaux ─────────── */
  if (!reduceMotion) {
    $$('.section-tint').forEach((section, s) => {
      const bg = document.createElement('div');
      bg.className = 'tech-bg';
      bg.setAttribute('aria-hidden', 'true');
      const cols = [2, 6, 11, 15, 19];
      cols.forEach((col, i) => {
        const beam = document.createElement('i');
        beam.style.setProperty('--col', col);
        beam.style.setProperty('--dur', `${8 + ((i * 3 + s) % 5) * 1.6}s`);
        beam.style.setProperty('--delay', `${-i * 2.3}s`);
        bg.append(beam);
      });
      [3, 9].forEach((row, i) => {
        const beam = document.createElement('i');
        beam.className = 'h';
        beam.style.setProperty('--col', row);
        beam.style.setProperty('--dur', `${11 + i * 4}s`);
        beam.style.setProperty('--delay', `${-i * 5}s`);
        bg.append(beam);
      });
      section.prepend(bg);
    });

    const contact = $('.contact-card');
    if (contact) {
      const wrap = document.createElement('div');
      wrap.className = 'glyphs';
      wrap.setAttribute('aria-hidden', 'true');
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

  /* ─────────── Hero : réseau de nœuds animé (canvas) ─────────── */
  const canvas = $('#hero-net');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    const LINK = 132;
    let w = 0, h = 0, dpr = 1, nodes = [], running = false, raf = null;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(22, Math.min(72, Math.round((w * h) / 17000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32,
        r: 1 + Math.random() * 1.4,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * 0.2;
            ctx.strokeStyle = `rgba(29,77,255,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const mx = a.x - mouse.x, my = a.y - mouse.y;
        const md = Math.sqrt(mx * mx + my * my);
        if (md < 190) {
          ctx.strokeStyle = `rgba(29,77,255,${(1 - md / 190) * 0.42})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(29,77,255,.5)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) raf = requestAnimationFrame(draw);
    }

    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    resize();
    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }

  /* ─────────── Carrousel de projets ─────────── */
  const track = $('#slider-track');
  if (track) {
    const cards = $$('.project', track);
    const prev = $('#slider-prev');
    const next = $('#slider-next');
    const fill = $('#slider-fill');
    const current = $('#slider-current');
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
    const behavior = reduceMotion ? 'auto' : 'smooth';

    function update() {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 0;
      const idx = p > 0.995 ? cards.length - 1 : Math.min(cards.length - 1, Math.round(track.scrollLeft / step()));
      current.textContent = String(idx + 1).padStart(2, '0');
      fill.style.transform = `scaleX(${Math.max(1 / cards.length, (idx + 1) / cards.length)})`;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > max - 4;
    }
    let ticking = false;
    track.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior }));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior }); }
    });
    update();

    // Glisser à la souris
    let down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove('is-dragging');
        const idx = Math.round(track.scrollLeft / step());
        track.scrollTo({ left: idx * step(), behavior });
      }
    });
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    // Parallaxe des aperçus au survol
    if (finePointer && !reduceMotion) {
      cards.forEach((card) => {
        const preview = $('.project-preview', card);
        const img = $('img', preview);
        preview.addEventListener('pointermove', (e) => {
          const r = preview.getBoundingClientRect();
          img.style.setProperty('--px', `${((e.clientX - r.left) / r.width - 0.5) * -14}px`);
          img.style.setProperty('--py', `${((e.clientY - r.top) / r.height - 0.5) * -10}px`);
        });
        preview.addEventListener('pointerleave', () => {
          img.style.setProperty('--px', '0px'); img.style.setProperty('--py', '0px');
        });
      });
    }
  }

  /* ─────────── Rideau coulissant entre les sections ─────────── */
  const curtain = $('#curtain');
  const curtainLabel = $('#curtain-label');
  const LABELS = {
    accueil: 'accueil', 'a-propos': 'a-propos', expertise: 'expertise',
    projets: 'projets', parcours: 'parcours', approche: 'approche', contact: 'contact',
  };
  let sliding = false;

  function goTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const jump = () => {
      const top = id === 'accueil' ? 0 : target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'instant' });
      history.replaceState(null, '', `#${id}`);
    };
    if (reduceMotion || !curtain || !curtain.animate || sliding) { jump(); return; }
    sliding = true;
    curtain.classList.add("is-active");
    curtainLabel.textContent = LABELS[id] || id;
    const easing = 'cubic-bezier(.76, 0, .24, 1)';
    const done = () => {
      curtain.getAnimations().forEach((anim) => anim.cancel());
      curtain.classList.remove("is-active");
      sliding = false;
    };
    // Minuteries plutôt que promesses d animation : la séquence se termine même si l onglet passe en arrière-plan
    curtain.animate([{ transform: "translateX(110%)" }, { transform: "translateX(0)" }], { duration: 480, easing, fill: "forwards" });
    setTimeout(() => {
      jump();
      setTimeout(() => {
        curtain.animate([{ transform: "translateX(0)" }, { transform: "translateX(-104%)" }], { duration: 520, easing, fill: "forwards" });
        setTimeout(done, 540);
      }, 160);
    }, 490);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('skip-link')) return;
    const id = link.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) return;
    // Les liens internes de l'éditeur restent en défilement simple
    if (link.closest('.editor-terminal')) return;
    e.preventDefault();
    goTo(id);
  });

  /* ─────────── Boutons magnétiques ─────────── */
  if (finePointer && !reduceMotion) {
    $$('.btn-primary, .btn-dark, .slider-nav button').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }
})();

/* ─────────── Contact : type de projet + bouton flottant ─────────── */
(() => {
  'use strict';
  const chips = document.getElementById('brief-chips');
  const subject = document.querySelector('#contact-form input[name="subject"]');
  if (chips && subject) {
    chips.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-brief]');
      if (!btn) return;
      const active = btn.classList.contains('is-active');
      chips.querySelectorAll('button').forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
      if (!active) { btn.classList.add('is-active'); btn.setAttribute('aria-pressed', 'true'); subject.value = 'Projet : ' + btn.dataset.brief; }
      else subject.value = '';
    });
  }

  const fab = document.getElementById('fab');
  const contact = document.getElementById('contact');
  if (fab) {
    const toggle = () => {
      const past = window.scrollY > window.innerHeight * 0.7;
      const atContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.6;
      fab.classList.toggle('is-visible', past && !atContact);
    };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }
})();

/* ─────────── À propos : diaporama de photos ─────────── */
(() => {
  'use strict';
  const gallery = document.getElementById('gallery');
  if (!gallery) return;
  const track = document.getElementById('gallery-track');
  const dotsWrap = document.getElementById('gallery-dots');
  const slides = [...track.children];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DELAY = 4500;
  let index = 0, timer = null, inView = false, hover = false;
  gallery.style.setProperty('--gallery-delay', DELAY + 'ms');

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Photo ' + (i + 1));
    b.addEventListener('click', () => go(i, true));
    dotsWrap.append(b);
    return b;
  });

  function render() {
    track.style.transform = 'translateX(' + (-index * 100) + '%)';
    dots.forEach((d, i) => {
      d.classList.remove('is-active');
      d.classList.toggle('is-done', i < index);
    });
    void dotsWrap.offsetWidth; // relance l'animation de progression
    dots[index].classList.add('is-active');
    slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== index)));
  }
  function schedule() {
    clearTimeout(timer);
    const playing = inView && !hover && !reduce && !document.hidden;
    gallery.classList.toggle('is-paused', !playing);
    if (playing) timer = setTimeout(() => go(index + 1), DELAY);
  }
  function go(i, user) {
    index = (i + slides.length) % slides.length;
    render();
    schedule();
  }

  document.getElementById('gallery-prev').addEventListener('click', () => go(index - 1, true));
  document.getElementById('gallery-next').addEventListener('click', () => go(index + 1, true));
  gallery.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
  gallery.addEventListener('pointerleave', () => { hover = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  gallery.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(index + 1, true);
    if (e.key === 'ArrowLeft') go(index - 1, true);
  });

  // Balayage tactile
  let startX = null;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true);
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }, { threshold: 0.4 }).observe(gallery);
  } else { inView = true; }
  render();
  schedule();
})();
