// MySpy: the parts every classroom shares (except combat, which came first).
//
// A room is an object with:
//   id, className, teacher, seal, passLine, failLine, levels
//   timed            true if the room uses the yellow progress bar
//   describe(level)  the instructions, as a list of lines
//   play(level)      starts a level
//   stop()           stops anything that's still running
//   check()          looks for mistakes in settings.js
// The secret mission also has kind, step, night, board() and win(). See mission.js.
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
  $("app").classList.toggle("night", Boolean(room.night));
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
    [[(room.step || "Level") + " " + (level + 1) + ": " + now.name, "big"], ...room.describe(now).map((line) => [line])],
    "I'm ready!",
    () => room.play(room.levels[level])
  );
}

// Opens an empty board to play on, and returns the space to draw in
function openBoard(caption) {
  const board = room.board ? room.board() : room;
  $("app").classList.add("board-open");
  $("shout").textContent = "";
  $("board").hidden = false;
  $("caption").textContent = caption;
  $("progress").style.transform = "";
  $("progress-track").hidden = !board.timed;
  const area = $("area");
  area.replaceChildren();
  area.removeAttribute("style");
  area.className = board.id;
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
  if (room.win) return room.win();
  showTeacher("party");
  $("title").textContent = "Class passed";
  $("shout").textContent = room.passLine;
  celebrate(room.id, room.className, room.teacher, room.seal);
  showPassedCard(startRoom);
}

function failRoom() {
  showTeacher("failed");
  $("title").textContent = (room.kind || "Class") + " failed";
  $("shout").textContent = room.failLine;
  showCard([["Shake it off, " + codeName + "!"]], "Try again", startRoom, "Back to the atrium", leaveClass);
}
