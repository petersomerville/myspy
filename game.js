// MySpy: the game engine.
// The rules, speeds and words live in settings.js.

const $ = (id) => document.getElementById(id);
const stage = $("stage");
const card = $("card");

// What each attack and button is called on the instruction cards
const ATTACK_NAMES = {
  housePunch: "👊 House punches",
  houseKick: "🦵 House kicks",
  topDoor: "🚪 Top door opens",
  bottomDoor: "🚪 Bottom door opens",
};
const BUTTON_NAMES = {
  blockPunch: "Block punch",
  blockKick: "Block kick",
  punch: "Punch",
  kick: "Kick",
};

// The game's memory: these variables change while you play
let codeName = "";
const earned = new Set(); // the rooms you have a certificate for
let round = 0;
let fight = null; // the rules of this fight, and what happens when it ends
let movesLeft = 0;
let misses = 0;
let attack = null; // what the house is doing right now, or null
let fighting = false;
let clock = null; // the one timer the game is waiting on

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function pose(house, spy) {
  stage.dataset.house = house;
  stage.dataset.spy = spy;
}

function showLives() {
  const left = Math.max(0, MISSES_ALLOWED - misses);
  $("lives").replaceChildren();
  $("lives").setAttribute("aria-label", left + " chances left");
  for (let i = 0; i < MISSES_ALLOWED; i++) {
    const glass = document.createElement("span");
    glass.textContent = "🍸";
    if (i >= left) glass.className = "used"; // faded, see style.css
    $("lives").append(glass);
  }
}

// Turns a color word into paint: "Midnight Blue" becomes "midnightblue",
// which is a color the browser already knows.
function paintFor(color) {
  return PAINTS[color] || color.toLowerCase().replaceAll(" ", "");
}

// A little picture of a key. style.css hides it on phones.
function keyLabel(move) {
  const key = document.createElement("kbd");
  key.textContent = KEYS[move].toUpperCase();
  return key;
}

// ---------- Cards ----------

// lines is a list of [text, style]. onNext runs when the button is tapped.
// secondText and onSecond add a smaller second button.
function showCard(lines, buttonText, onNext, secondText, onSecond) {
  $("buttons").hidden = true;
  card.hidden = false;
  card.replaceChildren();
  for (const [text, style] of lines) {
    const p = document.createElement("p");
    p.textContent = text;
    p.className = style || "";
    card.append(p);
  }
  const button = document.createElement("button");
  button.textContent = buttonText;
  card.append(button);
  button.focus({ preventScroll: true }); // so laptop players can press Enter
  if (secondText) {
    const second = document.createElement("button");
    second.type = "button";
    second.className = "second";
    second.textContent = secondText;
    second.onclick = onSecond;
    card.append(second);
  }
  card.onsubmit = (event) => {
    event.preventDefault();
    onNext();
  };
}

// ---------- Going in and out of classrooms ----------

// The shout, confetti and scroll are shared, so each classroom borrows them
function useScene(id) {
  $(id).append($("shout"), $("confetti"), $("scroll"));
  $("shout").textContent = "";
  clearCelebration();
}

function enterCombat() {
  useScene("stage");
  $("app").dataset.place = "class";
  $("title").textContent = "Combat";
  startClass();
}

function leaveClass() {
  clearTimeout(clock);
  $("timer-bar").getAnimations().forEach((a) => a.cancel());
  attack = null;
  stopFighting();
  showTeacher(""); // stops the class and puts the board away
  $("app").classList.remove("night");
  $("lives").replaceChildren();
  showAtrium();
}

// Each room name used in CLASSROOMS, and what happens when you walk in
const ROOMS = {
  combat: enterCombat,
  // These four are in their own files, and share schoolroom.js
  disguises: () => enterRoom(DISGUISES_ROOM),
  codes: () => enterRoom(CODES_ROOM),
  lasers: () => enterRoom(LASERS_ROOM),
  driving: () => enterRoom(DRIVING_ROOM),
  mission: () => enterRoom(MISSION_ROOM),
};

$("leave").addEventListener("click", leaveClass);

// ---------- Signing in to Spy School ----------

function showWelcome() {
  showAtrium("welcome");
  showCard([["Welcome to Spy School!", "big"], ["What's your first name?"]], "Get my code name", () => {
    const name = input.value.trim() || "Recruit";
    const color = pickRandom(COLORS);
    codeName = color + " " + pickRandom(CREATURES);
    $("app").style.setProperty("--outfit", paintFor(color));
    showCodeName(name);
  });
  const input = document.createElement("input");
  input.maxLength = 20;
  input.autocomplete = "off";
  input.setAttribute("aria-label", "Your first name");
  card.lastChild.before(input);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) input.focus();
}

function showCodeName(name) {
  document.activeElement.blur(); // closes the phone keyboard
  showCard(
    [["Forget the name " + name + ". Your code name is"], [codeName, "big"]],
    "Explore the school",
    () => showAtrium()
  );
}

// ---------- The fight ----------

function startClass() {
  round = 0;
  misses = 0;
  clearCelebration();
  showLives();
  showRoundCard();
}

function showRoundCard() {
  const attacks = ROUNDS[round].attacks;
  pose("", "");
  $("shout").textContent = round === 0 ? "I am House of Pain!" : "";
  $("title").textContent = "Round " + (round + 1);
  const lines = [["Round " + (round + 1), "big"]];
  for (const name of attacks) {
    lines.push([ATTACK_NAMES[name] + " → " + BUTTON_NAMES[ANSWERS[name]]]);
  }
  showCard(lines, "Fight!", () => startFight(ROUNDS[round], nextRound, fail));
  attacks.forEach((name, i) => card.children[i + 1].append(keyLabel(ANSWERS[name])));
}

// rules has moves, seconds and attacks. onWin and onLose run at the end.
function startFight(rules, onWin, onLose) {
  fight = { rules, onWin, onLose };
  movesLeft = rules.moves;
  fighting = true;
  card.hidden = true;
  $("buttons").hidden = false;
  waitForAttack();
}

// A short random pause, so players can't guess when it's coming
function waitForAttack() {
  attack = null;
  pose("", "");
  $("shout").textContent = "";
  clearHint();
  clock = setTimeout(houseAttacks, 500 + Math.random() * 700);
}

function houseAttacks() {
  const { seconds, attacks } = fight.rules;
  attack = pickRandom(attacks);
  pose(attack, "");
  $("timer-bar").animate(
    [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
    seconds * 1000
  );
  clock = setTimeout(() => miss("Too slow!"), seconds * 1000);
}

function playerTaps(move) {
  if (attack === null) return; // nothing to react to yet
  if (move === ANSWERS[attack]) {
    hit(move);
  } else {
    miss("Wrong move!");
  }
}

function hit(move) {
  pose(attack, move);
  const blocked = move.startsWith("block");
  $("shout").textContent = blocked ? "Blocked!" : "POW!";
  playSound(blocked ? "block" : "hit");
  movesLeft = movesLeft - 1;
  finishMove(600);
}

function miss(message) {
  misses = misses + 1;
  movesLeft = movesLeft - 1;
  showLives();
  $("shout").textContent = message;
  playSound("miss");
  // Show which button was the right one
  document.querySelector(`[data-move="${ANSWERS[attack]}"]`).classList.add("answer");
  pose(attack, "hit");
  finishMove(1100);
}

function finishMove(pause) {
  clearTimeout(clock);
  attack = null;
  $("timer-bar").getAnimations().forEach((a) => a.cancel());
  clock = setTimeout(whatNext, pause);
}

function whatNext() {
  if (misses >= MISSES_ALLOWED) {
    fight.onLose();
  } else if (movesLeft > 0) {
    waitForAttack();
  } else {
    fight.onWin();
  }
}

function nextRound() {
  if (round + 1 < ROUNDS.length) {
    stopFighting();
    round = round + 1;
    showRoundCard();
  } else {
    pass();
  }
}

function clearHint() {
  document.querySelectorAll(".answer").forEach((b) => b.classList.remove("answer"));
}

function stopFighting() {
  fighting = false;
  clearHint();
}

// ---------- Endings ----------

function pass() {
  stopFighting();
  pose("", "win");
  $("title").textContent = "Class passed";
  $("shout").textContent = PASS_LINE;
  celebrate("combat", CLASS_NAME, "House of Pain", "🏠");
  showPassedCard(startClass);
}

// After a win, the big button moves you on to your next certificate
function showPassedCard(playAgain) {
  const { have, total } = countCertificates();
  const next = have.length < total ? "Get my next certificate" : "Back to the atrium";
  showCard([["You passed!", "big"]], next, leaveClass, "Train again", playAgain);
}

// Fanfare and confetti, then the scroll unrolls. Every classroom can use this.
// verb and job change the small words on the scroll.
function celebrate(room, className, teacher, seal, verb = "has mastered", job = "Instructor") {
  earned.add(room);
  playSound("finish");
  for (let i = 0; i < 40; i++) {
    const bit = document.createElement("i");
    bit.style.left = Math.random() * 100 + "%";
    bit.style.background = pickRandom(["#ffd60a", "#e63946", "#4cc9f0", "#fff"]);
    bit.style.animationDelay = Math.random() * 2 + "s";
    $("confetti").append(bit);
  }
  $("scroll-name").textContent = codeName;
  $("scroll-class").textContent = className;
  $("scroll-teacher").textContent = teacher;
  $("scroll-seal").textContent = seal;
  $("scroll-verb").textContent = verb;
  $("scroll-job").textContent = job;
  clock = setTimeout(() => { $("scroll").hidden = false; }, 1800);
}

function clearCelebration() {
  clearTimeout(clock);
  $("scroll").hidden = true;
  $("confetti").replaceChildren();
}

function fail() {
  stopFighting();
  pose("", "trash");
  $("title").textContent = "Class failed";
  $("shout").textContent = FAIL_LINE;
  showCard([["Shake it off, " + codeName + "!"]], "Try again", startClass, "Back to the atrium", leaveClass);
}

// ---------- Taps ----------

if (typeof KEYS !== "undefined") document.querySelectorAll("#buttons button").forEach((button) => {
  const tap = () => playerTaps(button.dataset.move);
  button.append(keyLabel(button.dataset.move));
  button.addEventListener("pointerdown", tap); // faster than waiting for a click
  button.addEventListener("click", (event) => {
    if (event.detail === 0) tap(); // keyboard players
  });
});

// Laptop players can use the keys from settings.js
document.addEventListener("keydown", (event) => {
  if (!fighting || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const move = Object.keys(KEYS).find((m) => KEYS[m].toLowerCase() === event.key.toLowerCase());
  if (!move) return;
  const button = document.querySelector(`[data-move="${move}"]`);
  button.classList.add("pressed");
  setTimeout(() => button.classList.remove("pressed"), 120);
  playerTaps(move);
});

// If the player switches apps mid-fight, pause instead of counting misses
document.addEventListener("visibilitychange", () => {
  if (!fighting) return;
  if (document.hidden) {
    finishMove(0);
    clearTimeout(clock);
  } else {
    whatNext();
  }
});

// ---------- Check settings.js for mistakes before starting ----------

// Looks for a mistake in one round of fighting
function roundMistake(r) {
  if (!(r.moves > 0) || !(r.seconds > 0)) return "moves and seconds must be numbers bigger than 0.";
  if (!Array.isArray(r.attacks) || !r.attacks.length) return "it needs a list of attacks.";
  for (const name of r.attacks) {
    if (!ATTACK_NAMES[name]) return `nobody knows the attack "${name}".`;
    if (!ANSWERS[name]) return `ANSWERS needs a line for ${name}.`;
    if (!BUTTON_NAMES[ANSWERS[name]]) return `ANSWERS has no button called "${ANSWERS[name]}".`;
  }
}

function findMistake() {
  if (typeof MISSION === "undefined") {
    return "The game can't read settings.js. Look for a missing comma, quote or bracket near your last change.";
  }
  if (!COLORS.length || !CREATURES.length) return "COLORS and CREATURES each need at least one word.";
  for (const color of COLORS) {
    if (!CSS.supports("color", paintFor(color))) return `What does "${color}" look like? Add its paint to PAINTS.`;
  }
  if (CLASSROOMS.length < 4 || CLASSROOMS.length > 10) return "CLASSROOMS needs 4 to 10 doors.";
  for (const c of CLASSROOMS) {
    if (!c.name) return "Every classroom needs a name.";
    if (c.room && !ROOMS[c.room]) return `${c.name}: there is no room called "${c.room}" yet.`;
    if (c.needs && !CLASSROOMS.some((d) => d !== c && d.room === c.needs)) return `${c.name} needs "${c.needs}", but no other door has that room.`;
  }
  if (!ROUNDS.length) return "ROUNDS needs at least one round.";
  for (const [i, r] of ROUNDS.entries()) {
    const problem = roundMistake(r);
    if (problem) return "Round " + (i + 1) + ": " + problem;
  }
  for (const r of [DISGUISES_ROOM, CODES_ROOM, LASERS_ROOM, DRIVING_ROOM, MISSION_ROOM]) {
    const problem = r.check();
    if (problem) return r.className + ": " + problem;
  }
  return null;
}

// index.html calls this once every file has loaded
function start() {
  const mistake = findMistake();
  if (mistake) {
    $("shout").textContent = "Bug found!";
    showCard([[mistake]], "Check again", () => location.reload());
  } else {
    showWelcome();
  }
}
