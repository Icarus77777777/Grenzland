"use strict";
const heatMaterial = new T.MeshBasicMaterial({
  color: 0x080808
});
let pool = group(),
  units = [],
  home, player, walker, convoy;

function vehicle(x, z, type = 'Falke', side = 0, a = 0) {
  let g = group(pool),
    truck = type === 'LKW',
    tow = type === 'Berger',
    color = side < 0 ? 0x785143 : tow ? 0xa88437 : side === 0 ? 0x606a66 : [0x555f3d, 0x455640, 0xcacaba][db
      .paint
    ],
    dark = 0x202522;
  let u = {
    x,
    z,
    type,
    side,
    a,
    g,
    tur: a,
    damage: [],
    cd: 3 + rnd() * 6,
    mark: 0,
    fire: 0,
    dead: false,
    truck,
    tow,
    smoked: false,
    shield: side === 1 && has(1),
    escape: 0
  };
  units.push(u);
  mesh(g, color, 0, 1.05, 0, 3.35, .91, 6);
  mesh(g, dark, 0, .72, 0, 3.7, 1, 5.75);
  for (let s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      mesh(g, 0x393e34, s * 1.87, .67, j * .79, .79, .24, .79, cyl).rotation.z = pi / 2;
      mesh(g, color, s * 2, .67, j * .79, .48, .06, .48, cyl).rotation.z = pi / 2
    }
    for (let j = 0; j < 6; j++) mesh(g, db.paint === 1 && side === 1 ? [color, dark, 0x71573e][j % 3] :
      color, 1.88 * s, 1.22, j - 2.5, .32, .61, .96);
    mesh(g, 0xffe6a2, s * 1.34, 1.25, -3.04, .38, .26, .12);
    mesh(g, dark, s * 1.52, 1.55, 2, .17, .16, 1.6)
  }
  let t = u.top = group(g);
  t.position.y = 1.6;
  if (truck) {
    mesh(t, color, 0, .65, 1, 3.3, 1.8, 4);
    mesh(t, 0x283c42, 0, .5, -2, 3, 1.2, 1.8);
    mesh(t, color, 0, 1.18, -2, 3.2, .18, 2)
  } else {
    mesh(t, color, 0, .5, .18, 3.35, 1.04, 3.66);
    mesh(t, color, 0, .48, -1.62, 3.3, .85, .85).rotation.x = -.35;
    mesh(t, dark, 0, 1.08, 0, 1.18, .2, 1.18, cyl);
    mesh(t, color, 0, 1.22, 0, 1, .13, 1, cyl);
    mesh(t, dark, 1.3, 2, 1.45, .038, 3, .038);
    mesh(t, 0x233d42, -1, 1.14, -1, .59, .35, .47);
    for (let s of [-1, 1]) {
      mesh(t, dark, s * 1.7, .58, 1, .09, .22, .71);
      mesh(t, 0xe2dfc8, s * 1.76, .58, 1, .05, .22, .36)
    }
    if (!tow) {
      mesh(t, dark, 0, .5, -2, .78, .72, .95);
      mesh(t, color, 0, .53, -4, .32, 4, .32, cyl).rotation.x = pi / 2;
      mesh(t, dark, 0, .53, -6, .43, .45, .43, cyl).rotation.x = pi / 2
    } else mesh(t, color, 0, 1.7, 1, .6, 4, .6).rotation.x = .7
  }
  let shadow = mesh(g, 0x36382b, 0, .055, 0, 5.8, .05, 8, cyl);
  shadow.material = new T.MeshBasicMaterial({
    color: 0x151713,
    transparent: true,
    opacity: .42
  });
  u.surface = t.children[0].material;
  sync(u);
  return u
}

function sync(u) {
  u.g.position.set(u.x, ground(u.x, u.z), u.z);
  u.g.rotation.y = -u.a;
  u.top.rotation.y = u.a - u.tur
}

function clear() {
  for (let u of units) u.g.children.at(-1).material.dispose();
  pool.clear();
  units = [];
  clouds = []
}
let clouds = [];

function preview() {
  clear();
  home = vehicle(0, 0, 'Falke', 1);
  home.tur = -.22;
  sync(home);
  cam.fov = 39;
  cam.updateProjectionMatrix();
  scene.background.set(0xc9d2cd);
  scene.fog.color.copy(scene.background);
  scene.fog.density = .007;
  sun.intensity = 2.6;
  sky.intensity = 1.55;
  world.style.filter = ''
}
