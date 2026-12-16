"use strict";
// Silhouettes and road furniture for the valley north of the starting point.
(function buildValley() {
  const village = group();
  const tower = group(village);
  tower.position.set(-23, ground(-23, -58) - 1, -58);
  mesh(tower, 0xcac0a6, 0, 9, 0, 6, 19, 6);
  mesh(tower, 0x434744, 0, 18, 0, 6.6, .6, 6.6);
  mesh(tower, 0x434744, 0, 24, 0, 9, 12, 9, new T.ConeGeometry(.5, 1, 4)).rotation.y = pi / 4;
  mesh(tower, 0x39362b, 0, 30, 0, .15, 3, .15);
  mesh(tower, 0x39362b, 0, 30.5, 0, 1.5, .15, .15);
  for (let j = 0; j < 4; j++) {
    const face = group(tower);
    face.rotation.y = j * pi / 2;
    mesh(face, 0x313431, 0, 14, 3.04, 3.5, .14, 3.5, cyl).rotation.x = pi / 2;
    mesh(face, 0xecc78d, 0, 14.55, 3.14, .12, 1.24, .1);
    mesh(face, 0xecc78d, .4, 14.25, 3.15, .12, 1, .1).rotation.z = -1;
    for (let i = 0; i < 12; i++)
      mesh(face, 0xecc78d, 1.47 * sin(i * pi / 6), 14 + 1.47 * cos(i * pi / 6), 3.18, .13, .13, .12);
  }
  for (const s of [-1, 1]) {
    for (let z = -360; z < 360; z += 30) {
      mesh(village, 0x4c4941, s * 7.7, 5.9, z, 2.1, .15, .16);
      for (const lane of [-.8, .8]) {
        mesh(village, 0xd4c8ad, s * 7.7 + lane, 6.1, z, .15, .27, .15, cyl);
        for (let i = 0; i < 6; i++) {
          const sag = t => 6.22 - 2.7 * t * (1 - t);
          let a = sag(i / 6),
            b = sag((i + 1) / 6);
          mesh(village, 0x242824, s * 7.7 + lane, (a + b) / 2, z + i * 5 + 2.5, .035, .035, 5.03).rotation.x = Math.atan2(a - b, 5);
        }
      }
    }
  }
  batch(village);

  function town(x, z, name) {
    const board = document.createElement('canvas');
    board.width = 512;
    board.height = 240;
    let pen = board.getContext('2d');
    pen.fillStyle = '#edb744';
    pen.fillRect(0, 0, 512, 240);
    pen.strokeStyle = '#26271d';
    pen.lineWidth = 9;
    pen.strokeRect(12, 12, 488, 216);
    pen.textAlign = 'center';
    pen.fillStyle = '#26271d';
    pen.font = 'bold 70px sans-serif';
    pen.fillText(name, 256, 123);
    pen.font = '36px sans-serif';
    pen.fillText('Kreis Fulda', 256, 184);
    const tex = new T.CanvasTexture(board);
    tex.colorSpace = T.SRGBColorSpace;
    const sign = new T.Mesh(new T.PlaneGeometry(2.5, 1.17), new T.MeshStandardMaterial({
      map: tex
    }));
    sign.position.set(x, 2.12, z);
    scene.add(sign);
    mesh(scene, 0x888a82, x, 1.08, z - .06, .1, 2.2, .1);
  }
  town(5.9, 29, 'Rhönfeld');
  town(5.9, -98, 'Nordpass');
})();