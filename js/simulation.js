"use strict";

function move(u, a, s) {
  u.x = clamp(u.x + sin(a) * s, -195, 195);
  u.z = clamp(u.z - cos(a) * s, -190, 190)
}

function update(dt) {
  time += dt;
  wind = sin(time * .08) * 3;
  clock = (8 + (db.day - 1) * 5 + time / 10) % 24;
  let p = body(),
    foot = role === 4,
    wet = weather() === 'Regen',
    axis = (a, b) => (held[a] || 0) - (held[b] || 0),
    v = axis('KeyW', 'KeyS'),
    turn = axis('KeyD', 'KeyA');
  look(axis('ArrowRight', 'ArrowLeft') * dt * (zoom ? .32 : 1.55), axis('ArrowDown', 'ArrowUp') * dt * .55);
  shake = max(0, shake - dt);
  flash = max(0, flash - dt);
  shotCD -= dt;
  mgCD -= dt;
  smokeCD -= dt;
  if (reload > 0) {
    reload = max(0, reload - dt);
    if (!reload) sound(2200, .3, 1)
  } else if (reload < 0 && role !== 2) load();
  if (marked && (marked.side !== -1 || marked.mark < time)) marked = null;
  if (foot) {
    let step = dt * (held.ShiftLeft ? 1.7 : 5);
    move(p, yaw, v * step);
    move(p, yaw + pi / 2, turn * step);
    let u = nearest(p);
    if (held.KeyR && u?.damage.length && db.parts) {
      repair += dt * (1 + db.xp[0] / 130);
      if (repair >= 3) {
        repair = 0;
        db.parts--;
        say(u.damage.pop() + ' wieder aktiv');
        if (!broken(u, 5) && u.damage.length < 4) u.fire = 0;
        sound(2500)
      }
    } else repair = 0
  } else {
    if (role !== 0) gear = 4;
    let mobile = ![0, 1, 2].some(i => broken(p, i)),
      target = mobile ? v * gear * 3.1 * (has(0) ? 1.25 : 1) * (wet && abs(p.x) > 4 ? .52 : 1) * (tether ?
        .55 : 1) : 0;
    speed += (target - speed) * min(1, dt * 2.7);
    if (mobile) p.a += turn * dt * .82;
    move(p, p.a, speed * dt);
    if (role === 0) yaw = p.a;
    if (role === 1) p.tur = yaw;
    else if (marked && !broken(p, 4)) {
      let diff = angle(bearing(p, marked) - p.tur);
      p.tur += clamp(diff, -dt, dt);
      if (abs(diff) < .035 && !blocked(p, marked)) pulse(false, true)
    }
    if (role === 2) yaw = p.tur;
    if (role === 1 && held.KeyG) pulse(true);
    if (tether) {
      tether.x = p.x - sin(p.a) * 7;
      tether.z = p.z + cos(p.a) * 7;
      tether.a = p.a
    }
    if (abs(speed) > 1 && floor(time * 8) !== floor((time - dt) * 8)) sound(1900, .1, .23);
    for (let o of obstacles)
      if (o.g.visible && dist(p, o) < 3.2 && abs(speed) > 1) {
        showObstacle(o, false);
        speed *= .63;
        sound(470, .4, 1);
        shake = .18
      }
  }
  if (ac) {
    motor.frequency.value = 39 + abs(speed) * 4;
    amp.gain.value = foot || broken(player, 0) ? 0 : .28 + abs(speed) * .016
  }
  for (let u of units) {
    u.g.visible = !u.dead && u !== p;
    if (u.dead) continue;
    if (u.fire > 0 && (u.fire -= dt) <= 0) {
      u.dead = true;
      cloud(u, true);
      u.g.visible = false;
      if (u === p) return end(false, 'Fahrzeug verloren');
      continue
    }
    if (u.side === -1) {
      let victim = convoy && dist(u, convoy) < dist(u, p) ? convoy : p,
        d = dist(u, victim),
        a = bearing(u, victim),
        run = u.truck || mission() === 2;
      u.escape -= dt;
      u.cd -= dt;
      if (u.escape > 0) {
        let cover = obstacles.filter(o => !o.tree && o.g.visible).sort((a, b) => dist(a, u) - dist(b, u))[
        0];
        u.a = cover ? bearing(u, cover) : a + pi
      } else u.a = run ? pi : a + (d < 55 ? 1.46 : d < 90 ? .58 : .1) * (u.x < 0 ? -1 : 1);
      u.tur = a;
      move(u, u.a, dt * (u.escape > 0 ? 5 : run ? 1.65 : 2.6));
      if (!u.truck && u.cd <= 0 && d < (victim === walker ? (held.ShiftLeft ? 12 : 30) : 116) && !blocked(u,
          victim)) {
        u.cd = 8 + rnd() * 6;
        sound(280, .5, 1.3);
        if (rnd() < .48) {
          if (victim === walker) {
            footHP--;
            shake = .45;
            if (!footHP) return end(false, 'Späher ausgefallen')
          } else hit(victim)
        } else say('Funk • Kontakt in der Nähe')
      }
      if (run && u.z > 78) return end(false, 'Verband durchgebrochen')
    }
    sync(u)
  }
  for (let o of clouds) {
    o.life -= dt;
    o.x += wind * dt * .28;
    o.g.position.set(o.x, ground(o.x, o.z) + .6 * (8 - o.life), o.z);
    o.g.scale.setScalar(min(1, o.life * .6));
    if (o.life <= 0) pool.remove(o.g)
  }
  clouds = clouds.filter(o => o.life > 0);
  if (convoy) {
    if (convoy.dead) return end(false, 'Konvoi verloren');
    if (dist(p, convoy) < 45) convoy.z -= dt * 2.2;
    if (convoy.z < -117) return end(true, 'Nordpass erreicht')
  }
  if (!mission() && dist(p, {
      x: 0,
      z: 55
    }) > 49) return end(false, 'Stellung verlassen');
  if (!mission() && time >= 90 || !convoy && !units.some(u => u.side === -1 && (mission() !== 3 || u
    .truck))) return end(true, 'Auftrag erfüllt');
  if (time > 260) return end(false, 'Zeit abgelaufen');
  cameraView(dt)
}
