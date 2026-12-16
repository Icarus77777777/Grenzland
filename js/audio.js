"use strict";
let ac, bus, motor, amp, noise;

function audio() {
  if (ac) {
    ac.resume();
    return
  }
  if (!window.AudioContext) return;
  ac = new AudioContext();
  bus = ac.createGain();
  bus.gain.value = .28;
  bus.connect(ac.destination);
  motor = ac.createOscillator();
  motor.type = 'triangle';
  amp = ac.createGain();
  amp.gain.value = 0;
  motor.connect(amp).connect(bus);
  motor.start();
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  let v = noise.getChannelData(0);
  for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
}

function sound(freq, dur = .15, vol = .5, radio = false) {
  if (!ac) return;
  let s = ac.createBufferSource(),
    g = ac.createGain(),
    f = ac.createBiquadFilter();
  s.buffer = noise;
  f.type = radio ? 'bandpass' : 'lowpass';
  f.frequency.value = freq;
  g.gain.value = vol;
  g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur);
  s.connect(f).connect(g).connect(bus);
  s.start();
  s.stop(ac.currentTime + dur)
}
document.addEventListener('click', audio, {
  once: true,
  capture: true
});
