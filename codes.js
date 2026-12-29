// MySpy: the Code Breaking class, taught by Enigma Manor.
// Rub the paper to reveal the invisible ink, then crack the code.

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SYMBOLS = ["🔑", "🎩", "💎", "🌙", "⭐", "🔔", "🐍", "🦉", "⚡", "🍀"];

// The three kinds of code. Each one gives the coded letters and a hint.
const CODES = {
  // Every letter becomes a picture, and you get the whole key
  symbols(word, choices) {
    const pictures = shuffle([...SYMBOLS]);
    const swap = (letter) => pictures[choices.indexOf(letter)];
    return {
      message: [...word].map(swap),
      hint: "Use the key:",
      key: choices.map((letter) => swap(letter) + "=" + letter),
    };
  },
  // Every letter becomes its place in the alphabet, but you have to count
  numbers(word) {
    return {
      message: [...word].map((letter) => ALPHABET.indexOf(letter) + 1),
      hint: "Each number is a place in the alphabet. Count from these:",
      key: ["A=1", "E=5", "J=10", "O=15", "T=20", "Y=25"],
    };
  },
  // Every letter has moved forward, so you have to go back
  shift(word) {
    const steps = pickRandom([1, 2]);
    const move = (letter) => ALPHABET[(ALPHABET.indexOf(letter) + steps) % 26];
    return {
      message: [...word].map(move),
      hint: `Every letter moved ${steps} ${steps === 1 ? "step" : "steps"} forward, so ${move("A")} means A. Go back!`,
      key: [...ALPHABET],
    };
  },
};

let code = null; // the message being cracked right now

const CODES_ROOM = {
  id: "codes",
  className: "Code Breaking",
  teacher: CODE_TEACHER,
  seal: "🔐",
  passLine: CODE_PASS_LINE,
  failLine: CODE_FAIL_LINE,
  levels: CODE_LEVELS,

  describe(now) {
    return [
      "Rub the paper to reveal the invisible ink.",
      "Then crack the code to find the secret word!",
      "Secret words: " + now.howMany,
    ];
  },
  play(now) {
    nextWord(now, shuffle([...now.words]).slice(0, now.howMany));
  },
  stop() {
    code = null;
  },
  check(levels = CODE_LEVELS) {
    for (const now of levels) {
      if (!CODES[now.code]) return now.name + `: there is no code called "${now.code}".`;
      if (!(now.howMany >= 1 && now.howMany <= now.words.length)) return now.name + ": howMany can't be more than the number of words.";
      const wrong = now.words.find((word) => !/^[A-Z]{3,7}$/.test(word));
      if (wrong !== undefined) return now.name + `: "${wrong}" must be 3 to 7 capital letters.`;
    }
  },
};

function makeButton(text, className, onTap) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = className;
  button.onclick = onTap;
  return button;
}

function makeBox(className, texts = []) {
  const box = document.createElement("div");
  box.className = className;
  for (const text of texts) {
    const span = document.createElement("span");
    span.textContent = text;
    box.append(span);
  }
  return box;
}

function nextWord(now, words) {
  const [word, ...later] = words;

  // The letter buttons: the right letters, plus some extras to fool you
  const right = [...new Set(word)];
  const extras = shuffle([...ALPHABET].filter((letter) => !right.includes(letter)));
  const choices = [...right, ...extras].slice(0, 10).sort();
  const { message, hint, key } = CODES[now.code](word, choices);

  const area = openBoard("Rub the paper to reveal the secret ink!");
  const paper = makeBox("ink", message);
  const slots = makeBox("slots");
  const tools = makeBox("tools");
  code = { now, word, later, guess: [], choices, slots, tools, revealed: false, busy: false };

  tools.append(makeBox("hint", [hint]), makeBox("key " + now.code, key));
  const letters = makeBox("letters");
  for (const letter of choices) letters.append(makeButton(letter, "letter", () => typeLetter(letter)));
  const row = makeBox("actions");
  row.append(makeButton("⌫ Undo", "undo", undoLetter), makeButton("Check it!", "check", checkWord));
  tools.append(letters, row);
  tools.style.visibility = "hidden";
  area.append(paper, slots, tools);
  showGuess();
  coverWithPaper(paper);
}

function showGuess(wrong = []) {
  code.slots.replaceChildren();
  for (let i = 0; i < code.word.length; i++) {
    const slot = document.createElement("span");
    slot.textContent = code.guess[i] || "";
    if (wrong.includes(i)) slot.className = "wrong";
    code.slots.append(slot);
  }
}

// ---------- The invisible ink ----------

function coverWithPaper(paper) {
  const canvas = document.createElement("canvas");
  paper.append(canvas);
  const { width, height } = paper.getBoundingClientRect();
  const sharp = window.devicePixelRatio || 1;
  canvas.width = width * sharp;
  canvas.height = height * sharp;
  const pen = canvas.getContext("2d");
  pen.scale(sharp, sharp);
  pen.fillStyle = "#e6d3a3";
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = "#b89f65";
  pen.font = "bold 20px sans-serif";
  pen.textAlign = "center";
  pen.fillText("👆 rub here", width / 2, height / 2 + 7);
  pen.globalCompositeOperation = "destination-out"; // now the pen erases

  // Split the paper into small squares, and count how many you've rubbed
  const size = 20;
  const total = Math.ceil(width / size) * Math.ceil(height / size);
  const rubbed = new Set();
  let last = null;

  const rub = (event) => {
    if (!last) return;
    const box = canvas.getBoundingClientRect();
    const spot = { x: event.clientX - box.left, y: event.clientY - box.top };
    const steps = Math.ceil(Math.hypot(spot.x - last.x, spot.y - last.y) / 8) || 1;
    for (let i = 1; i <= steps; i++) {
      const x = last.x + ((spot.x - last.x) * i) / steps;
      const y = last.y + ((spot.y - last.y) * i) / steps;
      pen.beginPath();
      pen.arc(x, y, 24, 0, Math.PI * 2);
      pen.fill();
      for (const dx of [-15, 0, 15]) {
        for (const dy of [-15, 0, 15]) {
          const across = Math.floor((x + dx) / size);
          const down = Math.floor((y + dy) / size);
          if (x + dx >= 0 && y + dy >= 0 && x + dx < width && y + dy < height) rubbed.add(across + "," + down);
        }
      }
    }
    last = spot;
    if (rubbed.size > total * 0.65) reveal();
  };
  canvas.addEventListener("pointerdown", (event) => {
    const box = canvas.getBoundingClientRect();
    last = { x: event.clientX - box.left, y: event.clientY - box.top };
    canvas.setPointerCapture(event.pointerId);
    rub(event);
  });
  canvas.addEventListener("pointermove", rub);
  canvas.addEventListener("pointerup", () => { last = null; });
  canvas.addEventListener("pointercancel", () => { last = null; });
}

function reveal() {
  if (!code || code.revealed) return;
  code.revealed = true;
  $("area").querySelector("canvas").remove();
  code.tools.style.visibility = "visible";
  $("caption").textContent = "Crack the code!";
}

// ---------- Cracking the code ----------

function typeLetter(letter) {
  if (!code || !code.revealed || code.busy) return;
  // Fill the first empty space
  for (let i = 0; i < code.word.length; i++) {
    if (!code.guess[i]) {
      code.guess[i] = letter;
      break;
    }
  }
  showGuess();
}

function undoLetter() {
  if (!code || code.busy) return;
  for (let i = code.word.length - 1; i >= 0; i--) {
    if (code.guess[i]) {
      code.guess[i] = "";
      break;
    }
  }
  showGuess();
}

function checkWord() {
  if (!code || !code.revealed || code.busy) return;
  const spaces = [...code.word].map((letter, i) => i);
  if (spaces.some((i) => !code.guess[i])) {
    $("caption").textContent = "Fill in every letter first.";
    return;
  }
  const wrong = spaces.filter((i) => code.guess[i] !== code.word[i]);
  if (!wrong.length) {
    code.busy = true;
    code.slots.classList.add("right");
    playSound("found");
    $("caption").textContent = "You cracked it!";
    const { now, later } = code;
    clock = setTimeout(() => (later.length ? nextWord(now, later) : finishLevel()), 1400);
  } else if (loseMartini("miss")) {
    code.busy = true;
    showGuess(wrong);
    $("caption").textContent = "The secret word was " + code.word + ".";
    clock = setTimeout(failRoom, 2200);
  } else {
    $("caption").textContent = "Not quite! Fix the empty spaces.";
    for (const i of wrong) code.guess[i] = "";
    showGuess(wrong);
  }
}

// Laptop players can type the letters
document.addEventListener("keydown", (event) => {
  if (!code || event.ctrlKey || event.metaKey || event.altKey) return;
  const letter = event.key.toUpperCase();
  if (!code.revealed) {
    if (event.key === "Enter" || event.key === " ") reveal();
    event.preventDefault();
  } else if (event.key === "Enter") {
    event.preventDefault();
    checkWord();
  } else if (event.key === "Backspace") {
    undoLetter();
  } else if (code.choices.includes(letter)) {
    typeLetter(letter);
  }
});
