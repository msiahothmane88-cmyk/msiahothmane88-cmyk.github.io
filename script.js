// Adapted from the supplied MotionSites HTML implementation.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const row1El = document.getElementById('marqueeRow1');
const row2El = document.getElementById('marqueeRow2');
const topics = ['Artificial intelligence', 'Robotics', 'Intelligent systems'];
[row1El, row2El].forEach((row, index) => {
  row.setAttribute('aria-hidden', 'true');
  const words = index ? [...topics].reverse() : topics;
  for (let copy = 0; copy < 4; copy++) words.forEach(text => {
    const tile = document.createElement('span');
    tile.className = 'marquee-tile';
    tile.textContent = text;
    row.appendChild(tile);
  });
});
const textContainer = document.getElementById('animatedText');
const aboutText = textContainer.textContent;
textContainer.setAttribute('aria-label', aboutText);
textContainer.textContent = '';
aboutText.split(/(\s+)/).forEach(word => {
  if (/^\s+$/.test(word)) { textContainer.append(document.createTextNode(word)); return; }
  const wrapper = document.createElement('span');
  wrapper.className = 'word';
  wrapper.setAttribute('aria-hidden', 'true');
  for (const character of word) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = character;
    wrapper.append(span);
  }
  textContainer.append(wrapper);
});
document.documentElement.classList.add('motion-ready');
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.style.transitionDelay = motionPreference.matches ? '0ms' : `${entry.target.dataset.delay || 0}ms`;
    entry.target.classList.add('visible');
    fadeObserver.unobserve(entry.target);
  });
}, { rootMargin: '50px', threshold: 0 });
document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));
const marqueeSection = document.getElementById('marqueeSection');
const projectsSection = document.getElementById('focus');
const chars = [...textContainer.querySelectorAll('.char')];
const cards = [...document.querySelectorAll('.project-card')];
const clamp = value => Math.max(0, Math.min(1, value));
function handleMarqueeScroll() {
  const rect = marqueeSection.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return;
  const offset = (innerHeight - rect.top) * 0.3;
  // Start one copy off-screen so the right-moving row never exposes a blank edge.
  const cycle = row1El.scrollWidth / 4;
  row1El.style.transform = `translateX(${-cycle + offset % cycle}px)`;
  row2El.style.transform = `translateX(${-offset % cycle}px)`;
}
function handleTextScroll() {
  const rect = textContainer.getBoundingClientRect();
  const progress = clamp((innerHeight * .8 - rect.top) / (rect.height + innerHeight * .3));
  chars.forEach((char, i) => { char.style.opacity = .25 + .75 * clamp((progress - i / chars.length + .1) / .15); });
}
function handleProjectScale() {
  const rect = projectsSection.getBoundingClientRect();
  const progress = clamp(-rect.top / Math.max(1, projectsSection.scrollHeight - innerHeight));
  cards.forEach((card, index) => {
    const start = index / cards.length;
    const target = 1 - (cards.length - 1 - index) * .03;
    card.style.transform = `scale(${1 - (1 - target) * clamp((progress - start) / (1 - start))})`;
  });
}
let scheduled = false;
function updateScroll() {
  scheduled = false;
  if (motionPreference.matches) return;
  handleMarqueeScroll(); handleTextScroll(); handleProjectScale();
}
function scheduleScroll() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); }
}
const magnetWrap = document.getElementById('magnetWrap');
const magnetInner = document.getElementById('magnetInner');
function resetMagnet() { magnetInner.style.transform = ''; }
window.addEventListener('pointermove', e => {
  if (motionPreference.matches || !finePointer.matches || e.pointerType !== 'mouse') return;
  const rect = magnetWrap.getBoundingClientRect();
  if (rect.bottom < 0) return;
  const x = e.clientX - (rect.left + rect.width / 2);
  const y = e.clientY - (rect.top + rect.height / 2);
  const active = Math.abs(x) < rect.width / 2 + 150 && Math.abs(y) < rect.height / 2 + 150;
  magnetInner.style.transition = active ? 'transform .3s ease-out' : 'transform .6s ease-in-out';
  magnetInner.style.transform = active ? `translate3d(${x / 3}px,${y / 3}px,0)` : '';
}, { passive: true });
document.documentElement.addEventListener('pointerleave', resetMagnet);
window.addEventListener('blur', resetMagnet);
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', scheduleScroll, { passive: true });
motionPreference.addEventListener('change', () => {
  resetMagnet();
  chars.forEach(char => char.style.opacity = '');
  cards.forEach(card => card.style.transform = '');
  row1El.style.transform = row2El.style.transform = 'translateX(0)';
  scheduleScroll();
});
document.fonts.ready.then(scheduleScroll);
scheduleScroll();

// Cache the self-contained site after a successful online visit; links remain native.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .catch(error => console.warn('Offline support could not be initialized:', error));
  }, { once: true });
}


// tel: is the baseline action. Chrome only accepts HTTP(S) browser fallback URLs,
// so a rejected editor intent returns to a cached dialog with a user-tapped tel link.
const dialerFallbackVisit = new URL(location.href).searchParams.get('contact') === 'dialer';
const androidChrome = /Android/i.test(navigator.userAgent)
  && /(?:Chrome|Chromium)\//i.test(navigator.userAgent)
  && !/; wv\)/i.test(navigator.userAgent);
if (androidChrome && !dialerFallbackVisit) {
  const fallback = new URL('./', document.baseURI);
  fallback.searchParams.set('contact', 'dialer');
  const parts = [
    'action=android.intent.action.INSERT',
    'type=vnd.android.cursor.dir/contact',
    'S.name=' + encodeURIComponent('Othmane Elmsiah'),
    'S.phone=' + encodeURIComponent('+212671862817'),
    'S.browser_fallback_url=' + encodeURIComponent(fallback.href),
  ];
  document.querySelectorAll('[data-add-contact]').forEach(link => {
    link.href = 'intent:#Intent;' + parts.join(';') + ';end';
  });
}
const contactDialer = document.getElementById('contactDialer');
if (dialerFallbackVisit) {
  if (typeof contactDialer.showModal === 'function') contactDialer.showModal();
  else document.querySelector('[data-add-contact]')?.focus();
}
document.getElementById('closeContactDialer').addEventListener('click', () => contactDialer.close());
