"use strict";

function key(k) {
  if (k === 'KeyH') {
    toggleHelp();
    return
  }
  if (paused || !active) return;
  if (/^Digit[1-4]$/.test(k)) station(+k.at(-1) - 1);
  if (k === 'KeyF') exitEnter();
  if (k === 'KeyM') map = !map;
  if (k === 'KeyU') muted = !muted;
  if (k === 'KeyP') {
    end(false, 'Einsatz abgebrochen');
    return
  }
  if (k === 'KeyV') vision = !vision;
  if (k === 'KeyB' && role === 4 || k === 'KeyZ' && role !== 4) zoom = !zoom;
  if (k === 'KeyT' && role !== 4 && player.tow) {
    tether = tether ? null : nearest(player, 10);
    say(tether ? 'Angekoppelt' : 'Berger frei')
  }
  if (role === 0) gear = clamp(gear + (k === 'KeyE') - (k === 'KeyQ'), 1, 4);
  if (role === 2 && k === 'KeyC') {
    kind = (kind + 1) % (has(5) ? 3 : has(4) ? 2 : 1);
    say('Impuls ' + (kind + 1))
  }
  if (role === 2 && k === 'KeyR' && reload < 0) load();
  if (k === 'KeyN' && role !== 4 && has(3) && smokeCD <= 0) {
    cloud(player);
    smokeCD = 25
  }
  if (k === 'KeyX' && (role === 3 || role === 4 && zoom)) {
    let u = contactInView();
    if (u) {
      marked = u;
      u.mark = time + 35;
      say('Kontakt erfasst')
    } else say('Kein Sichtkontakt')
  }
  if (k === 'KeyL' && role === 1) {
    if (broken(player, 6)) return say('Optik ausgefallen');
    aimAssist = contactInView();
    range = aimAssist ? Math.round(dist(player, aimAssist)) : null;
    say(range ? 'Distanz ' + range + ' · Assistenz aktiv' : 'Kein Kontakt')
  }
  if (k === 'Space' && role === 1) pulse()
}
onkeydown = e => {
  if (active && ['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (!e.repeat) key(e.code);
  held[e.code] = 1
};
onkeyup = e => held[e.code] = 0;
onblur = () => {
  held = {};
  if (active && !paused) toggleHelp()
};
world.onmousedown = e => {
  if (!active || paused) return;
  if (!document.pointerLockElement) lock();
  if (role === 1 && e.button === 0) pulse()
};

function look(x, y) {
  if (role === 0 || role === 2 || role === 1 && broken(player, 4)) return;
  yaw += x;
  pitch = clamp(pitch - y, -.77, .68)
}
onmousemove = e => {
  if (active && !paused && (document.pointerLockElement || e.buttons)) look(e.movementX * (zoom ? .0006 :
    .002), e.movementY * (zoom ? .0006 : .002))
};
