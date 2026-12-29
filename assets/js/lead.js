/* Pharel Fofe — Portfolio · demande de devis en 4 étapes
   1 Projet · 2 Besoins · 3 Coordonnées · 4 Validation, puis envoi par WhatsApp ou e-mail.
   Le brouillon reste dans l'onglet (sessionStorage) si la page est rechargée.
   Vanilla JS, aucune dépendance. */
(() => {
  'use strict';

  const form = document.getElementById('lead-form');
  if (!form) return;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PHONE = '237683398814';
  const EMAIL = 'fofepharel@gmail.com';
  const KEY = 'pharel-lead-draft';
  const TOTAL = 4;

  const track = $('#lead-track');
  const steps = $$('.lead-step', track);
  const stepper = $$('#lead-steps li:not(.lead-steps-bar)');
  const bar = $('#lead-bar');
  const cube = $('#lead-cube');
  const back = $('#lead-back');
  const next = $('#lead-next');
  const nav = $('#lead-nav');
  const error = $('#lead-error');
  let step = 1;

  /* ─────────── Brouillon ─────────── */
  const read = () => {
    const data = { features: [] };
    new FormData(form).forEach((v, k) => { if (k === 'features') data.features.push(v); else data[k] = String(v).trim(); });
    return data;
  };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ step, data: read() })); } catch (e) { /* stockage indisponible */ } };
  const restore = () => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (!raw) return;
      const { step: s, data } = JSON.parse(raw);
      Object.entries(data || {}).forEach(([k, v]) => {
        $$(`[name="${k}"]`, form).forEach((el) => {
          if (el.type === 'radio') el.checked = el.value === v;
          else if (el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value);
          else el.value = v;
        });
      });
      if (s >= 1 && s <= TOTAL) go(s, true);
    } catch (e) { /* brouillon illisible : on repart de zéro */ }
  };

  /* ─────────── Validation par étape ─────────── */
  function validate(s) {
    const d = read();
    if (s === 1 && !d.type) return 'Choisissez le type de projet.';
    if (s === 2 && !d.delay) return 'Indiquez un délai, même approximatif.';
    if (s === 3) {
      if (!d.name) return 'Indiquez votre nom.';
      if (!d.phone && !d.email) return 'Laissez un numéro WhatsApp ou un e-mail.';
      if (d.phone && d.phone.replace(/\D/g, '').length < 8) return 'Ce numéro semble incomplet.';
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Cette adresse e-mail semble incorrecte.';
    }
    return '';
  }

  /* ─────────── Récapitulatif ─────────── */
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function recap() {
    const d = read();
    const rows = [
      ['Projet', d.type, 1],
      ['Besoins', d.features.length ? d.features.join(', ') : 'À définir ensemble', 2],
      ['Délai', d.delay, 2],
      ['Idée', d.idea || '—', 2],
      ['Nom', d.name, 3],
      ['Contact', [d.phone, d.email].filter(Boolean).join(' · '), 3],
      ['Activité', d.activity || '—', 3],
    ];
    $('#lead-recap').innerHTML = rows.map(([k, v, s]) => `<div><dt>${k}</dt><dd>${esc(v || '—')}</dd><button type="button" data-goto="${s}">Modifier</button></div>`).join('');
  }
  function message() {
    const d = read();
    return [
      'Bonjour Pharel, je souhaite un devis.',
      '',
      `• Projet : ${d.type}`,
      `• Besoins : ${d.features.length ? d.features.join(', ') : 'à définir ensemble'}`,
      `• Délai : ${d.delay}`,
      d.idea ? `• Idée : ${d.idea}` : '',
      d.activity ? `• Activité : ${d.activity}` : '',
      '',
      `${d.name}${d.phone ? ' · ' + d.phone : ''}${d.email ? ' · ' + d.email : ''}`,
    ].filter((l, i, a) => l !== '' || (a[i - 1] !== '' && i > 0)).join('\n');
  }

  /* ─────────── Navigation ─────────── */
  const viewport = $('.lead-viewport', form);
  // La zone visible prend la hauteur de l'étape affichée
  const fit = () => { const cur = steps[step - 1]; if (cur) viewport.style.height = `${cur.offsetHeight}px`; };
  window.addEventListener('resize', () => fit());
  function go(s, instant) {
    step = Math.max(1, Math.min(TOTAL + 1, s));
    track.style.transition = instant || reduceMotion ? 'none' : '';
    track.style.transform = `translateX(${-(step - 1) * 100}%)`;
    steps.forEach((el, i) => {
      const on = i === step - 1;
      el.toggleAttribute('inert', !on);
      el.setAttribute('aria-hidden', String(!on));
    });
    stepper.forEach((li, i) => {
      li.classList.toggle('is-current', i === step - 1);
      li.classList.toggle('is-done', i < step - 1);
    });
    bar.style.transform = `scaleX(${Math.min(1, (step - 1) / (TOTAL - 1))})`;
    if (cube) cube.style.transform = `rotateX(-14deg) rotateY(${-(Math.min(step, TOTAL) - 1) * 90}deg)`;
    back.hidden = step === 1 || step > TOTAL;
    next.hidden = step >= TOTAL;
    nav.hidden = step > TOTAL;
    next.firstChild.textContent = step === TOTAL - 1 ? 'Vérifier ma demande ' : 'Continuer ';
    error.textContent = '';
    if (step === TOTAL) recap();
    fit();
    if (!instant) {
      const first = steps[step - 1] && steps[step - 1].querySelector('input:not([type=hidden]), textarea, button');
      if (first && step > 1) setTimeout(() => first.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
    }
    save();
  }
  function forward() {
    const msg = validate(step);
    if (msg) {
      error.textContent = msg;
      form.classList.remove('is-shaking'); void form.offsetWidth; form.classList.add('is-shaking');
      return;
    }
    go(step + 1);
  }
  next.addEventListener('click', forward);
  back.addEventListener('click', () => go(step - 1));
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto]');
    if (b) go(Number(b.dataset.goto));
  });
  // Étape 1 : un clic sur une carte suffit
  $$('input[name="type"]', form).forEach((r) => r.addEventListener('change', () => { save(); setTimeout(() => { if (step === 1) go(2); }, reduceMotion ? 0 : 280); }));
  form.addEventListener('input', () => { error.textContent = ''; save(); });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'submit' && step < TOTAL) { e.preventDefault(); forward(); }
  });

  /* ─────────── Envoi ─────────── */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    for (let s = 1; s < TOTAL; s++) { const msg = validate(s); if (msg) { go(s); error.textContent = msg; return; } }
    const channel = (e.submitter && e.submitter.value) || 'whatsapp';
    const text = message();
    const d = read();
    const url = channel === 'email'
      ? `mailto:${EMAIL}?subject=${encodeURIComponent(`Demande de devis : ${d.type}`)}&body=${encodeURIComponent(text)}`
      : `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
    $('#lead-channel').textContent = channel === 'email' ? 'votre messagerie' : 'WhatsApp';
    if (channel === 'email') window.location.href = url; else window.open(url, '_blank', 'noopener');
    try { sessionStorage.removeItem(KEY); } catch (err) { /* rien */ }
    go(TOTAL + 1);
  });
  $('#lead-restart').addEventListener('click', () => { form.reset(); go(1); });

  /* ─────────── Préremplissage depuis « Je veux le même » / « Choisir cette formule » ─────────── */
  const TYPES = { 'Site vitrine': 'Site vitrine', 'E-commerce': 'Boutique en ligne', 'Application web / SaaS': 'Application web', Autre: 'Autre / je ne sais pas encore' };
  window.__lead = {
    preset({ brief, same }) {
      const v = TYPES[brief] || TYPES.Autre;
      $$('input[name="type"]', form).forEach((r) => { r.checked = r.value === v; });
      const idea = $('textarea[name="idea"]', form);
      if (same && idea && !idea.value.trim()) idea.value = `J'ai vu le projet ${same} sur votre portfolio et je voudrais quelque chose de similaire.`;
      go(2, true);
    },
  };

  go(1, true);
  restore();
})();
