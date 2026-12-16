"use strict";

function cameraView(dt) {
  let p = body(),
    thermal = vision && has(2),
    light = clamp(sin((clock - 6) * pi / 12) + .19, .1, 1);
  sun.intensity = 2.35 * light;
  sky.intensity = 1.6 * light;
  scene.background.set(weather() === 'Klar' ? 0xbacfd9 : 0xa4aaa4).multiplyScalar(light);
  scene.fog.color.copy(scene.background);
  for (let u of units) u.top.children[0].material = thermal ? heatMaterial : u.surface;
  scene.fog.density = thermal ? .003 : weather() === 'Nebel' ? .016 : weather() === 'Regen' ? .009 : .0045;
  world.style.filter = thermal ? 'grayscale(1) invert(1) contrast(1.6)' : vision ?
    'grayscale(1) sepia(1) hue-rotate(70deg) brightness(2)' : '';
  let walking = held.KeyW || held.KeyA || held.KeyS || held.KeyD;
  let bounce = role === 4 ? (walking ? .036 * sin(time * (held.ShiftLeft ? 10 : 17)) : 0) : sin(time * 38) *
    abs(speed) * .002 * (abs(p.x) > 5 ? 2 : 1) / (1 + db.xp[1] / 50);
  cam.position.set(p.x, ground(p.x, p.z) + (role === 4 ? 1.68 : role === 0 ? 1.6 : 2.55) + bounce, p.z);
  const incline = role === 4 || zoom ? 0 : clamp((ground(p.x + sin(yaw) * 2, p.z - cos(yaw) * 2) - ground(p
    .x - sin(yaw) * 2, p.z + cos(yaw) * 2)) * .075, -.12, .12);
  cam.rotation.set(pitch + incline + shake * .14 + bounce * .12, -yaw, shake * .025 * sin(time * 67),
  'YXZ');
  const targetFov = zoom ? 14 : role === 1 ? 36 : 62;
  cam.fov += (targetFov - cam.fov) * (1 - Math.exp(-14 * dt));
  cam.updateProjectionMatrix()
}
