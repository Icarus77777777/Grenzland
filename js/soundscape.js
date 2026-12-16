"use strict";
// Separate interior resonance, outdoor wind, rain and engine harmonics.
const mixCabin = (() => {
  let layers, step = 0,
    previous = -1;

  function layer(hz, filter, loop = false) {
    const source = loop ? ac.createBufferSource() : ac.createOscillator(),
      gain = ac.createGain(),
      eq = ac.createBiquadFilter();
    if (loop) {
      source.buffer = noise;
      source.loop = true
    } else {
      source.type = 'sawtooth';
      source.frequency.value = hz
    }
    gain.gain.value = 0;
    eq.type = 'lowpass';
    eq.frequency.value = filter;
    source.connect(eq).connect(gain).connect(bus);
    source.start();
    return (volume, f = hz) => {
      gain.gain.setTargetAtTime(volume, ac.currentTime, .12);
      if (!loop) source.frequency.setTargetAtTime(f, ac.currentTime, .09)
    }
  }
  return dt => {
    if (!ac || !active || paused) return;
    if (!layers) layers = [layer(50, 165), layer(90, 350), layer(0, 490, true), layer(0, 3600, true)];
    const outside = role === 4,
      load = abs(speed) / max(1, gear),
      rpm = 32 + load * 10;
    const run = outside || broken(player, 0) ? 0 : 1;
    layers[0](.22 * run, rpm);
    layers[1](.09 * run, rpm * 2.03);
    layers[2](outside ? .3 + abs(wind) * .07 : .052);
    layers[3](weather() === 'Regen' ? (outside ? .21 : .07) : 0);
    if (previous !== role) {
      previous = role;
      sound(570, .23, 1.2);
      sound(2700, .11, .44, true)
    }
    if (outside && (held.KeyW || held.KeyS || held.KeyA || held.KeyD)) {
      step -= dt;
      if (step <= 0) {
        step = held.ShiftLeft ? .61 : .36;
        sound(390, .23, 1.3);
        sound(1400, .14, .23)
      }
    }
  }
})();
