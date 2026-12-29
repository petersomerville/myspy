// MySpy: the Spy School atrium, a round room you can look around in.
// The list of doors lives in settings.js.
//
// How it works: you stand in the middle of a ring of flat walls.
// We never move you. We spin the whole room around you instead!

const atrium = document.getElementById("atrium");
const world = document.getElementById("world");

// For testing: add ?unlock to the end of the web address to open every finished room
const OPEN_ALL = location.search.includes("unlock");
// For testing: add ?finale to start with every certificate
const START_WITH_ALL = location.search.includes("finale");
const ROOM_SIZE = 320; // how far away the walls are
const LOOK_UP_LIMIT = 80; // degrees
const LOOK_DOWN_LIMIT = -75;
// The ceiling, floor and floor emblem, and where each one goes in the room
const FLAT_PIECES = [
  [".ceiling", "translateY(-200px) rotateX(-90deg)"],
  [".ground", "translateY(92px) rotateX(90deg)"],
  [".emblem", "translateY(91px) rotateX(90deg) scale(0.2)"],
];
const PICTURES = ["🕵️", "🦉", "🗝️", "🐍", "🎩", "🧭", "🦊", "🛰️"];

// Where we're looking now, and where we're turning to
const view = { turn: 0, tilt: 0, zoom: 0 };
const target = { turn: 0, tilt: 0, zoom: 0 };
let walls = []; // each one is { element, angle, classroom, place }
let gliding = false;
let entering = false;
let lightsOut = false; // true once you've earned every certificate
let gogglesOn = false;
let secretDoor = null;

// ---------- Building the room ----------

function buildAtrium() {
  // Doors and picture walls take turns around the circle
  const count = CLASSROOMS.length * 2;
  const width = 2 * ROOM_SIZE * Math.tan(Math.PI / count);

  // The secret door hides behind a picture, across from the last classroom
  let secretWall = (count - 2 + count / 2) % count;
  if (secretWall % 2 === 0) secretWall = secretWall + 1;

  for (let i = 0; i < count; i++) {
    const angle = (360 / count) * i;
    const classroom = i % 2 === 0 ? CLASSROOMS[i / 2] : null;
    const element = document.createElement(classroom ? "button" : "div");
    element.className = "wall3d";
    element.style.width = width + "px";
    const place = `rotateY(${-angle}deg) translateZ(${-ROOM_SIZE}px) translateX(-50%)`;

    if (classroom) {
      element.type = "button";
      element.innerHTML =
        '<span class="lamp"></span><span class="sign"></span><span class="door3d"><span class="handle"></span></span>';
      element.querySelector(".sign").textContent = classroom.name.replaceAll("-", "\u2011"); // don't split at hyphens
      element.addEventListener("click", () => {
        if (!dragged) tryDoor(classroom, element, angle);
      });
      element.addEventListener("focus", () => {
        if (element.matches(":focus-visible")) turnTo(angle);
      });
    } else {
      element.innerHTML = '<span class="picture"></span>';
      element.firstChild.textContent = PICTURES[((i - 1) / 2) % PICTURES.length];
    }
    if (i === secretWall) addSecretDoor(element, angle);
    world.append(element);
    walls.push({ element, angle, classroom, place });
  }

  // Start facing away from the open door, so there's something to find
  const open = walls.find((w) => w.classroom && w.classroom.room);
  view.turn = target.turn = open ? open.angle - 360 / CLASSROOMS.length : 0;
}

// A door opens if its room is built and you've passed the class it needs
function isOpen(classroom) {
  return Boolean(classroom.room) && (OPEN_ALL || !classroom.needs || earned.has(classroom.needs));
}

// ---------- The blackout ----------

function addSecretDoor(wall, angle) {
  secretDoor = document.createElement("button");
  secretDoor.type = "button";
  secretDoor.className = "secret";
  secretDoor.hidden = true;
  secretDoor.innerHTML = '<span class="sign"></span><span class="door3d"><span class="handle"></span></span>';
  secretDoor.firstChild.textContent = SECRET_DOOR.name;
  secretDoor.addEventListener("click", () => {
    if (!dragged) tryDoor(SECRET_DOOR, secretDoor, angle);
  });
  wall.classList.add("hides-secret");
  wall.append(secretDoor);
}

// You have every certificate, so the lights flicker and go out
function turnLightsOut() {
  lightsOut = true;
  atrium.classList.add("dark");
  playSound("powerDown");
  say("You have every certificate! Wait... what's happening?");
  setTimeout(() => say("Who turned out the lights?"), 2200);
  setTimeout(() => {
    say("Something in your pocket is blinking...");
    document.getElementById("goggles").hidden = false;
  }, 4500);
}

function switchGoggles() {
  gogglesOn = !gogglesOn;
  atrium.classList.toggle("goggles-on", gogglesOn);
  secretDoor.hidden = !gogglesOn;
  playSound(gogglesOn ? "goggles" : "locked");
  nameGoggles();
  say(gogglesOn ? "Night vision on. Look around. Is something different?" : "It's pitch black in here.");
}

// You finished the mission, so the lights are back and the secret is out
function turnLightsOn() {
  lightsOut = gogglesOn = false;
  atrium.classList.remove("dark", "goggles-on");
  atrium.classList.add("saved");
  document.getElementById("goggles").hidden = true;
  secretDoor.hidden = false;
}

function nameGoggles() {
  document.querySelector("#goggles span").textContent =
    gogglesOn ? "Goggles off" : "Put on goggles";
}
nameGoggles();
document.getElementById("goggles").addEventListener("click", () => {
  if (!entering) switchGoggles();
});

// Which certificates you have, and how many there are to earn
function countCertificates() {
  const built = CLASSROOMS.filter((c) => c.room);
  return { have: built.filter((c) => earned.has(c.room)).map((c) => c.name), total: built.length };
}

document.getElementById("certificates").addEventListener("click", () => {
  if (entering) return;
  const { have, total } = countCertificates();
  const left = total - have.length;
  if (!have.length) say("No certificates yet. Pass a class to earn your first one!");
  else say("📜 " + have.join(", ") + (left ? ". " + left + " to go!" : ". You have them all!"));
});

// Sets every door to open or locked. Returns the name of a door that just opened.
function updateDoors() {
  let justOpened = null;
  for (const { element, classroom } of walls) {
    if (!classroom) continue;
    const open = isOpen(classroom);
    if (open && element.classList.contains("locked")) justOpened = classroom.name;
    element.classList.toggle("open", open);
    element.classList.toggle("locked", !open);
    const passed = earned.has(classroom.room);
    element.classList.toggle("passed", passed);
    element.setAttribute("aria-label", classroom.name + (open ? "" : ", locked") + (passed ? ", passed" : ""));
  }
  const { have, total } = countCertificates();
  const counter = document.getElementById("certificates");
  counter.textContent = `📜 ${have.length} of ${total}`;
  counter.setAttribute("aria-label", `Certificates: ${have.length} of ${total}`);
  return justOpened;
}

// place is "welcome" while signing in, then "atrium" once you can explore
function showAtrium(place = "atrium") {
  if (!walls.length) buildAtrium();
  entering = false;
  document.getElementById("app").dataset.place = place;
  document.getElementById("app").classList.remove("board-open");
  document.getElementById("title").textContent = "Spy School";
  atrium.classList.remove("fade");
  view.zoom = target.zoom = 0;
  const { have, total } = countCertificates();
  if (START_WITH_ALL) CLASSROOMS.forEach((c) => earned.add(c.room));
  const justOpened = updateDoors();
  say(justOpened
    ? "🔓 You unlocked " + justOpened + "! Go and find the door."
    : lightsOut ? "It's still dark. Keep looking around!" : "Drag to look around. Find a door that opens!");
  if (earned.has("mission")) {
    turnLightsOn();
    say("The lights are back on! Welcome home, " + spyRank + " " + codeName + ".");
  } else if (place === "atrium" && !lightsOut && have.length === total) {
    turnLightsOut();
  }
  draw();
}

function say(text) {
  document.getElementById("atrium-message").textContent = text;
}

// ---------- Looking around ----------

function draw() {
  const lens = atrium.clientWidth; // a bigger number zooms in
  const camera = `perspective(${lens}px) translateZ(${lens + view.zoom}px) ` +
    `rotateX(${view.tilt}deg) rotateY(${view.turn}deg) `;
  for (const [name, place] of FLAT_PIECES) {
    world.querySelector(name).style.transform = camera + place;
  }

  // Hide the walls behind us
  const rad = Math.PI / 180;
  for (const wall of walls) {
    const across = Math.cos((wall.angle - view.turn) * rad);
    const inFront = [-16, 0, 32].some((height) =>
      Math.cos(height * rad) * Math.cos(view.tilt * rad) * across +
      Math.sin(height * rad) * Math.sin(view.tilt * rad) > 0.05
    );
    wall.element.style.transform = camera + wall.place;
    wall.element.style.visibility = inFront ? "visible" : "hidden";
  }
}

// Glide smoothly from where we're looking to where we want to look
function glide() {
  let moving = false;
  for (const part of ["turn", "tilt", "zoom"]) {
    const gap = target[part] - view[part];
    if (Math.abs(gap) > 0.05) {
      view[part] += gap * 0.25;
      moving = true;
    } else {
      view[part] = target[part];
    }
  }
  draw();
  gliding = moving;
  if (moving) requestAnimationFrame(glide);
}

function look(right, up) {
  target.turn += right;
  target.tilt = Math.max(LOOK_DOWN_LIMIT, Math.min(LOOK_UP_LIMIT, target.tilt + up));
  if (!gliding) {
    gliding = true;
    requestAnimationFrame(glide);
  }
}

// Turn the short way around to face an angle
function turnTo(angle) {
  const gap = ((((angle - target.turn) % 360) + 540) % 360) - 180;
  look(gap, -target.tilt);
}

// ---------- Doors ----------

function tryDoor(classroom, element, angle) {
  if (entering || !codeName) return; // sign in first!
  if (lightsOut && !gogglesOn) return say("It's too dark to see any doors.");
  if (!isOpen(classroom)) {
    const needed = classroom.room && CLASSROOMS.find((c) => c.room === classroom.needs);
    say("🔒 " + classroom.name + " is locked. " +
      (needed ? "Earn your " + needed.name + " certificate first!" : "Try another door!"));
    playSound("locked");
    element.querySelector(".door3d").animate(
      [{ translate: "0" }, { translate: "-3px" }, { translate: "3px" }, { translate: "0" }],
      { duration: 110, iterations: 3 }
    );
    return;
  }
  entering = true;
  say("Entering " + classroom.name + "...");
  playSound("open");
  turnTo(angle);
  target.zoom = 230; // walk toward the door
  atrium.classList.add("fade");
  setTimeout(() => ROOMS[classroom.room](), 800);
}

// ---------- Fingers, mouse and keys ----------

let finger = null; // where the finger was last
let dragged = false; // true if this touch was a drag, not a tap
let travelled = 0;

atrium.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary) return;
  finger = { x: event.clientX, y: event.clientY };
  dragged = false;
  travelled = 0;
});
window.addEventListener("pointermove", (event) => {
  if (!finger || !event.isPrimary || entering) return;
  const x = event.clientX - finger.x;
  const y = event.clientY - finger.y;
  finger = { x: event.clientX, y: event.clientY };
  travelled += Math.abs(x) + Math.abs(y);
  if (travelled > 8) dragged = true;
  if (dragged) look(-x * 0.22, y * 0.22);
});
for (const name of ["pointerup", "pointercancel"]) {
  window.addEventListener(name, () => { finger = null; });
}

document.addEventListener("keydown", (event) => {
  if (document.getElementById("app").dataset.place !== "atrium" || entering) return;
  const steps = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] };
  dragged = false;
  if (steps[event.key]) {
    event.preventDefault();
    look(...steps[event.key]);
  } else if (event.key === "Enter" && !atrium.contains(document.activeElement)) {
    if (lightsOut && !gogglesOn) {
      if (!document.getElementById("goggles").hidden) switchGoggles();
      return;
    }
    // Enter tries the door we're facing
    const hasDoor = (w) => w.classroom || (!secretDoor.hidden && w.element.contains(secretDoor));
    const facing = walls.find((w) => hasDoor(w) && Math.cos((w.angle - target.turn) * Math.PI / 180) > 0.97);
    if (facing) (facing.classroom ? facing.element : secretDoor).click();
  } else if (event.key.toLowerCase() === "g" && !document.getElementById("goggles").hidden) {
    switchGoggles();
  }
});
window.addEventListener("resize", draw);
