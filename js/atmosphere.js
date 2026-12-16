"use strict";
// Sky stays centered on the camera. All parameters use simulation time.
const atmosphere = (() => {
  const uniforms = {
    sunDir: {
      value: new T.Vector3()
    },
    lightLevel: {
      value: 1
    },
    storm: {
      value: 0
    },
    elapsed: {
      value: 0
    },
    horizon: {
      value: scene.fog.color
    }
  };
  const dome = new T.Mesh(new T.SphereGeometry(490, 36, 22), new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec3 ray;
void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 ray;
uniform vec3 sunDir,horizon;
uniform float lightLevel,storm,elapsed;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise2(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
}
void main(){
 vec3 d=normalize(ray);
 float h=max(.0,d.y);
 vec3 col=mix(horizon,vec3(.065,.195,.38)*lightLevel,smoothstep(.0,.68,h));
 vec2 p=d.xz*1.35/(h+.09)+elapsed*vec2(.009,.002);
 float n=noise2(p)*.54+noise2(p*2.35)*.27+noise2(p*5.2)*.13+noise2(p*11.)*.06;
 float clouds=smoothstep(.42-.24*storm,.74,n)*smoothstep(.0,.16,h);
 col=mix(col,vec3(.96,.88,.79)*lightLevel*(1.-storm*.55),clouds);
 float f=max(dot(d,sunDir),.0);
 col+=vec3(1.,.57,.22)*(pow(f,16.)*.42+pow(f,350.)*.75+smoothstep(.99965,.99987,f))*(1.-storm)*lightLevel;
 col+=step(.998,hash(floor(d.xz*520.)))*max(.0,.48-lightLevel)*h;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
  }));
  dome.renderOrder = -2;
  scene.add(dome);
  // Repeatable aggregate, worn wheel paths, road edges and broken paint.
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#77756a';
  ctx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 42000; i++) {
    const x = Math.random() * 512,
      y = Math.random() * 1024;
    ctx.fillStyle = Math.random() > .5 ? '#231e1926' : '#fffadf1e';
    ctx.fillRect(x, y, 1 + Math.random() * 5, Math.random() * 8)
  }
  for (let x of [51, 182, 323, 454]) {
    ctx.fillStyle = '#211d1926';
    ctx.fillRect(x - 18, 0, 36, 1024)
  }
  ctx.fillStyle = '#dbd4b8aa';
  for (let x of [8, 499]) ctx.fillRect(x, 0, 5, 1024);
  ctx.fillRect(252, 60, 8, 296);
  const roadMap = new T.CanvasTexture(canvas);
  roadMap.wrapT = T.RepeatWrapping;
  roadMap.repeat.y = 35;
  roadMap.colorSpace = T.SRGBColorSpace;
  roadMap.anisotropy = 4;
  const road = new T.Mesh(new T.PlaneGeometry(7.7, 560), new T.MeshStandardMaterial({
    map: roadMap
  }));
  road.rotation.x = -pi / 2;
  road.position.y = .045;
  scene.add(road);
  const lights = [];
  scene.traverse(o => {
    if (o.isMesh && o.material.color?.getHex() === 0x354047) lights.push(o.material)
  });
  const windows = new Set(lights);
  let cover = 0;
  return function(dt, now) {
    const t = active ? time : now * .001,
      h = active ? clock : 8.1;
    const level = active ? clamp(sin((h - 6) * pi / 12) + .19, .1, 1) : 1;
    cover += ((active ? ({
      'Klar': 0,
      'Regen': .93,
      'Nebel': .78
    })[weather()] : .04) - cover) * min(1, dt * .7);
    dome.position.copy(cam.position);
    uniforms.elapsed.value = t;
    uniforms.storm.value = cover;
    uniforms.lightLevel.value = level;
    uniforms.sunDir.value.set(-cos(h * pi / 12 - pi / 2), sin((h - 6) * pi / 12) * .55, -.84)
      .normalize();
    sun.position.copy(uniforms.sunDir.value).multiplyScalar(110);
    road.material.color.setScalar(1 - cover * .46);
    road.material.roughness = 1 - cover * .67;
    for (let m of windows) m.emissive.setRGB(1, .48, .12).multiplyScalar(max(0, .55 - level) * 1.6);
  };
})();
