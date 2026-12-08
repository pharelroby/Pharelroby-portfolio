/* Pharel Fofe — Portfolio · projets, fiche détaillée, tarifs
   Vanilla JS, aucune dépendance. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const icon = {
    ext: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5"/></svg>',
    arrow: '<svg class="btn-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  };

  /* ─────────── Contenu des projets ─────────── */
  const PROJECTS = [
    {
      id: 'relbrain', name: 'RelBrain AI', kind: 'Plateforme d\'apprentissage · IA', live: 'https://relbrain.vercel.app/',
      code: 'https://github.com/pharelroby/RelBrain-AI-3', brief: 'Application web / SaaS',
      short: 'Transforme les cours en quiz et en flashcards pour réviser plus vite.',
      desc: 'Les élèves importent leurs cours (PDF, Word, photos de notes) et RelBrain en tire des quiz, des flashcards et des fiches de révision. Un tableau de bord suit les progrès au jour le jour. Pensé pour le Bac, le GCE, les concours et l\'université.',
      features: ['Quiz et flashcards créés à partir des cours', 'Tableau de bord : objectif du jour, points faibles, série', 'Révisions au bon moment, points d\'expérience et classement'],
      stack: ['HTML', 'Tailwind CSS', 'TypeScript', 'Supabase', 'Vercel'],
      shots: [['relbrain-1', 'Page d\'accueil'], ['relbrain-2', 'Tableau de bord'], ['relbrain-3', 'Flashcards'], ['relbrain-4', 'Générateur de quiz'], ['relbrain-m', 'Sur téléphone']],
    },
    {
      id: 'eatsafe', name: 'Eat Safe', kind: 'Livraison de repas', live: 'https://eatsafe-douala.vercel.app/', brief: 'E-commerce',
      short: 'Les plats camerounais du jour, commandés en ligne et livrés à Douala.',
      desc: 'Une application pour commander des plats camerounais préparés le matin et livrés au bureau ou à la maison, partout à Douala.',
      features: ['Menu du jour et planning de la semaine', 'Commande en quelques clics, suivi et avis clients', 'Espace d\'administration, installable sur téléphone, en français et en anglais'],
      stack: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'PWA', 'Vercel'],
      shots: [['eatsafe-1', 'Accueil et plat du jour'], ['eatsafe-2', 'Le menu'], ['eatsafe-m', 'Sur téléphone']],
    },
    {
      id: 'miss', name: 'Miss & Master', kind: 'Plateforme de vote', live: 'https://miss-master-gi.vercel.app/', brief: 'Application web / SaaS',
      short: 'Le vote en ligne de l\'élection Miss & Master de l\'IUT de Douala.',
      desc: 'La plateforme officielle de l\'élection Miss & Master de l\'IUT de Douala : les étudiants votent sans créer de compte, et les organisateurs gèrent tout le scrutin.',
      features: ['Vote sécurisé : une voix par catégorie, protection anti-robots', 'Pages candidats et classement', 'Espace organisateurs : candidats, ouverture, clôture et résultats'],
      stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Supabase'],
      shots: [['miss-1', 'Page d\'accueil'], ['miss-2', 'Règlement du vote'], ['miss-3', 'Classement'], ['miss-m', 'Sur téléphone']],
    },
    {
      id: 'bijeck', name: 'BiJECK', kind: 'Application de sorties', live: '', brief: 'Application web / SaaS',
      short: 'Trouver où sortir à Douala selon son budget, et organiser la sortie entre amis.',
      desc: '« Bijeck » veut dire « manger » en bassa\'a. L\'application aide à trouver où sortir à Douala selon son budget, puis à organiser la sortie entre amis.',
      features: ['Adresses vérifiées : restaurants, lounges, plages, cinémas…', 'Calcul du budget avec des prix clairs', 'Sorties de groupe avec invitation WhatsApp et vote', 'En français et en anglais, installable sur téléphone'],
      stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
      shots: [['bijeck-1', 'Page d\'accueil'], ['bijeck-2', 'Explorer les adresses'], ['bijeck-3', 'Budget malin'], ['bijeck-m', 'Sur téléphone']],
    },
    {
      id: 'rhplus', name: 'Solutions RH+ Emploi', kind: 'Site vitrine · client', live: 'https://site-solutionsrhplusemploi.vercel.app/', brief: 'Site vitrine',
      short: 'Le nouveau site d\'un cabinet RH de Douala, en français et en anglais.',
      desc: 'La refonte complète du site d\'un cabinet RH de Douala : un design sur mesure, en français et en anglais, qui présente les services et recrute en ligne.',
      features: ['12 pages en français et en anglais', 'Services, offres d\'emploi, candidature et demande de devis', 'Site rapide et autonome, sans WordPress'],
      stack: ['HTML', 'CSS', 'JavaScript'],
      shots: [['rhplus-1', 'Page d\'accueil'], ['rhplus-2', 'Les services'], ['rhplus-3', 'Carrières'], ['rhplus-m', 'Sur téléphone']],
    },
  ];
  const num = (i) => String(i + 1).padStart(2, '0');
  const status = (p) => (p.live ? '<span class="acc-status is-live"><i class="live-dot" aria-hidden="true"></i>En ligne</span>' : '<span class="acc-status">Bientôt en ligne</span>');

  /* ─────────── Panneaux extensibles ─────────── */
  const acc = $('#acc');
  if (acc) {
    acc.innerHTML = PROJECTS.map((p, i) => {
      const desk = p.shots.filter(([f]) => !f.endsWith('-m'));
      const mobile = p.shots.find(([f]) => f.endsWith('-m'));
      return `<article class="acc-item${i === 0 ? ' is-active' : ''}" role="listitem" data-index="${i}" tabindex="0" aria-label="${esc(p.name)}">
        <div class="acc-shots" aria-hidden="true">${desk.map(([f], k) => `<img src="assets/projects/${f}.jpg" alt="" width="1200" height="750" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"${k === 0 ? ' class="is-on"' : ''}>`).join('')}</div>
        <div class="acc-tab" aria-hidden="true"><span class="acc-tab-num">${num(i)}</span><span class="acc-tab-name">${esc(p.name)}</span>${p.live ? '<i class="live-dot"></i>' : '<span></span>'}</div>
        ${mobile ? `<span class="acc-phone" aria-hidden="true"><img src="assets/projects/${mobile[0]}.jpg" alt="" width="390" height="845" loading="lazy" decoding="async"></span>` : ''}
        <div class="acc-body">
          <p class="acc-meta"><span class="num">${num(i)}</span><span>${esc(p.kind)}</span>${status(p)}</p>
          <h3>${esc(p.name)}</h3>
          <p class="acc-short">${esc(p.short)}</p>
          <div class="acc-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-open="${p.id}">Voir le projet</button>
            <a href="#contact" class="btn btn-primary btn-sm" data-same="${esc(p.name)}" data-brief="${esc(p.brief)}">Je veux le même ${icon.arrow}</a>
          </div>
        </div>
      </article>`;
    }).join('');

    const items = $$('.acc-item', acc);
    const bar = $('#acc-progress');
    const current = $('#acc-current');
    $('#acc-total').textContent = num(items.length - 1);
    const DELAY = 6500;
    acc.style.setProperty('--acc-delay', `${DELAY}ms`);
    let active = 0, timer = null, shotTimer = null, inView = false, hover = false;
    const wide = window.matchMedia('(min-width: 861px)');

    function cycleShots(item) {
      clearInterval(shotTimer);
      const imgs = $$('.acc-shots img', item);
      let k = 0;
      imgs.forEach((im, j) => im.classList.toggle('is-on', j === 0));
      if (reduceMotion || imgs.length < 2) return;
      shotTimer = setInterval(() => { k = (k + 1) % imgs.length; imgs.forEach((im, j) => im.classList.toggle('is-on', j === k)); }, 2100);
    }
    function activate(i) {
      active = (i + items.length) % items.length;
      items.forEach((it, j) => it.classList.toggle('is-active', j === active));
      current.textContent = num(active);
      if (wide.matches) cycleShots(items[active]);
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      bar.classList.remove('is-running');
      const playing = inView && !hover && !reduceMotion && wide.matches && !document.hidden && !$('#case').open;
      acc.classList.toggle('is-paused', !playing);
      if (!playing) return;
      void bar.offsetWidth;
      bar.classList.add('is-running');
      timer = setTimeout(() => activate(active + 1), DELAY);
    }

    items.forEach((it, i) => {
      it.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && wide.matches) activate(i); });
      it.addEventListener('focusin', () => { if (wide.matches && active !== i) activate(i); });
      it.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        if (!wide.matches || it.classList.contains('is-active')) openCase(PROJECTS[i].id, it);
        else activate(i);
      });
      it.addEventListener('keydown', (e) => {
        if (e.target !== it) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCase(PROJECTS[i].id, it); }
        if (e.key === 'ArrowRight') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      });
    });
    acc.addEventListener('pointerenter', () => { hover = true; schedule(); });
    acc.addEventListener('pointerleave', () => { hover = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    wide.addEventListener('change', () => activate(active));
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; schedule(); }, { threshold: 0.35 }).observe(acc);
    activate(0);
    window.__accSchedule = schedule;
  }

  /* ─────────── Fiche détaillée (dialog) ─────────── */
  const dialog = $('#case');
  let openCase = () => {};
  if (dialog && typeof dialog.showModal === 'function') {
    const stage = $('#case-stage');
    const thumbs = $('#case-thumbs');
    let current = 0, shot = 0, lastFocus = null;

    function showShot(i) {
      const p = PROJECTS[current];
      shot = (i + p.shots.length) % p.shots.length;
      $$('.case-shot', stage).forEach((el, k) => el.classList.toggle('is-on', k === shot));
      $$('button', thumbs).forEach((b, k) => { b.classList.toggle('is-on', k === shot); b.setAttribute('aria-selected', String(k === shot)); });
    }

    function render(i) {
      current = (i + PROJECTS.length) % PROJECTS.length;
      const p = PROJECTS[current];
      $('#case-meta').innerHTML = `<span>${num(current)}</span>${esc(p.kind)}${status(p)}`;
      $('#case-title').textContent = p.name;
      $('#case-desc').textContent = p.desc;
      $('#case-features').innerHTML = p.features.map((f) => `<li>${esc(f)}</li>`).join('');
      $('#case-stack').innerHTML = p.stack.map((s) => `<li>${esc(s)}</li>`).join('');
      $('#case-actions').innerHTML =
        `<a href="#contact" class="btn btn-primary" data-same="${esc(p.name)}" data-brief="${esc(p.brief)}">Je veux le même ${icon.arrow}</a>` +
        (p.live ? `<a href="${p.live}" class="btn btn-ghost" target="_blank" rel="noopener">Voir le site en ligne ${icon.ext}</a>` : '<span class="case-soon">Mise en ligne prochainement</span>') +
        (p.code ? `<a href="${p.code}" class="link-arrow" target="_blank" rel="noopener">Code source ${icon.ext}</a>` : '');
      stage.innerHTML = p.shots.map(([file, label], k) => {
        const mobile = file.endsWith('-m');
        const alt = `${esc(p.name)} : ${esc(label)}`;
        return `<figure class="case-shot${mobile ? ' is-mobile' : ''}${k === 0 ? ' is-on' : ''}">
          ${mobile ? `<span class="case-phone"><img src="assets/projects/${file}.jpg" alt="${alt}" width="390" height="845" decoding="async"></span>`
                   : `<img src="assets/projects/${file}.jpg" alt="${alt}" width="1200" height="750" decoding="async">`}
          <figcaption>${esc(label)}</figcaption>
        </figure>`;
      }).join('') + `<button type="button" class="case-arrow prev" aria-label="Image précédente"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg></button>
        <button type="button" class="case-arrow next" aria-label="Image suivante"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button>`;
      thumbs.innerHTML = p.shots.map(([file, label]) => `<button type="button" role="tab" aria-label="${esc(label)}" class="${file.endsWith('-m') ? 'is-mobile' : ''}"><img src="assets/projects/${file}.jpg" alt="" loading="lazy"></button>`).join('');
      $$('button', thumbs).forEach((b, k) => b.addEventListener('click', () => showShot(k)));
      $('.case-arrow.prev', stage).addEventListener('click', () => showShot(shot - 1));
      $('.case-arrow.next', stage).addEventListener('click', () => showShot(shot + 1));
      showShot(0);
      dialog.classList.remove('is-swapping'); void dialog.offsetWidth; dialog.classList.add('is-swapping');
    }

    openCase = (id, trigger) => {
      lastFocus = trigger || document.activeElement;
      render(PROJECTS.findIndex((p) => p.id === id));
      dialog.showModal();
      document.documentElement.classList.add('has-modal');
      requestAnimationFrame(() => dialog.classList.add('is-open'));
      $('#case-close').focus();
      if (window.__accSchedule) window.__accSchedule();
    };
    function close() {
      if (!dialog.open) return;
      dialog.classList.remove('is-open');
      const done = () => {
        dialog.close();
        document.documentElement.classList.remove('has-modal');
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        if (window.__accSchedule) window.__accSchedule();
      };
      if (reduceMotion) done(); else setTimeout(done, 320);
    }
    window.__closeCase = close;

    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-open]');
      if (t) { e.preventDefault(); openCase(t.dataset.open, t); }
    });
    $('#case-close').addEventListener('click', close);
    $('#case-prev').addEventListener('click', () => render(current - 1));
    $('#case-next').addEventListener('click', () => render(current + 1));
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') showShot(shot + 1);
      if (e.key === 'ArrowLeft') showShot(shot - 1);
    });
    let sx = null;
    stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) showShot(shot + (dx < 0 ? 1 : -1)); }, { passive: true });

    // Lien direct vers une fiche : #projet-relbrain
    const fromHash = () => { const m = location.hash.match(/^#projet-(\w+)$/); if (m && PROJECTS.some((p) => p.id === m[1])) openCase(m[1]); };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  /* ─────────── « Je veux le même » / « Demander un devis » ─────────── */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-brief]');
    if (!a || a.closest('#brief-chips')) return;
    const subject = $('#contact-form input[name="subject"]');
    const message = $('#contact-form textarea[name="message"]');
    const { brief, same } = a.dataset;
    if (subject) subject.value = same ? `Je veux un projet comme ${same}` : `Devis : ${brief}`;
    if (message && !message.value.trim() && same) message.value = `Bonjour Pharel, j'ai vu le projet ${same} sur votre portfolio et je voudrais quelque chose de similaire pour mon activité.`;
    $$('#brief-chips button').forEach((b) => { const on = b.dataset.brief === brief; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    if (window.__closeCase && a.closest('#case')) {
      e.preventDefault();
      window.__closeCase();
      setTimeout(() => {
        const c = document.getElementById('contact');
        window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 76, behavior: reduceMotion ? 'auto' : 'smooth' });
      }, 340);
    }
  });

  /* ─────────── Compteurs animés (statistiques, tarifs) ─────────── */
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
    const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        const el = entry.target, end = Number(el.dataset.count), t0 = performance.now(), dur = end > 100 ? 1400 : 1100;
        const step = (now) => { const p = Math.min(1, (now - t0) / dur); el.textContent = fmt(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  }
})();
