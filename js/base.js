"use strict";

function button(label, action, off = false, cls = '') {
  return '<button class="' + cls + '" onclick="' + action + '" ' + (off ? 'disabled' : '') + '>' + label +
    '</button>'
}

function row(name, value) {
  return '<div class="line"><span>' + name + '</span>' + value + '</div>'
}

function menu(i = tab) {
  tab = i;
  save();
  let d = db,
    m = mission(),
    n = min(d.stock, d.load),
    v = [
      '<small>Auftrag 0' + (m + 1) + ' / ' + weather() + '</small><h2>' + orders[m] + '</h2><p>' + brief[
      m] + '</p>' + button('Einsatz starten  →', 'start()', d.fuel < 15 || !n || d.rest, 'go') + ' ' +
      button('Nachschub + 1 Tag', 'supply()') + '<p>' + d.log + (d.rest ? ' · Erholung nötig: ' + d.rest +
        ' Tage' : '') + '</p>',
      row('Werkstatt · ' + (d.harm.join(', ') || 'einsatzbereit'), button('Warten · ' + d.harm.length +
        ' ET', 'service()', !d.harm.length || d.parts < d.harm.length)) + row('Lackierung', button(['Oliv',
        'Dreifarb', 'Winter'
      ][d.paint], 'paint()')) + row('Zuladung · ' + n, button('−', 'loadout(-4)') + button('+',
        'loadout(4)')) + row('Fuhrpark', '1 Falke · 1 Berger · ' + d.fleet + ' geborgen'),
      tech.map((x, j) => row(x, has(j) ? '<b>Aktiv</b>' : button(j === 5 && !has(4) ? 'Impuls II nötig' :
        '− ' + (3 + j) + ' ET', 'buy(' + j + ')', d.parts < 3 + j || j === 5 && !has(4)))).join(''),
      buildings.map((x, j) => row(x + ' ' + d.base[j] + ' · ' + ['Produktion', 'Erholung', 'Sichtweite'][j],
        button(d.base[j] >= 3 ? 'Max' : 'Ausbau · ' + (4 + d.base[j]) + ' ET', 'expand(' + j + ')', d
          .base[j] >= 3 || d.parts < 4 + d.base[j]))).join('') + '<p>Nachschub pro Tag · 30 Kraftstoff, ' +
      (8 + 4 * d.base[0]) + ' Ladungen, 3 Ersatzteile.</p>',
      d.xp.map((x, j) => row(roles[j] + ' · ' + ['Instandsetzung', 'Stabilisierung', 'Ladezeit',
        'Aufklärung'
      ][j], x + ' XP')).join('') + '<p>' + d.win + ' erfolgreiche Einsätze</p>' + button('Kampagne löschen',
        'resetGame()')
    ][i];
  hub.innerHTML =
    '<header><span><b>▰ ▰ ▰</b> &nbsp; RHÖN &nbsp; / &nbsp; OKTOBER 1988</span><span style="background:#101b19df;padding:10px">KRAFTSTOFF ' +
    d.fuel + ' &nbsp; • &nbsp; LADUNGEN ' + d.stock + ' &nbsp; • &nbsp; ERSATZTEILE ' + d.parts +
    '</span></header><h1>GRENZLAND<span style="color:#ffb443">.</span></h1><small>Fulda &nbsp; / &nbsp; Tag ' +
    String(d.day).padStart(3, '0') + ' &nbsp; / &nbsp; ' + (persistent ? 'Automatisch gespeichert' :
      'Nur Sitzung') + '</small><nav>' + ['Einsatz', 'Fuhrpark', 'Forschung', 'Basis', 'Crew'].map((x, j) =>
      button(x, 'menu(' + j + ')', false, i === j ? 'on' : '')).join('') + '</nav><article>' + v +
    '</article><footer>' + button('H &nbsp; Steuerung', 'toggleHelp()') +
    '<span>FALKE 01 &nbsp; / &nbsp; ' + ['OLIV', 'DREIFARB', 'WINTER'][d.paint] + '</span></footer>';
}

function supply() {
  db.day++;
  db.fuel = min(100, db.fuel + 30);
  db.parts += 3;
  db.stock += 8 + 4 * db.base[0];
  db.rest = max(0, db.rest - 1 - db.base[1]);
  db.log = 'Nachschub eingetroffen.';
  menu()
}

function service() {
  db.parts -= db.harm.length;
  db.harm = [];
  menu()
}

function loadout(v) {
  db.load = clamp(db.load + v, 4, 36);
  menu()
}

function buy(i) {
  db.parts -= 3 + i;
  db.up.push(i);
  menu()
}

function expand(i) {
  db.parts -= 4 + db.base[i]++;
  menu()
}

function paint() {
  db.paint = (db.paint + 1) % 3;
  preview();
  menu()
}

function resetGame() {
  if (confirm('Gesamten Spielstand löschen?')) {
    db = initial();
    preview();
    menu(0)
  }
}

function toggleHelp() {
  paused = !paused;
  help.hidden = !paused;
  held = {};
  if (!paused && active) lock();
  if (paused) {
    document.exitPointerLock?.();
    help.innerHTML = '<article><small>Grenzland / Steuerung</small><h2>' + (active ? 'Einsatz pausiert' :
        'Dienstplan') + '</h2>' + keys.map(s => {
        let [k, t] = s.split('|');
        return row('<kbd>' + k + '</kbd>', t)
      }).join('') +
      '<p>Fiktives Planspiel. Gelb zeigt den Auftrag, Blau eigene Fahrzeuge, Weiß freie Fahrzeuge. Die Crew übernimmt freie Stationen. P beendet den Einsatz.</p>' +
      button('Weiter · H', 'toggleHelp()') + '</article>'
  }
}
