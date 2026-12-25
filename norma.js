// Norma: eine Normalverteilung mit Gesicht. Stimmung über Klassen, Bewegung in app.css.
export const LOOKS = [
  { id: '', name: 'Pur', at: 0 }, { id: 'schleife', name: 'Schleife', at: 1 }, { id: 'brille', name: 'Sonnenbrille', at: 3 },
  { id: 'kaffee', name: 'Kaffee', at: 6 }, { id: 'kopf', name: 'Kopfhörer', at: 10 }, { id: 'cape', name: 'Cape', at: 15 },
  { id: 'krone', name: 'Krone', at: 22 }, { id: 'hut', name: 'Doktorhut', at: 30 }];
const I = 'stroke="#1B1636" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const ACC = {
  schleife: `<g transform="translate(14 -56) rotate(18)"><path d="M0 0 L-17 -11 L-17 11 Z M0 0 L17 -11 L17 11 Z" fill="#FF4F81" ${I}/><circle r="5" fill="#FF4F81" ${I}/></g>`,
  brille: `<g><path d="M-24 -20 h20 v7 a10 10 0 0 1 -20 0 Z M4 -20 h20 v7 a10 10 0 0 1 -20 0 Z" fill="#1B1636" ${I}/><path d="M-4 -17 h8" fill="none" ${I}/><path d="M-19 -15 l5 0 M9 -15 l5 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`,
  kopf: `<g><path d="M-27 -14 C-30 -76 30 -76 27 -14" fill="none" stroke="#1B1636" stroke-width="7"/><rect x="-36" y="-24" width="14" height="24" rx="7" fill="#2F49E0" ${I}/><rect x="22" y="-24" width="14" height="24" rx="7" fill="#2F49E0" ${I}/></g>`,
  krone: `<path d="M-20 -52 L-24 -80 L-10 -67 L0 -84 L10 -67 L24 -80 L20 -52 Z" fill="#FF4F81" ${I}/>`,
  hut: `<g><path d="M-16 -56 v-10 h32 v10 Z" fill="#1B1636"/><path d="M-34 -68 L0 -82 L34 -68 L0 -55 Z" fill="#2F49E0" ${I}/><path d="M26 -66 v18" fill="none" ${I}/><circle cx="26" cy="-45" r="4" fill="#FF4F81" ${I}/></g>` };
export function norma(look = '', mood = 'idle') {
  return `<svg class="norma ${mood}" viewBox="-84 -96 168 168" role="img" aria-label="Norma, eine kleine Glockenkurve mit Gesicht"><ellipse class="n-sh" cx="0" cy="64" rx="56" ry="6" fill="#1B1636" opacity=".22"/>
<g class="n-all">${look === 'cape' ? `<path class="n-cape" d="M-16 -30 C-60 -6 -74 30 -78 58 C-40 46 40 46 78 58 C74 30 60 -6 16 -30 Z" fill="#FF4F81" ${I}/>` : ''}
<g class="n-legs"><path d="M-15 50 v11 h-9 M15 50 v11 h9" fill="none" ${I}/></g>
<path class="n-arm l" d="M-27 16 Q-42 22 -48 8" fill="none" ${I}/><g class="n-arm r"><path d="M27 16 Q42 22 48 8" fill="none" ${I}/>${look === 'kaffee' ? `<path d="M42 -12 h18 l-2 20 h-14 Z" fill="#fff" ${I}/><path class="n-steam" d="M48 -20 q-4 -5 0 -10 M55 -20 q-4 -5 0 -10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` : ''}</g>
<path d="M-66 48 C-36 48 -35 -58 0 -58 C35 -58 36 48 66 48 Q70 54 62 54 L-62 54 Q-70 54 -66 48 Z" fill="#FFC91F" ${I}/><path d="M8 -53 C33 -46 35 46 62 50 L30 50 C22 20 24 -26 8 -53 Z" fill="#F29A00" opacity=".45"/>
<ellipse cx="-20" cy="5" rx="5.5" ry="3.5" fill="#FF4F81" opacity=".6"/><ellipse cx="20" cy="5" rx="5.5" ry="3.5" fill="#FF4F81" opacity=".6"/>
<g class="e-open"><ellipse cx="-11" cy="-9" rx="4.6" ry="6.4" fill="#1B1636"/><ellipse cx="11" cy="-9" rx="4.6" ry="6.4" fill="#1B1636"/><circle cx="-9.4" cy="-11.5" r="1.7" fill="#fff"/><circle cx="12.6" cy="-11.5" r="1.7" fill="#fff"/></g>
<path class="e-shut" d="M-17 -9 q6 6 12 0 M5 -9 q6 6 12 0" fill="none" ${I}/><path class="e-joy" d="M-17 -6 q6 -9 12 0 M5 -6 q6 -9 12 0" fill="none" ${I}/>
<path class="m-smile" d="M-7 6 q7 8 14 0" fill="none" ${I}/><path class="m-flat" d="M-6 9 h12" fill="none" ${I}/><path class="m-open" d="M-9 5 h18 q-1 14 -9 14 q-8 0 -9 -14 Z" fill="#B3123F" ${I}/><ellipse class="m-o" cx="0" cy="11" rx="4.5" ry="5.5" fill="#B3123F" ${I}/>
${ACC[look] || ''}</g><g class="n-zzz" fill="#1B1636" font-family="'Baloo 2',sans-serif" font-weight="800"><text x="30" y="-38" font-size="20">z</text><text x="44" y="-56" font-size="26">z</text></g></svg>`;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
export const LINES = {
  sleep: ['Fünf Minuten noch.', 'Ich hab auch keinen Bock. Drei Fragen, dann schlaf ich weiter.', 'Weck mich mit einer Frage. Sonst nicht.', 'Offiziell lerne ich gerade im Schlaf.'],
  today: ['Du warst heute schon da. Alles ab jetzt ist Bonus.', 'Ich bin wach. Deine Schuld.', 'Noch eine kleine Runde? Ich frag für einen Freund.'],
  free: ['Für heute reicht es. Wirklich. Geh raus.', 'Feierabend. Ich lege mich wieder hin.'],
  poke: ['He! Ich bin kitzlig bei plus einer Standardabweichung.', 'Ich bin symmetrisch. Meistens.', 'Mittelwert, Median, Modus: bei mir alles derselbe Punkt. Praktisch, wenn man faul ist.', 'Meine Ausläufer berühren die Achse nie. Kontaktscheu.', '68 Prozent von mir wollen aufs Sofa.', 'Fläche unter mir: genau 1. Mehr geht nicht rein.'],
  ok: ['Zack.', 'Sitzt.', 'Überzufällig gut.', 'Signifikant. Darf ich das sagen? Ich sag das.', 'Sauber.', 'Das war kein Stichprobenfehler.', 'Klausur kann kommen. Also, später.'],
  lucky: ['Geraten und getroffen. Kommt morgen nochmal, sicher ist sicher.', 'Glück zählt. Morgen schauen wir, ob es Können war.'],
  half: ['Drei von vier. Fast.', 'Knapp daneben. Eine Aussage hat dich reingelegt.'],
  no: ['Gut, dass das hier passiert und nicht in der Klausur.', 'Kurz ärgern, dann lesen. Bleibt so besser hängen.', 'Der Fehler ist notiert. Kommt wieder, diesmal ohne dich zu überraschen.', 'Die Falle war gut gebaut.'],
  trap: ['Oha, da warst du dir sicher. Genau solche Stellen lohnen sich am meisten.', 'Sicher und falsch: die wertvollste Sorte Fehler. Lies kurz, warum.'],
  pre: ['Musst du noch nicht wissen. Einfach raten.', 'Neu! Bauchgefühl reicht.', 'Raten ist hier ausdrücklich erlaubt.'],
  preOk: ['Geraten und richtig. Angeberin.', 'Bauchgefühl: funktioniert.'],
  preNo: ['Konntest du nicht wissen. Jetzt schon.', 'Perfekt daneben. Jetzt ist dein Kopf neugierig.'],
  teach: ['Ich erkläre das von vorn. Du tippst, ich rede.', 'Neues Thema. Keine Panik, ich hab es auch erst gestern gelernt.', 'Kein Vorwissen nötig. Nur ein Daumen.', 'Setz dich. Dauert kürzer als ein Reel.'],
  funEnd: ['Das Hindernis hat angefangen.', 'Ich habe Muskeln gespürt. Beide.', 'Nochmal? Ich tu so, als wäre ich fit.', 'Sehr elegant gestolpert, finde ich.'],
  funRec: ['Rekord! Ich will einen Pokal. Oder einen Keks.', 'Signifikant besser als vorher.', 'Ab jetzt nennst du mich Sportskanone.'],
  end: ['Das war’s schon. Tat gar nicht weh, oder?', 'Ich bin stolz und müde. Hauptsächlich müde.', 'Runde fertig. Sofa ist freigegeben.'] };
export const say = k => pick(LINES[k]);
