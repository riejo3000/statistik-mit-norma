// Reiner Pausenspaß mit Norma. Kein Lernstoff, zählt nicht für Plan, Kugeln oder Serie.
import { norma } from './norma.js';
export const FUN = [
  { id: 'huepf', name: 'Norma hüpft', desc: 'Über Wecker, Bücher und Folienstapel. Kekse einsammeln.', how: 'Tippen oder Leertaste: hüpfen. In der Luft nochmal: Doppelsprung.', make: hop },
  { id: 'fang', name: 'Keksregen', desc: 'Kekse fangen, Weckern ausweichen.', how: 'Finger, Maus oder Pfeiltasten: Norma läuft hinterher.', make: rain }];
const INK = '#1B1636', rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)], TAU = Math.PI * 2;
const TALK = ['Cardio. Freiwillig. Wer bin ich?', 'Meine Ausläufer flattern!', 'Das ist ein Ausreißer nach oben.', 'Keks ist auch eine Variable.', 'Nicht der Wecker!', 'Ich spüre meine Varianz.', 'Sofa ist in dieser Richtung, oder?', 'Weiter so. Ich schwitze normalverteilt.'];
const OUCH = ['Aua.', 'Hab ich absichtlich gemacht.', 'Der stand da vorher nicht.', 'Au, mein Modus.'];

/* ---------- Zeichnen ---------- */
const shape = (c, fill, path, w = 3.5) => { c.beginPath(); path(c); c.fillStyle = fill; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke() } };
const box = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r), disc = (x, y, r) => c => c.arc(x, y, r, 0, TAU);
const line = (c, w, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = w; c.strokeStyle = INK; c.stroke() };
// Ursprung jeweils unten in der Mitte
const THINGS = {
  wecker: { w: 40, h: 50, draw(c, t) { c.rotate(Math.sin(t * 40) * .05); line(c, 5, [[-11, -6], [-15, 0]]); line(c, 5, [[11, -6], [15, 0]]); shape(c, '#FF9DB6', disc(-12, -42, 8)); shape(c, '#FF9DB6', disc(12, -42, 8)); shape(c, '#FF4F81', disc(0, -23, 20)); shape(c, '#fff', disc(0, -23, 13), 2.5); line(c, 3, [[0, -32], [0, -23], [7, -20]]) } },
  buecher: { w: 54, h: 44, draw(c) { shape(c, '#6F86F5', box(-27, -15, 54, 15, 3)); shape(c, '#FF9DB6', box(-22, -30, 46, 15, 3)); shape(c, '#fff', box(-25, -44, 44, 14, 3)); line(c, 3, [[-17, -15], [-17, 0]]); line(c, 3, [[-12, -30], [-12, -15]]); line(c, 3, [[-15, -44], [-15, -30]]) } },
  tasse: { w: 40, h: 36, draw(c, t) { shape(c, 'transparent', disc(19, -19, 8)); shape(c, '#fff', c => { c.moveTo(-18, -34); c.lineTo(18, -34); c.lineTo(14, 0); c.lineTo(-14, 0); c.closePath() }); shape(c, '#8A4B2A', c => c.ellipse(0, -34, 18, 4.5, 0, 0, TAU), 3); c.globalAlpha = .7; for (const x of [-6, 5]) { c.beginPath(); c.moveTo(x, -43); c.quadraticCurveTo(x + Math.sin(t * 3 + x) * 6, -50, x, -57); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke() } } },
  folien: { w: 46, h: 62, draw(c) { for (let i = 0; i < 4; i++) shape(c, '#fff', box(-23 + (i % 2) * 4, -14 - i * 13, 42, 14, 2), 3); shape(c, '#FFC91F', box(-20, -62, 40, 12, 3), 3); line(c, 2.5, [[-12, -56], [12, -56]]) } } };
const cookie = (c, x, y, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); shape(c, '#E2A35C', disc(0, 0, 13), 3); for (const [u, v] of [[-5, -4], [4, -6], [6, 4], [-3, 5]]) shape(c, '#5B2E17', disc(u, v, 2.4), 0); c.restore() };
const heart = (c, x, y, fill) => { c.save(); c.translate(x, y); shape(c, fill, c => { c.moveTo(0, 9); c.bezierCurveTo(-18, -3, -9, -15, 0, -6); c.bezierCurveTo(9, -15, 18, -3, 0, 9) }, 3); c.restore() };
const thing = (c, k, x, y, t) => { c.save(); c.translate(x, y); THINGS[k].draw(c, t); c.restore() };

/* ---------- Bühne: gemeinsam für beide Spiele ---------- */
export function pause(el, id, { look, best, calm, over }) {
  const F = FUN.find(f => f.id === id), ctl = new AbortController(), opt = { signal: ctl.signal };
  el.innerHTML = `<div class="arc"><canvas aria-hidden="true"></canvas><div class="arc-n">${norma(look, 'idle')}</div><p class="arc-s"><b>0</b><span>Rekord ${best || 0}</span></p><div class="bub arc-b" hidden></div><div class="arc-m"><h2 tabindex="-1">${F.name}</h2><p>${F.how}</p><button class="btn">Los</button></div></div>`;
  const st = el.firstChild, cv = st.querySelector('canvas'), c = cv.getContext('2d'), nb = st.querySelector('.arc-n'), ns = nb.firstChild, msg = st.querySelector('.arc-m'), bub = st.querySelector('.arc-b'), num = st.querySelector('.arc-s b');
  const col = v => { cv.style.color = `var(${v})`; return getComputedStyle(cv).color };
  const w = { W: 420, H: 500, t: 0, x: 0, pts: 0, lives: 3, safe: 0, bits: [], keys: {}, calm, C: {}, G: 0 };
  let k = 1, mode = 'ready', last = 0, mood = '', said = 0, shown = -1;
  const fit = () => { const a = st.clientWidth, b = st.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!a) return; k = Math.min(b / 400, a / 420); w.W = a / k; w.H = b / k; w.G = w.H - Math.min(190, w.H * .25); cv.width = a * d; cv.height = b * d; c.setTransform(k * d, 0, 0, k * d, 0, 0); w.C = { bg: col('--bg'), hill: col('--hill'), far: col('--hill2') }; if (mode !== 'run') paint() };
  const face = m => { if (m !== mood) ns.setAttribute('class', 'norma ' + (mood = m)) };
  w.say = (t, s = 2.2) => { bub.textContent = t; bub.hidden = false; said = w.t + s };
  w.puff = (x, y, fill, n = 6) => { if (!calm) for (let i = 0; i < n; i++) w.bits.push({ x, y, vx: rnd(-110, 110), vy: rnd(-190, -30), l: .5, fill }) };
  w.hit = () => { if (w.safe > w.t) return; w.lives--; w.safe = w.t + 1.4; w.say(any(OUCH), 1.4); if (w.lives <= 0) end() };
  const g = F.make(w);
  function paint() {
    const { W, H, G } = w; c.fillStyle = w.C.bg; c.fillRect(0, 0, W, H); shape(c, '#FF7FA0', disc(W * .82, H * .2, 30), 0);
    c.globalAlpha = .5; c.fillStyle = w.C.far; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) { const u = (((x + (calm ? 0 : w.x * .25)) % 460) - 230) / 85; c.lineTo(x, G + 20 - 130 * Math.exp(-u * u / 2)) } c.lineTo(W, H); c.fill(); c.globalAlpha = 1;
    c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, H + 9); for (let x = -5; x <= W + 10; x += 10) c.lineTo(x, g.ground(x)); c.lineTo(W + 10, H + 9); c.fillStyle = w.C.hill; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    g.draw(c); for (const b of w.bits) { c.globalAlpha = Math.max(0, b.l * 2); shape(c, b.fill, disc(b.x, b.y, 4), 0) } c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) heart(c, 24 + i * 30, 26, i < w.lives ? '#FF4F81' : '#ffffff55');
    const n = g.norma(), S = 104 * k; nb.style.cssText = `width:${S}px;transform:translate(${n.x * k - S / 2}px,${n.y * k - S * .935}px) rotate(${n.r || 0}rad) scale(${n.sx || 1},${n.sy || 1});opacity:${w.safe > w.t && mode === 'run' && Math.sin(w.t * 26) > .3 ? .35 : 1}`;
    if (!bub.hidden) { const bw = bub.offsetWidth; bub.style.left = Math.max(8, Math.min(st.clientWidth - bw - 8, n.x * k - 20)) + 'px'; bub.style.top = Math.max(50, n.y * k - S - bub.offsetHeight - 6) + 'px' }
    if (shown !== Math.floor(w.pts)) num.textContent = shown = Math.floor(w.pts);
  }
  function tick(now) {
    if (!st.isConnected) return ctl.abort(); if (mode !== 'run') return; const dt = Math.min(.034, (now - last) / 1000); last = now; w.t += dt; g.step(dt);
    w.bits = w.bits.filter(b => { b.l -= dt; b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.l > 0 }); if (w.t > said) bub.hidden = true;
    if (mode === 'run') { face(w.safe > w.t + .5 ? 'oops' : g.glad() ? 'happy' : 'idle'); requestAnimationFrame(tick) } paint();
  }
  const go = () => { if (mode === 'over' || mode === 'run') return; mode = 'run'; msg.hidden = true; st.classList.add('on'); document.activeElement?.blur?.(); last = performance.now(); requestAnimationFrame(tick) };
  const halt = () => { if (mode !== 'run') return; mode = 'pause'; msg.innerHTML = '<h2>Pause</h2><p>Norma wartet. Darin ist sie sehr gut.</p><button class="btn">Weiter</button>'; msg.hidden = false; msg.querySelector('.btn').focus({ preventScroll: true }) };
  const end = () => { mode = 'over'; const p = Math.floor(w.pts), rec = p > (best || 0); face('oops'); setTimeout(() => { if (st.isConnected) { ctl.abort(); over(p, rec) } }, 900) };
  const px = e => (e.clientX - st.getBoundingClientRect().left) / k;
  st.addEventListener('pointerdown', e => { if (e.target.closest('.arc-m')) return; e.preventDefault(); if (mode === 'run') g.down(px(e)) }, opt);
  st.addEventListener('pointermove', e => mode === 'run' && g.move?.(px(e)), opt); addEventListener('pointerup', () => g.up?.(), opt);
  msg.addEventListener('click', e => e.target.closest('.btn') && go(), opt);
  addEventListener('keydown', e => { if (!st.isConnected) return ctl.abort(); if (mode !== 'run') return; if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(e.code)) { e.preventDefault(); w.keys[e.code] = true; if (!e.repeat && (e.code === 'Space' || e.code === 'ArrowUp')) g.down(null) } if (e.code === 'KeyP' || e.code === 'Escape') halt() }, opt);
  addEventListener('keyup', e => { w.keys[e.code] = false; if (e.code === 'Space' || e.code === 'ArrowUp') g.up?.() }, opt);
  document.addEventListener('visibilitychange', () => document.hidden && halt(), opt); matchMedia('(orientation:portrait)').addEventListener('change', halt, opt);
  const ro = new ResizeObserver(() => st.isConnected ? fit() : ro.disconnect()); ro.observe(st); fit(); msg.querySelector('.btn').focus({ preventScroll: true });
  return { halt, pts: () => Math.floor(w.pts) };
}

/* ---------- Spiel 1: Hüpfen ---------- */
function hop(w) {
  const NX = 84, JUMP = 810, GRAV = 2200; let y = 0, vy = 0, jumps = 0, sq = 0, next = 520, obs = [], bis = [], talk = 150, held = false;
  const v = () => Math.min(225 + w.x * .012, 470, w.W * 1.02), ground = x => w.G + Math.sin((x + w.x) / 95) * 7;
  const spawn = () => { const X = w.x + w.W + 60, k = any(w.x < 1500 ? ['tasse', 'wecker', 'buecher'] : Object.keys(THINGS)); obs.push({ k, x: X });
    if (Math.random() < .55) for (const [dx, h] of [[-46, 104], [0, 132], [46, 104]]) bis.push({ x: X + dx, h }); else for (let i = 0; i < 3; i++) bis.push({ x: X + v() * .5 + i * 34, h: 34 });
    next = w.x + v() * rnd(1.05, Math.max(1.35, 1.9 - w.x / 20000)) };
  return { ground, glad: () => y > 8,
    down() { if (jumps < 2) { vy = jumps ? JUMP * .85 : JUMP; jumps++; held = true; sq = -.16; w.puff(NX, ground(NX) - y, '#fff', 4) } }, up() { if (held && vy > 330) vy = 330; held = false },
    step(dt) { w.x += v() * dt; w.pts += v() * dt / 40; vy -= GRAV * dt; y += vy * dt; if (y <= 0) { if (vy < -300) { sq = .2; w.puff(NX, ground(NX), '#fff', 3) } y = vy = jumps = 0 } sq *= Math.exp(-9 * dt);
      if (w.x > next) spawn(); if (w.pts > talk) { w.say(any(TALK)); talk += rnd(160, 240) }
      for (const o of obs) { const T = THINGS[o.k], d = Math.abs(o.x - w.x - NX), low = y < T.h - 10; if (!o.hit && low && d < T.w / 2 - 5 + (y > T.h * .5 ? 12 : 19)) { o.hit = true; w.hit() } }
      bis = bis.filter(b => { if (Math.hypot(b.x - w.x - NX, b.h - y - 42) < 42) { w.pts += 10; w.puff(b.x - w.x, ground(b.x - w.x) - b.h, '#FFC91F'); return false } return b.x > w.x - 40 }); obs = obs.filter(o => o.x > w.x - 60) },
    draw(c) { for (const o of obs) thing(c, o.k, o.x - w.x, ground(o.x - w.x) + 1, w.t); for (const b of bis) cookie(c, b.x - w.x, ground(b.x - w.x) - b.h + (w.calm ? 0 : Math.sin(w.t * 5 + b.x) * 3), w.t) },
    norma: () => ({ x: NX, y: ground(NX) - y, r: y > 4 ? -.08 : w.calm ? 0 : Math.sin(w.t * 15) * .07, sx: 1 + sq, sy: 1 - sq }) };
}

/* ---------- Spiel 2: Keksregen ---------- */
function rain(w) {
  let x = null, to = null, vx = 0, next = .4, fall = [], glad = 0, talk = 12; const ground = () => w.G;
  return { ground, glad: () => glad > w.t, down(p) { if (p != null) to = p }, move(p) { to = p },
    step(dt) { x ??= w.W / 2; to ??= x; const key = (w.keys.ArrowRight ? 1 : 0) - (w.keys.ArrowLeft ? 1 : 0); if (key) to = x + key * 60; to = Math.max(34, Math.min(w.W - 34, to)); const old = x; x += Math.max(-620 * dt, Math.min(620 * dt, to - x)); vx = (x - old) / dt;
      if (w.t > next) { const lvl = Math.min(1, w.t / 75), r = Math.random(); fall.push({ k: r < .3 + lvl * .2 ? 'wecker' : r > .975 && w.lives < 3 ? 'herz' : 'keks', x: rnd(30, w.W - 30), y: -30, v: rnd(170, 230) + lvl * 190 }); next = w.t + rnd(.45, .85) - lvl * .28 }
      if (w.t > talk) { w.say(any(TALK)); talk = w.t + rnd(12, 18) }
      fall = fall.filter(f => { f.y += f.v * dt; const mid = f.k === 'wecker' ? f.y - 23 : f.y, near = Math.abs(f.x - x) < (f.k === 'wecker' ? 34 : 46) && mid > w.G - 72 && mid < w.G - 6;
        if (near) { if (f.k === 'wecker') { w.puff(f.x, mid, '#FF4F81'); w.hit() } else { if (f.k === 'herz') w.lives++; w.pts += 10; glad = w.t + .4; w.puff(f.x, mid, '#FFC91F') } return false }
        if (f.y > w.G + 6) { w.puff(f.x, w.G, f.k === 'keks' ? '#E2A35C' : '#FF9DB6', 4); return false } return true }) },
    draw(c) { for (const f of fall) f.k === 'wecker' ? thing(c, 'wecker', f.x, f.y, w.t) : f.k === 'herz' ? heart(c, f.x, f.y, '#FF4F81') : cookie(c, f.x, f.y, w.calm ? 0 : f.y / 60) },
    norma: () => ({ x: x ?? w.W / 2, y: w.G, r: Math.max(-.16, Math.min(.16, vx / 3000)) + (w.calm || Math.abs(vx) < 30 ? 0 : Math.sin(w.t * 16) * .06) }) };
}
