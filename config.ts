// Game constants, punch data and AI difficulty levels.
// Gameplay runs in arena units (the ring is 800 wide, fighters about 150 tall);
// render.ts scales them to the 160 x 120 screen with a zooming camera.
namespace Boxing {
    export const SCREEN_W = 160
    export const SCREEN_H = 120

    export const RING_LEFT = 20
    export const RING_RIGHT = 780
    export const ARENA_MIN_X = 50
    export const ARENA_MAX_X = 750
    export const PLAYER_START_X = 220
    export const AI_START_X = 580
    export const MIN_GAP = 48          // fighters cannot walk closer than this
    export const WALK_SPEED = 2.6

    export const TICK_MS = 1000 / 60   // logic runs at a fixed 60 ticks per second
    export const ROUND_TICKS = 2400    // 40 seconds
    export const INTRO_TICKS = 100
    export const BELL_TICKS = 90       // "K.O.!" or "TIME!" banner at the end of a round
    export const ROUNDS = 3
    export const TIP_TICKS = 150       // a coach tip stays this long before another can replace it
    export const HP_BETWEEN_ROUNDS = 15

    // Perfect dodge: dodge in the last PERFECT_WINDOW ticks before a heavy punch lands.
    export const PERFECT_WINDOW = 10   // about 0.17 seconds
    export const PERFECT_STUN = 50     // how long the attacker is stunned
    export const COUNTER_TICKS = 75    // time to land a counter after a perfect dodge
    export const COUNTER_MULT = 1.5    // counter punch damage bonus

    // Punch ids
    export const NONE = 0
    export const LIGHT = 1
    export const HEAVY = 2
    export const PUNCH_NAMES = ["", "light punch", "heavy punch"]

    export class Punch {
        startup: number   // ticks before the punch can land (the wind-up)
        active: number    // ticks the punch can land
        recovery: number  // ticks to pull the arm back (open to counters)
        damage: number
        cost: number      // stamina cost
        reach: number

        constructor(startup: number, active: number, recovery: number, damage: number, cost: number, reach: number) {
            this.startup = startup
            this.active = active
            this.recovery = recovery
            this.damage = damage
            this.cost = cost
            this.reach = reach
        }

        landEnd(): number {
            return this.startup + this.active
        }

        total(): number {
            return this.startup + this.active + this.recovery
        }
    }

    // Light: fast, cheap, short stun.
    // Heavy: a long, visible wind-up (the warning "!"), big damage and a long recovery.
    export const PUNCHES: Punch[] = [
        null,
        new Punch(4, 3, 8, 4, 5, 92),
        new Punch(20, 4, 18, 13, 15, 100)
    ]

    // AI difficulty
    export const DIFFICULTY_NAMES = ["EASY", "NORMAL", "HARD"]

    export class AiSkill {
        react: number        // chance to block or dodge when you start a punch
        attack: number       // chance to attack when in range
        thinkMin: number     // ticks between decisions
        thinkRange: number
        heavyChance: number  // share of its punches that are heavy
        perfect: number      // chance to perfect-dodge your heavy punch

        constructor(react: number, attack: number, thinkMin: number, thinkRange: number, heavyChance: number, perfect: number) {
            this.react = react
            this.attack = attack
            this.thinkMin = thinkMin
            this.thinkRange = thinkRange
            this.heavyChance = heavyChance
            this.perfect = perfect
        }
    }

    export const AI_SKILLS: AiSkill[] = [
        new AiSkill(0.2, 0.4, 16, 16, 0.3, 0.05),
        new AiSkill(0.4, 0.55, 10, 14, 0.45, 0.2),
        new AiSkill(0.6, 0.7, 7, 10, 0.55, 0.4)
    ]
}
