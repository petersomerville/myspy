# MySpy

A phone game about training at Spy School. Get your code name, face House of Pain in combat class, and earn your certificates. Earn them all, and something strange happens...

Designed and built by an uncle and nephew team.

## How to play

Explore the atrium by dragging (or with the arrow keys) and find a door that opens. In combat class, House of Pain attacks, and you tap the move that beats it before time runs out. On a laptop, use the Q, W, A and S keys, and Enter to continue. Three misses and you're out with the trash.

## How it's made

Plain HTML, CSS and JavaScript, with no build step. Open `index.html` in a browser to play.

- `settings.js`: code names, rules, rounds and speeds. **Start here to change the game.**
- `game.js`: the game engine
- `atrium.js`: the round 3D room with the classroom doors
- `schoolroom.js`: what the classrooms share (teachers, levels, passing and failing)
- `disguises.js`, `codes.js`, `lasers.js`, `driving.js`: one file for each class
- `mission.js`: the secret mission, which reuses all five games
- `sounds.js`: the sound effects
- `index.html` and `style.css`: the drawings, buttons and layout

## Testing

Add `?unlock` to the end of the web address to open every finished classroom.
Add `?finale` to start with every certificate, so you can reach the secret mission.
