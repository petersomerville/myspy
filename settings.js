// ============================================================
//  MYSPY SETTINGS: this file belongs to the LEAD DESIGNER
//  Change something, save it, then play the game to test it.
// ============================================================


// ---------- 0. THE ATRIUM DOORS ----------
// Every classroom gets a door. You can have 4 to 10 doors.
// A door with a room opens. A door without one is locked,
// because we haven't built that classroom yet!
// "needs" keeps a door locked until you pass that other class.

const CLASSROOMS = [
  { name: "Hand-to-Hand Combat", room: "combat" },
  { name: "Disguises", room: "disguises", needs: "combat" },
  { name: "Code Breaking", room: "codes", needs: "disguises" },
  { name: "Laser Dodging", room: "lasers", needs: "codes" },
  { name: "Getaway Driving", room: "driving", needs: "lasers" },
];

// The hidden sixth door. You can only see it with night vision goggles,
// after you earn every certificate. The mission is at the end of this file.
const SECRET_DOOR = { name: "Top Secret", room: "mission" };


// ---------- 1. CODE NAMES ----------
// The game picks one color and one creature at random.
// These are just examples. Swap in your own!
// Each word needs "quotes" around it and a comma after it.

const COLORS = [
  "Crimson",
  "Silver",
  "Midnight Blue",
  "Gold",
  "Emerald",
  "Hot Pink",
  "Turquoise",
  "Tangerine",
  "Jet Black",
  "Lava",
];

const CREATURES = [
  "Raptor",
  "Falcon",
  "Triceratops",
  "Tracker Jacker",
  "Cobra",
  "Panther",
  "Wolf",
  "Stegosaurus",
  "Spinosaurus",
  "T. Rex",
];

// The spy's outfit matches the color word. The computer already knows
// lots of colors. If you invent one, mix the paint for it here, like this:
//   "Lava": "#ff4400",

const PAINTS = {
  "Emerald": "#0fa958",
  "Tangerine": "#ff7a00",
  "Jet Black": "#1c1c1c",
  "Lava": "#ff4400",
};


// ---------- 2. THE RULES ----------
// What House of Pain does : the button that beats it
//
// The four buttons are: "blockPunch"  "blockKick"  "punch"  "kick"

const ANSWERS = {
  housePunch: "blockPunch",
  houseKick: "blockKick",
  topDoor: "punch",
  bottomDoor: "kick",
  // YOUR TURN: add a line for topDoor and a line for bottomDoor
};


// ---------- 3. THE ROUNDS ----------
// moves   = how many attacks are in the round
// seconds = how long the player has to react
// attacks = what House of Pain is allowed to do

const ROUNDS = [
  { moves: 5, seconds: 2, attacks: ["housePunch", "houseKick"] },
  { moves: 7, seconds: 1.5, attacks: ["topDoor", "bottomDoor"] },
  { moves: 10, seconds: 1, attacks: ["housePunch", "houseKick", "topDoor", "bottomDoor"] },
  // YOUR TURN: add Round 2 (doors only) and Round 3 (everything!)
];


// ---------- 4. HOW TOUGH IS THE CLASS? ----------

const MISSES_ALLOWED = 3; // on this many misses, you fail


// The skill written on the certificate scroll
const CLASS_NAME = "Hand-to-Hand Combat";


// ---------- 5. LAPTOP KEYS ----------
// These four keys make a square, just like the buttons on the screen.

const KEYS = {
  blockPunch: "q",  punch: "w",
  blockKick: "a",   kick: "s",
};


// ---------- 6. WHAT HOUSE OF PAIN SAYS ----------

const PASS_LINE = "Raise the roof!";
const FAIL_LINE = "Time to take out the trash.";


// ============================================================
//  DISGUISES CLASS
// ============================================================

// PLACEHOLDERS: the lead designer should make these better!
const DISGUISE_TEACHER = "House of Disguise";
const DISGUISE_PASS_LINE = "Nothing gets past you!";
const DISGUISE_FAIL_LINE = "Now you see me, now you don't!";

// suspects  = how many suspects to find in this level
// people    = how many faces are in the lineup (2 to 9)
// seconds   = how long you get to study the suspect
// different = how many features the other people have that don't
//             match the suspect (4 is easy, 1 is very sneaky)
// disguise  = what the suspect can change: "hat", "glasses", "facialHair"

const DISGUISE_LEVELS = [
  { name: "Easy", suspects: 3, people: 4, seconds: 5, different: 3, disguise: ["hat"] },
  { name: "Medium", suspects: 3, people: 6, seconds: 4, different: 2, disguise: ["hat", "glasses"] },
  { name: "Hard", suspects: 3, people: 9, seconds: 3, different: 1, disguise: ["hat", "glasses", "facialHair"] },
];


// ============================================================
//  CODE BREAKING CLASS
// ============================================================

const CODE_TEACHER = "Enigma Manor";
const CODE_PASS_LINE = "You cracked me wide open!";
const CODE_FAIL_LINE = "My lips are locked!";

// code    = "symbols" (pictures), "numbers" (1 to 26) or "shift" (moved letters)
// howMany = how many secret words to crack
// words   = 3 to 7 CAPITAL letters each. The game picks from these.

const CODE_LEVELS = [
  { name: "Easy", code: "symbols", howMany: 2, words: ["MASK", "DOOR", "CLUE", "HIDE", "SAFE", "TRAP"] },
  { name: "Medium", code: "numbers", howMany: 2, words: ["AGENT", "LASER", "DECOY", "VAULT", "RADAR"] },
  { name: "Hard", code: "shift", howMany: 2, words: ["SECRET", "ESCAPE", "GADGET", "SHADOW", "MISSION"] },
];


// ============================================================
//  LASER DODGING CLASS
// ============================================================

const LASER_TEACHER = "Sir Beams-a-Lot";
const LASER_PASS_LINE = "You're simply glowing!";
const LASER_FAIL_LINE = "Lights out, recruit!";

// Each laser follows a pattern, one step per beat: 1 is on, 0 is off.

const LASER_PATTERNS = {
  A: "1100",
  B: "0011",
  C: "0110",
};

// beat = how long each step lasts. 1000 is one second. Smaller is harder!
// map  = the room, seen from above:
//   S start    E exit    . floor    # crate    A B C lasers
// Draw your own! The game checks that every room can be beaten.

const LASER_LEVELS = [
  { name: "Easy", beat: 850, map: [
    "..E..",
    "BBBBB",
    "CCCCC",
    ".#.#.",
    "CCCCC",
    "AAAAA",
    "..S..",
  ] },
  { name: "Medium", beat: 700, map: [
    ".BCCE",
    "AABBB",
    "A#CCC",
    "CC#AA",
    "CCBB.",
    "BBBAA",
    "A.S..",
  ] },
  { name: "Hard", beat: 600, map: [
    "EB.##",
    "BBCCC",
    "A#...",
    "#BBA#",
    "BCC#A",
    "BAAAA",
    "A#.AS",
  ] },
];


// ============================================================
//  GETAWAY DRIVING CLASS
// ============================================================

const DRIVING_TEACHER = "Mobile Holmes";
const DRIVING_PASS_LINE = "Elementary, my dear spy!";
const DRIVING_FAIL_LINE = "Case closed. So is the road!";

// seconds = how long the drive is
// speed   = how fast you go
// gap     = seconds between rows of traffic
// cars    = the most cars side by side (1 to 3, on a road with 4 lanes)

const DRIVING_LEVELS = [
  { name: "Easy", seconds: 20, speed: 0.45, gap: 1.3, cars: 1 },
  { name: "Medium", seconds: 25, speed: 0.6, gap: 1.0, cars: 2 },
  { name: "Hard", seconds: 30, speed: 0.75, gap: 0.8, cars: 3 },
];


// ============================================================
//  THE SECRET MISSION
// ============================================================

const VILLAIN = "Mr. Doghouse";
const VILLAIN_LOSES_LINE = "Doggone it! You got me!";
const VILLAIN_WINS_LINE = "Finders keepers! Woof!";

// Your rank depends on how many martinis you have left at the end:
//                 1 left     2 left    3 left
const SPY_RANKS = ["Gumshoe", "Sleuth", "Spymaster"];

// What you hear on your walkie-talkie after you get your badge
const RADIO_MESSAGE = "Stay tuned for your first spy mission assignment...";

// Each part borrows a game from a class, so it uses the same settings.
// story = what the player reads before that part starts
// You get three martinis for the WHOLE mission!

const MISSION = [
  { name: "The Door", game: "codes",
    story: ["Mr. Doghouse stole every dog treat from the pet store!", "Crack the code to open his front door."],
    code: "shift", howMany: 1, words: ["BISCUIT", "KIBBLE", "TREATS", "PUPPY", "LEASH"] },

  { name: "The Hallway", game: "lasers",
    story: ["You're in! But his hallway is full of lasers.", "Dim lasers are about to turn on. Bright lasers zap you!"],
    beat: 650, map: [
      "EB.B.",
      "#CC#C",
      "BBBAA",
      "AAAC.",
      "CCCBC",
      "CCC#A",
      "..AAS",
    ] },

  { name: "The Lineup", game: "disguises", villain: true,
    story: ["He's hiding with other doghouses, in disguise!", "He can't hide: ears, nose, roof, roof gadget"],
    suspects: 2, people: 9, seconds: 4, different: 1, disguise: ["hat", "glasses", "facialHair"] },

  { name: "The Showdown", game: "combat",
    story: ["He's cornered, and he wants to fight!", "Block his punches and kicks. Hit his open doors!"],
    moves: 8, seconds: 1.1, attacks: ["housePunch", "houseKick", "topDoor", "bottomDoor"] },

  { name: "The Getaway", game: "driving",
    story: ["You have the treats! Now get them out of here.", "Drive to the safe house, and don't crash!"],
    seconds: 25, speed: 0.7, gap: 0.85, cars: 3 },
];
