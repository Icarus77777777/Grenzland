"use strict";
const $ = id => document.getElementById(id),
  hub = $('hub'),
  help = $('help'),
  hud = $('hud'),
  world = $('world'),
  c = hud.getContext('2d'),
  T = THREE,
  pi = Math.PI,
  {
    sin,
    cos,
    hypot,
    abs,
    min,
    max,
    floor
  } = Math,
  clamp = (v, l, h) => max(l, min(v, h)),
  angle = a => Math.atan2(sin(a), cos(a)),
  dist = (a, b) => hypot(a.x - b.x, a.z - b.z),
  bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z),
  roles = ['Fahrer', 'Richtschütze', 'Ladeschütze', 'Kommandant', 'Späher'],
  mods = ['Motor', 'Getriebe', 'Kette', 'Projektor', 'Drehkranz', 'Speicher', 'Optik'],
  tech = ['Motor II', 'Schutzfeld', 'Wärmesicht', 'Nebel', 'Impuls II', 'Impuls III'],
  buildings = ['Fabrik', 'Lazarett', 'Radar'],
  orders = ['Stellung halten', 'Konvoi begleiten', 'Hinterhalt', 'Nachschub stoppen'],
  brief = [
    'Halte den Straßenposten 90 Sekunden lang. Bleib im gelben Kreis oder neutralisiere alle roten Fahrzeuge.',
    'Begleite den blauen Transporter zum Nordpass. Bleib in seiner Nähe und schütze ihn.',
    'Markiere den roten Verband und stoppe ihn vor der südlichen Grenze.',
    'Stoppe beide roten Transporter vor der südlichen Grenze.'
  ],
  keys = ['W A S D|Fahren oder gehen · Umschalt zum Schleichen',
    'Q / E|Gang runter / hoch · außerhalb des Fahrers automatisch',
    '1 – 4|Fahrer · Richtschütze · Ladeschütze · Kommandant',
    'Maus / Pfeile|Blick bewegen · Klick fängt Maus ein · Esc gibt sie frei',
    '2 · Klick / Leertaste|Spielimpuls auslösen · G für kurzen Puls gegen Transporter',
    'L / Z|Distanzanzeige und Spielhilfe / Zoom', '3 · C / R|Impulstyp wechseln / Ladezyklus starten',
    '4 · X|Kontakt markieren und an KI übergeben',
    'F / B|Ein- oder aussteigen / Fernglas zu Fuß · X markiert',
    'R halten|Zu Fuß am Fahrzeug ein Modul wiederherstellen (1 Teil)',
    'T|Im Berger ein Fahrzeug ankoppeln oder lösen', 'N / V|Nebel / Restlicht oder Wärmesicht',
    'M / H / P|Karte / Hilfe und Pause / Einsatz abbrechen', 'U|Ton umschalten'
  ];
const initial = () => ({
  day: 1,
  win: 0,
  fuel: 100,
  parts: 12,
  stock: 48,
  load: 16,
  xp: [0, 0, 0, 0],
  up: [],
  base: [0, 0, 0],
  paint: 0,
  harm: [],
  rest: 0,
  log: 'Besatzung bereit.',
  fleet: 0
});
let db = initial(),
  persistent = true;
try {
  db = JSON.parse(localStorage.getItem('grenz88-v1')) || db
} catch {
  persistent = false
}

function save() {
  try {
    localStorage.setItem('grenz88-v1', JSON.stringify(db))
  } catch {
    persistent = false
  }
}
const has = i => db.up.includes(i),
  mission = () => db.win % 4;
let tab = 0,
  active = false,
  paused = false,
  muted = false;
