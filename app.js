{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- header: mobile menu, active link, back-to-top ---------- */
const top = $('.top');
$('.menu').addEventListener('click', () => top.classList.toggle('open'));
$$('.top nav a').forEach(a => a.addEventListener('click', () => top.classList.remove('open')));
const navIo = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('.top nav a').forEach(a => navIo.observe($(a.getAttribute('href'))));
const totop = $('#totop');
addEventListener('scroll', () => totop.classList.toggle('show', scrollY > innerHeight), { passive: true });
totop.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

/* ---------- reveal ---------- */
const rvIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvIo.unobserve(e.target); } }), { threshold: .15 });
$$('.rv').forEach(el => rvIo.observe(el));

/* ---------- background music: YouTube track, 0:23–1:24 on loop ---------- */
const START = 23, END = 84;
const music = { want: false, ducks: 0, player: null, ready: false };
const pebble = $('#playMusic'), mini = $('#mini'), note = $('#musicNote');
const ytTag = document.createElement('script');
ytTag.src = 'https://www.youtube.com/iframe_api';
document.head.append(ytTag);
window.onYouTubeIframeAPIReady = () => {
  music.player = new YT.Player('yt', {
    width: 1, height: 1, videoId: 'dgR3cczL3P0',
    playerVars: { start: START, end: END, controls: 0, playsinline: 1, rel: 0, disablekb: 1 },
    events: {
      onReady: () => { music.ready = true; if (music.want && !music.ducks) startTrack(); },
      onStateChange: e => {
        // loop the excerpt; never let it stop while it is meant to play
        if (e.data === YT.PlayerState.ENDED && music.want && !music.ducks) startTrack();
        if (e.data === YT.PlayerState.PAUSED && music.want && !music.ducks) music.player.playVideo();
      },
    },
  });
};
setInterval(() => { // end= alone is unreliable after a seek
  const p = music.player;
  if (music.ready && music.want && !music.ducks && p.getCurrentTime && p.getCurrentTime() >= END) p.seekTo(START, true);
}, 500);
function startTrack() {
  if (!music.ready) return;
  const t = music.player.getCurrentTime ? music.player.getCurrentTime() : 0;
  if (t < START || t >= END) music.player.seekTo(START, true);
  music.player.playVideo();
}
function musicUI() {
  const on = music.want && !music.ducks;
  pebble.setAttribute('aria-pressed', music.want);
  pebble.setAttribute('aria-label', music.want ? 'Pause background music' : 'Play background music');
  $('#pIcon').setAttribute('d', music.want ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z');
  note.textContent = !music.want ? 'Tap to play music' : music.ducks ? 'Music paused while a video plays with sound' : 'Now playing';
  mini.classList.toggle('show', music.want);
  mini.classList.toggle('paused', !on);
  $('i', mini).textContent = music.want ? '❚❚' : '▶';
  $('#miniTxt').textContent = !music.want ? 'Music off' : music.ducks ? 'Paused for video' : 'Music on';
}
function toggleMusic() {
  music.want = !music.want;
  if (music.want) { if (!music.ducks) startTrack(); }
  else if (music.ready) music.player.pauseVideo();
  musicUI();
}
pebble.onclick = toggleMusic;
mini.onclick = toggleMusic;
// a video with sound pauses the music; music comes back when it stops
function duck(on) {
  music.ducks = Math.max(0, music.ducks + (on ? 1 : -1));
  if (music.ready) { if (music.ducks) music.player.pauseVideo(); else if (music.want) startTrack(); }
  musicUI();
}

/* ---------- videos: muted loops play only while visible ---------- */
const vIo = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.closest('.slides') || v.classList.contains('on')) v.play().catch(() => {}); }
  else { v.pause(); if (!v.muted) setSound(v, false); }
}), { threshold: .2 });
$$('video[data-auto]').forEach(v => { v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); vIo.observe(v); });

function setSound(v, on) {
  const b = v.parentElement.querySelector('.snd');
  if (on === !v.muted) return;
  v.muted = !on;
  if (on) { v.currentTime = 0; v.play().catch(() => {}); }
  duck(on);
  if (b) { b.setAttribute('aria-pressed', on); b.textContent = on ? '🔇 Mute' : '🔊 Play with sound'; }
}
$$('.snd').forEach(b => { const v = b.parentElement.querySelector('video'); b.onclick = () => setSound(v, v.muted); });
// videos with their own controls (the documentary) pause the music while they play with sound
$$('video[controls]').forEach(v => {
  let ducked = false;
  const sync = () => { const on = !v.paused && !v.muted && v.volume > 0; if (on !== ducked) { ducked = on; duck(on); } };
  ['play', 'pause', 'ended', 'volumechange'].forEach(t => v.addEventListener(t, sync));
});

/* ---------- art slideshow ---------- */
{
  const box = $('#artSlides'), items = [...box.children], dots = $('#artDots'); let i = 0, timer;
  dots.innerHTML = items.map((_, k) => `<button type="button" aria-label="Show clip ${k + 1}"></button>`).join('');
  const show = k => {
    items[i].classList.remove('on'); items[i].pause();
    i = (k + items.length) % items.length;
    items[i].classList.add('on'); items[i].play().catch(() => {});
    $$('button', dots).forEach((b, n) => b.setAttribute('aria-current', n === i));
  };
  $$('button', dots).forEach((b, n) => b.onclick = () => { clearInterval(timer); show(n); });
  show(0);
  timer = setInterval(() => show(i + 1), 6000);
}

/* ---------- game: pick the right stalk, three cuts ---------- */
{
  const g = $('#g1'), msg = $('.msg', g); let hits = 0, done = false;
  const say = (t, ok) => { msg.textContent = t; msg.classList.toggle('ok', !!ok); };
  $$('.stalk', g).forEach(s => s.addEventListener('click', () => {
    if (done) return;
    s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
    if (s.dataset.k === 'young') return say('Too young — the strips would not be durable enough.');
    if (s.dataset.k === 'old') return say('Too mature — the strips would lack flexibility.');
    if (++hits < 3) return say(`Cut ${hits} of 3… keep going!`);
    s.classList.add('fall'); done = true; say('Well chosen: flexible and durable.', true);
  }));
  $('.reset', g).onclick = () => { hits = 0; done = false; $$('.stalk', g).forEach(s => s.classList.remove('fall')); say('Tap the stalk you would harvest.'); };
}

/* ---------- game: trim strips with a slider ---------- */
{
  const g = $('#g3'), box = $('.peel', g), inp = $('input', g), msg = $('.msg', g);
  let n;
  const deal = () => { n = 6 + Math.floor(Math.random() * 10); box.innerHTML = '<i></i>'.repeat(n); }; // 6–15 strips per section
  inp.oninput = () => {
    const v = +inp.value; box.style.setProperty('--p', v + '%');
    msg.classList.toggle('ok', v >= 100);
    msg.textContent = v >= 100 ? `Done! This section gave ${n} thin strips.` : v ? `Trimmed ${v}%…` : 'Drag along the whole length of the stalk.';
  };
  $('.reset', g).onclick = () => { deal(); inp.value = 0; inp.oninput(); };
  deal();
}

/* ---------- patterns ---------- */
// 16×16 motifs drawn from the team's mat photos: true = raised (light) strip
const PATTERNS = {
  pear: { name: 'Pear blossom', img: 'assets/img/hoa-le.jpg', f: (x, y) => {
    const dx = Math.abs(x - 7.5), dy = Math.abs(y - 7.5), c = Math.max(dx, dy), d = dx + dy;
    if (c >= 7) return true; if (c >= 6) return false;
    return ((c <= 3.5 || d <= 6) && !(c <= 2.5 || d <= 5)) || c <= 0.5 || (d <= 2 && c <= 1.5 && dx !== dy); } },
  tomato: { name: 'Tomato blossom', img: 'assets/img/hoa-ca-chua.jpg', f: (x, y) => [7, 5, 3, 0].includes(Math.floor(Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)))) },
  laivan: { name: 'Lài vằn', img: 'assets/img/lai-van.jpg', f: (x, y) => {
    const dx = Math.abs(x - 7.5), dy = Math.abs(y - 7.5), c = Math.floor(Math.max(dx, dy));
    if (c === 7) return true; if (c === 6 || c === 3 || c === 1) return false;
    if (c === 5 || c === 4) return dx === dy || (dx > dy ? Math.floor(dy) % 2 === 0 : Math.floor(dx) % 2 === 0);
    return true; } },
};

/* journey list (pattern gallery) */
{
  const J = [
    ['Pear blossom', 'Bóoc mác lì', 'assets/img/hoa-le.jpg', 'Bóoc mác lì — small eight-pointed blossoms, each framed in its own square.'],
    ['Tomato blossom', 'Bóoc mác chẻ', 'assets/img/hoa-ca-chua.jpg', 'Bóoc mác chẻ — squares nested inside squares, row after row.'],
    ['Lài vằn', 'Striped rings', 'assets/img/lai-van.jpg', 'Lài vằn — rings of short stripes framing each square.'],
    ['Combinations', 'Mixed motifs', 'assets/img/ket-hop.jpg', 'Different motifs joined together on a single mat.'],
  ];
  const list = $('#journey .jlist'), view = $('#jview'); let cur = 0, timer;
  list.insertAdjacentHTML('beforeend', J.map((j, k) => `<button type="button" role="tab" id="jt${k}" aria-controls="jview"><span>0${k + 1}</span><div>${j[0]}<small>${j[1]}</small></div></button>`).join(''));
  view.innerHTML = J.map(j => `<img src="${j[2]}" alt="${j[0]} pattern on a floral mat" loading="lazy">`).join('') + '<p id="jcap"></p>';
  const tabs = $$('button', list), imgs = $$('img', view);
  const show = k => {
    cur = k;
    tabs.forEach((t, n) => t.setAttribute('aria-selected', n === k));
    imgs.forEach((im, n) => im.classList.toggle('on', n === k));
    $('#jcap').textContent = J[k][3];
  };
  tabs.forEach((t, k) => t.onclick = () => { clearInterval(timer); show(k); });
  list.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return; e.preventDefault(); clearInterval(timer);
    const k = (cur + (e.key === 'ArrowDown' ? 1 : -1) + J.length) % J.length; show(k); tabs[k].focus();
  });
  show(0);
  timer = setInterval(() => show((cur + 1) % J.length), 5000);
}

/* tap-the-mat game */
{
  const mat = $('#mat'), tgt = $('#tgt'), tabs = $('#tapgame .gtabs'), scoreEl = $('#score'), bar = $('#gbar'), msg = $('#gmsg'), real = $('#real');
  let key = 'pear', goal = [], paint = null, autoT = null, won = false;
  mat.innerHTML = '<i></i>'.repeat(256); tgt.innerHTML = '<i></i>'.repeat(256);
  const cells = $$('i', mat), tcells = $$('i', tgt);
  tabs.innerHTML = Object.entries(PATTERNS).map(([k, p]) => `<button type="button" data-k="${k}">${p.name}</button>`).join('');
  $$('button', tabs).forEach(b => b.onclick = () => select(b.dataset.k));
  function select(k) {
    key = k; won = false; clearInterval(autoT);
    $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    goal = Array.from({ length: 256 }, (_, i) => PATTERNS[k].f(i % 16, i >> 4));
    tcells.forEach((c, i) => c.classList.toggle('on', goal[i]));
    cells.forEach(c => c.classList.remove('on', 'hint'));
    real.classList.remove('show'); $('#realImg').src = PATTERNS[k].img; $('#realImg').alt = PATTERNS[k].name + ' on a real mat';
    score();
  }
  function score() {
    const ok = cells.reduce((n, c, i) => n + (c.classList.contains('on') === goal[i]), 0);
    const pct = Math.floor(ok / 2.56);
    scoreEl.textContent = pct; bar.style.width = pct + '%';
    if (pct === 100 && !won) { won = true; mat.classList.remove('done'); void mat.offsetWidth; mat.classList.add('done'); real.classList.add('show'); }
    if (pct < 100) won = false;
    msg.textContent = pct === 100 ? `Beautiful! You have woven the ${PATTERNS[key].name} pattern.` : '';
  }
  const flip = (c, v) => { if (c.classList.contains('on') === v) return; c.classList.toggle('on', v); c.classList.remove('hint', 'pop'); void c.offsetWidth; c.classList.add('pop'); };
  const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.parentNode === mat ? el : null; };
  mat.addEventListener('pointerdown', e => {
    const c = at(e); if (!c) return; clearInterval(autoT);
    try { mat.setPointerCapture(e.pointerId); } catch {}
    paint = !c.classList.contains('on'); flip(c, paint); score();
  });
  mat.addEventListener('pointermove', e => { if (paint === null) return; const c = at(e); if (c) { flip(c, paint); score(); } });
  addEventListener('pointerup', () => (paint = null));
  $('#hint').onclick = () => { cells.forEach((c, i) => c.classList.toggle('hint', c.classList.contains('on') !== goal[i])); };
  $('#clear').onclick = () => { clearInterval(autoT); cells.forEach(c => c.classList.remove('on', 'hint')); score(); };
  $('#auto').onclick = () => {
    clearInterval(autoT); let r = 0;
    autoT = setInterval(() => { for (let x = 0; x < 16; x++) flip(cells[r * 16 + x], goal[r * 16 + x]); score(); if (++r === 16) clearInterval(autoT); }, reduce ? 0 : 110);
  };
  select('pear');
}

/* ---------- rolling mat over the documentary ---------- */
{
  const reel = $('#reel'), mat = $('#rmat'), roll = $('#roll'), hint = $('#rhint'), btn = $('#rollBtn');
  { // draw the mat face as a graphic: pear-blossom tile, raised strips light, recessed dark
    const S = 10, cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = cv.height = 16 * S;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const up = PATTERNS.pear.f(x, y);
      g.fillStyle = up ? '#ecd6a6' : '#a9793f'; g.fillRect(x * S, y * S, S, S);
      g.strokeStyle = up ? 'rgba(150,105,50,.35)' : 'rgba(60,35,10,.35)'; g.lineWidth = 1.5;
      for (let k = 2; k < S; k += 3) { g.beginPath(); if (up) { g.moveTo(x * S + k, y * S); g.lineTo(x * S + k, y * S + S); } else { g.moveTo(x * S, y * S + k); g.lineTo(x * S + S, y * S + k); } g.stroke(); }
    }
    $('.face', mat).style.setProperty('--matimg', `url(${cv.toDataURL()})`);
  }
  let p = 0, startY = 0, startP = 0, drag = false, anim;
  const draw = () => {
    mat.style.clipPath = `inset(0 0 ${p * 100}% 0)`;
    roll.style.top = (1 - p) * 100 + '%';
    roll.style.setProperty('--d', 26 + p * 46 + 'px');
    roll.style.opacity = p >= 1 ? 0 : 1;
    hint.style.opacity = p > .05 ? 0 : 1;
    mat.style.pointerEvents = p >= 1 ? 'none' : '';
    btn.textContent = p >= 1 ? 'Unroll the mat' : 'Roll up the mat';
  };
  const go = to => {
    cancelAnimationFrame(anim); const from = p, t0 = performance.now(), dur = reduce ? 1 : 700;
    const step = t => { const k = Math.min(1, (t - t0) / dur); p = from + (to - from) * (1 - Math.pow(1 - k, 3)); draw(); if (k < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  mat.addEventListener('pointerdown', e => { drag = true; startY = e.clientY; startP = p; cancelAnimationFrame(anim); try { mat.setPointerCapture(e.pointerId); } catch {} });
  mat.addEventListener('pointermove', e => { if (!drag) return; p = Math.max(0, Math.min(1, startP + (startY - e.clientY) / reel.clientHeight)); draw(); });
  const end = () => { if (!drag) return; drag = false; go(p > .3 ? 1 : 0); };
  mat.addEventListener('pointerup', end); mat.addEventListener('pointercancel', end);
  mat.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(1); } });
  btn.onclick = () => go(p >= 1 ? 0 : 1);
  draw();
}

/* ---------- reader poll (kept in this browser) ---------- */
{
  const poll = $('#poll'), note = $('#pollnote');
  let mine = null; try { mine = localStorage.getItem('tjem-vote'); } catch {}
  const render = v => {
    $$('button', poll).forEach(b => { const on = b.dataset.k === v; b.setAttribute('aria-pressed', on); $('i', b).style.width = on ? '100%' : 0; $('.v', b).textContent = on ? '✓' : ''; });
    note.textContent = v ? 'Thank you for voting! You can change your choice at any time.' : 'Tap a pattern to vote.';
  };
  $$('button', poll).forEach(b => b.onclick = () => { try { localStorage.setItem('tjem-vote', b.dataset.k); } catch {} render(b.dataset.k); });
  render(mine);
}
}
