// MySpy sounds. There are no sound files: the phone makes each one from scratch.

let audio = null;

// Phones block sound until the player taps something, so we switch it on then.
function wakeUpSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!audio) audio = new Audio();
  if (audio.state !== "running") audio.resume().catch(() => {});
}
document.addEventListener("click", wakeUpSound);
document.addEventListener("touchend", wakeUpSound);

// Loud at first, then fades away
function fadeOut(volume, start, seconds) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  gain.connect(audio.destination);
  return gain;
}

// A note that slides from one pitch to another. High numbers = high notes.
function note(shape, fromPitch, toPitch, seconds, volume, delay = 0) {
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  osc.type = shape;
  osc.frequency.setValueAtTime(fromPitch, start);
  osc.frequency.exponentialRampToValueAtTime(toPitch, start + seconds);
  osc.connect(fadeOut(volume, start, seconds));
  osc.start(start);
  osc.stop(start + seconds);
}

// A burst of static, for smacks and crashes
function crash(pitch, seconds, volume, delay = 0) {
  const start = audio.currentTime + delay;
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = pitch;
  source.connect(filter).connect(fadeOut(volume, start, seconds));
  source.start(start);
}

const SOUNDS = {
  // Your punch or kick lands: a deep thump and a smack
  hit() {
    note("sine", 220, 50, 0.25, 0.6);
    crash(1800, 0.12, 0.4);
  },
  // Your shield stops an attack: a metal clang
  block() {
    note("square", 880, 860, 0.25, 0.12);
    note("triangle", 1320, 1300, 0.35, 0.25);
    crash(5000, 0.05, 0.25);
  },
  // You miss: a sad slide down
  miss() {
    note("sawtooth", 330, 90, 0.5, 0.25);
  },
  // A locked door: two dull rattles
  locked() {
    for (const delay of [0, 0.13]) {
      note("square", 150, 90, 0.08, 0.15, delay);
      crash(1200, 0.07, 0.4, delay);
    }
  },
  // An open door: a click and a creak
  open() {
    crash(4000, 0.04, 0.3);
    note("sawtooth", 180, 420, 0.5, 0.08, 0.1);
  },
  // You spot the suspect: two happy notes
  found() {
    note("triangle", 660, 660, 0.15, 0.3);
    note("triangle", 990, 990, 0.35, 0.3, 0.12);
  },
  // A laser gets you: a buzzy zap
  zap() {
    note("sawtooth", 1400, 120, 0.3, 0.25);
    note("square", 90, 70, 0.35, 0.12);
  },
  // Your car hits something: a big crunch
  smash() {
    crash(1500, 0.45, 0.6);
    note("sine", 140, 40, 0.35, 0.4);
  },
  // The lights go out: a long, falling groan and a clunk
  powerDown() {
    note("sawtooth", 260, 35, 1.3, 0.2);
    crash(500, 0.25, 0.6, 1.3);
  },
  // Night vision goggles: a rising electric whine
  goggles() {
    crash(3000, 0.04, 0.3);
    note("sine", 500, 3200, 0.9, 0.12, 0.05);
  },
  // Your walkie-talkie: static, then two beeps
  radio() {
    crash(6000, 0.35, 0.12, 2.4);
    for (const delay of [2.8, 2.95]) note("square", 1150, 1150, 0.08, 0.08, delay);
  },
  // The roof comes off: whoosh, BOOM, fanfare!
  finish() {
    note("sine", 150, 900, 0.35, 0.3);
    crash(900, 0.8, 0.5, 0.35);
    note("sine", 110, 40, 0.6, 0.4, 0.35);
    const tune = [523, 659, 784, 1047];
    tune.forEach((pitch, i) => {
      const last = i === tune.length - 1;
      note("triangle", pitch, pitch, last ? 1.2 : 0.3, 0.3, 0.7 + i * 0.15);
    });
  },
};

function playSound(name) {
  if (audio) SOUNDS[name]();
}
