const hero = document.querySelector('.hero');
const fxToggle = document.querySelector('#signal-toggle');
const fxLabel = document.querySelector('#signal-label');
const playToggle = document.querySelector('#play-toggle');
const playStatus = document.querySelector('#play-status');
const tapeTime = document.querySelector('#tape-time');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let playing = false;
let elapsed = 0;
let lastTick = performance.now();
let retuneTimer;

function renderTransport() {
  document.body.classList.toggle('tape-paused', !playing);
  playToggle.innerHTML = playing ? 'Ⅱ <span>PAUSE</span>' : '▶ <span>PLAY</span>';
  playToggle.setAttribute('aria-label', playing ? 'Pause tape animation' : 'Play tape animation');
  playToggle.setAttribute('aria-pressed', String(!playing));
  playStatus.textContent = playing ? 'PLAY ▶' : 'PAUSE Ⅱ';
}
function renderTime() {
  const seconds = Math.floor(elapsed / 1000);
  tapeTime.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
}
function retune() {
  clearTimeout(retuneTimer);
  hero.classList.remove('is-retuning');
  if (motionPreference.matches || document.body.classList.contains('signal-off')) return;
  void hero.offsetWidth;
  hero.classList.add('is-retuning');
  retuneTimer = setTimeout(() => hero.classList.remove('is-retuning'), 1150);
}
function setEffects(enabled) {
  document.body.classList.toggle('signal-off', !enabled);
  fxToggle.setAttribute('aria-pressed', String(enabled));
  fxLabel.textContent = enabled ? 'VHS FX ON' : 'VHS FX OFF';
}
fxToggle.addEventListener('click', () => setEffects(document.body.classList.contains('signal-off')));
playToggle.addEventListener('click', () => {
  playing = !playing;
  lastTick = performance.now();
  renderTransport();
});
const channels = JSON.parse(hero.dataset.channels);
function selectChannel(channel) {
  hero.dataset.channel = channel;
  document.querySelector('#screen-channel').textContent = channels[channel][0];
  document.querySelector('#hero-caption').textContent = channels[channel][1];
  elapsed = 0;
  lastTick = performance.now();
  renderTime();
  retune();
}
document.querySelectorAll('[data-select-channel]').forEach(button => {
  button.addEventListener('click', () => {
    selectChannel(button.dataset.selectChannel);
    document.querySelector('#channel-announcement').textContent = `Now playing: ${channels[button.dataset.selectChannel][0]}`;
    document.querySelector('#top').scrollIntoView({ behavior: motionPreference.matches ? 'instant' : 'smooth' });
    playToggle.focus({ preventScroll: true });
  });
});
document.querySelector('#rewind').addEventListener('click', () => selectChannel('all'));
document.addEventListener('visibilitychange', () => { lastTick = performance.now(); });
setInterval(() => {
  const now = performance.now();
  if (playing && !document.hidden) elapsed += now - lastTick;
  lastTick = now;
  renderTime();
}, 250);
motionPreference.addEventListener('change', () => {
  if (motionPreference.matches) { playing = false; setEffects(false); renderTransport(); }
});
setEffects(!motionPreference.matches);
renderTransport();
document.querySelector('#year').textContent = new Date().getFullYear();

// Native modal keeps the covered page out of the keyboard and accessibility order.
const intro = document.querySelector('#intro-screen');
const introPlay = document.querySelector('#intro-play');
const introBeam = document.querySelector('.crt-beam');
let introOpening = false;
let introTimeout;
function finishIntro() {
  if (!intro.open) return;
  clearTimeout(introTimeout);
  intro.close();
  document.body.classList.remove('intro-active');
  intro.classList.remove('is-opening');
  playing = !motionPreference.matches;
  lastTick = performance.now();
  renderTransport();
  const heading = hero.querySelector('h1');
  heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: true });
}
function openScreen() {
  if (introOpening) return;
  introOpening = true;
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (motionPreference.matches) { finishIntro(); return; }
  introPlay.setAttribute('aria-disabled', 'true');
  intro.classList.add('is-opening');
  introTimeout = setTimeout(finishIntro, 1400);
}
introPlay.addEventListener('click', openScreen);
introBeam.addEventListener('animationend', event => {
  if (event.animationName === 'crt-power-on') finishIntro();
});
intro.addEventListener('cancel', event => { event.preventDefault(); finishIntro(); });
// Shared article links should return straight to the collection, without an intro.
if (!location.hash) {
  intro.showModal();
  document.body.classList.add('intro-active');
} else {
  playing = !motionPreference.matches;
  renderTransport();
}
