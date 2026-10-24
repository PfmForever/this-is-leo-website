
const library = document.querySelector('#library');
const personal = document.querySelector('#personal-sections');
const toggle = document.querySelector('#library-toggle');
const grid = document.querySelector('#tape-grid');
const cards = [...grid.querySelectorAll('.tape-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const allowedFilters = ['all', 'code', 'camera', 'drums'];
let currentFilter = 'all';
let renderedFilter;

function renderTapes(filter) {
  currentFilter = filter;
  if (renderedFilter === filter) return;
  const selected = cards.filter(card => filter === 'all' || card.dataset.channel === filter);
  cards.forEach(card => {
    card.hidden = !selected.includes(card);
    const url = new URL(card.href);
    if (filter === 'all') url.searchParams.delete('from');
    else url.searchParams.set('from', filter);
    card.href = url.href;
  });
  document.querySelector('#library-empty').hidden = selected.length > 0;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  document.querySelector('#library-count').textContent = `${String(selected.length).padStart(2, '0')} TAPES ON THE SHELF`;
  document.querySelector('[data-filter="all"] span').textContent = String(cards.length).padStart(2, '0');
  renderedFilter = filter;
}

function applyLocation() {
  const [view, candidate] = location.hash.slice(1).split('/');
  const showLibrary = view === 'library';
  const filter = allowedFilters.includes(candidate) ? candidate : 'all';
  library.hidden = !showLibrary;
  personal.hidden = showLibrary;
  toggle.setAttribute('aria-pressed', String(showLibrary));
  toggle.querySelector('.toggle-indicator').textContent = showLibrary ? '↶' : '↗';
  document.querySelector('#deck-side').textContent = showLibrary ? 'SIDE B' : 'SIDE A';
  document.querySelector('#deck-caption').textContent = showLibrary ? 'STORIES WORTH KEEPING.' : 'A WORK IN PROGRESS, ALWAYS.';
  document.querySelector('#footer-side').textContent = showLibrary ? 'END OF SIDE B ■' : 'END OF SIDE A ■';
  document.body.classList.toggle('library-active', showLibrary);
  if (showLibrary) renderTapes(filter);
  document.querySelector('.skip').href = showLibrary ? '#library' : '#about';
}

function navigate(hash, scroll = false) {
  if (location.hash !== hash) history.pushState(null, '', hash);
  applyLocation();
  if (scroll) document.querySelector('#deck-controls').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
}

toggle.addEventListener('click', () => navigate(library.hidden ? `#library${currentFilter === 'all' ? '' : `/${currentFilter}`}` : '#about', true));
document.querySelector('#back-to-personal').addEventListener('click', () => {
  navigate('#about', true);
  toggle.focus({ preventScroll: true });
});
filters.forEach(button => button.addEventListener('click', () => navigate(button.dataset.filter === 'all' ? '#library' : `#library/${button.dataset.filter}`)));

// Reveal the requested personal section before the browser follows an anchor.
document.querySelectorAll('a[href="#about"], a[href="#things"], a[href="#contact"]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const hash = link.getAttribute('href');
    navigate(hash);
    const target = document.querySelector(hash);
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});
window.addEventListener('popstate', applyLocation);
window.addEventListener('hashchange', applyLocation);
applyLocation();

// A direct library link (including "eject" from an article) opens at the shelf.
if (location.hash.startsWith('#library')) {
  requestAnimationFrame(() => document.querySelector('#deck-controls').scrollIntoView({ behavior: 'instant' }));
}
