// MySpy: the parts every classroom shares (except combat, which came first).
//
// A room is an object with:
//   id, className, teacher, seal, passLine, failLine, levels
//   timed            true if the room uses the yellow progress bar
//   describe(level)  the instructions, as a list of lines
//   play(level)      starts a level
//   stop()           stops anything that's still running
//   check()          looks for mistakes in settings.js
// When a level is beaten, the room calls finishLevel().

let room = null;
let level = 0;

function enterRoom(newRoom) {
  $("app").dataset.place = "studio";
  pose("", "");
  useScene("studio");
  room = newRoom;
  $("studio").dataset.teacher = room.id;
  startRoom();
}

function startRoom() {
  clearCelebration();
  level = 0;
  misses = 0;
  showLives();
  showLevelCard();
}

// Puts the board away and shows the teacher. mood is "", "party" or "failed".
function showTeacher(mood) {
  if (room) room.stop();
  clearTimeout(clock);
  $("app").classList.remove("board-open");
  $("board").hidden = true;
  $("studio").className = mood;
}

function showLevelCard() {
  const now = room.levels[level];
  showTeacher("");
  $("title").textContent = now.name;
  $("shout").textContent = level === 0 ? "I am " + room.teacher + "!" : "";
  showCard(
    [["Level " + (level + 1) + ": " + now.name, "big"], ...room.describe(now).map((line) => [line])],
    "I'm ready!",
    () => room.play(room.levels[level])
  );
}

// Opens an empty board to play on, and returns the space to draw in
function openBoard(caption) {
  $("app").classList.add("board-open");
  $("shout").textContent = "";
  $("board").hidden = false;
  $("caption").textContent = caption;
  $("progress").style.transform = "";
  $("progress-track").hidden = !room.timed;
  const area = $("area");
  area.replaceChildren();
  area.removeAttribute("style");
  area.className = room.id;
  return area;
}

// Takes away a martini. Returns true if that was the last one.
function loseMartini(sound) {
  misses = misses + 1;
  showLives();
  playSound(sound);
  return misses >= MISSES_ALLOWED;
}

function finishLevel() {
  if (level + 1 < room.levels.length) {
    level = level + 1;
    showLevelCard();
  } else {
    passRoom();
  }
}

function passRoom() {
  showTeacher("party");
  $("title").textContent = "Class passed";
  $("shout").textContent = room.passLine;
  celebrate(room.id, room.className, room.teacher, room.seal);
  showCard([["You passed!", "big"]], "Train again", startRoom, true);
}

function failRoom() {
  showTeacher("failed");
  $("title").textContent = "Class failed";
  $("shout").textContent = room.failLine;
  showCard([["Shake it off, " + codeName + "!"]], "Try again", startRoom, true);
}
