"use strict";

function dial(x, y, r, value, unit, readout) {
  c.save();
  c.translate(x, y);
  let rim = c.createLinearGradient(0, -r, 0, r);
  rim.addColorStop(0, '#93998a');
  rim.addColorStop(.42, '#373f38');
  rim.addColorStop(1, '#090d0d');
  circle(0, 0, r, rim, true);
  circle(0, 0, r * .91, '#101715', true);
  for (let i = 0; i <= 30; i++) {
    c.save();
    c.rotate((i / 30 - .5) * 4.6);
    rect(-1, -r * .82, 2, i % 5 ? r * .08 : r * .17, i > 25 ? '#d47549' : '#c6c6a9');
    c.restore()
  }
  c.save();
  c.rotate((clamp(value, 0, 1) - .5) * 4.6);
  rect(-1, -r * .72, 2, r * .91, '#ff9944');
  c.restore();
  circle(0, 0, r * .09, '#879084', true);
  label(unit, 0, r * .54, max(9, r * .17), '#acb8a6', 'center');
  label(readout, 0, r * .33, max(10, r * .22), amber, 'center');
  c.restore()
}

function finishCabin(scope, foot, r) {
  const x = W / 2,
    y = H / 2;
  c.save();
  let glass = c.createRadialGradient(0, 0, H * .13, 0, 0, scope ? r : hypot(x, y));
  glass.addColorStop(0, '#839c8800');
  glass.addColorStop(.72, '#192a2820');
  glass.addColorStop(1, '#020a09bd');
  rect(-x, -y, W, H, glass);
  if (scope) {
    for (let i = 0; i < 120; i++) {
      c.save();
      c.rotate(i * pi / 60);
      rect(-1, r + 12, 2, i % 5 ? 4 : 11, '#76796c');
      c.restore()
    }
    label(vision ? 'IR' : 'TAG', -r - 30, 6, 12, amber, 'right');
    label(zoom ? '4×' : '2×', r + 28, 6, 12, amber)
  } else if (!foot) {
    let edge = H * (role === 0 ? .254 : .346),
      room = y - edge - 55;
    for (let sign of [-1, 1]) {
      c.save();
      c.scale(1, sign);
      const metal = c.createLinearGradient(0, edge, 0, y);
      metal.addColorStop(0, '#0b100f');
      metal.addColorStop(.12, '#586054');
      metal.addColorStop(.16, '#333d36');
      metal.addColorStop(1, '#101615');
      rect(-x, edge, W, y - edge, metal);
      for (let i = -4; i <= 4; i++) {
        let px = W * i * .107;
        circle(px, edge + 13, 5, '#121916', true);
        circle(px, edge + 12, 3, '#828677', true);
        rect(px - 3, edge + 12, 6, 1, ink)
      }
      c.restore()
    }
    if (role === 0) {
      for (let s of [-1, 1]) {
        let px = s * W * .2726;
        rect(px - 11, -edge, 22, edge * 2, '#0f1414');
        rect(px - 7, -edge, 3, edge * 2, '#535a50')
      }
      let size = min(room * .42, W * .069),
        cy = edge + room * .54;
      if (size > 16) {
        dial(-W * .24, cy, size, abs(speed) / 17, 'KM/H', Math.round(speed * 3.6));
        dial(W * .24, cy, size, .15 + abs(speed) / gear * .21, 'GANG', gear);
        label('ANTRIEB', 0, cy - 7, 11, white, 'center');
        for (let i = 0; i < 7; i++) circle((i - 3) * 20, cy + 11, 5, broken(player, i) ? '#fa623d' :
          '#94c26d', true)
      }
    }
    if (role === 2) {
      for (let i = 0; i < min(ammo, 9); i++) {
        const dx = (i - 4) * 32,
          dy = edge - 12 - (i === 0 && reload > 0 ? sin(pi * reload / cycle) * 70 : 0);
        rect(dx - 12, dy, 24, 66, '#201e19');
        rect(dx - 10, dy + 2, 20, 60, '#836f47');
        rect(dx - 7, dy + 2, 4, 58, '#c7af77');
        rect(dx - 10, dy + 10, 20, 5, amber)
      }
    }
    if (role === 3 && room > 38) {
      for (let i = 0; i < 7; i++) {
        let px = (i - 3) * 51;
        rect(px - 21, edge + 22, 42, 18, '#111916');
        label(['MOT', 'GET', 'KET', 'IMP', 'DRH', 'SPE', 'OPT'][i], px, edge + 35, 11, broken(player, i) ?
          '#ff7441' : green, 'center')
      }
    }
  }
  if (weather() === 'Regen' && !foot) {
    for (let i = 0; i < 68; i++) {
      let dx = sin(i * 137.1) * x * .88,
        dy = ((i * 79 + time * (4 + i % 6)) % H) - y;
      if (scope ? hypot(dx, dy) > r : abs(dy) > H * .25) continue;
      circle(dx, dy, 1 + i % 4, '#10232150', true);
      circle(dx - 1, dy - 1, 1, '#ffffff83', true)
    }
  }
  c.restore()
}
