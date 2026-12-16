"use strict";

function makeRenderer() {
  try {
    return new T.WebGLRenderer({
      canvas: world,
      antialias: true
    })
  } catch (error) {
    hub.textContent =
    "WebGL konnte nicht gestartet werden. Bitte Hardwarebeschleunigung im Browser prüfen.";
    throw error
  }
}
const renderer = makeRenderer(),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 1, .08, 570),
  sun = new T.DirectionalLight(0xffdfad, 2.4),
  sky = new T.HemisphereLight(0xe4f1ff, 0x806444, 1.55);
sun.position.set(-80, 110, 60);
scene.add(sun, sky);
scene.background = new T.Color(0xb5c6c7);
scene.fog = new T.FogExp2(0xb5c6c7, .005);
let W, H;

function resize() {
  W = hud.width = innerWidth;
  H = hud.height = innerHeight;
  renderer.setSize(W, H);
  cam.aspect = W / H;
  cam.updateProjectionMatrix()
}
onresize = resize;
resize();
let seed = 82;

function rnd() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647
}
const group = (p = scene) => {
    let g = new T.Group();
    p.add(g);
    return g
  },
  box = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(.5, .5, 1, 12),
  cone = new T.ConeGeometry(.5, 1, 7),
  rock = new T.IcosahedronGeometry(.5),
  materials = new Map();

function mesh(p, color, x, y, z, w, h, d, geo = box) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: .88
  }));
  let m = new T.Mesh(geo, materials.get(color));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  p.add(m);
  return m
}
const ground = (x, z) => min(1, max(0, (abs(x) - 5) / 32)) * (3 * sin(z * .06 + x * .08) + 2 * cos(x *
  .14) + 1.4 * sin(z * .13));
let land = new T.PlaneGeometry(840, 840, 210, 210);
land.rotateX(-pi / 2);
let pos = land.attributes.position,
  colors = [];
for (let i = 0; i < pos.count; i++) {
  let x = pos.getX(i),
    z = pos.getZ(i);
  pos.setY(i, ground(x, z));
  colors.push(...new T.Color(abs(x) < 5 ? 0x827965 : sin(x * .06 + floor(z / 45)) > .4 ? 0xa29858 :
    0x788047).multiplyScalar(.78 + .36 * rnd()).toArray())
}
land.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
land.computeVertexNormals();
scene.add(new T.Mesh(land, new T.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true
})));
const obstacles = [],
  decor = group();

function obstacle(x, z, tree) {
  let g = group(decor);
  g.position.set(x, ground(x, z), z);
  if (tree) {
    let h = 5 + rnd() * 6;
    mesh(g, 0x504433, 0, h * .32, 0, .48, h * .7, .48);
    for (let i = 0; i < 3; i++) mesh(g, [0x293f2d, 0x364b32, 0x465b36][i], 0, h * (.46 + i * .18), 0, h * (
      .59 - i * .12), h * .62, h * (.59 - i * .12), cone)
  } else {
    mesh(g, 0x99917d, 0, 1, 0, 6, 2, .65);
    mesh(g, 0x60574c, 0, 2, 0, 6.2, .18, .8)
  }
  obstacles.push({
    x,
    z,
    g,
    tree
  })
}
for (let i = 0; i < 380; i++) obstacle((rnd() > .5 ? 1 : -1) * (12 + rnd() * 210), rnd() * 420 - 210, true);
for (let i = 0; i < 26; i++) obstacle((i % 2 ? 1 : -1) * (11 + rnd() * 36), rnd() * 300 - 155, false);
for (let i = 0; i < 48; i++) {
  let a = i * 2 * pi / 48;
  mesh(scene, 0x61705a, 310 * sin(a), -20, 310 * cos(a), 180, 90 + rnd() * 100, 160, rock)
}
for (let i = 0; i < 14; i++) {
  let x = (i % 2 ? 1 : -1) * (35 + rnd() * 30),
    z = -130 + i * 15,
    g = group();
  g.position.set(x, ground(x, z) - 1, z);
  mesh(g, 0xd7cbb0, 0, 3, 0, 10, 7, 7);
  for (let s of [-1, 1]) {
    mesh(g, 0x814636, 0, 7.6, 2 * s, 11, .4, 5).rotation.x = .5 * s;
    for (let j = -1; j < 2; j++) mesh(g, 0x354047, j * 3, 4, 3.54 * s, 1.4, 1.8, .1)
  }
  mesh(g, 0x716052, 3, 8, 1, 1, 4, 1)
}
// Statische Geometrie nach Material bündeln
function batch(root) {
  let sets = new Map();
  root.updateMatrixWorld(true);
  root.traverse(m => {
    if (!m.isMesh) return;
    let key = m.geometry.uuid + m.material.uuid;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key).push(m)
  });
  for (let list of sets.values()) {
    let m = list[0],
      inst = new T.InstancedMesh(m.geometry, m.material, list.length);
    list.forEach((v, i) => {
      inst.setMatrixAt(i, v.matrixWorld);
      v.userData.batch = [inst, i]
    });
    scene.add(inst)
  }
  root.visible = false
}
for (let i = -38; i <= 38; i++)
  for (let side of [-1, 1]) {
    let z = i * 10,
      x = side * 5.2;
    mesh(decor, 0xdedbc8, x, .44, z, .18, .95, .18);
    mesh(decor, 0x292d28, x, .76, z, .19, .23, .19);
    if (i % 3 === 0) mesh(decor, 0x595247, side * 7.7, 3, z, .21, 6.6, .21)
  }
for (let i = 0; i < 3200; i++) {
  let x = (rnd() > .5 ? 1 : -1) * (5 + rnd() * 116),
    z = rnd() * 275 - 145;
  mesh(decor, i % 2 ? 0x767336 : 0x938753, x, ground(x, z) + .13, z, .44, .28 + rnd() * .54, .47, cone)
}
batch(decor);

function showObstacle(o, on) {
  o.g.visible = on;
  for (let m of o.g.children) {
    let [inst, i] = m.userData.batch;
    inst.setMatrixAt(i, on ? m.matrixWorld : new T.Matrix4().makeScale(0, 0, 0));
    inst.instanceMatrix.needsUpdate = true
  }
}
