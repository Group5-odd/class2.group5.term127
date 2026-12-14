// Shared: nav, bamboo-blind page transition, scroll reveals, lazy video play, background music.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- bamboo blind (mành tre) transition ---- */
const blind = document.createElement('div');
blind.className = 'blind';
blind.setAttribute('aria-hidden', 'true');
blind.innerHTML = '<span class="cord"></span>' + '<i></i>'.repeat(14);
document.body.append(blind);
const slats = $$('i', blind);
function setBlind(open, cb) {
  slats.forEach((s, k) => {
    // rolling up: bottom slats go first; rolling down: top slats first
    s.style.transitionDelay = (reduce ? 0 : (open ? (13 - k) : k) * 35) + 'ms';
  });
  blind.classList.toggle('up', open);
  if (cb) setTimeout(cb, reduce ? 0 : 14 * 35 + 550);
}
requestAnimationFrame(() => setTimeout(() => setBlind(true), 80));
addEventListener('pageshow', e => { if (e.persisted) setBlind(true); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return;
  e.preventDefault();
  sessionStorage.setItem('musicT', music ? music.currentTime : 0);
  setBlind(false, () => (location.href = a.href));
});

/* ---- nav ---- */
const nav = $('.nav');
if (nav) {
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('ul a', nav).forEach(a => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
  $('.burger', nav)?.addEventListener('click', () => nav.classList.toggle('open'));
  let last = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('hide', y > 200 && y > last && !nav.classList.contains('open'));
    last = y;
  }, { passive: true });
}

/* ---- reveal on scroll ---- */
$$('.slats').forEach(el => { const b = document.createElement('div'); b.className = 'bars'; b.innerHTML = '<b></b>'.repeat(10); el.append(b);
  $$('b', b).forEach((x, k) => (x.style.transitionDelay = k * 60 + 'ms')); });
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .18 });
$$('.rv,.slats,.step,[data-count]').forEach(el => io.observe(el));

/* count-up numbers */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, t0 = performance.now();
  const tick = t => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: .5 });
$$('[data-count]').forEach(el => cio.observe(el));

/* autoplay muted loops only while visible */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
}), { threshold: .25 });
$$('video[data-auto]').forEach(v => { v.muted = true; v.loop = true; v.playsInline = true; vio.observe(v); });

/* hero parallax */
const heroBg = $('.hero .bg');
if (heroBg && !reduce) addEventListener('scroll', () => { heroBg.style.transform = `translateY(${scrollY * .3}px) scale(1.05)`; }, { passive: true });

/* timeline progress line */
const tl = $('.timeline');
if (tl) {
  const fill = $('.fill', tl);
  addEventListener('scroll', () => {
    const r = tl.getBoundingClientRect();
    fill.style.height = Math.max(0, Math.min(r.height, innerHeight * .6 - r.top)) + 'px';
  }, { passive: true });
}

/* ---- music: assets/nhac.mp3, first 30 s on loop (per brief). Button hides if file is missing. ---- */
let music = null;
const sb = $('.sound');
if (sb) {
  music = new Audio('assets/nhac.mp3');
  music.preload = 'metadata';
  music.volume = .45;
  music.addEventListener('error', () => (sb.hidden = true));
  music.addEventListener('timeupdate', () => { if (music.currentTime >= 30) music.currentTime = 0; });
  const t = +sessionStorage.getItem('musicT') || 0;
  const on = sessionStorage.getItem('music') === 'on';
  const label = () => (sb.textContent = music.paused ? '♪ Bật nhạc' : '♪ Tắt nhạc');
  sb.addEventListener('click', () => {
    if (music.paused) { music.play(); sessionStorage.setItem('music', 'on'); }
    else { music.pause(); sessionStorage.setItem('music', 'off'); }
    label();
  });
  if (on) { music.currentTime = t; music.play().then(label).catch(label); }
  label();
}
