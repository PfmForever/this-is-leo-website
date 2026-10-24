const filter = new URLSearchParams(location.search).get('from');
const validFilter = ['code', 'camera', 'drums'].includes(filter) ? filter : 'all';
const home = document.querySelector('#eject-link').href.split('#')[0];
const libraryURL = `${home}#library${validFilter === 'all' ? '' : `/${validFilter}`}`;
document.querySelectorAll('#eject-link, #return-library, .reader-library-link, .brand').forEach(link => { link.href = libraryURL; });
document.querySelectorAll('#next-tape .tape-card').forEach(link => {
  if (validFilter !== 'all') {
    const url = new URL(link.href);
    url.searchParams.set('from', validFilter);
    link.href = url.href;
  }
});

const headings = [...document.querySelectorAll('#article-sections h2')];
const tocLinks = [...document.querySelectorAll('#article-toc a')];
const body = document.querySelector('#article-body');
headings.forEach(heading => heading.setAttribute('tabindex', '-1'));
let scheduled = false;
function updateReading() {
  const start = body.getBoundingClientRect().top + scrollY - 120;
  const end = body.getBoundingClientRect().bottom + scrollY - innerHeight;
  const progress = Math.max(0, Math.min(1, (scrollY - start) / Math.max(1, end - start)));
  document.querySelector('#reading-progress').style.transform = `scaleX(${progress})`;
  let active = 0;
  headings.forEach((heading, index) => { if (heading.getBoundingClientRect().top <= 180) active = index; });
  tocLinks.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scheduled = false;
}
function scheduleUpdate() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateReading); }
}
window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
new ResizeObserver(scheduleUpdate).observe(body);
updateReading();
document.fonts.ready.then(updateReading);
