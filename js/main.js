"use strict";
let last = performance.now();

function frame(now) {
  let dt = min(.08, (now - last) / 1000);
  last = now;
  if (active && !paused) update(dt);
  if (ac) bus.gain.value = muted || paused || !active ? 0 : .32;
  if (!active) {
    let a = .76 + .12 * sin(now * .00021);
    cam.position.set(10 * sin(a), 3.7, -10 * cos(a));
    cam.lookAt(1.6, 1.5, 1.5);
    c.clearRect(0, 0, W, H)
  } else draw();
  atmosphere(paused ? 0 : dt, now);
  mixCabin(dt);
  renderer.render(scene, cam);
  requestAnimationFrame(frame)
}
preview();
menu();
requestAnimationFrame(frame)
