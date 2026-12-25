// Minispiele. Jedes bekommt ein Zielelement und done(text, normaMood).
const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild };
const rnd = Math.random, sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const de = (x, n = 2) => (Object.is(+x.toFixed(n), -0) ? 0 : x).toFixed(n).replace('.', ',').replace('-', '−');
export const Phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989422804 * Math.exp(-(z ** 2) / 2), p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p };

// Inhalt ersetzen und Fokus mitnehmen, damit Tastatur und Screenreader bei der neuen Aufgabe landen
const put = (el, n) => { el.replaceChildren(n); const t = n.querySelector('.stem,.step'); t.tabIndex = -1; t.focus({ preventScroll: true }) };

export const GAMES = [
  { id: 'auge', name: 'Korrelations-Auge', time: '1 Min.', desc: 'Punktwolke ansehen, r schätzen.', src: 'VL 5', run: auge },
  { id: 'skala', name: 'Skalen-Sortierer', time: '1 Min.', desc: 'Nominal, ordinal, Intervall oder Verhältnis?', src: 'VL 4', run: skala },
  { id: 'test', name: 'Welcher Test?', time: '2 Min.', desc: 'Mini-Studie lesen, Verfahren wählen.', src: 'VL 5, 7, 8, 9', run: welcher },
  { id: 'power', name: 'Power-Regler', time: '2 Min.', desc: 'An α, Effekt und Stichprobe drehen.', src: 'VL 7, 9', run: power },
  { id: 'angeln', name: 'Intervalle angeln', time: '1 Min.', desc: 'Wie oft fängt das 95-%-Intervall den wahren Wert?', src: 'VL 7', run: angeln }];

function auge(el, done) {
  const N = 40, R = 5; let k = 0, sum = 0, r;
  const next = () => {
    const target = [-.9, -.7, -.5, -.3, 0, .1, .3, .5, .7, .9][Math.floor(rnd() * 10)];
    const x = Array.from({ length: N }, gauss), e = Array.from({ length: N }, gauss);
    const st = a => { const m = a.reduce((p, c) => p + c) / N, s = Math.sqrt(a.reduce((p, c) => p + (c - m) ** 2, 0) / N); return a.map(v => (v - m) / s) };
    const X = st(x), b = st(e).reduce((p, c, i) => p + c * X[i], 0) / N, E = st(st(e).map((v, i) => v - b * X[i]));
    const Y = X.map((v, i) => target * v + Math.sqrt(1 - target ** 2) * E[i]); r = target;     // Stichproben-r trifft exakt den Zielwert
    put(el, $(`<div class="game"><p class="step">Wolke ${k + 1} von ${R}</p><svg viewBox="0 0 320 240" class="plot" role="img" aria-label="Streudiagramm"><path d="M30 10V214H312" class="ax"/>${X.map((v, i) => `<circle cx="${171 + Math.max(-2.9, Math.min(2.9, v)) * 46}" cy="${112 - Math.max(-2.9, Math.min(2.9, Y[i])) * 34}" r="5"/>`).join('')}</svg>
<label class="rng" for="g-r">Dein r: <output id="g-ro">0,00</output><input type="range" id="g-r" min="-1" max="1" step="0.05" value="0"></label><button class="btn" id="g-ok">Festlegen</button><div class="fb" aria-live="polite"></div></div>`));
    const inp = el.querySelector('#g-r'); inp.oninput = () => el.querySelector('#g-ro').textContent = de(+inp.value);
    el.querySelector('#g-ok').onclick = ev => {
      const g = +inp.value, d = Math.abs(g - r), pts = r * g < 0 ? 0 : d < .055 ? 3 : d < .155 ? 2 : d < .255 ? 1 : 0; sum += pts; k++; inp.disabled = true;
      const a = Math.abs(r), c = a >= .5 ? 'großer Effekt' : a >= .3 ? 'mittlerer Effekt' : a >= .1 ? 'kleiner Effekt' : 'kein linearer Zusammenhang';
      el.querySelector('.fb').innerHTML = `<p><b>r = ${de(r)}</b>: ${c} nach Cohen. r² = ${de(r ** 2)}, also ${de(r ** 2 * 100, 0)} % gemeinsame Varianz.</p><p>${['Weit weg. Achte darauf, wie schmal die Wolke ist.', 'Nah dran.', 'Gutes Auge.', 'Volltreffer.'][pts]}${r < 0 && g > 0 || r > 0 && g < 0 ? ' Vorzeichen: Fällt die Wolke nach rechts ab, ist r negativ.' : ''}</p>`;
      const b = ev.target; b.textContent = k < R ? 'Nächste Wolke' : 'Fertig'; b.onclick = k < R ? next : () => done(sum, 15, `${sum} von 15 Punkten. Merke: r misst nur lineare Zusammenhänge und sagt nichts über Ursachen.`);
    };
  }; next();
}

const quiz = (el, done, list, opts, wrap) => { let k = 0, ok = 0; const next = () => {
  const q = list[k], O = opts(q);
  put(el, $(`<div class="game"><p class="step">${k + 1} von ${list.length}</p><p class="stem">${q[0]}</p><div class="opts ${wrap || ''}">${O.map(o => `<button class="opt">${o}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`));
  el.querySelectorAll('.opt').forEach(b => b.onclick = () => { const hit = b.textContent === q[1]; ok += hit; k++;
    el.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.textContent === q[1]) x.classList.add('good') }); if (!hit) b.classList.add('bad');
    el.querySelector('.fb').innerHTML = `<p><b>${hit ? 'Richtig.' : `Es ist: ${q[1]}.`}</b> ${q[2]}</p><button class="btn">${k < list.length ? 'Weiter' : 'Fertig'}</button>`;
    const w = el.querySelector('.fb .btn'); w.onclick = k < list.length ? next : () => done(ok, list.length, `${ok} von ${list.length} richtig.`); w.focus({ preventScroll: true }); w.scrollIntoView({ block: 'nearest' }) }) }; next() };

const SK = ['Nominalskala', 'Ordinalskala', 'Intervallskala', 'Verhältnisskala'];
export const SKALEN = [['Postleitzahl', 0, 'Zahlen als Etikett. Rechnen oder Ordnen ergibt keinen Sinn.'], ['Familienstand', 0, 'Nur gleich oder verschieden, keine Rangfolge.'], ['Automarke', 0, 'Kategorien ohne Ordnung.'], ['Studienfach', 0, 'Kategorien ohne Ordnung.'],
  ['Temperatur in Grad Celsius', 2, 'Abstände sind gleich, aber 0 °C ist kein absoluter Nullpunkt. 20 °C sind nicht doppelt so warm wie 10 °C.'], ['Kalenderjahr', 2, 'Gleiche Abstände, aber der Startpunkt der Zeitrechnung ist willkürlich festgelegt.'], ['IQ-Punkte', 2, 'Typischer Fall für Intervallskala: ein IQ von 0 bedeutet nicht „keine Intelligenz“.'],
  ['Platzierung beim Marathon (1., 2., 3. …)', 1, 'Rangfolge ja, aber die Abstände zwischen den Plätzen sind unbekannt.'], ['Militärischer Rang', 1, 'Größer-kleiner-Relation ohne gleiche Abstände.'], ['Windstärke nach Beaufort', 1, 'Auf den Folien das Beispiel für Ordinalskala.'], ['Höchster Schulabschluss', 1, 'Lässt sich ordnen, die Abstände sind nicht gleich.'],
  ['Körpergewicht in Kilogramm', 3, 'Absoluter Nullpunkt: 80 kg sind doppelt so viel wie 40 kg.'], ['Reaktionszeit in Millisekunden', 3, '0 ms heißt wirklich keine Zeit, Verhältnisse sind sinnvoll.'], ['Körpergröße in Zentimetern', 3, 'Längenmessung hat einen absoluten Nullpunkt.'], ['Anzahl der Arztbesuche pro Jahr', 3, 'Häufigkeiten pro Person: 0 heißt wirklich keiner, 6 ist doppelt so viel wie 3.']];
function skala(el, done) { quiz(el, done, sh(SKALEN).slice(0, 8).map(x => [x[0], SK[x[1]], x[2]]), () => SK, 'two') }

export const TESTS = [
  ['Eine Klinik zählt 141 Frauen und 159 Männer mit Depression. Weicht das von einer Gleichverteilung ab?', 'Eindimensionaler χ²-Test', 'Ein nominales Merkmal, beobachtete gegen erwartete Häufigkeiten.', ['Zweidimensionaler χ²-Test', 't-Test für unabhängige Stichproben', 'Korrelation nach Pearson']],
  ['Hängt die Parteizugehörigkeit mit der Einstellung zur Atomkraft (dafür/dagegen) zusammen?', 'Zweidimensionaler χ²-Test', 'Zwei nominale Merkmale, Test auf Unabhängigkeit (Kontingenzanalyse).', ['Eindimensionaler χ²-Test', 'Korrelation nach Pearson', 't-Test für abhängige Stichproben']],
  ['Eine Gruppe bekommt ein Lesetraining, eine andere nicht. Unterscheiden sich die Mittelwerte im Lesetest?', 't-Test für unabhängige Stichproben', 'Zwei getrennte Gruppen, intervallskalierte AV.', ['t-Test für abhängige Stichproben', 'Eindimensionaler χ²-Test', 'Logistische Regression']],
  ['30 Personen messen ihren Ruhepuls vor und nach einem Training. Hat sich der Mittelwert verändert?', 't-Test für abhängige Stichproben', 'Dieselben Personen zweimal gemessen, die Werte gehören paarweise zusammen.', ['t-Test für unabhängige Stichproben', 'Zweidimensionaler χ²-Test', 'Multiple lineare Regression']],
  ['Je mehr Schlaf, desto bessere Laune? Beides ist intervallskaliert erhoben. Du willst nur Stärke und Richtung des Zusammenhangs.', 'Korrelation nach Pearson', 'Zwei intervallskalierte Variablen, keine Vorhersage gefragt.', ['Rangkorrelation nach Spearman', 'Punktbiseriale Korrelation', 'Zweidimensionaler χ²-Test']],
  ['Eine Fachjury und eine Laienjury bringen dieselben zehn Torten in eine Rangfolge. Wie ähnlich sind die Reihenfolgen?', 'Rangkorrelation nach Spearman', 'Beide Merkmale sind nur ordinalskaliert.', ['Korrelation nach Pearson', 'Punktbiseriale Korrelation', 't-Test für abhängige Stichproben']],
  ['Hängt Brille tragen (ja/nein) mit der Körpergröße zusammen? Gesucht ist ein Korrelationsmaß.', 'Punktbiseriale Korrelation', 'Ein dichotomes nominales und ein intervallskaliertes Merkmal.', ['Korrelation nach Pearson', 'Rangkorrelation nach Spearman', 'Eindimensionaler χ²-Test']],
  ['Du willst die Klausurpunkte allein aus der Lernzeit in Stunden vorhersagen.', 'Einfache lineare Regression', 'Ein Prädiktor, ein intervallskaliertes Kriterium.', ['Multiple lineare Regression', 'Logistische Regression', 't-Test für unabhängige Stichproben']],
  ['Alter, Motivation und Vorbildung sollen gemeinsam die Lesekompetenz (Punktwert) vorhersagen.', 'Multiple lineare Regression', 'Mehrere Prädiktoren, ein intervallskaliertes Kriterium.', ['Einfache lineare Regression', 'Logistische Regression', 'Zweidimensionaler χ²-Test']],
  ['Alter und Einkommen sollen vorhersagen, ob jemand an einer Weiterbildung teilnimmt (ja/nein).', 'Logistische Regression', 'Die AV ist kategorial (dichotom), deshalb keine lineare Regression.', ['Multiple lineare Regression', 'Einfache lineare Regression', 't-Test für abhängige Stichproben']]];
function welcher(el, done) { quiz(el, done, sh(TESTS).slice(0, 6), q => sh([q[1], ...q[3]])) }

// Zweiseitiger Vergleich zweier Mittelwerte, Näherung über die Normalverteilung
export const Z = { 0.1: 1.6449, 0.05: 1.96, 0.01: 2.5758 };
export const powerOf = (d, n, a) => { const nc = d * Math.sqrt(n / 2), z = Z[a]; return 1 - Phi(z - nc) + Phi(-z - nc) };
function power(el, done) {
  const M = [
    { t: 'Mittlerer Effekt, kleine Gruppen: Bring die Teststärke auf mindestens 90 %, nur über die Stichprobengröße.', s: { d: .5, n: 20, a: .05 }, f: ['n'], ok: p => Math.round(p.pw * 1000) >= 900, e: 'Mehr Personen machen den Standardfehler kleiner. Gemessen in Standardfehlern rückt H₁ deshalb weiter von H₀ weg, die Kurven überlappen weniger.' },
    { t: 'Stell α strenger ein, von 5 % auf 1 %. Beobachte dabei β.', s: { d: .5, n: 64, a: .05 }, f: ['a'], ok: p => p.a === .01, e: 'Je kleiner das Signifikanzniveau, desto größer der β-Fehler. Die Grenze wandert nach rechts und schluckt mehr echte Effekte.' },
    { t: 'Nur 25 Personen pro Gruppe, mehr geht nicht. Wie groß müsste der Effekt sein, damit die Teststärke 80 % schafft?', s: { d: .2, n: 25, a: .05 }, f: ['d'], ok: p => Math.round(p.pw * 1000) >= 800, e: 'Etwa d = 0,80: nach Cohen ein großer Effekt. Kleine Stichproben finden zuverlässig nur große Effekte.' }];
  let k = 0; const next = () => { const m = M[k], s = { ...m.s }; let solved = false;
    put(el, $(`<div class="game"><p class="step">Auftrag ${k + 1} von 3</p><p class="stem">${m.t}</p><svg viewBox="0 0 340 170" class="plot dist" role="img" aria-label="Verteilung unter H0 und H1"></svg><p class="nums" aria-live="polite"></p>
<div class="rngs">${[['d', 'Effekt d', .1, 1.2, .05], ['n', 'Personen je Gruppe', 5, 150, 1]].map(([i, l, a, b, st]) => `<label class="rng" for="g-${i}">${l}: <output></output><input type="range" id="g-${i}" min="${a}" max="${b}" step="${st}" value="${s[i]}" ${m.f.includes(i) ? '' : 'disabled'}></label>`).join('')}
<fieldset class="seg" ${m.f.includes('a') ? '' : 'disabled'}><legend>Signifikanzniveau α</legend>${[.1, .05, .01].map(a => `<label><input type="radio" name="g-a" id="g-a${a * 100}" value="${a}" ${a === s.a ? 'checked' : ''}><span>${de(a * 100, 0)} %</span></label>`).join('')}</fieldset></div><div class="fb" aria-live="polite"></div><p class="small mut">Zweiseitiger Test, zwei Gruppen, gerechnet mit der Normalverteilung. G*Power weicht leicht ab.</p></div>`));
    const draw = () => { const pw = powerOf(s.d, s.n, s.a), nc = s.d * Math.sqrt(s.n / 2), z = Z[s.a], lo = -3.6, hi = Math.max(5.2, nc + 3.2), X = v => (v - lo) / (hi - lo) * 340, Y = (v, m) => 140 - 118 * Math.exp(-((v - m) ** 2) / 2);
      const pth = (m, a, b) => { let p = ''; for (let i = 0; i <= 80; i++) { const v = a + (b - a) * i / 80; p += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(v, m).toFixed(1) } return p }, area = (m, a, b) => pth(m, a, b) + `L${X(b)} 140L${X(a)} 140Z`;
      el.querySelector('svg').innerHTML = `<path d="${area(nc, z, hi)}" class="pw"/><path d="${area(nc, Math.max(lo, -z), z)}" class="be"/><path d="${area(0, z, hi)}" class="al"/><path d="${area(0, lo, -z)}" class="al"/><path d="${pth(0, lo, hi)}" class="h0"/><path d="${pth(nc, lo, hi)}" class="h1"/><path d="M0 140H340" class="ax"/><path d="M${X(z)} 8V140M${X(-z)} 8V140" class="cr"/><text x="${X(0)}" y="158" text-anchor="middle">H₀</text><text x="${Math.min(325, Math.max(X(nc), X(0) + 24))}" y="158" text-anchor="middle">H₁</text>`;
      el.querySelector('.nums').innerHTML = `<span class="k-pw">Teststärke ${de(pw * 100, 1)} %</span><span class="k-be">β ${de((1 - pw) * 100, 1)} %</span><span class="k-al">α ${de(s.a * 100, 0)} %</span>`;
      el.querySelectorAll('.rng output').forEach((o, i) => o.textContent = i ? s.n : de(s.d));
      if (!solved && m.ok({ ...s, pw })) { solved = true; k++; el.querySelector('.fb').innerHTML = `<p><b>Geschafft.</b> ${m.e}</p><button class="btn">${k < 3 ? 'Nächster Auftrag' : 'Fertig'}</button>`; el.querySelector('.fb').scrollIntoView({ block: 'nearest' }); el.querySelector('.fb .btn').onclick = k < 3 ? next : () => done(3, 3, 'α, β, Effekt und Stichprobengröße hängen zusammen: Drei festlegen, das vierte ergibt sich.') } };
    for (const i of ['d', 'n']) el.querySelector('#g-' + i).oninput = e => { s[i] = +e.target.value; draw() };
    el.querySelectorAll('[name=g-a]').forEach(x => x.onchange = () => { s.a = +x.value; draw() }); draw() }; next();
}

function angeln(el, done) {
  let guess = null, tot = 0, miss = 0, n = 25; const mu = 15, sd = 5;
  put(el, $(`<div class="game"><p class="stem">Der wahre Mittelwert ist 15. Wir ziehen 100 Stichproben und bauen jedes Mal ein 95-%-Konfidenzintervall. Wie viele verfehlen die 15 ungefähr?</p><div class="opts two">${['0', '5', '50', '95'].map(x => `<button class="opt">${x}</button>`).join('')}</div><div class="fb"></div></div>`));
  el.querySelectorAll('.opt').forEach(b => b.onclick = () => { guess = +b.textContent; stage() });
  const stage = () => { put(el, $(`<div class="game"><p class="stem">Dein Tipp: ${guess}. Zieh nach.</p><svg viewBox="0 0 340 230" class="plot ci" role="img" aria-label="Konfidenzintervalle"></svg><p class="nums" aria-live="polite"></p><fieldset class="seg"><legend>Größe jeder Stichprobe</legend>${[25, 100].map(x => `<label><input type="radio" name="g-n" id="g-n${x}" value="${x}" ${x === n ? 'checked' : ''}><span>n = ${x}</span></label>`).join('')}</fieldset><div class="row"><button class="btn" id="g-pull">20 Stichproben ziehen</button><button class="btn ghost" id="g-end" hidden>Auflösen</button></div><div class="fb" aria-live="polite"></div></div>`));
    el.querySelectorAll('[name=g-n]').forEach(x => x.onchange = () => { n = +x.value; tot = miss = 0; el.querySelector('#g-end').hidden = true; el.querySelector('.nums').textContent = 'Neue Größe, neu gezählt. Achte auf die Breite.' });
    const X = v => (v - 10.5) / 9 * 340;
    el.querySelector('#g-pull').onclick = () => { const se = sd / Math.sqrt(n), L = Array.from({ length: 20 }, () => mu + gauss() * se); let g = '';
      L.forEach((m, i) => { const a = m - 1.96 * se, b = m + 1.96 * se, bad = a > mu || b < mu; tot++; miss += bad; const y = 14 + i * 10; g += `<g class="${bad ? 'mi' : 'hi'}" style="--i:${i}"><path d="M${X(a)} ${y}H${X(b)}"/><circle cx="${X(m)}" cy="${y}" r="3"/></g>` });
      el.querySelector('svg').innerHTML = `<path d="M${X(mu)} 4V212" class="cr"/>${g}<text x="${X(mu)}" y="226" text-anchor="middle">wahrer Wert 15</text>`;
      el.querySelector('.nums').textContent = `${miss} von ${tot} Intervallen verfehlen den wahren Wert (${de(miss / tot * 100, 0)} %).`; if (tot >= 100) el.querySelector('#g-end').hidden = false };
    el.querySelector('#g-end').onclick = () => done(guess === 5 ? 1 : 0, 1, `Auf lange Sicht verfehlen etwa 5 von 100. ${guess === 5 ? 'Dein Tipp saß.' : ''} Größere Stichproben machen die Intervalle schmaler, die Trefferquote bleibt bei 95 %.`) };
}
