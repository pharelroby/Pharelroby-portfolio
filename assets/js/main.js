/* Pharel Fofe — Portfolio · interactions
   Vanilla JS, aucune dépendance. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ─────────── Coloration syntaxique minimale ─────────── */
  const KEYWORDS = /^(const|let|export|default|def|return|for|in|import|from|true|false|null|True|False|None)$/;
  const TOKEN_RE = /(\/\/[^\n]*|#[^\n]*)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|([A-Za-zÀ-ÿ_][\wÀ-ÿ]*)|([^\sA-Za-zÀ-ÿ_"\d]+)|(\s+)/g;

  function tokenize(src) {
    const tokens = [];
    let m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(src))) {
      const [text, comment, string, number, word, punct] = m;
      const rest = src.slice(TOKEN_RE.lastIndex);
      let cls = '';
      if (comment) cls = 'tk-c';
      else if (string) cls = /^\s*:/.test(rest) ? 'tk-p' : 'tk-s';
      else if (number) cls = 'tk-n';
      else if (word) {
        if (KEYWORDS.test(word)) cls = 'tk-k';
        else if (/^\(/.test(rest)) cls = 'tk-f';
        else if (/^\s*:/.test(rest)) cls = 'tk-p';
      } else if (punct) cls = 'tk-x';
      tokens.push([cls, text]);
    }
    return tokens;
  }

  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function renderTokens(tokens, limit = Infinity) {
    let out = '';
    let count = 0;
    for (const [cls, text] of tokens) {
      if (count >= limit) break;
      const slice = text.slice(0, limit - count);
      count += slice.length;
      out += cls ? `<span class="${cls}">${escapeHtml(slice)}</span>` : escapeHtml(slice);
    }
    return out;
  }

  // Extraits statiques (cartes de compétences)
  $$('code[data-lang]').forEach((el) => {
    el.innerHTML = renderTokens(tokenize(el.textContent));
  });

  /* ─────────── Éditeur du hero ─────────── */
  const FILES = {
    profil: {
      lang: 'TypeScript',
      cmd: 'node pharel.ts',
      result: '<span class="ok">✓</span> disponible: true · <a href="#contact">démarrer un projet →</a>',
      code: `// pharel.ts
const developpeur = {
  nom: "Pharel Fofe",
  role: "Développeur Full Stack",
  base: "Douala, Cameroun",
  stack: ["JavaScript", "React", "Python"],
  interets: ["IA", "Cybersécurité", "Trading"],
  disponible: true,
};

export default developpeur;`,
    },
    stack: {
      lang: 'JSON',
      cmd: 'cat stack.json | wc -l',
      result: '<span class="ok">✓</span> 4 domaines · <a href="#expertise">voir l\'expertise →</a>',
      code: `{
  "frontend": ["HTML", "CSS", "JavaScript", "React"],
  "backend": ["Python", "Flask"],
  "donnees": ["Supabase", "SQLite"],
  "design": ["Figma"]
}`,
    },
    approche: {
      lang: 'Python',
      cmd: 'python approche.py',
      result: '<span class="ok">✓</span> 5 étapes exécutées · <a href="#approche">voir la méthode →</a>',
      code: `# approche.py
def livrer(projet):
    besoin = analyser(projet)
    plan = concevoir(besoin)
    code = developper(plan)
    tester(code)
    return deployer(code)`,
    },
  };

  const editor = $('#editor');
  if (editor) {
    const codeEl = $('#editor-code');
    const gutterEl = $('#editor-gutter');
    const langEl = $('#editor-lang');
    const termEl = $('#terminal-text');
    const caret = $('#editor-caret');
    const tabs = $$('.editor-tabs button', editor);
    let current = 'profil';
    let typingTimer = null;
    let termTimer = null;

    const setGutter = (lines) => {
      gutterEl.innerHTML = Array.from({ length: lines }, (_, i) => `<li>${i + 1}</li>`).join('');
    };

    function showFile(name, { instant = false } = {}) {
      const file = FILES[name];
      current = name;
      clearTimeout(typingTimer);
      clearTimeout(termTimer);
      tabs.forEach((t) => {
        const on = t.dataset.file === name;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      langEl.textContent = file.lang;
      termEl.textContent = ' prêt';
      const tokens = tokenize(file.code);
      const total = file.code.length;
      setGutter(file.code.split('\n').length);

      if (instant || reduceMotion) {
        codeEl.innerHTML = renderTokens(tokens);
        return;
      }
      let n = 0;
      caret.style.animationPlayState = 'paused';
      const tick = () => {
        // Avance par petits groupes de caractères, avec un rythme légèrement irrégulier
        n = Math.min(total, n + 1 + Math.floor(Math.random() * 3));
        codeEl.innerHTML = renderTokens(tokens, n);
        if (n < total) {
          const ch = file.code[n - 1];
          typingTimer = setTimeout(tick, ch === '\n' ? 90 : 14 + Math.random() * 22);
        } else {
          caret.style.animationPlayState = 'running';
        }
      };
      tick();
    }

    function run() {
      const file = FILES[current];
      clearTimeout(termTimer);
      if (reduceMotion) { termEl.innerHTML = ` ${file.cmd} — ${file.result}`; return; }
      let i = 0;
      termEl.textContent = ' ';
      const type = () => {
        termEl.textContent = ' ' + file.cmd.slice(0, ++i);
        if (i < file.cmd.length) termTimer = setTimeout(type, 28);
        else termTimer = setTimeout(() => { termEl.innerHTML = ` ${file.result}`; }, 420);
      };
      type();
    }

    tabs.forEach((tab) => tab.addEventListener('click', () => showFile(tab.dataset.file)));
    $('#editor-run').addEventListener('click', run);

    // Prépare la hauteur puis lance la saisie quand le hero est visible
    setGutter(FILES.profil.code.split('\n').length);
    setTimeout(() => showFile('profil'), reduceMotion ? 0 : 700);

    // Inclinaison douce + cartes flottantes
    const visual = $('#hero-visual');
    if (finePointer && !reduceMotion && visual) {
      const floats = $$('[data-float]', visual);
      let raf = null;
      visual.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = null;
          const r = visual.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          editor.style.setProperty('--ry', `${x * 5}deg`);
          editor.style.setProperty('--rx', `${-y * 4}deg`);
          floats.forEach((f) => {
            const k = parseFloat(f.dataset.float) * 22;
            f.style.setProperty('--fx', `${x * k}px`);
            f.style.setProperty('--fy', `${y * k}px`);
          });
        });
      });
      visual.addEventListener('pointerleave', () => {
        editor.style.setProperty('--ry', '0deg');
        editor.style.setProperty('--rx', '0deg');
        floats.forEach((f) => { f.style.setProperty('--fx', '0px'); f.style.setProperty('--fy', '0px'); });
      });
    }
  }

  /* ─────────── Révélations au scroll ─────────── */
  $$('[data-stagger]').forEach((group) => {
    $$(':scope > .reveal', group).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`));
  });

  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));

    const steps = $('#steps');
    if (steps) {
      const stepsIo = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { steps.classList.add('is-inview'); stepsIo.disconnect(); }
      }, { threshold: 0.3 });
      stepsIo.observe(steps);
    }
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ─────────── Navigation : état actif + indicateur ─────────── */
  const nav = $('#nav');
  const navLinks = $$('[data-nav]');
  const indicator = $('.nav-indicator');
  const linkFor = (id) => navLinks.find((a) => a.getAttribute('href') === `#${id}`);

  function setActive(link) {
    navLinks.forEach((a) => {
      const on = a === link;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (!indicator) return;
    if (link) {
      indicator.style.left = `${link.offsetLeft}px`;
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.classList.add('is-visible');
    } else {
      indicator.classList.remove('is-visible');
    }
  }

  const sections = $$('main section[id]');
  function updateActive() {
    const probe = window.innerHeight * 0.38;
    let activeId = null;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { activeId = s.id; break; }
    }
    setActive(activeId ? linkFor(activeId) : null);
  }

  /* ─────────── Scroll : progression, nav, timeline ─────────── */
  const progress = $('.scroll-progress span');
  const timeline = $('#timeline');
  const timelineFill = $('#timeline-fill');
  let ticking = false;

  function onScroll() {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    nav.classList.toggle('is-scrolled', y > 12);
    updateActive();

    if (timeline && timelineFill) {
      const r = timeline.getBoundingClientRect();
      const p = (window.innerHeight * 0.62 - r.top) / r.height;
      timelineFill.style.transform = `scaleY(${Math.max(0, Math.min(1, p))})`;
    }
  }
  const requestScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(requestScroll);
  onScroll();

  /* ─────────── Menu mobile ─────────── */
  const toggle = $('#nav-toggle');
  const menu = $('#mobile-menu');
  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!menu.hidden && !nav.contains(e.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ─────────── Cartes : halo qui suit le curseur ─────────── */
  if (finePointer) {
    $$('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ─────────── Contact : copie de l'e-mail ─────────── */
  const copyBtn = $('#copy-email');
  if (copyBtn) {
    const label = $('span', copyBtn);
    copyBtn.addEventListener('click', async () => {
      const email = $('#contact-email').textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        label.textContent = 'Copié';
        copyBtn.classList.add('is-copied');
      } catch {
        label.textContent = 'Copie impossible';
      }
      setTimeout(() => { label.textContent = 'Copier'; copyBtn.classList.remove('is-copied'); }, 2000);
    });
  }

  /* ─────────── Contact : formulaire → messagerie ─────────── */
  const form = $('#contact-form');
  if (form) {
    const note = $('#form-note');
    const defaultNote = note.textContent;
    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field) field.classList.remove('is-invalid');
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      $$('input, textarea', form).forEach((input) => {
        const ok = input.checkValidity();
        input.closest('.field').classList.toggle('is-invalid', !ok);
        if (!ok && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) {
        note.textContent = 'Merci de compléter les champs indiqués.';
        note.className = 'form-note is-error';
        firstInvalid.focus();
        return;
      }
      const data = new FormData(form);
      const subject = data.get('subject').trim() || `Message de ${data.get('name').trim()}`;
      const body = `${data.get('message').trim()}\n\n— ${data.get('name').trim()}\n${data.get('email').trim()}`;
      window.location.href = `mailto:fofepharel@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.textContent = 'Votre messagerie s\'ouvre avec le message prêt à être envoyé.';
      note.className = 'form-note is-ok';
      setTimeout(() => { note.textContent = defaultNote; note.className = 'form-note'; }, 6000);
    });
  }
})();
