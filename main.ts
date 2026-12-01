// TRAINING BOUT - a boxing serious game for MakeCode Arcade.
// You are a trainee in a boxing club: fight 3 rounds of 40 seconds against an AI opponent
// while a coach tracks your stamina, guard and range and tells you what to improve.
// The Boxing Quiz in the main menu tests real boxing fundamentals and safety.
//
// Controls: LEFT/RIGHT move, A light punch, B heavy punch, DOWN block (hold),
//           UP dodge back, MENU pause. Menus: UP/DOWN choose, LEFT/RIGHT change, A select.
// Heavy punches show a red "!" during the wind-up. Dodge when it turns to a yellow "!!"
// for a perfect dodge: the attacker is stunned and your next punch is a counter.
// This is a simulation and does not replace a real coach or supervised training.
//
// Explorer files:
//   config.ts  - constants, punch data, perfect-dodge timing and AI difficulty levels
//   fighter.ts - Fighter, FighterInput and Stats classes
//   state.ts   - shared game state
//   combat.ts  - punches, blocking, dodging, perfect dodges, counters and stamina
//   ai.ts      - the AI opponent
//   input.ts   - controller buttons and the input buffer
//   coach.ts   - live coach tips and end-of-round advice
//   effects.ts - hit sparks, hit-stop, screen shake and flash, pop-up text and sound
//   menu.ts    - main menu and pause menu logic
//   quiz.ts    - Boxing Quiz questions and logic
//   render.ts  - camera, crowd, ring, fighters, warnings, HUD and coach box
//   screens.ts - menu, how-to-play, pause, quiz and result screens
//   game.ts    - rounds, scoring and the main loop

// Boot on the first update so every Explorer file has finished loading first.
let boxingBooted = false
game.onUpdate(function () {
    if (!boxingBooted) {
        boxingBooted = true
        Boxing.boot()
    }
})
