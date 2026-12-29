// ============================================================
//  MYSPY SETTINGS: this file belongs to the LEAD DESIGNER
//  Change something, save it, then play the game to test it.
// ============================================================


// ---------- 0. THE ATRIUM DOORS ----------
// Every classroom gets a door. You can have 4 to 10 doors.
// A door with a room opens. A door without one is locked,
// because we haven't built that classroom yet!

const CLASSROOMS = [
  { name: "Hand-to-Hand Combat", room: "combat" },
  { name: "Disguises" },
  { name: "Code Breaking" },
  { name: "Laser Dodging" },
  { name: "Gadgets" },
  { name: "Invisible Ink" },
  { name: "Getaway Driving" },
  { name: "Sneaking" },
];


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
