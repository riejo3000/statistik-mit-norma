// Lernlogik: reine Funktionen ohne DOM. Geplant wird je Konzept (Häppchen), nicht je Frage,
// damit Maya bei Wiederholungen andere Fragen zum selben Konzept bekommt.
export const GAPS = [0, 1, 3, 7, 14, 28];          // Tage bis zur nächsten Wiederholung je Stufe
export const SOLID = 3;                             // ab Stufe 3 gilt ein Konzept als "sitzt"
export const SEC_PER_Q = 50;
const REPEAT = 1.25;                                // Fehler kommen in der Runde nochmal: Zeit dafür einplanen

const LEARN = 1.5;                                 // eine Erklärung von null dauert etwa so lange wie anderthalb Fragen
export const guessFirst = b => b.lec === 'vl00';     // Alltagsthemen: erst raten. Vorlesungsthemen: erst erklären, dann fragen.

export const dayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5) };
export const fmtDay = n => new Date(n * 864e5).toLocaleDateString('de-DE', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });

export const freshState = () => ({ v: 1, exam: '2027-02-24', examSet: false, mins: 20, plan: '', c: {}, q: {}, log: {}, sure: [0, 0], rounds: 0, balls: Array(11).fill(0), look: '', flags: [], best: {}, fun: {}, round: null, mock: null, focus: '' });

// Abstand: feste Leiter, aber höchstens 30 % der Restzeit und immer vor der Klausur.
export function gap(lv, left) {
  const g = GAPS[Math.min(lv, GAPS.length - 1)] || 1;
  if (left <= 1) return 1;
  return Math.max(1, Math.min(g, Math.round(left * 0.3), left - 1));
}

export const scoreOf = (q, sel) => {               // sel: Array von true/false/null je Option
  if (q.type === 'sc') return q.options.every((o, i) => o.ok === (sel[i] === true)) ? 1 : 0;
  const hits = q.options.filter((o, i) => sel[i] === o.ok).length;
  return hits === 4 ? 1 : hits === 3 ? 0.5 : 0;
};

const bump = (s, day, k, n = 1) => { const l = s.log[day] ||= { n: 0, ok: 0, neu: 0 }; l[k] = (l[k] || 0) + n };

// mode: pre (erster Rateversuch), new (Abruf nach dem Häppchen), rev (Wiederholung), again (nach Fehler, selbe Runde), mock
export function grade(s, q, score, sure, mode, today) {
  const left = parseDay(s.exam) - today, right = score === 1;
  const h = s.q[q.id] ||= { n: 0, ok: 0, last: 0 };
  h.n++; h.ok += right ? 1 : 0; h.last = Date.now();
  bump(s, today, 'n'); if (right) bump(s, today, 'ok');
  if (mode !== 'pre' && sure) { s.sure[1]++; if (right) s.sure[0]++ }
  let c = s.c[q.bite];
  if (mode === 'pre') { if (!c) { s.c[q.bite] = { lv: 0, due: today + 1, last: today, lap: 0 }; bump(s, today, 'neu') } return }
  if (mode === 'mock' && right && c) { c.last = today; return }   // Treffer in der Probeklausur wirft den Plan nicht um
  if (!c) return;                                   // Probeklausur zu noch nie gesehenem Konzept: bleibt neu
  if (mode === 'again') { c.due = today + 1; c.last = today; return }
  if (mode === 'new') { c.lv = right ? 1 : 0; c.due = today + 1; c.last = today; return }
  if (right && sure) {
    if (c.due <= today) { c.lv = Math.min(c.lv + 1, GAPS.length - 1); c.due = today + gap(c.lv, left) }
  } else if (right || score === 0.5) { c.lv = Math.max(right ? 1 : 0, Math.min(c.lv, SOLID)); c.due = today + 1 }
  else { c.lv = Math.max(0, c.lv - 2); c.due = today + 1; c.lap = (c.lap || 0) + 1 }
  if (!right && sure) c.trap = today;               // sicher und trotzdem falsch: Denkfehler, kommt zuerst dran
  else if (right) delete c.trap;
  c.last = today;
}

// Erklärung gelesen: Konzept gilt als angefangen, abgefragt wird es in derselben Runde und morgen
export function learned(s, biteId, today) {
  if (s.c[biteId]) return; s.c[biteId] = { lv: 0, due: today + 1, last: today, lap: 0 }; bump(s, today, 'neu'); bump(s, today, 'lern');
}

// Bei Rückstand zuerst, was kurz vor „sitzt“ steht: So wird fertig, was angefangen ist, statt überall halb.
export function dueList(s, bites, today) {
  return bites.filter(b => s.c[b.id] && s.c[b.id].due <= today)
    .sort((a, b) => (s.c[b.id].trap ? 1 : 0) - (s.c[a.id].trap ? 1 : 0) || (s.c[b.id].lv % SOLID) - (s.c[a.id].lv % SOLID) || s.c[a.id].lv - s.c[b.id].lv || s.c[a.id].due - s.c[b.id].due);
}

// Tagesplan: neue Konzepte so verteilen, dass vor der Klausur Zeit nur zum Wiederholen bleibt.
export function plan(s, bites, today) {
  const left = parseDay(s.exam) - today, buffer = Math.min(14, Math.floor(Math.max(0, left) * 0.25));
  const unseen = bites.filter(b => !s.c[b.id]), neu = s.log[today]?.neu || 0, due = dueList(s, bites, today);
  const slots = Math.max(3, Math.round(s.mins * 60 / SEC_PER_Q / REPEAT));
  const rest = Math.max(0, slots - (s.log[today]?.n || 0) - Math.round((s.log[today]?.lern || 0) * LEARN));   // heute schon Beantwortetes zählt
  const need = Math.ceil((unseen.length + neu) / Math.max(1, left - buffer));
  const room = Math.max(Math.min(3, Math.floor(slots / 5)), Math.floor((slots - Math.min(due.length, slots)) / 2.5)); // ein paar neue Konzepte sind immer drin
  const quota = Math.max(0, Math.min(need, neu + room) - neu), newToday = left > 0 ? Math.min(quota, unseen.length, Math.floor(rest / (1 + LEARN))) : 0;
  const dueToday = due.slice(0, Math.max(0, rest - Math.ceil(newToday * (1 + LEARN))));
  const qs = dueToday.length + newToday;             // Pflichtfragen; Zeit rechnet die Erklärungen mit
  return { left, buffer, due, dueToday, newToday, unseen, qs, minutes: Math.max(1, Math.round((qs * REPEAT + newToday * LEARN) * SEC_PER_Q / 60)), tight: left > 0 && need > neu + room && unseen.length > 0,
    solid: bites.filter(b => (s.c[b.id]?.lv || 0) >= SOLID).length, seen: bites.length - unseen.length };
}

export function pickItem(s, items, biteId, avoid = []) {
  const lv = s.c[biteId]?.lv || 0;
  const pool = items.filter(q => q.bite === biteId);
  const free = pool.filter(q => !avoid.includes(q.id));
  const use = free.length ? free : pool, last = Math.max(1, ...use.map(q => s.q[q.id]?.last || 0));   // zuletzt gestellte Frage nur, wenn es keine andere gibt
  return use.map(q => ({ q, h: s.q[q.id] })).sort((a, b) =>
    (a.h?.last === last) - (b.h?.last === last) || (a.h?.n || 0) - (b.h?.n || 0) || Math.abs(a.q.level - (lv < 1 ? 1 : 2)) - Math.abs(b.q.level - (lv < 1 ? 1 : 2)) || (a.h?.last || 0) - (b.h?.last || 0))[0].q;
}

// Themen mischen: möglichst nie zweimal hintereinander dieselbe Vorlesung.
export function interleave(list) {
  const rest = [...list], out = [];
  while (rest.length) {
    const prev = out.at(-1)?.lec; let i = rest.findIndex(b => b.lec !== prev); if (i < 0) i = 0;
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
}

export function nextNew(s, bites, n) {
  const un = bites.filter(b => !s.c[b.id]);
  return [...un.filter(b => b.lec === s.focus), ...un.filter(b => b.lec !== s.focus)].slice(0, n);
}

// kind: short = genau 3 Fragen (bei Vorlesungsthemen plus eine Erklärung), day = Tagesplan, lec = eine Vorlesung üben
export function buildRound(s, bites, today, kind, lec) {
  const p = plan(s, bites, today), step = (b, mode) => ({ b: b.id, mode: mode === 'pre' && !guessFirst(b) ? 'learn' : mode });
  const weak = pool => pool.filter(b => s.c[b.id] && s.c[b.id].due > today).sort((a, b) => s.c[a.id].lv - s.c[b.id].lv || s.c[a.id].last - s.c[b.id].last);
  let st = [];
  if (kind === 'short') {
    const un = nextNew(s, bites, 2), wantNew = p.due.length < 6 && un.length > 0 && (p.left > 0 || !p.due.length);   // erst Rückstand abbauen, dann Neues
    if (wantNew && !guessFirst(un[0]) && Object.keys(s.c).length) st = [step(un[0], 'pre'), ...interleave([...p.due, ...weak(bites)].slice(0, 2)).map(b => step(b, 'rev')), step(un[0], 'new')];
    else if (wantNew && p.due.length && un.length) st = [step(un[0], 'pre'), step(p.due[0], 'rev'), step(un[0], 'new')];
    else if (wantNew) st = [step(un[0], 'pre'), weak(bites).length ? step(weak(bites)[0], 'rev') : step(un[0], 'new'), step(un[0], 'new')];   // höchstens eine Erklärung
    else st = interleave([...p.due, ...weak(bites)].slice(0, 3)).map(b => step(b, 'rev'));
  } else {
    const pool = kind === 'lec' ? bites.filter(b => b.lec === lec) : bites;
    let rev, neu;
    if (kind === 'lec') { neu = nextNew(s, pool, 3); rev = [...dueList(s, pool, today), ...weak(pool)].slice(0, 10 - 2 * neu.length) }
    else { rev = p.dueToday; neu = nextNew(s, bites, p.newToday); if (!rev.length && !neu.length) rev = weak(bites).slice(0, 6) }
    st = interleave(rev).map(b => step(b, 'rev'));
    const every = Math.max(1, Math.floor((st.length + 1) / (neu.length || 1)));
    neu.forEach((b, i) => { const at = Math.min(st.length, i * (every + 1)); st.splice(at, 0, step(b, 'pre')) });
    for (const b of neu) { const i = st.findIndex(x => x.b === b.id && (x.mode === 'pre' || x.mode === 'learn')); st.splice(Math.min(st.length, i + 4), 0, step(b, 'new')) }
  }
  return { kind, day: today, show: '', seen: {}, lec: lec || '', steps: st, i: 0, total: st.length, right: 0, asked: 0, again: {} };
}

// Nach einem Fehler kommt dasselbe Konzept einige Fragen später mit anderer Frage wieder (höchstens zweimal).
export function requeue(r, biteId) {
  if (r.kind === 'short' || (r.again[biteId] || 0) >= 2) return false;
  r.again[biteId] = (r.again[biteId] || 0) + 1;
  r.steps.splice(Math.min(r.steps.length, r.i + 4), 0, { b: biteId, mode: 'again' });
  return true;
}

export function buildMock(items, n, rnd = Math.random) {
  const sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  const lecs = {}; for (const q of sh(items)) (lecs[q.id.slice(0, 4)] ||= []).push(q);
  const keys = sh(Object.keys(lecs)), out = [], used = new Set(); let k = 0, want = 'sc';
  while (out.length < n && keys.some(x => lecs[x].length)) {
    const L = lecs[keys[k++ % keys.length]]; if (!L.length) continue;
    let i = L.findIndex(q => q.type === want && !used.has(q.bite)); if (i < 0) i = L.findIndex(q => q.type === want); if (i < 0) i = 0;
    const q = L.splice(i, 1)[0]; used.add(q.bite); out.push(q.id); want = want === 'sc' ? 'kprim' : 'sc';
  }
  return sh(out);
}

export function weekDays(s, today) {               // Montag bis Sonntag der aktuellen Woche
  const wd = (new Date(today * 864e5).getUTCDay() + 6) % 7, mo = today - wd;
  return Array.from({ length: 7 }, (_, i) => ({ d: mo + i, on: (s.log[mo + i]?.n || 0) > 0, now: mo + i === today }));
}
