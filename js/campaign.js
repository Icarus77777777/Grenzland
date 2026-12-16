"use strict";
let held = {},
  role, yaw, pitch, speed, gear, time, map, zoom, vision, ammo, kind, reload, cycle, marked, range, shake,
  flash, repair, tether, smokeCD, msg, until, score, shotCD, wind, clock, footHP, aimAssist, mgCD;
const weather = () => ['Klar', 'Regen', 'Nebel'][floor((db.day - 1 + (active ? time / 70 : 0))) % 3],
  broken = (u, i) => u.damage.includes(mods[i]),
  body = () => role === 4 ? walker : player;

function say(s) {
  msg = s;
  until = time + 3.6;
  sound(1650, .29, .26, true)
}

function start() {
  if (active || db.fuel < 15 || db.stock < 1 || db.rest) return;
  active = true;
  audio();
  hub.hidden = true;
  clear();
  obstacles.forEach(o => showObstacle(o, true));
  held = {};
  role = 3;
  gear = 2;
  wind = 0;
  clock = 8;
  time = speed = yaw = pitch = kind = reload = shake = flash = repair = smokeCD = score = shotCD = mgCD = 0;
  map = zoom = vision = false;
  tether = marked = range = aimAssist = null;
  footHP = 3;
  ammo = min(db.load, db.stock);
  db.stock -= ammo;
  db.fuel -= 15;
  save();
  home = player = vehicle(0, 55, 'Falke', 1);
  player.damage = [...db.harm];
  vehicle(-8, 58, 'Berger');
  vehicle(9, 39, 'Luchs');
  convoy = mission() === 1 ? vehicle(0, 43, 'LKW', 1) : null;
  for (let i = 0; i < 3 + min(2, floor(db.win / 4)); i++) vehicle([0, -13, 17, -29, 26][i], -25 - i * 25,
    'Luchs', -1, pi);
  if (mission() === 3)
    for (let i = 0; i < 2; i++) vehicle(3, -62 - i * 48, 'LKW', -1, pi);
  say('Funk • ' + orders[mission()] + ' · H für Hilfe');
  lock()
}

function end(ok, reason) {
  let survived = role === 4 ? footHP > 0 : !player.dead;
  active = false;
  document.exitPointerLock?.();
  hub.hidden = false;
  paused = false;
  help.hidden = true;
  db.stock += ammo;
  db.day++;
  db.harm = home.dead ? [...mods] : [...home.damage];
  let gain = survived ? (ok ? 25 : 3) + score * 4 : 0;
  db.xp = db.xp.map(x => x + gain);
  db.rest = survived ? 0 : max(0, 3 - db.base[1]);
  db.parts += ok ? 7 : score;
  if (ok) {
    db.win++;
    if (tether || player !== home && !player.dead) {
      db.fleet++;
      db.parts += 4
    }
  }
  db.log = reason + ' · ' + (survived ? 'Crew +' + gain + ' XP' : 'Crew ausgefallen') + (db.harm.length ?
    ' · Werkstatt prüfen' : '');
  preview();
  menu(0)
}

function lock() {
  try {
    world.requestPointerLock?.()?.catch(() => {})
  } catch {}
}

function station(i) {
  if (role === 4) return;
  role = i;
  zoom = false;
  range = aimAssist = null;
  pitch = 0;
  yaw = i === 0 ? player.a : player.tur;
  say(roles[i])
}

function nearest(p, d = 6) {
  return units.filter(u => u !== p && !u.dead && !u.truck && u.side >= 0 && dist(p, u) < d).sort((a, b) =>
    dist(p, a) - dist(p, b))[0]
}

function exitEnter() {
  if (role === 4) {
    let u = nearest(walker);
    if (!u) return say('Kein freies Fahrzeug in Reichweite');
    player = u;
    player.side = 1;
    role = 3;
    station(3)
  } else {
    walker = {
      x: player.x + 4 * cos(player.a),
      z: player.z + 4 * sin(player.a)
    };
    player.g.visible = true;
    role = 4;
    zoom = vision = false;
    tether = null;
    speed = 0;
    say('Zu Fuß · B Fernglas · F einsteigen')
  }
  repair = 0;
  aimAssist = null
}
