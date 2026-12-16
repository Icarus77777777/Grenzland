"use strict";

function cloud(u, fire = false) {
  let g = group(pool);
  for (let i = 0; i < 9; i++) mesh(g, fire ? 0x49453d : 0x9b9e91, rnd() * 7 - 3, 1 + rnd() * 3, rnd() * 7 -
    3, 5, 5, 5, rock);
  clouds.push({
    x: u.x,
    z: u.z,
    g,
    life: 8
  })
}

function blocked(a, b) {
  let dx = b.x - a.x,
    dz = b.z - a.z,
    l = dx * dx + dz * dz || 1;

  function cuts(o, r) {
    let f = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / l, 0, 1);
    return hypot(a.x + dx * f - o.x, a.z + dz * f - o.z) < r
  }
  return clouds.some(o => cuts(o, 5)) || obstacles.some(o => o.g.visible && cuts(o, o.tree ? .7 : 2.6))
}

function contactInView() {
  let p = body(),
    target = null,
    best = 1;
  for (let u of units) {
    if (u.dead || u.side !== -1) continue;
    let d = dist(p, u),
      err = hypot(angle(bearing(p, u) - yaw), pitch - Math.atan2(ground(u.x, u.z) + 1.55 - cam.position.y,
        d));
    if (err < best && err < .025 + 2.6 / d && d < (weather() === 'Nebel' && !vision ? 105 : 285) && !
      blocked(p, u)) {
      target = u;
      best = err
    }
  }
  return target
}

function hit(u) {
  if (u.dead || u.fire) return;
  if (u === player && role !== 4) {
    shake = .42;
    sound(320, .65, 2)
  }
  if (u.shield) {
    u.shield = false;
    return say('Schutzfeld verbraucht')
  }
  let left = mods.filter(x => !u.damage.includes(x));
  if (left.length) u.damage.push(left[floor(rnd() * left.length)]);
  if (u.side === -1) {
    if (u.truck || u.damage.length >= 2) {
      score++;
      u.side = 0;
      u.mark = 0;
      u.smoked = false;
      if (u.truck) {
        u.dead = true;
        u.g.visible = false;
        cloud(u, true)
      }
      say('Kontakt neutralisiert');
      return
    }
    u.smoked = true;
    cloud(u);
    u.escape = 5;
    say('Kontakt im Nebel')
  } else if (u.truck && u.damage.length >= 4) {
    u.dead = true;
    cloud(u, true)
  } else if (u.damage.length >= 4 || broken(u, 5)) {
    u.fire = 12;
    say('Brand! F zum Aussteigen')
  } else if (u === player) say('Ausfall • ' + u.damage.at(-1))
}

function load() {
  if (reload > 0 || !ammo) return;
  cycle = reload = max(1.25, 3.8 + kind * .45 - db.xp[2] * .009);
  sound(2700, .35, .65)
}

function pulse(short = false, auto = false) {
  if (role === 4 || player.tow || broken(player, 3) || player.fire || (!short && (reload !== 0 || shotCD >
      0 || !ammo)) || (short && mgCD > 0)) return;
  let u = auto ? marked : contactInView();
  if (short) {
    mgCD = .24;
    sound(850, .15, 1);
    if (u?.truck) hit(u);
    return
  }
  ammo--;
  shotCD = .7;
  shake = .35;
  flash = .16;
  sound(180, .95, 3);
  reload = -1;
  if (!auto && aimAssist && !broken(player, 6) && abs(angle(bearing(player, aimAssist) - yaw)) < .09) u =
    aimAssist;
  if (u && u.side === -1 && !blocked(player, u)) {
    hit(u);
    if (kind === 1 && u.side === -1) hit(u);
    if (kind === 2)
      for (let v of units)
        if (v !== u && v.side === -1 && dist(v, u) < 20) hit(v)
  } else {
    let o = obstacles.filter(o => o.g.visible && abs(angle(bearing(player, o) - yaw)) < 3 / dist(player, o))
      .sort((a, b) => dist(player, a) - dist(player, b))[0];
    if (o) showObstacle(o, false)
  }
  aimAssist = range = null;
  if (role !== 2) load()
}
