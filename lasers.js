// MySpy: the Laser Dodging class, taught by Sir Beams-a-Lot.
// The rooms are drawn with letters in settings.js.

let lab = null; // the laser room you're in right now

const LASERS_ROOM = {
  id: "lasers",
  className: "Laser Dodging",
  teacher: LASER_TEACHER,
  seal: "🚨",
  passLine: LASER_PASS_LINE,
  failLine: LASER_FAIL_LINE,
  levels: LASER_LEVELS,

  describe() {
    return [
      "Swipe to move one square. Reach the green door!",
      "Pink lasers are about to turn on. Red lasers zap you!",
      "Some rows have no safe spot. Keep moving!",
    ];
  },
  play: startLab,
  stop() {
    if (lab) clearInterval(lab.timer);
    lab = null;
  },
  check(levels = LASER_LEVELS) {
    for (const letter in LASER_PATTERNS) {
      const pattern = LASER_PATTERNS[letter];
      if (!/^[01]+$/.test(pattern) || 12 % pattern.length) return `pattern ${letter} must be 2, 3, 4 or 6 ones and zeros.`;
    }
    for (const now of levels) {
      const all = now.map.join("");
      if (!(now.beat >= 200)) return now.name + ": beat must be 200 or more.";
      if (now.map.some((row) => row.length !== now.map[0].length)) return now.name + ": every row of the map must be the same length.";
      if (all.split("S").length !== 2 || all.split("E").length !== 2) return now.name + ": the map needs one S and one E.";
      const wrong = [...all].find((c) => !".#SE".includes(c) && !LASER_PATTERNS[c]);
      if (wrong) return now.name + `: the map has a "${wrong}", and nothing uses that letter.`;
      if (!canBeat(now.map)) return now.name + ": nobody can reach the exit! Move a crate or a laser.";
    }
  },
};

function findSquare(map, letter) {
  const y = map.findIndex((row) => row.includes(letter));
  return { x: map[y].indexOf(letter), y };
}

function laserOn(square, beat) {
  const pattern = LASER_PATTERNS[square];
  return Boolean(pattern) && pattern[beat % pattern.length] === "1";
}

// Tries every possible path, one step per beat, to prove a room is fair
function canBeat(map) {
  const start = findSquare(map, "S");
  let spots = [[start.x, start.y]];
  for (let beat = 0; beat < 200; beat++) {
    const next = new Map();
    for (const [x, y] of spots) {
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const square = map[y + dy] && map[y + dy][x + dx];
        if (!square || square === "#" || laserOn(square, beat)) continue;
        if (square === "E") return true;
        if (!laserOn(square, beat + 1)) next.set(x + dx + "," + (y + dy), [x + dx, y + dy]);
      }
    }
    spots = [...next.values()];
  }
  return false;
}

function startLab(now) {
  const { map } = now;
  const area = openBoard("Swipe to reach the exit!");
  const wide = map[0].length * 10;
  const high = map.length * 10;
  let art = "";
  map.forEach((row, y) => [...row].forEach((square, x) => {
    const at = `x="${x * 10}" y="${y * 10}"`;
    art += `<rect ${at} width="10" height="10" class="tile ${(x + y) % 2 ? "odd" : ""}"/>`;
    if (square === "#") art += `<g transform="translate(${x * 10} ${y * 10})"><rect x="1" y="1" width="8" height="8" rx="1" class="crate"/><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" class="crate-x"/></g>`;
    if (square === "E") art += `<rect x="${x * 10 + 1}" y="${y * 10 + 1}" width="8" height="8" rx="1.5" class="exit"/><path d="M${x * 10 + 5} ${y * 10 + 7}v-4m-1.8 1.8l1.8-1.8l1.8 1.8" class="exit-arrow"/>`;
    if (LASER_PATTERNS[square]) {
      // Beams that touch the same letter above or below stand up; the rest lie flat
      const same = (dy) => map[y + dy] && map[y + dy][x] === square;
      const beside = row[x - 1] === square || row[x + 1] === square;
      const beam = !beside && (same(1) || same(-1))
        ? `x="${x * 10 + 4}" y="${y * 10}" width="2" height="10"`
        : `x="${x * 10}" y="${y * 10 + 4}" width="10" height="2"`;
      art += `<g class="laser" data-letter="${square}"><rect ${at} width="10" height="10" class="glow"/><rect ${beam} class="beam"/></g>`;
    }
  }));
  // The spy, seen from above: shoulders, hat brim, hat top
  art += '<g id="lab-spy"><ellipse cx="5" cy="5.5" rx="4.2" ry="2.6" class="lab-coat"/><circle cx="5" cy="5" r="3" class="lab-hat"/><circle cx="5" cy="5" r="1.7" class="lab-top"/></g>';
  area.innerHTML = `<svg viewBox="0 0 ${wide} ${high}" aria-label="Laser room">${art}</svg>`;

  lab = { map, beat: 0, start: findSquare(map, "S"), x: 0, y: 0, busy: false, timer: null };
  lab.timer = setInterval(nextBeat, now.beat);
  goToStart();
  drawLasers();
}

function goToStart() {
  lab.x = lab.start.x;
  lab.y = lab.start.y;
  drawSpy();
}

function drawSpy() {
  $("lab-spy").style.transform = `translate(${lab.x * 10}px, ${lab.y * 10}px)`;
}

function drawLasers() {
  for (const laser of $("area").querySelectorAll(".laser")) {
    const { letter } = laser.dataset;
    laser.classList.toggle("on", laserOn(letter, lab.beat));
    laser.classList.toggle("warning", !laserOn(letter, lab.beat) && laserOn(letter, lab.beat + 1));
  }
}

function nextBeat() {
  lab.beat = lab.beat + 1;
  drawLasers();
  checkZap();
}

function checkZap() {
  if (lab.busy || !laserOn(lab.map[lab.y][lab.x], lab.beat)) return;
  lab.busy = true;
  const lastOne = loseMartini("zap");
  $("caption").textContent = "Zapped!";
  $("lab-spy").classList.add("zapped");
  clock = setTimeout(() => {
    if (lastOne) return failRoom();
    $("lab-spy").classList.remove("zapped");
    $("caption").textContent = "Watch the pattern, then go!";
    goToStart();
    lab.busy = false;
  }, 1000);
}

function moveSpy(dx, dy) {
  if (!lab || lab.busy) return;
  const row = lab.map[lab.y + dy];
  const square = row && row[lab.x + dx];
  if (!square || square === "#") return;
  lab.x += dx;
  lab.y += dy;
  drawSpy();
  if (square === "E") {
    lab.busy = true;
    playSound("found");
    $("caption").textContent = "You made it!";
    clock = setTimeout(finishLevel, 1200);
  } else {
    checkZap();
  }
}

// Swipes: each time the finger travels far enough, take one step
let swipe = null;
$("area").addEventListener("pointerdown", (event) => {
  if (lab) swipe = { x: event.clientX, y: event.clientY };
});
window.addEventListener("pointermove", (event) => {
  if (!lab || !swipe) return;
  const x = event.clientX - swipe.x;
  const y = event.clientY - swipe.y;
  if (Math.max(Math.abs(x), Math.abs(y)) < 28) return;
  swipe = null; // one swipe, one step
  if (Math.abs(x) > Math.abs(y)) moveSpy(Math.sign(x), 0);
  else moveSpy(0, Math.sign(y));
});
window.addEventListener("pointerup", () => { swipe = null; });
window.addEventListener("pointercancel", () => { swipe = null; });

document.addEventListener("keydown", (event) => {
  const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (!lab || event.repeat || !steps[event.key]) return;
  event.preventDefault();
  moveSpy(...steps[event.key]);
});
