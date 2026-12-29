// MySpy: the secret mission behind the hidden door.
// It has no new games. Each part borrows one you learned in class!
// The story, the villain and the ranks live in settings.js.

// Which classroom's game each part can borrow
const MISSION_GAMES = {
  codes: CODES_ROOM,
  lasers: LASERS_ROOM,
  disguises: DISGUISES_ROOM,
  driving: DRIVING_ROOM,
  combat: {
    play: fightVillain,
    stop: endVillainFight,
    check: (rounds) => rounds.map(roundMistake).find(Boolean),
  },
};

let spyRank = ""; // what you graduated as

const MISSION_ROOM = {
  id: "mission",
  className: "Top Secret",
  teacher: VILLAIN,
  kind: "Mission",
  step: "Part",
  night: true, // you wear the goggles the whole time
  passLine: VILLAIN_LOSES_LINE,
  failLine: VILLAIN_WINS_LINE,
  levels: MISSION,

  describe: (now) => now.story,
  play: (now) => MISSION_GAMES[now.game].play(now),
  stop() {
    for (const name in MISSION_GAMES) MISSION_GAMES[name].stop();
  },
  // Which game's board is showing, so it gets the right style
  board: () => MISSION_GAMES[room.levels[level].game],
  win: graduate,

  check() {
    if (SPY_RANKS.length !== MISSES_ALLOWED) return `SPY_RANKS needs ${MISSES_ALLOWED} ranks, one for each martini.`;
    for (const now of MISSION) {
      if (!MISSION_GAMES[now.game]) return `${now.name}: there is no game called "${now.game}".`;
      if (!Array.isArray(now.story)) return now.name + " needs a story, inside [ ].";
      const problem = MISSION_GAMES[now.game].check([now]);
      if (problem) return problem;
    }
  },
};

// ---------- The showdown ----------
// This is the combat class, with the villain standing in for House of Pain

function fightVillain(now) {
  useScene("stage");
  $("app").dataset.place = "class";
  stage.dataset.villain = "yes";
  startFight(now, () => {
    stopFighting();
    pose("", "win");
    playSound("found");
    $("shout").textContent = "You got the treats! RUN!";
    clock = setTimeout(finishLevel, 2000);
  }, failRoom);
}

function endVillainFight() {
  if (!stage.dataset.villain) return; // there's no fight to end
  stopFighting();
  attack = null;
  $("timer-bar").getAnimations().forEach((a) => a.cancel());
  delete stage.dataset.villain;
  pose("", "");
  $("app").dataset.place = "studio";
  useScene("studio");
}

// ---------- Graduation ----------

function graduate() {
  const left = MISSES_ALLOWED - misses;
  const best = SPY_RANKS[SPY_RANKS.length - 1];
  spyRank = SPY_RANKS[left - 1];
  earned.add(room.id);

  showTeacher("party");
  $("app").classList.remove("night"); // the lights come back on
  $("title").textContent = "Mission complete";
  $("shout").textContent = room.passLine;
  playSound("finish");
  throwConfetti();
  makeBadge(left);
  clock = setTimeout(showBadge, 1800);
  showCard(
    [
      ["You're a " + spyRank + "!", "big"],
      [spyRank === best ? "All " + left + " martinis. Perfect mission!" : `Finish with all ${MISSES_ALLOWED} martinis to become a ${best}.`],
      ["Your walkie-talkie is buzzing..."],
    ],
    "📻 Answer it", answerRadio
  );
}

function showBadge() {
  $("shout").textContent = ""; // so it doesn't cover the badge
  $("badge").removeAttribute("hidden");
}

function answerRadio() {
  playSound("radio");
  showBadge(); // in case you answered before it appeared
  showCard(
    [["📻 Come in, " + codeName + "!"], [RADIO_MESSAGE]],
    "Back to the atrium", leaveClass,
    "Play the mission again", startRoom
  );
}

// Gold for the best rank, silver for the next one, then bronze
function makeBadge(left) {
  const metal = ["gold", "silver"][MISSES_ALLOWED - left] || "bronze";
  $("badge").setAttribute("class", metal);
  $("badge").setAttribute("aria-label", "Secret spy badge: " + spyRank + " " + codeName);
  fitText("badge-rank", spyRank.toUpperCase(), 30, 158);
  fitText("badge-name", codeName, 17, 120);
}

// Shrinks long words so they fit on the badge
function fitText(id, text, size, room) {
  $(id).textContent = text;
  $(id).setAttribute("font-size", Math.min(size, room / (text.length * 0.66)));
}
