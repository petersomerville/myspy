// MySpy: the Getaway Driving class, taught by Mobile Holmes.
// Drag to steer, and dodge the traffic until you reach the safe house.

const LANES = 4;
const CAR_Y = 0.8; // how far down the road your car sits (0 is the top, 1 is the bottom)
const CAR_LONG = 0.14;
const TRAFFIC_COLORS = ["#e63946", "#f1faee", "#457b9d", "#f4a261", "#8d99ae", "#6a4c93"];

let drive = null; // the drive that's happening right now

const DRIVING_ROOM = {
  id: "driving",
  className: "Getaway Driving",
  teacher: DRIVING_TEACHER,
  seal: "🏁",
  timed: true,
  passLine: DRIVING_PASS_LINE,
  failLine: DRIVING_FAIL_LINE,
  levels: DRIVING_LEVELS,

  describe(now) {
    return [
      "Drag left and right to steer.",
      "Dodge the traffic for " + now.seconds + " seconds to reach the safe house!",
    ];
  },
  play: startDrive,
  stop() {
    if (drive) cancelAnimationFrame(drive.frame);
    drive = null;
  },
  check() {
    for (const now of DRIVING_LEVELS) {
      if (!(now.seconds > 0) || !(now.speed > 0)) return now.name + " needs seconds and speed bigger than 0.";
      if (!(now.cars >= 1 && now.cars < LANES)) return now.name + ": cars must be from 1 to " + (LANES - 1) + ".";
      if (!(now.speed * now.gap >= 0.4)) return now.name + ": the cars are too close together. Make gap bigger.";
    }
  },
};

function startDrive(now) {
  const area = openBoard("Drag to steer! Get to the safe house!");
  const canvas = document.createElement("canvas");
  area.append(canvas);
  drive = {
    now, canvas,
    x: 1.5, // which lane you're in. 1.5 means between lanes 1 and 2
    traffic: [],
    openLane: 1,
    untilNext: 1.2,
    time: 0,
    distance: 0,
    safeFor: 0, // seconds of protection after a crash
    crashed: false,
    keys: { left: false, right: false },
    paint: getComputedStyle($("app")).getPropertyValue("--outfit"),
    last: performance.now(),
    frame: 0,
  };
  drive.frame = requestAnimationFrame(driveFrame);
}

// Runs about 60 times a second
function driveFrame(timeNow) {
  if (!drive) return;
  const passed = Math.min(0.05, Math.max(0, (timeNow - drive.last) / 1000));
  drive.last = timeNow;
  if (!drive.crashed) moveEverything(passed);
  if (!drive) return;
  drawRoad();
  drive.frame = requestAnimationFrame(driveFrame);
}

function moveEverything(passed) {
  const { now, keys } = drive;
  drive.time += passed;
  drive.distance += passed * now.speed;
  drive.safeFor = Math.max(0, drive.safeFor - passed);
  steer(((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * passed * 5);

  for (const car of drive.traffic) car.y += passed * now.speed;
  drive.traffic = drive.traffic.filter((car) => car.y < 1.2);

  drive.untilNext -= passed;
  if (drive.untilNext <= 0 && drive.time < now.seconds - 0.8) {
    addTraffic();
    drive.untilNext = now.gap;
  }

  $("progress").style.transform = `scaleX(${Math.min(1, drive.time / now.seconds)})`;
  const crash = drive.traffic.some((car) =>
    Math.abs(car.lane - drive.x) < 0.58 && Math.abs(car.y - CAR_Y) < CAR_LONG * 0.92);

  if (crash && drive.safeFor === 0) {
    if (loseMartini("smash")) {
      drive.crashed = true;
      $("caption").textContent = "Crash!";
      clock = setTimeout(failRoom, 1200);
    } else {
      drive.safeFor = 2;
      $("caption").textContent = "Crash! Keep going!";
    }
  } else if (drive.time >= now.seconds) {
    drive.crashed = true; // stop the car
    playSound("found");
    $("caption").textContent = "You reached the safe house!";
    clock = setTimeout(finishLevel, 1400);
  }
}

// One lane always stays open, and it never jumps more than one lane
// at a time, so there's always a way through.
function addTraffic() {
  const lane = drive.openLane + pickRandom([-1, 0, 1]);
  drive.openLane = Math.max(0, Math.min(LANES - 1, lane));
  const blocked = [0, 1, 2, 3].filter((l) => l !== drive.openLane);
  for (const l of shuffle(blocked).slice(0, drive.now.cars)) {
    drive.traffic.push({ lane: l, y: -0.2, paint: pickRandom(TRAFFIC_COLORS) });
  }
}

function steer(amount) {
  drive.x = Math.max(0, Math.min(LANES - 1, drive.x + amount));
}

// ---------- Drawing ----------

function drawRoad() {
  const { canvas } = drive;
  const sharp = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * sharp) || canvas.height !== Math.round(h * sharp)) {
    canvas.width = Math.round(w * sharp);
    canvas.height = Math.round(h * sharp);
  }
  const pen = canvas.getContext("2d");
  pen.setTransform(sharp, 0, 0, sharp, 0, 0);

  const edge = w * 0.12;
  const lane = (w - edge * 2) / LANES;
  pen.fillStyle = "#4f8a4b";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#3a3f47";
  pen.fillRect(edge, 0, w - edge * 2, h);
  pen.fillStyle = "#f8f9fa";
  pen.fillRect(edge + 3, 0, 4, h);
  pen.fillRect(w - edge - 7, 0, 4, h);

  // The dashes and trees slide down, so it looks like you're moving
  const slide = (drive.distance % 0.2) * h;
  for (let l = 1; l < LANES; l++) {
    for (let y = -0.2 * h; y < h; y += 0.2 * h) pen.fillRect(edge + lane * l - 2, y + slide, 4, 0.1 * h);
  }
  pen.font = edge * 0.7 + "px sans-serif";
  pen.textAlign = "center";
  const treeSlide = (drive.distance % 0.5) * h;
  for (let y = -0.5 * h; y < h * 1.2; y += 0.5 * h) {
    pen.fillText("🌳", edge / 2, y + treeSlide);
    pen.fillText("🏠", w - edge / 2, y + treeSlide + 0.25 * h);
  }

  const drawAt = (lanePlace, y, paint, isYou) =>
    drawCar(pen, edge + lane * (lanePlace + 0.5), y * h, lane * 0.62, CAR_LONG * h, paint, isYou);
  for (const car of drive.traffic) drawAt(car.lane, car.y, car.paint, false);
  // Your car blinks while it's protected
  if (Math.floor(drive.safeFor * 8) % 2 === 0) drawAt(drive.x, CAR_Y, drive.paint, true);
}

function drawCar(pen, x, y, wide, long, paint, isYou) {
  const box = (bx, by, bw, bh, color) => {
    pen.fillStyle = color;
    pen.fillRect(x + bx * wide, y + by * long, bw * wide, bh * long);
  };
  for (const side of [-0.56, 0.42]) {
    box(side, -0.36, 0.14, 0.2, "#111");
    box(side, 0.18, 0.14, 0.2, "#111");
  }
  box(-0.5, -0.5, 1, 1, "#14171c");
  box(-0.44, -0.47, 0.88, 0.94, paint);
  box(-0.34, -0.24, 0.68, 0.16, "#bde0fe");
  box(-0.34, 0.24, 0.68, 0.12, "#bde0fe");
  // Your headlights shine up the road. Traffic shows its red tail lights.
  const lights = isYou ? [-0.49, "#fff3b0"] : [0.42, "#ff5a5f"];
  box(-0.4, lights[0], 0.2, 0.07, lights[1]);
  box(0.2, lights[0], 0.2, 0.07, lights[1]);
  if (isYou) box(-0.08, -0.05, 0.16, 0.27, "#ffffffaa"); // racing stripe
}

// ---------- Steering ----------

let steering = null;
$("area").addEventListener("pointerdown", (event) => {
  if (drive) steering = event.clientX;
});
window.addEventListener("pointermove", (event) => {
  if (!drive || steering === null || drive.crashed) return;
  const lane = (drive.canvas.clientWidth * 0.76) / LANES;
  steer(((event.clientX - steering) / lane) * 1.3);
  steering = event.clientX;
});
window.addEventListener("pointerup", () => { steering = null; });
window.addEventListener("pointercancel", () => { steering = null; });

for (const type of ["keydown", "keyup"]) {
  document.addEventListener(type, (event) => {
    if (!drive) return;
    const side = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" }[event.key];
    if (!side) return;
    event.preventDefault();
    drive.keys[side] = type === "keydown";
  });
}
