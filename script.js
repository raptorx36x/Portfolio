'use strict';

/**
 * Portfolio BTS SIO SLAM — comportements
 *  1. Lien actif dans la navigation (IntersectionObserver)
 *  2. Menu mobile accessible (clic, Échap, clic extérieur)
 *  3. Apparition des blocs au défilement (une seule fois)
 */

const MOBILE_QUERY = window.matchMedia('(max-width: 900px)');

/* ---------- 1. Navigation active ---------- */
function initActiveNav() {
  const links = [...document.querySelectorAll('.nav-link')];
  const linkById = new Map(links.map((link) => [link.hash.slice(1), link]));
  const sections = [...linkById.keys()]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((link) => {
      const isActive = link === linkById.get(id);
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  // Zone de détection : bande située vers le haut de l'écran
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: '-20% 0px -70% 0px' }
  );

  sections.forEach((section) => observer.observe(section));
  if (sections[0]) setActive(sections[0].id);

  // Les dernières sections sont courtes : on active la dernière
  // quand on atteint le bas de la page.
  window.addEventListener(
    'scroll',
    () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && sections.length) setActive(sections[sections.length - 1].id);
    },
    { passive: true }
  );
}

/* ---------- 2. Menu mobile ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('navTree');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    toggle.textContent = open ? '✕' : '☰';
  };

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));

  nav.addEventListener('click', (event) => {
    if (event.target.closest('.nav-link')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!nav.classList.contains('is-open')) return;
    if (!nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });

  // Referme le menu si on repasse en affichage bureau
  MOBILE_QUERY.addEventListener('change', (event) => {
    if (!event.matches) setOpen(false);
  });
}

/* ---------- 3. Apparition au défilement ---------- */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target); // une seule passe
      });
    },
    { threshold: 0.1 }
  );

  items.forEach((el) => observer.observe(el));
}

initActiveNav();
initMobileMenu();
initReveal();
