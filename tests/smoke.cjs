// Run scripts in the same order and global scope as the offline page.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
process.chdir(__dirname + '/..');
const html = fs.readFileSync('index.html', 'utf8');
const mock = new Proxy({
  style: {},
  hidden: false
}, {
  get(t, k) {
    return t[k] ?? (() => mock)
  }
});
const storage = new Map();
const context = vm.createContext({
  console,
  performance,
  assert,
  document: mock,
  innerWidth: 1280,
  innerHeight: 720,
  onresize: null,
  onblur: null,
  onmousemove: null,
  onkeydown: null,
  onkeyup: null,
  requestAnimationFrame: () => {},
  localStorage: {
    setItem: (k, v) => storage.set(k, v),
    getItem: k => storage.get(k)
  }
});
context.window = context;
for (const [, file] of html.matchAll(/src="\.\/(.*?)"/g)) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, {
    filename: file
  });
  if (file.endsWith('three.min.js')) context.THREE.WebGLRenderer = class {
    setSize() {}
    render() {}
  };
}
vm.runInContext(`
frame(last+17);
for(let i=0;i<4;i++){
db=initial();db.win=i;menu();start();frame(last+20);assert.equal(role,3);
for(let k of ['Digit2','KeyL','Space','Digit3','KeyR','Digit1','Digit4','KeyF','KeyB','KeyM','KeyH','KeyH','KeyF']){key(k);frame(last+30)}
assert.equal(role,3);assert.equal(ammo,15);end(false,'test');assert.equal(JSON.parse(localStorage.getItem('grenz88-v1')).stock,47);
start();if(i===1){convoy.z=-118}else for(let u of units)if(u.side===-1)u.side=0;
update(.04);assert.equal(db.win,i+1)
}
db=initial();buy(0);expand(0);supply();assert.equal(db.stock,60);assert.ok(has(0));
start();for(let i=0;i<1100&&active;i++)frame(last+75);
`, context);
console.log('Smoke tests OK');
