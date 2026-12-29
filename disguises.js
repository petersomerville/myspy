// MySpy: the Disguises class.
// Study a suspect, then find them in a lineup after they change their look.
// The levels and the teacher's lines live in settings.js.

// ---------- Face parts ----------
// Every face is a stack of small drawings on a 120 by 140 grid.

const INK = 'stroke="#2b1b1d" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

// Draws the same thing on both sides of the face
const both = (art) => art + `<g transform="translate(120) scale(-1 1)">${art}</g>`;

const eyes = (color) => both(
  `<ellipse cx="45" cy="66" rx="10" ry="8.5" fill="#fff" ${INK}/><circle cx="45" cy="66" r="6.5" fill="${color}"/><circle cx="45" cy="66" r="2.5"/>`
);

// These can NEVER be disguised. They're the clues!
const FEATURES = {
  eyes: {
    brown: () => eyes("#6b3a12"),
    blue: () => eyes("#38b6ff"),
    green: () => eyes("#2fbf4a"),
    gold: () => eyes("#ffc400"),
  },
  nose: {
    button: (skin) => `<circle cx="60" cy="82" r="4.5" fill="${skin}" ${INK}/>`,
    round: (skin) => `<circle cx="60" cy="81" r="11" fill="${skin}" ${INK}/>`,
    pointy: (skin) => `<path d="M59 62L44 90H62" fill="${skin}" ${INK}/>`,
    wide: (skin) => `<path d="M56 70Q40 82 44 90Q60 96 76 90Q80 82 64 70" fill="${skin}" ${INK}/><circle cx="53" cy="87" r="2.5"/><circle cx="67" cy="87" r="2.5"/>`,
  },
  ears: {
    small: (skin) => both(`<circle cx="23" cy="76" r="6" fill="${skin}" ${INK}/>`),
    big: (skin) => both(`<circle cx="16" cy="74" r="14" fill="${skin}" ${INK}/><circle cx="16" cy="74" r="6" fill="#0002"/>`),
    pointy: (skin) => both(`<path d="M27 84L4 46L30 62Z" fill="${skin}" ${INK}/>`),
    droopy: (skin) => both(`<path d="M28 64Q8 62 10 92Q12 112 20 108Q26 104 28 86Z" fill="${skin}" ${INK}/>`),
  },
  mark: {
    freckles: () => both('<g fill="#8a4b20"><circle cx="34" cy="83" r="2"/><circle cx="40" cy="86" r="2"/><circle cx="34" cy="90" r="2"/></g>'),
    scar: () => '<path d="M31 80L42 95M32 88l6-4M36 94l6-4" stroke="#b3001b" stroke-width="3" stroke-linecap="round"/>',
    mole: () => '<circle cx="84" cy="88" r="4.5" fill="#2b1b1d"/>',
    star: () => '<path d="M84 79l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5-4.5-4.5 6-1z" fill="#7b2cbf"/>',
  },
};

// These can change. Don't be fooled!
const DISGUISES = {
  hat: {
    fedora: '<path d="M34 38L40 14Q60 6 80 14L86 38Z" fill="#6d4c41" INK/><path d="M34 32h52l1 7H33z" fill="#222"/><ellipse cx="60" cy="40" rx="46" ry="6" fill="#6d4c41" INK/>',
    beanie: '<path d="M26 44Q26 10 60 10Q94 10 94 44Z" fill="#e63946" INK/><rect x="22" y="36" width="76" height="11" rx="5" fill="#fff" INK/><circle cx="60" cy="9" r="7" fill="#fff" INK/>',
    party: '<path d="M60 -6L86 42H34Z" fill="#4cc9f0" INK/><path d="M50 14l18 12M42 28l24 14" stroke="#ffd60a" stroke-width="5"/><circle cx="60" cy="-4" r="6" fill="#ff4d9d" INK/>',
    top: '<path d="M38 38V2H82V38Z" fill="#222" INK/><path d="M38 28h44v8H38z" fill="#c1121f"/><ellipse cx="60" cy="40" rx="38" ry="5" fill="#222" INK/>',
    cowboy: '<path d="M36 36Q36 8 50 12Q60 18 70 12Q84 8 84 36Z" fill="#c98f4e" INK/><path d="M6 28Q20 46 60 44Q100 46 114 28Q104 50 60 50Q16 50 6 28Z" fill="#c98f4e" INK/>',
    crown: '<path d="M32 44V14L46 28L60 8L74 28L88 14V44Z" fill="#ffd60a" INK/><circle cx="60" cy="35" r="4" fill="#e63946"/>',
    chef: '<path d="M36 40V26Q18 20 30 8Q40 -4 60 0Q80 -4 90 8Q102 20 84 26V40Z" fill="#fff" INK/>',
  },
  glasses: {
    round: '<g fill="none" stroke="#111" stroke-width="4"><circle cx="45" cy="66" r="13"/><circle cx="75" cy="66" r="13"/></g>',
    square: '<g fill="none" stroke="#c1121f" stroke-width="5"><rect x="31" y="54" width="26" height="23" rx="2"/><rect x="63" y="54" width="26" height="23" rx="2"/><path d="M57 64h6"/></g>',
    cat: '<g fill="none" stroke="#7b2cbf" stroke-width="5" stroke-linejoin="round"><path d="M57 62Q46 52 26 50Q30 80 46 79Q57 78 57 62ZM63 62Q74 52 94 50Q90 80 74 79Q63 78 63 62Z"/></g>',
    monocle: '<g fill="none" stroke="#b8860b" stroke-width="4"><circle cx="75" cy="66" r="14"/><path d="M88 72Q96 90 92 112" stroke-width="2"/></g>',
  },
  facialHair: {
    moustache: '<path d="M60 97Q48 91 38 100Q50 107 60 101Q70 107 82 100Q72 91 60 97Z" fill="#3b2412"/>',
    curly: '<path d="M60 99Q46 106 36 98Q30 92 35 90M60 99Q74 106 84 98Q90 92 85 90" fill="none" stroke="#3b2412" stroke-width="5" stroke-linecap="round"/>',
    goatee: '<path d="M50 111Q60 107 70 111L60 130Z" fill="#3b2412"/>',
    beard: '<path d="M27 94Q36 100 44 99Q60 94 76 99Q84 100 93 94Q92 132 60 134Q28 132 27 94Z" fill="#3b2412"/><path d="M50 106Q60 113 70 106" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  },
};

const SKINS = ["#f2c9a1", "#d9a577", "#a9714b", "#7a4a2b"];
const SHIRTS = ["#e76f51", "#2a9d8f", "#457b9d", "#e9c46a", "#8d6cab", "#6a994e"];

function drawFace(person) {
  const { skin } = person;
  const disguise = Object.keys(DISGUISES)
    .reverse() // hats go on last
    .map((item) => (person[item] ? DISGUISES[item][person[item]].replaceAll("INK", INK) : ""))
    .join("");
  return `<svg viewBox="0 -12 120 166" aria-hidden="true">
    <path d="M14 156Q16 126 60 124Q104 126 106 156Z" fill="${person.shirt}" ${INK}/>
    ${FEATURES.ears[person.ears](skin)}
    <ellipse cx="60" cy="78" rx="37" ry="46" fill="${skin}" ${INK}/>
    ${FEATURES.eyes[person.eyes]()}
    <path d="M50 107Q60 114 70 107" fill="none" ${INK}/>
    ${FEATURES.mark[person.mark]()}
    ${disguise}
    ${FEATURES.nose[person.nose](skin)}
  </svg>`;
}

// ---------- Making people ----------

// Picks something from the list, but never the one we want to avoid
function pickOther(list, avoid) {
  return pickRandom(list.filter((item) => item !== avoid));
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const clues = (person) => Object.keys(FEATURES).map((f) => person[f]).join();

function makeSuspect(level) {
  const person = { skin: pickRandom(SKINS), shirt: pickRandom(SHIRTS) };
  for (const f in FEATURES) person[f] = pickRandom(Object.keys(FEATURES[f]));
  for (const item of level.disguise) person[item] = pickRandom(Object.keys(DISGUISES[item]));
  return person;
}

// The same person with a completely new look
function putOnDisguise(person, level) {
  const copy = { ...person, shirt: pickOther(SHIRTS, person.shirt) };
  for (const item of level.disguise) copy[item] = pickOther(Object.keys(DISGUISES[item]), person[item]);
  return copy;
}

function makeLineup(suspect, level) {
  const people = [{ ...putOnDisguise(suspect, level), guilty: true }];
  const used = new Set([clues(suspect)]);
  while (people.length < level.people) {
    const other = putOnDisguise(suspect, level);
    // Change some of the clues, so this is somebody else
    const howMany = Math.min(4, level.different + Math.floor(Math.random() * 2));
    for (const f of shuffle(Object.keys(FEATURES)).slice(0, howMany)) {
      other[f] = pickOther(Object.keys(FEATURES[f]), suspect[f]);
    }
    if (used.has(clues(other))) continue; // no two people alike
    used.add(clues(other));
    people.push(other);
  }
  // Sneaky: an innocent person is wearing the suspect's old hat!
  if (suspect.hat) people[1].hat = suspect.hat;
  return shuffle(people);
}

// ---------- Playing ----------

let level = 0;
let suspectNumber = 0;
let suspect = null;
let lineup = [];
let studying = false;
let picking = false;

function enterDisguises() {
  $("app").dataset.place = "disguises";
  pose("", "");
  useScene("studio");
  startDisguises();
}

function startDisguises() {
  clearCelebration();
  level = 0;
  misses = 0;
  showLives();
  showLevelCard();
}

function showTeacher(mood) {
  studying = picking = false;
  $("app").classList.remove("picking");
  $("board").hidden = true;
  $("studio").className = mood;
}

function showLevelCard() {
  const now = DISGUISE_LEVELS[level];
  suspectNumber = 1;
  showTeacher("");
  $("title").textContent = now.name;
  $("shout").textContent = level === 0 ? "I am " + DISGUISE_TEACHER + "!" : "";
  const names = { hat: "hats", glasses: "glasses", facialHair: "facial hair" };
  showCard([
    ["Level " + (level + 1) + ": " + now.name, "big"],
    ["Study the suspect, then find them in disguise."],
    ["They can change: " + now.disguise.map((item) => names[item]).join(", ")],
    ["They can't hide: eyes, nose, ears, marks"],
  ], "I'm ready!", study);
}

function showBoard(caption) {
  $("app").classList.add("picking");
  $("shout").textContent = "";
  $("board").hidden = false;
  $("caption").textContent = caption;
  $("faces").replaceChildren();
}

function study() {
  const now = DISGUISE_LEVELS[level];
  suspect = makeSuspect(now);
  lineup = makeLineup(suspect, now);
  showBoard(`Suspect ${suspectNumber} of ${now.suspects}: remember this face!`);
  $("faces").style.gridTemplateColumns = "1fr";
  const poster = document.createElement("div");
  poster.className = "person";
  poster.innerHTML = drawFace(suspect);
  $("faces").append(poster);
  $("study-bar").animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], now.seconds * 1000);
  studying = true;
  picking = false;
  clearTimeout(clock);
  clock = setTimeout(hide, now.seconds * 1000);
}

function hide() {
  studying = false;
  showBoard("The suspect is putting on a disguise...");
  clock = setTimeout(showLineup, 1200);
}

function showLineup() {
  showBoard("Who is it? Tap the suspect!");
  $("faces").style.gridTemplateColumns = `repeat(${lineup.length > 6 ? 3 : 2}, minmax(0, 1fr))`;
  lineup.forEach((person, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "person";
    button.setAttribute("aria-label", "Person " + (i + 1));
    button.innerHTML = drawFace(person) + `<kbd>${i + 1}</kbd>`;
    button.onclick = () => pick(i);
    $("faces").append(button);
  });
  picking = true;
}

function pick(i) {
  if (!picking || !lineup[i]) return;
  picking = false;
  const correct = lineup[i].guilty;
  [...$("faces").children].forEach((button, n) => {
    if (lineup[n].guilty) button.classList.add("right");
    else button.classList.add(n === i ? "wrong" : "faded");
  });
  if (correct) {
    playSound("found");
    $("caption").textContent = "You found them!";
  } else {
    playSound("miss");
    misses = misses + 1;
    showLives();
    // Give a tip: name one clue that didn't match
    const clue = Object.keys(FEATURES).find((f) => lineup[i][f] !== suspect[f]);
    $("caption").textContent = "Wrong person! Look closer at the " + clue + ".";
  }
  clock = setTimeout(afterPick, correct ? 1300 : 3000);
}

function afterPick() {
  if (misses >= MISSES_ALLOWED) {
    failDisguises();
  } else if (suspectNumber < DISGUISE_LEVELS[level].suspects) {
    suspectNumber = suspectNumber + 1;
    study();
  } else if (level + 1 < DISGUISE_LEVELS.length) {
    level = level + 1;
    showLevelCard();
  } else {
    passDisguises();
  }
}

function passDisguises() {
  showTeacher("party");
  $("title").textContent = "Class passed";
  $("shout").textContent = DISGUISE_PASS_LINE;
  celebrate("disguises", "Disguises", DISGUISE_TEACHER, "🦎");
  showCard([["You passed!", "big"]], "Train again", startDisguises, true);
}

function failDisguises() {
  showTeacher("blend"); // the teacher vanishes into the background
  $("title").textContent = "Class failed";
  $("shout").textContent = DISGUISE_FAIL_LINE;
  showCard([["Look closer, " + codeName + "!"]], "Try again", startDisguises, true);
}

// Laptop players can press the number on a face
document.addEventListener("keydown", (event) => {
  if (picking && !event.repeat && event.key >= "1" && event.key <= "9") pick(event.key - 1);
});

// If you switch apps while studying, you get a fresh suspect when you come back
document.addEventListener("visibilitychange", () => {
  if (studying && !document.hidden) study();
});
