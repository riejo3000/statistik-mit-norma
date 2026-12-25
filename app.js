import * as L from './logik.js';
import { norma, LOOKS, say } from './norma.js';
import { GAMES } from './spiele.js';
import { FUN, pause } from './pause.js';
import { SCI, NACHFRAGEN } from './forschung.js';

const KEY = 'maya-statistik-v1', view = document.getElementById('view'), dlg = document.getElementById('dlg'), root = document.body;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const EXAMS = [['2027-02-24', 'Reha, 1. Termin'], ['2027-03-14', 'Reha, 2. Termin'], ['2027-02-18', 'Versorgung, 1. Termin'], ['2027-03-24', 'Versorgung, 2. Termin']];
const PLANS = ['der Kaffee durchläuft', 'ich in der Bahn sitze', 'ich Zähne geputzt habe', 'ich sonst scrollen würde'];
let LEC = [], BITES = [], ITEMS = [], GLOS = [], bite = {}, item = {}, s = L.freshState(), canSave = true;

// Gespeicherten oder importierten Stand auf bekannte Felder und Typen zurechtstutzen
const clean = n => {
  const f = L.freshState(), num = x => Number.isFinite(+x) ? +x : 0, obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, arr = x => Array.isArray(x) ? x : [];
  const map = (o, ok, fn) => Object.fromEntries(Object.entries(obj(o)).filter(([k]) => ok(k)).map(([k, v]) => [k, fn(obj(v), v)])); n = obj(n);
  const day = /^\d{4}-\d\d-\d\d$/.test(n.exam), r = obj(n.round), m = obj(n.mock), z = obj(n.last), ids = a => arr(a).length > 0 && a.every(i => item[i]), sels = o => map(o, k => item[k], (_, v) => [0, 1, 2, 3].map(i => arr(v)[i] === true ? true : arr(v)[i] === false ? false : null));
  const steps = arr(r.steps).filter(x => bite[x?.b] && ['pre', 'learn', 'new', 'rev', 'again'].includes(x.mode)).map(x => ({ b: x.b, mode: x.mode, ...(item[x.q] ? { q: x.q } : {}) }));
  return { ...f, exam: day ? n.exam : f.exam, examSet: day && n.examSet === true, mins: [10, 20, 40].includes(n.mins) ? n.mins : f.mins, plan: String(n.plan || ''), look: LOOKS.some(l => l.id === n.look) ? n.look : f.look, focus: LEC.some(l => l.id === n.focus) ? n.focus : '', still: n.still === true,
    c: map(n.c, k => bite[k], v => ({ lv: Math.min(5, Math.max(0, num(v.lv))), due: num(v.due), last: num(v.last), lap: num(v.lap), ...(v.trap ? { trap: num(v.trap) } : {}) })), q: map(n.q, k => item[k], v => ({ n: num(v.n), ok: num(v.ok), last: num(v.last) })), log: map(n.log, k => /^\d+$/.test(k), v => ({ n: num(v.n), ok: num(v.ok), neu: num(v.neu), lern: num(v.lern) })),
    sure: [0, 1].map(i => num(arr(n.sure)[i])), rounds: num(n.rounds), balls: f.balls.map((_, i) => num(arr(n.balls)[i])), flags: arr(n.flags).filter(x => item[x]), best: map(n.best, k => GAMES.some(g => g.id === k), (_, v) => /^\d+\/\d+$/.test(v) ? v : ''), fun: Object.fromEntries(FUN.map(g => [g.id, Math.max(0, Math.floor(num(obj(n.fun)[g.id])))])), mocks: arr(n.mocks).map(x => ({ d: num(x?.d), n: num(x?.n), p: num(x?.p) })),
    round: steps.length ? { kind: String(r.kind), day: num(r.day), show: bite[r.show] ? r.show : '', full: r.full === true, seen: map(r.seen, k => bite[k], () => 1), again: map(r.again, k => bite[k], (_, v) => num(v)), steps, i: num(r.i), right: num(r.right), asked: num(r.asked) } : null,
    mock: ids(m.ids) ? { ids: m.ids, i: Math.min(m.ids.length - 1, Math.max(0, num(m.i))), sel: sels(m.sel), used: num(m.used) } : null, last: ids(z.ids) ? { ids: z.ids, sel: sels(z.sel), used: num(z.used) } : null };
};
const load = () => { try { const t = localStorage.getItem(KEY); if (t) s = clean(JSON.parse(t)) } catch { canSave = false } };
// Safari (auf iPhone und iPad jeder Browser) hält den Speicher eingebetteter Seiten nur bis zum Beenden. Auf claude.ai läuft die App in so einem Rahmen.
const forgets = self !== top && /AppleWebKit/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent), mobile = navigator.maxTouchPoints > 1;
const warn = () => forgets ? `<b>Achtung: ${mobile ? 'Dieser Browser' : 'Safari'} vergisst deinen Stand, sobald du ihn beendest.</b> Unter <a href="https://riejo3000.github.io/statistik-mit-norma/" target="_blank" rel="noopener" style="color:inherit">Normas eigener Adresse</a> bleibt er erhalten. Nimm beim Umzug deinen Code mit.` : '';
const backup = () => navigator.clipboard.writeText(enc({ ...s, round: null })).then(() => toast('Code kopiert. Leg ihn in eine Notiz.'), () => { leave(); location.hash = '#mehr'; toast('Kopieren ging nicht. Nimm „Code kopieren“ unter „Mehr“.') });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { canSave = false } };
const today = () => L.dayNo();
const html = h => { const f = view.contains(document.activeElement) || document.activeElement === root; view.innerHTML = h; scrollTo(0, 0); const t = f && view.querySelector('#stem,h1,h2,h3'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }) } };
const on = (sel, fn, r = view) => r.querySelectorAll(sel).forEach(e => e.addEventListener('click', ev => fn(e, ev)));
const toast = t => { document.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; (dlg.open ? dlg : root).append(d); setTimeout(() => d.remove(), 2600) };
const lecNo = l => +l.id.slice(2), lecLabel = l => lecNo(l) ? `${lecNo(l)}. ${l.title}` : `${l.title}: die Grundlagen`;
const lecName = id => LEC.find(l => l.id === id)?.title || id;
const solid = id => (s.c[id]?.lv || 0) >= L.SOLID;
const openDlg = h => { dlg.innerHTML = h; const t = dlg.querySelector('h2'); t.tabIndex = -1; t.autofocus = true; dlg.showModal(); dlg.scrollTop = 0; on('[data-close]', () => dlg.close(), dlg) };
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });

/* ---------- Start ---------- */
const curve = (W, H) => { const base = H - 58, top = Math.max(60, base - Math.max(130, H * .42)), sg = W * .17; return x => base - top * Math.exp(-(((x - W / 2) / sg) ** 2) / 2) };
const flagX = i => .065 + i * .87 / (LEC.length - 1);
let sceneRO, shown;
function start() {
  shown = today(); if (s.round && (s.round.day !== shown || !s.round.asked && !s.round.i)) { galtonAdd(s.round.asked); s.round = null; save() }   // alte Runde: Kugeln gutschreiben, Rest plant sich neu
  const p = L.plan(s, BITES, shown), did = s.log[shown]?.n || 0, fresh = !Object.keys(s.c).length, r = s.round, free = !p.qs && !r;
  const dayBtn = p.qs ? `<button class="btn ghost" id="b-day">Tagesrunde, ca. ${p.minutes} Min.</button>` : '', left = r ? r.steps.slice(r.i).filter(x => x.mode !== 'learn').length : 0, ilias = shown <= L.parseDay('2027-01-13');
  const mood = did ? 'idle' : 'sleep', line = fresh ? 'Hi Maya. Ich bin Norma. Ich hab auch keinen Bock.' : free ? say('free') : say(did ? 'today' : 'sleep');
  html(`<div class="hero"><div class="top"><h1>${fresh ? 'Drei Fragen. Mehr nicht.' : free ? 'Heute hast du frei.' : did ? 'Läuft bei dir, Maya.' : 'Drei Fragen, Maya?'}</h1>
<div class="days">${s.examSet ? (p.left > 0 ? `<b>${p.left}</b>${p.left === 1 ? 'Tag' : 'Tage'} noch` : p.left === 0 ? '<b>Heute</b>ist Klausur' : 'Klausur vorbei') : ''}</div></div>
<div class="scene"><svg aria-hidden="true"></svg><div class="bub pop" aria-live="polite">${esc(line)}</div>${fresh ? '' : LEC.map((l, i) => `<button class="flag" data-l="${l.id}" aria-label="${esc(l.title)}"></button>`).join('')}<button class="n-pos" aria-label="Norma anstupsen">${norma(s.look, mood)}</button></div>
<div class="under${fresh ? ' solo' : ''}"><div><div class="row">${r ? `<button class="btn main" id="b-res">${left > 0 ? `Weitermachen, noch ${left}` : 'Runde abschließen'}</button>${r.kind !== 'day' && dayBtn || '<button class="btn ghost" id="b-short">Nur 3 Fragen</button>'}` : `<button class="btn main" id="b-short">${fresh ? 'Norma wecken' : 'Nur 3 Fragen'}</button>${fresh ? '' : dayBtn}`}</div>
<p style="margin:14px 0 12px">${fresh ? 'Du brauchst null Vorwissen, raten reicht. Dauert etwa drei Minuten.' : free ? `${p.due.length ? 'Dein Pensum für heute ist geschafft.' : 'Heute ist nichts fällig.'} Wer trotzdem will, darf.` : !p.qs ? 'Nur noch die angefangene Runde, dann ist für heute Schluss.' : `Heute im Plan: ${p.dueToday.length} zum Auffrischen, ${p.newToday} neu.${p.tight ? ' Es wird knapp bis zur Klausur, die Tagesrunde lohnt sich.' : ''}`}${s.plan && !did && !fresh ? ` Dein Moment: wenn ${esc(s.plan)}.` : ''}</p>${forgets ? `<p style="margin-bottom:0">${warn()}</p>` : ''}${forgets || fresh ? '<button class="link" id="b-code" style="display:block">Stand mit Code zurückholen</button>' : ''}
${fresh ? '' : `<div class="row" style="justify-content:space-between"><ul class="week" aria-label="Tage dieser Woche mit mindestens einer Frage">${L.weekDays(s, today()).map((d, i) => `<li class="${d.on ? 'on' : ''} ${d.now ? 'now' : ''}" aria-label="${['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][i]}: ${d.on ? 'gelernt' : 'offen'}">${'MDMDFSS'[i]}</li>`).join('')}</ul><b>${p.seen} von ${BITES.length} Häppchen angefangen, ${p.solid} sitzen</b></div>${ilias ? '<p style="margin-top:14px"><b>Nicht vergessen: Pflicht-Test in ILIAS, 7. bis 13. Januar.</b> Mehr dazu unter „Mehr“.</p>' : ''}<button class="link" id="b-fun">Null Bock? Erst mal mit Norma hüpfen</button>`}</div></div></div>
${fresh ? '' : `<div class="home2"><section class="card"><h3>Dein Galton-Brett</h3><canvas id="galt" role="img" aria-label="Verteilung deiner Kugeln"></canvas><p class="small mut">Jede Frage wirft eine Kugel, ein Spiel drei, egal ob richtig oder falsch. Mit der Zeit nähert sich die Form einer Normalverteilung. Bisher: ${s.balls.reduce((a, b) => a + b, 0)}.</p></section>
<section class="card"><h3>Womit weiter?</h3><p class="small mut">Neue Häppchen kommen zuerst aus:</p><select id="focus" aria-label="Vorlesung für neue Häppchen"><option value="">Norma entscheidet (der Reihe nach)</option>${LEC.map(l => `<option value="${l.id}" ${s.focus === l.id ? 'selected' : ''}>${esc(l.title)}</option>`).join('')}</select>${s.examSet ? '' : '<p style="margin-top:14px">Damit der Plan stimmt, fehlt noch dein Termin.</p><button class="btn ghost" id="b-set">Klausurtermin wählen</button>'}</section></div>`}`);
  const sc = view.querySelector('.scene'), draw = () => { const W = sc.clientWidth, H = sc.clientHeight; if (!W) return; const f = curve(W, H), pts = (k, dy) => { let d = `M0 ${H}`; for (let i = 0; i <= 60; i++) { const x = W * i / 60; d += `L${x.toFixed(1)} ${(f((x - W / 2) * k + W / 2) + dy).toFixed(1)}` } return d + `L${W} ${H}Z` };
    sc.querySelector('svg').innerHTML = `<circle cx="${W * .84}" cy="${H * .2}" r="${Math.min(46, W * .09)}" fill="light-dark(#FF7FA0,#FFE9B0)"/><path d="M${W * .06} ${H * .5}q18 -22 38 -8q20 -18 36 6q18 2 16 14h-96q-6 -10 6 -12Z" fill="light-dark(#fff,#3B2F6E)" opacity=".85"/>
<path d="M0 ${H}V${H * .74}C${W * .12} ${H * .74} ${W * .1} ${H * .42} ${W * .2} ${H * .42}S${W * .3} ${H * .8} ${W * .5} ${H * .8}S${W * .7} ${H * .5} ${W * .82} ${H * .5}S${W * .92} ${H * .76} ${W} ${H * .76}V${H}Z" style="fill:var(--hill2)" opacity=".55"/><path d="${pts(1, 0)}" style="fill:var(--hill)"/><path d="${pts(1, 0).replace(/^M0 \d+L/, 'M').replace(/L[\d.]+ \d+Z$/, '')}" fill="none" stroke="#1B1636" stroke-width="4"/>`;
    const done = p.solid / BITES.length, half = BITES.filter(b => s.c[b.id]).length / BITES.length, nx = W * Math.min(.93, .16 + .77 * (done * .7 + half * .3)), n = sc.querySelector('.n-pos'); n.style.left = nx + 'px'; n.style.top = f(nx) + 'px';
    const b = sc.querySelector('.bub'), bw = b.offsetWidth, bx = Math.max(12, Math.min(W - bw - 12, nx - bw * .3)); b.style.left = bx + 'px';
    const y0 = 4 + b.offsetHeight, y1 = f(nx) - 104, x1 = Math.max(bx + 24, Math.min(bx + bw - 24, nx + 8)); sc.querySelector('svg').innerHTML += (y1 - y0 > 45 ? [.2, .5, .78] : [.5]).map((t, i) => `<circle cx="${x1 + Math.sin(t * 3) * 7}" cy="${y0 + (y1 - y0) * t}" r="${9 - i * 2.2}" fill="#fff" stroke="#1B1636" stroke-width="3"/>`).join('');
    sc.querySelectorAll('.flag').forEach((g, i) => { const x = W * flagX(i), l = LEC[i], bs = BITES.filter(b => b.lec === l.id), t = bs.filter(b => solid(b.id)).length / bs.length, any = bs.some(b => s.c[b.id]); g.style.left = x + 'px'; g.style.top = f(x) + 'px'; g.className = 'flag' + (t === 1 ? ' full' : any ? ' some' : ''); g.innerHTML = `<span>${lecNo(l)}</span>` }) };
  sceneRO?.disconnect(); sceneRO = new ResizeObserver(draw); sceneRO.observe(sc); draw(); document.fonts?.ready.then(() => sc.isConnected && draw());
  on('.n-pos', b => { const g = b.querySelector('.norma'); g.classList.remove('sleep'); g.classList.add('idle', 'poke'); setTimeout(() => g.classList.remove('poke'), 460); view.querySelector('.scene .bub').textContent = say('poke'); draw() });
  on('.flag', b => lecSheet(b.dataset.l)); on('#b-code', () => { location.hash = '#mehr'; setTimeout(() => { const i = view.querySelector('#o-in'); i?.closest('.card').scrollIntoView(); i?.focus({ preventScroll: true }) }, 120) });
  on('#b-short', () => newRound('short')); on('#b-day', () => newRound('day')); on('#b-res', () => round()); on('#b-fun', () => fun('huepf', start)); on('#b-set', setup);
  view.querySelector('#focus')?.addEventListener('change', e => { s.focus = e.target.value; save() });
  const c = view.querySelector('#galt'); if (c) galton(c, 0);
}
function lecSheet(id) {
  const bs = BITES.filter(b => b.lec === id), n = bs.filter(b => solid(b.id)).length;
  openDlg(`<h2 id="dlg-t">${esc(lecName(id))}</h2>${LEC.find(l => l.id === id).intro ? `<p>${esc(LEC.find(l => l.id === id).intro)}</p>` : ''}<p class="mut">${n} von ${bs.length} Häppchen sitzen.</p><ul class="lec" style="list-style:none;padding:0">${bs.map(b => `<li class="row" style="padding:6px 0;flex-wrap:nowrap">${dots(b.id)}<span>${esc(b.title)}</span></li>`).join('')}</ul><div class="row"><button class="btn" id="d-go">Hier üben</button><button class="btn ghost" data-close>Zurück</button></div>`);
  on('#d-go', () => { dlg.close(); newRound('lec', id) }, dlg);
}
const dots = id => { const lv = s.c[id] ? Math.min(3, s.c[id].lv) : -1; return `<span class="dots" role="img" aria-label="${lv < 0 ? 'noch neu' : `Stufe ${lv} von 3`}">${[1, 2, 3].map(i => `<i class="${lv >= i ? 'on' : ''}"></i>`).join('')}</span>` };

/* Galton-Brett: neue Kugeln fallen, alte liegen schon im Fach */
function galton(cv, fall) {
  const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1), x = cv.getContext('2d'); if (!W) return; cv.width = W * d; cv.height = H * d; x.scale(d, d);
  const st = getComputedStyle(root), ink = st.color, B = s.balls, n = 11, dx = Math.min(W / 12, 34), x0 = W / 2 - 5 * dx, top = 10, pegH = H * .5, dy = pegH / 10, base = H - 4;
  const hill = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches) ? '#7F92FF' : '#2F49E0';
  const news = Array.from({ length: fall }, (_, i) => { const p = Array.from({ length: 10 }, () => Math.random() < .5 ? 0 : 1); return { p, k: p.reduce((a, b) => a + b, 0), t: i * 9 } });
  const cur = [...B]; for (const b of news) B[b.k]++;
  const paint = t => { x.clearRect(0, 0, W, H); const mx = Math.max(4, ...B), hh = H - top - pegH - 14;
    x.fillStyle = hill; for (let k = 0; k < n; k++) { const h = cur[k] / mx * hh; if (h) { x.beginPath(); x.roundRect(x0 + k * dx - dx * .4, base - h, dx * .8, h, 4); x.fill() } }
    x.fillStyle = ink; for (let r = 0; r < 10; r++) for (let k = 0; k <= r; k++) { x.beginPath(); x.arc(W / 2 + (k - r / 2) * dx, top + (r + .5) * dy, 2, 0, 7); x.fill() }
    let open = false; for (const b of news) { if (b.done) continue; const u = (t - b.t) / 5; if (u < 0) { open = true; continue } if (u >= 11.5) { b.done = 1; cur[b.k]++; continue } open = true;
      const r = Math.min(10, Math.floor(u)), f = u - r, at = q => b.p.slice(0, q).reduce((a, c) => a + c - .5, 0) * dx, px = r < 10 ? at(r) + (at(r + 1) - at(r)) * f : at(10), py = r < 10 ? top + (r + f) * dy - Math.sin(f * Math.PI) * dy * .35 : top + pegH + (u - 10) / 1.5 * hh * .8;
      x.beginPath(); x.arc(W / 2 + px, py, Math.min(7, dx * .26), 0, 7); x.fillStyle = '#FFC91F'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#1B1636'; x.stroke() } return open };
  if (!fall || calm) { B.forEach((v, i) => cur[i] = v); news.length = 0; paint(0); return }
  let t0; const tick = now => { t0 ??= now; if (paint((now - t0) / 17) && cv.isConnected) requestAnimationFrame(tick); else { B.forEach((v, i) => cur[i] = v); news.length = 0; cv.isConnected && paint(0) } }; requestAnimationFrame(tick);
}

/* ---------- Runde ---------- */
function newRound(kind, lec) { if (s.round?.asked) galtonAdd(s.round.asked); s.round = L.buildRound(s, BITES, today(), kind, lec); if (!s.round.steps.length) { s.round = null; toast('Gerade gibt es hier nichts zu üben.'); return } save(); round() }
const sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const head = (pct, label) => `<div class="rh"><button class="x" aria-label="Runde verlassen">×</button><div class="bar" role="progressbar" aria-label="Fortschritt" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><span class="small">${label}</span></div>`;
const asks = x => x.mode !== 'learn';
function round() {
  root.classList.add('play'); const r = s.round; if (bite[r.show]) return showBite(r.show, r.full); if (r.i >= r.steps.length) return finish();
  const st = r.steps[r.i]; if (!bite[st.b]) { r.i++; return round() }
  if (st.mode === 'learn') return showBite(st.b, true, () => { L.learned(s, st.b, today()); r.seen[st.b] = 1; r.i++; save(); round() });
  if (!st.q || !item[st.q]) { st.q = L.pickItem(s, ITEMS, st.b, r.steps.slice(0, r.i).map(x => x.q)).id; st.o = null; save() }
  const lines = { pre: say('pre'), new: 'Vorhin erklärt. Weißt du es noch?', again: 'Zweiter Versuch, andere Frage.', rev: 'Schon mal gesehen. Kram kurz im Kopf.' };
  ask(item[st.q], { pct: r.i / r.steps.length * 100, label: `${r.steps.slice(0, r.i + 1).filter(asks).length}/${r.steps.filter(asks).length}`, bub: lines[st.mode], pre: st.mode === 'pre', quit: () => leave(), done: (score, sure, sel, box) => after(st, item[st.q], score, sure, sel, box) });
}
function leave() { if (s.round && s.round.i >= s.round.steps.length) { s.round.show = ''; return finish() } root.classList.remove('play'); save(); if (location.hash === '#start' || !location.hash) start(); else location.hash = '#start' }

// Zeigt eine Frage. opt.mock: nur auswählen, keine Rückmeldung
function ask(q, opt) {
  const O = sh(q.options.map((o, i) => i)), sel = opt.sel ? [...opt.sel] : q.options.map(() => null), sc = q.type === 'sc';
  html(`${head(opt.pct, opt.label)}<div class="q">${opt.bub ? `<div class="side">${norma(s.look, 'think')}<div class="bub pop" aria-live="polite">${esc(opt.bub)}</div></div>` : ''}<p class="stem" id="stem" tabindex="-1">${esc(q.stem)}</p><p class="hint">${sc ? 'Genau eine Antwort stimmt.' : 'Kprim: Entscheide bei jeder Aussage einzeln.'}</p>${opt.mock || opt.pre ? '' : wordList([q.stem, ...q.options.map(o => o.t)].join(' '), bite[q.bite].lec, 'Spicken ist erlaubt. Die Frage zählt dann als geraten und kommt bald wieder.')}
<div class="opts">${O.map(i => sc ? `<button class="opt" data-i="${i}" aria-pressed="false">${esc(q.options[i].t)}</button>` : `<div class="kp" data-i="${i}" role="group" aria-labelledby="k${i}"><p id="k${i}">${esc(q.options[i].t)}</p><div class="tf"><button data-v="1" aria-pressed="false">Stimmt</button><button data-v="0" aria-pressed="false">Stimmt nicht</button></div></div>`).join('')}</div><div id="fb"></div></div>
<div class="dock"><div>${opt.mock ? `<div class="row"><button class="btn ghost" id="d-back" ${opt.first ? 'disabled' : ''}>Zurück</button><button class="btn" id="d-next">${opt.last ? 'Abgeben' : 'Weiter'}</button></div>` : opt.pre ? '<button class="btn wide" id="d-sure" disabled>Auflösen</button>' : '<p id="d-p">Wie sicher bist du?</p><div class="row"><button class="btn ghost" id="d-guess" disabled>Eher geraten</button><button class="btn" id="d-sure" disabled>Sicher</button></div>'}</div></div>`);
  const ready = () => sc ? sel.includes(true) : sel.every(v => v !== null), dock = view.querySelector('.dock');
  const paint = () => { view.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', sel[b.dataset.i] === true)); view.querySelectorAll('.kp').forEach(k => k.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', sel[k.dataset.i] === (b.dataset.v === '1')))); if (!opt.mock) dock.querySelectorAll('.btn').forEach(b => b.disabled = !ready()) };
  on('.opt', b => { sel.fill(null); sel[b.dataset.i] = true; paint(); opt.change?.(sel) }); on('.kp button', b => { sel[b.closest('.kp').dataset.i] = b.dataset.v === '1'; paint(); opt.change?.(sel) });
  on('.x', opt.quit); paint();
  if (opt.mock) { on('#d-back', opt.back); on('#d-next', opt.next); return }
  let sent = false, peek = false; view.querySelector('.wd')?.addEventListener('toggle', () => peek = true); const go = sure => { if (sent) return; sure = sure && !peek; sent = true; const score = L.scoreOf(q, sel); reveal(q, sel, score); opt.done(score, sure, sel, view.querySelector('#fb')) };
  on('#d-sure', () => go(!opt.pre)); on('#d-guess', () => go(false));
}
function reveal(q, sel, score) {
  const sc = q.type === 'sc';
  view.querySelectorAll('.opt,.kp').forEach(el => { const i = el.dataset.i, o = q.options[i], hit = sc ? o.ok : sel[i] === o.ok, show = sc ? (o.ok || sel[i]) : true; el.querySelectorAll('button').forEach(b => b.disabled = true); if (el.tagName === 'BUTTON') el.disabled = true;
    if (!show) return; el.classList.add(hit ? 'good' : 'bad'); if (sc) el.style.display = 'block'; else el.querySelector('.tf').remove();
    const w = document.createElement(sc ? 'span' : 'p'); w.className = 'why'; if (sc) w.style.display = 'block'; const verdict = sc ? (o.ok ? 'Richtig.' : 'Deine Wahl, stimmt nicht.') : `${hit ? 'Richtig erkannt:' : 'Leider nein:'} Die Aussage stimmt${o.ok ? '' : ' nicht'}.`;
    w.innerHTML = `<span class="tag">${verdict}</span> ${sc || !hit ? esc(o.why) : ''}`; el.append(w) });
}
function after(st, q, score, sure, sel, fb) {
  const r = s.round, d = today(), pre = st.mode === 'pre', right = score === 1; L.grade(s, q, score, sure, st.mode, d); r.asked++; if (right) r.right++;
  const learn = (pre || !right) && !r.seen[st.b], used = r.steps.slice(0, r.i + 1).map(x => x.q), more1 = !right && !pre && ITEMS.some(x => x.bite === st.b && !used.includes(x.id)) && L.requeue(r, st.b); if (learn) { r.seen[st.b] = 1; r.show = st.b; r.full = pre } r.i++; save();
  const k = pre ? (right ? 'preOk' : score ? 'half' : 'preNo') : right ? (sure ? 'ok' : 'lucky') : score ? 'half' : sure ? 'trap' : 'no';
  const n = view.querySelector('.side .norma'); if (n) { n.setAttribute('class', 'norma ' + (right ? 'happy' : 'oops')); view.querySelector('.side .bub').innerHTML = `<span class="vh">${right ? 'Richtig.' : score ? 'Halb richtig.' : 'Falsch.'} </span>${esc(say(k))}` }
  const rest = q.options.map((o, i) => [o, i]).filter(([o, i]) => q.type === 'sc' ? !o.ok && !sel[i] : sel[i] === o.ok);
  fb.innerHTML = `${more1 ? '<p class="small mut" style="margin-top:12px">Das kommt in dieser Runde nochmal, mit einer anderen Frage. Deshalb plus 1.</p>' : ''}${rest.length ? `<details><summary>${q.type === 'sc' ? 'Warum die anderen nicht?' : 'Begründung zu den erkannten Aussagen'}</summary>${rest.map(([o]) => `<p><b>${esc(o.t)}</b><br>${esc(o.why)}</p>`).join('')}</details>` : ''}<p class="src">${esc(q.src)} <button class="link small" id="flag">Frage unklar oder falsch?</button></p>`;
  on('#flag', b => { if (!s.flags.includes(q.id)) s.flags.push(q.id); save(); b.textContent = 'Gemerkt. Liste unter „Mehr“.'; b.disabled = true }, fb);
  const dock = view.querySelector('.dock>div'); dock.innerHTML = `<div class="row">${learn ? '' : '<button class="btn ghost" id="d-bite">Häppchen</button>'}<button class="btn" id="d-next">${learn ? 'Kurz erklärt' : 'Weiter'}</button></div>`;
  view.querySelector('.bar i').style.width = r.i / r.steps.length * 100 + '%'; on('#d-bite', () => showBite(st.b)); on('#d-next', () => learn ? showBite(st.b, pre) : round()); view.querySelector('#d-next').focus({ preventScroll: true });
  (view.querySelector('.side') || view).scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
}
const biteCard = b => `<article class="bite"><p class="hook">${esc(b.hook)}</p><h2>${esc(b.title)}</h2><p class="mk">${esc(b.merk)}</p><p>${esc(b.text)}</p><p class="ex"><b>Zum Beispiel:</b> ${esc(b.example)}</p><p class="src">${esc(b.src)}</p></article>`;
// Fachwörter: im Text gefundene Lexikon-Einträge als aufklappbarer Spickzettel
const dl = a => `<dl class="dl">${a.map(g => `<dt>${esc(g.t)}${a.some(x => x !== g && x.t.toLowerCase() === g.t.toLowerCase()) ? ` <span class="small mut">(VL ${g.lec.map(l => +l.slice(2)).join(', ')})</span>` : ''}</dt><dd>${esc(g.d)}</dd>`).join('')}</dl>`;
// Manche Wörter heißen je Vorlesung etwas anderes: zuerst zählt die eigene Vorlesung, dann Startklar, dann die nächstfrühere
const rank = (g, lec) => Math.min(...g.lec.map(l => l === lec ? 0 : l === 'vl00' ? 1 : l < lec ? 2 + +lec.slice(2) - +l.slice(2) : 20));
const wordList = (text, lec, note = '') => {
  const had = new Set(), a = GLOS.map(g => [g, rank(g, lec)]).sort((x, y) => x[1] - y[1]).filter(([g, k]) => { if (k === 20 && !(g.t.includes(' ') && text.toLowerCase().includes(g.t.toLowerCase()))) return false; const w = [...new Set(text.match(g.re) || [])]; if (!w.length || w.every(x => had.has(x)) || had.has(g.t)) return false; [g.t, ...g.alias].forEach(x => had.add(x)); return true }).slice(0, 12).map(x => x[0]);
  return a.length ? `<details class="wd"><summary>Spickzettel: ${a.length === 1 ? '1 Wort' : `${a.length} Wörter`} erklärt</summary>${note ? `<p class="small mut">${note}</p>` : ''}${dl(a)}</details>` : '' };
const zero = b => b.steps ? `<details class="wd"><summary>Von null erklärt</summary>${b.steps.map(t => `<p class="st">${esc(t)}</p>`).join('')}</details>` : '';
const cardWords = b => wordList([...(b.steps || []), b.text, b.merk, b.example].join(' '), b.lec);
// Häppchen zeigen. full: Norma erklärt erst Schritt für Schritt, danach kommt die Karte
function showBite(id, full, then) {
  const r = s.round, b = bite[id], S = full && b.steps || [], lec = LEC.find(l => l.id === b.lec), first = full && lec.intro && !BITES.some(x => x.lec === b.lec && x.id !== id && s.c[x.id]); let k = 0;
  html(`${head(r.i / r.steps.length * 100, S.length ? 'Erklärung' : '')}<div class="q"><div class="side">${norma(s.look, 'idle')}<div class="bub pop">${S.length ? esc(say('teach')) : 'Gelb reicht zur Not. Der Rest dauert eine halbe Minute.'}</div></div>${first ? `<section class="card intro"><h3>${lecNo(lec) ? `Neues Thema: ${esc(lec.title)}` : 'Erst mal die Grundlagen'}</h3><p>${esc(lec.intro)}</p></section>` : ''}${S.length ? `<h2>${esc(b.title)}</h2><div id="sts" aria-live="polite"></div>` : ''}<div id="crd">${S.length ? '' : biteCard(b) + zero(b) + cardWords(b)}</div></div><div class="dock"><div class="row"></div></div>`);
  const dock = view.querySelector('.dock .row'), end = then || (() => { r.show = ''; r.full = false; save(); round() }), last = () => { dock.innerHTML = `<button class="btn wide" id="d-next">${then || r.i < r.steps.length ? 'Verstanden, weiter' : 'Fertig'}</button>`; on('#d-next', end); view.querySelector('#d-next').focus({ preventScroll: true }) };
  const show = (el, top = el) => { const over = el.getBoundingClientRect().bottom - (innerHeight - 130); if (over > 0) scrollBy({ top: Math.min(over, top.getBoundingClientRect().top - 72), behavior: calm ? 'auto' : 'smooth' }) };
  const add = () => { const p = document.createElement('p'); p.className = 'st pop'; p.textContent = S[k++]; view.querySelector('#sts').append(p); dock.querySelector('#d-next').textContent = k < S.length ? `Weiter (${k}/${S.length})` : 'Und jetzt in kurz'; show(p, k === 1 && view.querySelector('.intro') || p) };
  const card = () => { const c = view.querySelector('#crd'); c.innerHTML = biteCard(b) + cardWords(b); last(); scrollBy({ top: c.getBoundingClientRect().top - 72, behavior: calm ? 'auto' : 'smooth' }) };
  on('.x', leave); if (!S.length) return last();
  dock.innerHTML = '<button class="btn ghost" id="d-skip">Kenn ich</button><button class="btn" id="d-next"></button>'; add(); on('#d-next', () => k < S.length ? add() : card()); on('#d-skip', card); view.querySelector('#d-next').focus({ preventScroll: true });
}
function finish() {
  const r = s.round, before = s.rounds; s.rounds++; s.round = null; const un = LOOKS.find(l => l.at === s.rounds && l.at > before), first = !s.examSet, p = L.plan(s, BITES, today()), next = LOOKS.find(l => l.at > s.rounds);
  if (un) s.look = un.id;
  html(`<div class="wrap end">${norma(s.look, 'party')}<h1>${r.right === r.asked ? 'Alles richtig' : 'Runde fertig'}</h1><p>${say('end')} ${r.right} von ${r.asked} richtig.</p>${un ? `<p class="unlock">Neu für Norma: ${esc(un.name)}. Sie trägt es schon.</p>` : next ? `<p class="small mut">Noch ${next.at - s.rounds} ${next.at - s.rounds === 1 ? 'Runde' : 'Runden'} bis: ${esc(next.name)}</p>` : ''}
<canvas id="galt" role="img" aria-label="${r.asked} neue Kugeln fallen ins Galton-Brett"></canvas><p class="small mut">${r.asked} neue Kugeln. Fehler zählen genauso, dabei lernst du am meisten.</p>
<div class="row">${first ? '<button class="btn" id="e-set">Klausurtermin wählen</button><button class="btn ghost" id="e-stop">Später</button>' : `<button class="btn" id="e-stop">Reicht für heute</button><button class="btn ghost" id="e-more">Noch 3 Fragen</button>`}</div>${forgets ? `<p class="small" style="margin-top:16px">${warn()}</p><button class="btn ghost" id="e-code">Code kopieren</button><br>` : ''}<button class="link" id="e-fun">Zur Belohnung: mit Norma hüpfen</button>${!first && p.qs ? `<p class="small mut" style="margin-top:16px">Heute im Plan bleiben ${p.qs} Fragen, etwa ${p.minutes} Min. Mini-Runden sind der Einstieg. Damit bis zur Klausur alles aus der App drankommt, braucht es meistens die Tagesrunde.</p>` : ''}</div>`);
  galton(view.querySelector('#galt'), r.asked); save(); on('#e-more', () => newRound('short')); on('#e-stop', leave); on('#e-fun', () => fun('huepf', leave)); on('#e-set', setup); on('#e-code', backup);
}
function setup() {
  openDlg(`<h2 id="dlg-t">Zwei Sachen, dann ist Ruhe</h2><fieldset class="seg" style="display:grid"><legend>Wann ist deine Klausur?</legend>${EXAMS.map(([d, n]) => `<label><input type="radio" name="ex" id="ex-${d}" value="${d}" ${s.examSet && s.exam === d ? 'checked' : ''}><span>${n}: ${L.fmtDay(L.parseDay(d))}</span></label>`).join('')}<label><input type="radio" name="ex" id="ex-x" value="x" ${s.examSet && !EXAMS.some(e => e[0] === s.exam) ? 'checked' : ''}><span>Anderes Datum</span></label></fieldset>
<div class="f" id="own" hidden><label for="ex-own">Datum</label><input type="date" id="ex-own" value="${s.exam}"></div><p class="small mut">Termine laut Folien der ersten Vorlesung. Bitte mit ILIAS oder KLIPS abgleichen.</p>
<fieldset class="seg" style="display:grid"><legend>Ich mache drei Fragen, wenn …</legend>${PLANS.map((p, i) => `<label><input type="radio" name="pl" id="pl-${i}" value="${p}" ${s.plan === p ? 'checked' : ''}><span>${p}</span></label>`).join('')}</fieldset><p class="small mut">Klingt albern, macht das Anfangen aber oft leichter.</p><button class="btn wide" id="s-ok">Fertig</button>`);
  const own = dlg.querySelector('#own'), upd = () => own.hidden = !dlg.querySelector('#ex-x').checked; dlg.querySelectorAll('[name=ex]').forEach(x => x.onchange = upd); upd();
  on('#s-ok', () => { const v = dlg.querySelector('[name=ex]:checked')?.value, d = v === 'x' ? dlg.querySelector('#ex-own').value : v; if (!d) { toast('Bitte ein Datum wählen.'); return } s.exam = d; s.examSet = true; s.plan = dlg.querySelector('[name=pl]:checked')?.value || s.plan; save(); dlg.close(); if (location.hash === '#mehr') more(); else leave() }, dlg);
}

/* ---------- Spiele ---------- */
function games() {
  html(`<div class="wrap"><h1>Spiele</h1><p style="margin:8px 0 18px">Für Tage, an denen selbst drei Fragen zu viel sind. Zählt trotzdem.</p><div class="gl">${GAMES.map(g => `<button data-g="${g.id}"><h3>${g.name}</h3><span>${g.desc}</span><span class="small mut">${g.time} · ${g.src}${s.best[g.id] ? ` · Bestwert ${s.best[g.id]}` : ''}</span></button>`).join('')}</div><h2 style="margin:28px 0 4px">Nur zum Spaß</h2><p style="margin-bottom:14px">Pause mit Norma. Kein Stoff, keine Fragen, zählt für nichts.</p><div class="gl">${FUN.map(g => `<button data-f="${g.id}"><h3>${g.name}</h3><span>${g.desc}</span><span class="small mut">${s.fun?.[g.id] ? `Rekord ${s.fun[g.id]}` : 'Noch kein Rekord'}</span></button>`).join('')}</div></div>`);
  on('[data-g]', b => play(b.dataset.g)); on('[data-f]', b => fun(b.dataset.f));
}
function fun(id, back = games) {
  const g = FUN.find(x => x.id === id); root.classList.add('play'); html(`<div class="rh"><button class="x" aria-label="Spiel verlassen">×</button><h3 style="margin:0">${g.name}</h3><button class="link" id="g-pa" style="margin-left:auto">Pause</button></div><div id="gm"></div>`);
  const out = () => { const p = gm.pts(); if (p > (s.fun?.[id] || 0)) { s.fun = { ...s.fun, [id]: p }; save() } root.classList.remove('play'); back() }; on('.x', out); on('#g-pa', () => gm.halt());
  const gm = pause(view.querySelector('#gm'), id, { look: s.look, best: s.fun?.[id], calm, over: (pts, rec) => { if (rec) { s.fun = { ...s.fun, [id]: pts }; save() } const o = FUN.find(x => x.id !== id); view.querySelector('#g-pa')?.remove();
    view.querySelector('#gm').innerHTML = `<div class="wrap end">${norma(s.look, rec ? 'party' : 'idle')}<h2>${pts} Punkte${rec ? ', neuer Rekord' : ''}</h2><p>${say(rec ? 'funRec' : 'funEnd')}</p>${rec ? '' : `<p class="small mut">Dein Rekord: ${s.fun[id]}</p>`}<div class="row"><button class="btn" id="g-more">Nochmal</button><button class="btn ghost" id="g-oth">${o.name}</button></div><button class="link" id="g-out">Genug gespielt</button></div>`;
    on('#g-more', () => fun(id, back)); on('#g-oth', () => fun(o.id, back)); on('#g-out', out); const h = view.querySelector('#gm h2'); h.tabIndex = -1; h.focus({ preventScroll: true }) } });
}
function play(id) {
  const g = GAMES.find(x => x.id === id); root.classList.add('play'); html(`<div class="rh"><button class="x" aria-label="Spiel verlassen">×</button><h3 style="margin:0">${g.name}</h3></div><div class="q" id="gm" style="padding-bottom:40px"></div>`);
  const out = () => { root.classList.remove('play'); games() }; on('.x', out);
  g.run(view.querySelector('#gm'), (pts, max, text) => { const l = s.log[today()] ||= { n: 0, ok: 0, neu: 0 }; l.n++; if (!(parseInt(s.best[id]) >= pts)) s.best[id] = `${pts}/${max}`; 
    view.querySelector('#gm').innerHTML = `<div class="end">${norma(s.look, 'party')}<h2>${pts === max ? 'Perfekt' : 'Fertig'}</h2><p>${esc(text)}</p><canvas id="galt" style="height:200px" role="img" aria-label="3 neue Kugeln fallen ins Galton-Brett"></canvas><div class="row"><button class="btn" id="g-more">Nochmal</button><button class="btn ghost" id="g-out">Andere Spiele</button></div></div>`; galton(view.querySelector('#galt'), 3); save(); on('#g-more', () => play(id)); on('#g-out', out) });
}

/* ---------- Probeklausur ---------- */
let clock;
function probe() {
  const m = s.mock; html(`<div class="wrap"><h1>Probeklausur</h1><p style="margin:8px 0 16px">Single Choice und Kprim gemischt, quer durch Vorlesung 1 bis 9. Lohnt sich erst, wenn du die meisten Themen einmal gesehen hast. Rückmeldung erst am Ende.</p>${m && !m.done ? `<div class="card"><h3>Angefangen: Frage ${m.i + 1} von ${m.ids.length}</h3><button class="btn" id="m-res">Weitermachen</button></div>` : ''}
<div class="card"><fieldset class="seg"><legend>Wie lang?</legend>${[10, 20, 40].map(n => `<label><input type="radio" name="mn" id="mn-${n}" value="${n}" ${n === 10 ? 'checked' : ''}><span>${n} Fragen, ${n * 1.5} Min.</span></label>`).join('')}</fieldset><button class="btn" id="m-go">Starten</button></div>
<p class="small mut">Bewertung hier: Single Choice 1 Punkt. Kprim 1 Punkt für vier richtige Entscheidungen, ½ Punkt für drei. Das ist ein verbreitetes Schema, auf den Folien steht keins. Frag am besten in der Vorlesung nach, wie bei euch gezählt wird. Auch Mischung, Fragenzahl und Zeit sind eine Annahme.</p>${s.last ? '<button class="btn ghost" id="m-last" style="margin-bottom:14px">Letzte Klausur durchsehen</button>' : ''}
${s.mocks?.length ? `<div class="card"><h3>Bisher</h3><div class="res">${s.mocks.slice(-6).map(x => `<div><span>${L.fmtDay(x.d).replace(/ \d{4}$/, '')}, ${x.n} Fragen</span><span class="bar"><i style="width:${x.p}%"></i></span><b>${x.p} %</b></div>`).join('')}</div></div>` : ''}</div>`);
  const go = () => { const n = +view.querySelector('[name=mn]:checked').value; s.mock = { ids: L.buildMock(ITEMS.filter(q => !q.id.startsWith('vl00')), n), i: 0, sel: {}, used: 0 }; save(); mock() };
  on('#m-res', mock); on('#m-last', () => mockShow(s.last)); on('#m-go', () => { if (!m || !Object.keys(m.sel).length) return go(); openDlg('<h2 id="dlg-t">Angefangene Klausur verwerfen?</h2><p>Deine bisherigen Antworten darin sind dann weg.</p><div class="row"><button class="btn" id="m-old">Weitermachen</button><button class="btn ghost" id="m-new">Neu starten</button></div>'); on('#m-old', () => { dlg.close(); mock() }, dlg); on('#m-new', () => { dlg.close(); go() }, dlg) });
}
function mock() {
  const m = s.mock; root.classList.add('play'); clearInterval(clock); const q = item[m.ids[m.i]], lim = m.ids.length * 90, t = () => { const r = lim - m.used, a = Math.abs(r); return `${r < 0 ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}` };
  const go = d => { m.i += d; save(); mock() };
  ask(q, { mock: true, sel: m.sel[q.id], first: !m.i, last: m.i === m.ids.length - 1, pct: m.i / m.ids.length * 100, label: `${m.i + 1}/${m.ids.length} · <span id="clk">${t()}</span>`, change: sel => { m.sel[q.id] = [...sel]; save() }, quit: () => { clearInterval(clock); save(); root.classList.remove('play'); probe() }, back: () => go(-1),
    next: () => { if (m.i < m.ids.length - 1) return go(1); const off = m.ids.filter(id => { const v = m.sel[id]; return !v || (item[id].type === 'sc' ? !v.includes(true) : v.includes(null)) }), open = off.length; if (!open) return mockEnd();
      openDlg(`<h2 id="dlg-t">${open} ${open === 1 ? 'Frage ist' : 'Fragen sind'} noch offen</h2><p>Offene Antworten zählen als falsch. In der Klausur lieber raten als leer lassen, sofern es keine Minuspunkte gibt.</p><div class="row"><button class="btn" id="m-off">Zur offenen Frage</button><button class="btn ghost" id="m-end">Trotzdem abgeben</button></div>`); on('#m-off', () => { m.i = m.ids.indexOf(off[0]); save(); dlg.close(); mock() }, dlg); on('#m-end', () => { dlg.close(); mockEnd() }, dlg) } });
  clock = setInterval(() => { const c = document.getElementById('clk'); if (!c) return clearInterval(clock); if (document.hidden) return; m.used++; c.textContent = t(); if (m.used % 5 === 0) save() }, 1000);
}
function mockEnd() {
  clearInterval(clock); root.classList.remove('play'); const m = s.mock, d = today(); let sum = 0; for (const id of m.ids) { const sc = L.scoreOf(item[id], m.sel[id] || []); sum += sc; L.grade(s, item[id], sc, false, 'mock', d) }
  (s.mocks ||= []).push({ d, n: m.ids.length, p: Math.round(sum / m.ids.length * 100) }); s.last = { ids: m.ids, sel: m.sel, used: m.used }; s.mock = null; galtonAdd(m.ids.length); save(); mockShow(s.last);
}
function mockShow(m) {
  const by = {}; let sum = 0; const rows = m.ids.map(id => { const q = item[id], sel = m.sel[id] || [null, null, null, null], sc = L.scoreOf(q, sel), l = by[bite[q.bite].lec] ||= [0, 0]; l[0] += sc; l[1]++; sum += sc; return { q, sel, sc } });
  const p = Math.round(sum / m.ids.length * 100), worst = Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0];
  html(`<div class="wrap"><div class="end">${norma(s.look, p >= 60 ? 'party' : 'idle')}<h1>${p} Prozent</h1><p>${String(sum).replace('.', ',')} von ${m.ids.length} Punkten in ${Math.max(1, Math.round(m.used / 60))} Min. ${p >= 80 ? 'Norma ist sprachlos.' : p >= 60 ? 'Gute Basis.' : 'Jetzt weißt du, wo es hakt. Dafür ist das hier da.'}</p></div>
<div class="card"><h3>Nach Vorlesung</h3><div class="res">${Object.entries(by).sort().map(([l, [a, b]]) => `<div><span>${esc(lecName(l))}</span><span class="bar"><i style="width:${a / b * 100}%"></i></span><b>${String(a).replace('.', ',')}/${b}</b></div>`).join('')}</div></div>
<h2>Durchsehen</h2>${rows.sort((a, b) => a.sc - b.sc).map(({ q, sel, sc }) => `<details class="card" style="margin-top:0"><summary>${sc === 1 ? 'Richtig' : sc ? 'Halb' : 'Falsch'}: ${esc(q.stem)}</summary>${q.options.map((o, i) => `<p><b>${esc(o.t)}</b><br><span class="${(q.type === 'sc' ? (o.ok || !sel[i]) : sel[i] === o.ok) ? 'good' : 'bad'}"><span class="tag">${o.ok ? 'Die Aussage stimmt.' : 'Die Aussage stimmt nicht.'}</span></span> Deine Antwort: ${q.type === 'sc' ? (sel[i] ? 'ausgewählt' : 'nicht ausgewählt') : sel[i] === null ? 'offen' : sel[i] ? 'stimmt' : 'stimmt nicht'}. ${esc(o.why)}</p>`).join('')}<p class="src">${esc(q.src)}</p></details>`).join('')}<button class="btn" id="m-w">${esc(lecName(worst[0]))} üben</button></div>`);
  on('#m-w', () => newRound('lec', worst[0]));
}
const galtonAdd = n => { for (let i = 0; i < n; i++) { let k = 0; for (let j = 0; j < 10; j++) k += Math.random() < .5; s.balls[k]++ } };

/* ---------- Nachlesen ---------- */
let find = ''; const norm = t => t.toLowerCase().replace(/χ²|chi[ -]?(2|quadrat)/g, 'chi-quadrat').replace(/r²|r[ -]quadrat/g, 'r-quadrat').replace(/α/g, 'alpha').replace(/β/g, 'beta').replace(/η/g, 'eta');
function read() {
  html(`<div class="wrap"><h1>Nachlesen</h1><p style="margin:8px 0 14px">Alle ${BITES.length} Häppchen. Drei blaue Punkte heißen: sitzt. Die Suche findet auch Fachwörter.</p><div class="f"><label for="find">Suchen</label><input type="search" id="find" value="${esc(find)}" placeholder="z. B. Varianz, Kprim, RMSEA" autocomplete="off"></div><div id="list"></div><p class="small mut">Folgt, sobald es die Folien gibt: ANOVA und nichtparametrische Tests (14.01.), Strukturgleichungs- und Mehrebenenmodelle (21.01.).</p></div>`);
  const list = view.querySelector('#list'), draw = () => { const t = norm(find.trim()); list.innerHTML = LEC.map((l, i) => { const bs = BITES.filter(b => b.lec === l.id && (!t || norm([b.title, b.text, b.example, b.merk, b.hook].join(' ')).includes(t))); return bs.length ? `<details class="card lec" style="margin-top:0" ${t ? 'open' : ''}><summary><span>${esc(lecLabel(l))}</span><span class="small mut">${bs.filter(b => solid(b.id)).length}/${bs.length}</span></summary><ul>${bs.map(b => `<li><button data-b="${b.id}">${dots(b.id)}<span>${esc(b.title)}</span></button></li>`).join('')}</ul></details>` : '' }).join(''); const G = GLOS.filter(g => !t || norm([g.t, ...g.alias].join(' ')).includes(t)); if (G.length) { const x = `<details class="card lec" style="margin-top:0" ${t ? 'open' : ''}><summary><span>Lexikon</span><span class="small mut">${G.length} ${G.length === 1 ? 'Wort' : 'Wörter'}</span></summary>${dl(G)}</details>`; list.innerHTML = t ? x + list.innerHTML : list.innerHTML + x } list.innerHTML ||= '<p>Nichts gefunden. Versuch einen kürzeren Begriff.</p>';
    on('[data-b]', b => { openDlg(`${biteCard(bite[b.dataset.b]).replace('class="bite"', 'class="bite" style="margin:0;padding:0 0 16px"').replace('<h2>', '<h2 id="dlg-t">')}${zero(bite[b.dataset.b])}<button class="btn wide" style="margin-top:14px" data-close>Schließen</button>`) }, list) };
  view.querySelector('#find').addEventListener('input', e => { find = e.target.value; draw() }); draw();
}

/* ---------- Mehr ---------- */
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))), dec = t => JSON.parse(decodeURIComponent(escape(atob(t.trim()))));
function more() {
  const [a, b] = s.sure;
  html(`<div class="wrap"><h1 style="margin-bottom:16px">Mehr</h1>${canSave ? '' : '<div class="card"><b>Achtung:</b> Dieser Browser speichert gerade nichts, vermutlich ein privates Fenster. Dein Fortschritt geht beim Schließen verloren.</div>'}
<section class="card"><h2>Normas Kleiderschrank</h2><div class="looks">${LOOKS.map(l => `<button data-look="${l.id}" aria-pressed="${s.look === l.id}" ${s.rounds < l.at ? 'disabled' : ''}>${norma(l.id, 'idle')}${s.rounds < l.at ? `ab ${l.at} Runden` : l.name}</button>`).join('')}</div><label class="chk"><input type="checkbox" id="still" ${s.still ? 'checked' : ''}> Norma soll stillhalten</label></section>
<section class="card"><h2>Dein Plan</h2><p>Klausur: <b>${s.examSet ? L.fmtDay(L.parseDay(s.exam)) : 'noch nicht gewählt'}</b>${s.plan ? `<br>Auslöser: wenn ${esc(s.plan)}` : ''}</p>${today() <= L.parseDay('2027-01-13') ? '<p><b>Pflicht-Test in ILIAS: 7. bis 13. Januar 2027.</b> Laut Folien gibt es ohne die drei Tests im Semester keine Leistungspunkte. Die ersten beiden liefen im Oktober und November. Falls sie dir fehlen, frag am besten jetzt beim Lehrstuhl nach.</p>' : ''}<p class="small mut">Die App enthält die Vorlesungen 1 bis 9. Laut Semesterplan kommen noch ANOVA (14.01.) sowie Strukturgleichungs- und Mehrebenenmodelle (21.01.). Frag nach, ob sie in der Klausur drankommen.</p><button class="btn ghost" id="o-set">Ändern</button><fieldset class="seg" style="margin-top:18px"><legend>Zeit pro Tag</legend>${[10, 20, 40].map(n => `<label><input type="radio" name="mi" id="mi-${n}" value="${n}" ${s.mins === n ? 'checked' : ''}><span>${n} Min.</span></label>`).join('')}</fieldset></section>
<section class="card"><h2>Kannst du dich einschätzen?</h2><p>${b >= 10 ? `Wenn du „Sicher“ tippst, liegst du in <b>${Math.round(a / b * 100)} %</b> der Fälle richtig (${a} von ${b}). ${a / b < .75 ? 'Da ist noch Selbstüberschätzung drin. Lies bei „sicher“ den Satz ein zweites Mal.' : 'Dein Bauchgefühl ist brauchbar.'}` : 'Nach zehn „Sicher“-Antworten steht hier, wie oft das stimmt.'}</p></section>
<section class="card"><h2>Stand sichern oder umziehen</h2><p class="small">Dein Fortschritt liegt nur in diesem Browser. Der Code nimmt alles mit und ist zugleich dein Backup.</p>${forgets ? `<p class="small">${warn()}</p>` : ''}<div class="row"><button class="btn ghost" id="o-copy">Code kopieren</button></div><div class="f" style="margin-top:14px"><label for="o-in">Code hier einfügen</label><textarea id="o-in" autocomplete="off" spellcheck="false"></textarea></div><button class="btn ghost" id="o-imp">Übernehmen</button></section>
<section class="card"><h2>Gemeldete Fragen</h2>${s.flags.length ? `<ul>${s.flags.map(f => `<li>${esc(f)}: ${esc(item[f]?.stem)}</li>`).join('')}</ul><div class="row"><button class="btn ghost" id="o-fl">Liste kopieren</button><button class="link" id="o-fx">Leeren</button></div>` : '<p>Keine. Wenn dir eine Frage falsch vorkommt, tippe darunter auf „Frage unklar oder falsch?“.</p>'}</section>
<section class="card"><h2>Frag in der Vorlesung nach</h2><p class="small">Hier sagen Folie und Lehrbuch nicht dasselbe. Welche Fassung in der Klausur zählt, weiß nur die Dozentin.</p>${NACHFRAGEN.map(([a, b, c]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p><p class="src">${esc(c)}</p></details>`).join('')}</section>
<section class="card"><h2>Warum das so funktioniert</h2><p class="small">Die App beruht auf gut untersuchten Lernprinzipien. Gelesen wurden die Zusammenfassungen der Studien, nicht die ganzen Texte.</p>${SCI.map(x => `<details><summary>${esc(x.t)}</summary><p>${esc(x.p)}</p><p class="src">${x.q.map(([n, d]) => `<a href="https://doi.org/${esc(d)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('<br>')}</p></details>`).join('')}</section>
<section class="card"><h2>Über den Inhalt</h2><p class="small">Die Fragen und Häppchen hat Claude aus den Folien der Vorlesungen 1 bis 9 geschrieben und unabhängig gegengeprüft. „Startklar“, das Lexikon und Normas Erklärungen von null hat Claude ergänzt, weil die Folien viel voraussetzen. Es sind keine Originalfragen der Uni. Im Zweifel gelten die Folien, die Seitenzahl des PDFs steht unter jeder Frage.</p><button class="link" id="o-del">Alles zurücksetzen</button></section></div>`);
  on('[data-look]', x => { s.look = x.dataset.look; save(); const y = scrollY; more(); scrollTo(0, y); view.querySelector(`[data-look="${s.look}"]`).focus({ preventScroll: true }) }); view.querySelector('#still').onchange = e => { s.still = e.target.checked; save(); root.classList.toggle('still', s.still) }; on('#o-set', setup); view.querySelectorAll('[name=mi]').forEach(x => x.onchange = () => { s.mins = +x.value; save(); toast('Gespeichert.') });
  const copy = (t, ok) => navigator.clipboard.writeText(t).then(() => toast(ok), () => { const i = view.querySelector('#o-in'); i.value = t; i.select(); toast('Kopieren ging nicht. Der Text steht jetzt im Feld.') });
  on('#o-copy', () => copy(enc({ ...s, round: null }), 'Code kopiert.')); on('#o-fl', () => copy(s.flags.map(f => `${f}: ${item[f]?.stem}`).join('\n'), 'Liste kopiert.')); on('#o-fx', () => { s.flags = []; save(); more() });
  on('#o-imp', () => { let n; try { n = dec(view.querySelector('#o-in').value); if (n?.v !== 1 || !n.c || !Array.isArray(n.balls)) throw 0; n = clean(n) } catch { toast('Das ist kein gültiger Code.'); return }
    openDlg(`<h2 id="dlg-t">Fortschritt ersetzen?</h2><p>Der Code enthält ${Object.keys(n.c).length} Häppchen und ${+n.rounds || 0} Runden. Der Stand auf diesem Gerät wird überschrieben.</p><div class="row"><button class="btn" id="i-ok">Ersetzen</button><button class="btn ghost" data-close>Abbrechen</button></div>`); on('#i-ok', () => { s = n; save(); root.classList.toggle('still', s.still); dlg.close(); toast('Übernommen.'); more() }, dlg) });
  on('#o-del', () => { openDlg('<h2 id="dlg-t">Wirklich alles löschen?</h2><p>Fortschritt, Kugeln und Normas Sachen sind dann weg. Das lässt sich nicht rückgängig machen.</p><div class="row"><button class="btn" data-close>Behalten</button><button class="btn ghost" id="x-ok">Löschen</button></div>'); on('#x-ok', () => { s = L.freshState(); save(); dlg.close(); location.hash = '#start'; route() }, dlg) });
}

/* ---------- Rahmen ---------- */
const V = { start, spiele: games, probe, nachlesen: read, mehr: more };
function route() { clearInterval(clock); root.classList.remove('play'); if (dlg.open) dlg.close(); const k = V[location.hash.slice(1)] ? location.hash.slice(1) : 'start'; document.querySelectorAll('#tabs a').forEach(a => a.getAttribute('href') === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); V[k]() }
addEventListener('hashchange', route);
document.getElementById('tabs').addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.getAttribute('href') === (location.hash || '#start')) { e.preventDefault(); route() } });
addEventListener('keydown', e => { if (e.repeat && e.key === 'Enter' && e.target.tagName === 'BUTTON') return e.preventDefault(); if (!e.target.closest?.('.q')) return; if (dlg.open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const o = view.querySelectorAll('.q > .opts > .opt'); if (/^[1-4]$/.test(e.key) && o[e.key - 1] && !o[e.key - 1].disabled) o[e.key - 1].click() });
// Doppeltipp auf dieselbe Stelle darf die Auflösung nicht überspringen
let lastTap = -1e3; addEventListener('click', e => { if (!e.target.closest?.('.dock .btn,.end button,#g-ok')) return; if (e.timeStamp - lastTap < 400) { e.stopPropagation(); e.preventDefault() } else lastTap = e.timeStamp }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden && view.querySelector('.hero') && shown !== today()) start() });
(async () => {
  try { const [l, b, q, g] = await Promise.all(['vorlesungen', 'haeppchen', 'fragen', 'lexikon'].map(f => fetch(`daten/${f}.json`).then(r => { if (!r.ok) throw r.status; return r.json() }))); LEC = l; BITES = b; GLOS = g.map(x => ({ ...x, re: new RegExp(`(?<![\\p{L}\\d])(?:${[x.t, ...x.alias].map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\d])`, 'gu') })); ITEMS = q }
  catch { html('<p class="load">Die Fragen konnten nicht geladen werden. Bitte Seite neu laden.</p>'); return }
  for (const b of BITES) bite[b.id] = b; for (const q of ITEMS) item[q.id] = q;
  load(); root.classList.toggle('still', s.still);
  route();
})();
