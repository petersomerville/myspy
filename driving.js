// MySpy: the Getaway Driving class, taught by Mobile Holmes.
// Drag to steer, and dodge the traffic until you reach the safe house.

const LANES = 4;
const CAR_Y = 0.8; // how far down the road your car sits (0 is the top, 1 is the bottom)
const CAR_LONG = 0.14;
const MOST_REPEATS = 3; // the same row of cars can come at most this many times in a row
const HOUSE_TALL = 0.45;
const HOUSE_ROOFS = ["#2a9d8f", "#8a4fb0", "#c1121f"]; // one for each level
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
  check(levels = DRIVING_LEVELS) {
    for (const now of levels) {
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
    pattern: "", // which lanes the last row of cars was in
    repeats: 0, // how many rows in a row have looked like that
    untilNext: 1.2,
    time: 0,
    distance: 0,
    safeFor: 0, // seconds of protection after a crash
    crashed: false,
    arriving: null, // seconds since the safe house came into view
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
  if (drive.arriving !== null) arrive(passed);
  else if (!drive.crashed) moveEverything(passed);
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
  if (drive.untilNext <= 0 && drive.time < now.seconds - 1.15 / now.speed) {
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
    drive.arriving = 0;
    drive.traffic = [];
    drive.safeFor = 0;
    drive.startX = drive.x;
    drive.startDistance = drive.distance;
    $("caption").textContent = "There's the safe house!";
  }
}

// The ending: slow down, pull into the garage, and shut the door
function arrive(passed) {
  drive.arriving += passed;
  const { now } = drive;
  const between = (from, to) => Math.max(0, Math.min(1, (drive.arriving - from) / (to - from)));
  const smooth = (n) => n * n * (3 - 2 * n);

  // The road rolls to a stop as the house slides into view
  const rollTime = (2 * (HOUSE_TALL + 0.1)) / now.speed;
  const t = Math.min(drive.arriving, rollTime);
  const rolled = now.speed * t - (now.speed * t * t) / (2 * rollTime);
  drive.distance = drive.startDistance + rolled;
  drive.houseY = rolled - (HOUSE_TALL + 0.1);

  const line = smooth(between(rollTime * 0.3, rollTime));
  drive.x = drive.startX + (1.5 - drive.startX) * line;
  drive.carY = CAR_Y + (HOUSE_TALL - 0.09 - CAR_Y) * smooth(between(rollTime, rollTime + 1));
  drive.door = between(rollTime + 1.1, rollTime + 1.5);

  if (drive.door === 1 && !drive.home) {
    drive.home = true;
    playSound("found");
    $("caption").textContent = "Safe at last! Nobody saw a thing.";
    clock = setTimeout(finishLevel, 1500);
  }
}

// One lane always stays open, and it never jumps more than one lane
// at a time, so there's always a way through.
function addTraffic() {
  let open, cars, pattern;
  do {
    open = Math.max(0, Math.min(LANES - 1, drive.openLane + pickRandom([-1, 0, 1])));
    const blocked = [0, 1, 2, 3].filter((l) => l !== open);
    cars = shuffle(blocked).slice(0, drive.now.cars).sort();
    pattern = cars.join();
  } while (pattern === drive.pattern && drive.repeats >= MOST_REPEATS); // try again

  drive.repeats = pattern === drive.pattern ? drive.repeats + 1 : 1;
  drive.pattern = pattern;
  drive.openLane = open;
  for (const lane of cars) {
    drive.traffic.push({ lane, y: -0.2, paint: room.night ? "#f1faee" : pickRandom(TRAFFIC_COLORS) });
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
  if (Math.floor(drive.safeFor * 8) % 2 === 0) {
    if (drive.arriving !== null) {
      drawSafeHouse(pen, w, h, lane, () => drawAt(drive.x, drive.carY, drive.paint, true));
    } else {
      drawAt(drive.x, CAR_Y, drive.paint, true);
    }
  }
}

// The house is drawn around the car, so the car can drive inside
function drawSafeHouse(pen, w, h, lane, drawYourCar) {
  const top = drive.houseY * h;
  const tall = HOUSE_TALL * h;
  const left = w * 0.08;
  const wide = w - left * 2;
  const doorWide = lane * 1.3;
  const doorTall = 0.2 * h;
  const doorLeft = (w - doorWide) / 2;
  const doorTop = top + tall - doorTall;
  const roofLine = top + tall * 0.34;
  const box = (x, y, bw, bh, color) => {
    pen.fillStyle = color;
    pen.fillRect(x, y, bw, bh);
  };

  pen.fillStyle = "#4f8a4b"; // the road stops at the house
  pen.fillRect(0, 0, w, Math.max(0, top + tall));
  box(doorLeft, doorTop, doorWide, doorTall, "#14171c"); // the dark garage
  drawYourCar();

  // Walls on both sides of the garage, and above it
  box(left, roofLine, doorLeft - left, top + tall - roofLine, "#ffe8c2");
  box(doorLeft + doorWide, roofLine, left + wide - doorLeft - doorWide, top + tall - roofLine, "#ffe8c2");
  box(left, roofLine, wide, doorTop - roofLine, "#ffe8c2");

  // The garage door rolls down
  const shut = doorTall * drive.door;
  box(doorLeft, doorTop, doorWide, shut, "#adb5bd");
  for (let y = doorTop + 10; y < doorTop + shut; y += 12) box(doorLeft, y, doorWide, 2, "#6c757d");

  pen.strokeStyle = "#3d2c2e";
  pen.lineWidth = 4;
  pen.lineJoin = pen.lineCap = "round";
  pen.strokeRect(left, roofLine, wide, top + tall - roofLine);
  pen.strokeRect(doorLeft, doorTop, doorWide, doorTall);

  pen.beginPath();
  pen.moveTo(left - 12, roofLine);
  pen.lineTo(w / 2, top);
  pen.lineTo(left + wide + 12, roofLine);
  pen.closePath();
  pen.fillStyle = HOUSE_ROOFS[level % HOUSE_ROOFS.length];
  pen.fill();
  pen.stroke();

  // Window eyes. They close in a happy smile once you're safe.
  for (const x of [left + wide * 0.17, left + wide * 0.83]) {
    const y = roofLine + tall * 0.2;
    const size = wide * 0.07;
    if (drive.home) {
      pen.beginPath();
      pen.arc(x, y + size * 0.5, size, Math.PI * 1.1, Math.PI * 1.9);
      pen.stroke();
    } else {
      box(x - size, y - size, size * 2, size * 2, "#fff");
      pen.strokeRect(x - size, y - size, size * 2, size * 2);
      pen.beginPath();
      pen.arc(x, y + size * 0.4, size * 0.4, 0, Math.PI * 2); // looking down the road at you
      pen.fillStyle = "#3d2c2e";
      pen.fill();
    }
  }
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
  // On the mission, the stolen treats ride on the roof
  if (isYou && room === MISSION_ROOM) {
    pen.font = wide * 0.75 + "px sans-serif";
    pen.textAlign = "center";
    pen.fillText("🦴", x, y + long * 0.16);
  }
}

// ---------- Steering ----------

let steering = null;
$("area").addEventListener("pointerdown", (event) => {
  if (drive) steering = event.clientX;
});
window.addEventListener("pointermove", (event) => {
  if (!drive || steering === null || drive.crashed || drive.arriving !== null) return;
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
