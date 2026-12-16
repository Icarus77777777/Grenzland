"use strict";
const amber = '#ffc05d',
  white = '#e1ead5',
  ink = '#101716',
  green = '#acdf98';

function rect(x, y, w, h, f) {
  c.fillStyle = f;
  c.fillRect(x, y, w, h)
}

function label(s, x, y, size = 13, f = white, align = 'left') {
  c.fillStyle = f;
  c.font = 'bold ' + size + 'px monospace';
  c.textAlign = align;
  c.fillText(s, x, y)
}

function circle(x, y, r, f, fill = false) {
  c.beginPath();
  c.arc(x, y, r, 0, pi * 2);
  if (fill) {
    c.fillStyle = f;
    c.fill()
  } else {
    c.strokeStyle = f;
    c.stroke()
  }
}

function mapView() {
  let r = min(H * .39, W * .42),
    s = r / 208,
    p = body();
  rect(-r, -r, r * 2, r * 2, '#14231ff5');
  rect(-5 * s, -r, 10 * s, r * 2, '#81765a');
  for (let i = -4; i <= 4; i++) {
    rect(i * r / 4, -r, 1, 2 * r, '#ffffff25');
    rect(-r, i * r / 4, 2 * r, 1, '#ffffff25')
  }
  if (!mission()) circle(0, 55 * s, 49 * s, amber);
  else rect(-r, (mission() === 1 ? -117 : 78) * s, r * 2, 2, amber);
  for (let u of units)
    if (!u.dead && (u.side >= 0 || u.mark > time || dist(p, u) < 45 + db.base[2] * 42 + db.xp[3] * .25)) {
      let x = u.x * s,
        y = u.z * s,
        f = u.side < 0 ? '#ff785a' : u.side ? '#70c8ff' : white;
      circle(x, y, 5, f, true);
      label(u.type, x + 7, y, 11, f)
    }
  c.save();
  c.translate(p.x * s, p.z * s);
  c.rotate(yaw);
  c.fillStyle = amber;
  c.beginPath();
  c.moveTo(0, -14);
  c.lineTo(-7, 7);
  c.lineTo(7, 7);
  c.fill();
  c.restore();
  label('N ↑   /   M SCHLIESSEN', -r + 10, -r + 22)
}

function draw() {
  let x = W / 2,
    y = H / 2,
    r = min(H * .394, W * .465),
    scope = role === 1 || zoom,
    foot = role === 4,
    p = body();
  c.clearRect(0, 0, W, H);
  c.save();
  c.translate(x, y);
  if (weather() === 'Regen')
    for (let i = 0; i < 180; i++) rect((i * 173) % W - x, (i * 63 + time * 640) % H - y, 1, 10,
    '#c7e4f959');
  if (!foot && player.damage.length)
    for (let i = 0; i < 6; i++) {
      let px = x * sin(i * 8 + time * .3),
        py = y * (.9 + .38 * sin(time + i)),
        g = c.createRadialGradient(px, py, 0, px, py, H * .46);
      g.addColorStop(0, player.fire ? '#887568db' : '#635f5466');
      g.addColorStop(1, '#77777700');
      rect(-x, -y, W, H, g)
    }
  if (scope) {
    c.beginPath();
    c.rect(-x, -y, W, H);
    c.arc(0, 0, r, 0, pi * 2, true);
    c.fillStyle = '#0c100f';
    c.fill('evenodd');
    c.lineWidth = 7;
    circle(0, 0, r + 6, '#414943');
    c.lineWidth = 1;
    circle(0, 0, r - 4, '#0e1816');
    for (let i = -8; i <= 8; i++) {
      let q = i * r / 11;
      rect(q, -(i % 2 ? 4 : 9), 1, i % 2 ? 8 : 18, ink);
      if (i > 0) {
        rect(-i * 2, q, i * 4, 1, ink);
        if (i % 2 === 0) label(i, 22, q + 4, 11, ink)
      }
    }
    rect(-r * .8, 0, r * 1.6, 1, ink);
    rect(0, -r * .22, 1, r, ink);
    circle(0, 0, 5, amber);
    label(range ? range + ' m' : '— — —', 0, -r * .7, 20, green, 'center')
  } else if (!foot) {
    let w = W * .47,
      h = H * (role === 0 ? .254 : .346);
    c.beginPath();
    c.rect(-x, -y, W, H);
    c.roundRect(-w, -h, 2 * w, 2 * h, 26);
    c.fillStyle = '#19201f';
    c.fill('evenodd');
    c.lineWidth = 11;
    c.strokeStyle = '#090e0e';
    c.beginPath();
    c.roundRect(-w, -h, 2 * w, 2 * h, 26);
    c.stroke();
    c.lineWidth = 1;
    circle(0, 0, 9, white);
    circle(0, 0, 2, white, true)
  } else circle(0, 0, 3, white, true);
  finishCabin(scope, foot, r);
  if (flash) rect(-x, -y, W, H, 'rgba(255,215,132,' + flash * 3 + ')');
  rect(-x, -y, W, 48, '#091211ea');
  rect(-x, y - 54, W, 54, '#091211ef');
  label(roles[role].toUpperCase() + '   /   ' + (foot ? 'FUSS' : player.type.toUpperCase()), -x + 18, -y +
    31, 15, amber);
  let deg = ((yaw * 180 / pi) % 360 + 360) % 360;
  for (let i = -2; i <= 2; i++) label(String((Math.round(deg) + 360 + 15 * i) % 360).padStart(3, '0'), i *
    49, -y + 31, 13, i ? white : amber, 'center');
  label(String(floor(clock)).padStart(2, '0') + ':' + String(floor(clock % 1 * 60)).padStart(2, '0') +
    '  ' + weather() + '  ' + wind.toFixed(1) + ' m/s', x - 16, -y + 31, 13, white, 'right');
  label(orders[mission()].toUpperCase() + '  /  ' + (mission() ? Math.ceil(260 - time) : Math.ceil(90 -
    time)) + ' s', -x + 16, y - 30, 14, amber);
  label(foot ? 'F Einstieg · B Glas · R Service' : player.tow ? 'T Koppeln' : ammo + ' × IMPULS ' + (kind +
    1) + '   ' + (!ammo ? 'LEER' : reload === 0 ? 'BEREIT' : reload < 0 ? 'R LADEN' : 'LÄDT ' + reload
    .toFixed(1)), 0, y - 26, 15, green, 'center');
  label('M Karte   H Hilfe   P Basis', x - 16, y - 28, 13, white, 'right');
  label(foot ? 'Kondition ' + footHP : player.damage.join(' · ') || 'Systeme aktiv', -x + 16, y - 10, 12,
    foot || !player.damage.length ? green : '#ff8566');
  if (reload > 0 || repair) {
    rect(-95, y - 15, 190, 4, '#47504a');
    rect(-95, y - 15, 190 * (repair ? repair / 3 : 1 - reload / cycle), 4, amber)
  }
  if (vision) label(has(2) ? 'WÄRME' : 'RESTLICHT', x - 24, -y + 75, 13, green, 'right');
  if (has(3) && !foot) label(smokeCD > 0 ? 'NEBEL ' + Math.ceil(smokeCD) : 'N NEBEL', x - 24, y - 10, 12,
    green, 'right');
  let near = foot && nearest(p),
    note = !foot && player.fire ? 'BRAND · F AUSSTIEG · ' + Math.ceil(player.fire) : time < until ? msg :
    near ? near.type + ' · F Einstieg · ' + (near.damage.join(' ') || 'bereit') : marked ? 'Markiert · ' +
    marked.type : role === 3 ? 'X Kontakt zuweisen   /   2 Optik' : role === 1 ? 'L Distanz   /   Z Zoom' :
    '';
  if (note) {
    rect(-230, -y + 54, 460, 28, '#0e1514d9');
    label(note, 0, -y + 73, 14, amber, 'center')
  }
  if (map) mapView();
  c.restore()
}
