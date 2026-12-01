// A boxer, the input it receives each tick, and the stats the coach reads.
namespace Boxing {
    export class Fighter {
        x: number
        dir: number          // 1 faces right, -1 faces left
        isAI: boolean
        hp: number
        stamina: number
        punch: number        // punch in progress, or NONE
        t: number            // ticks into the current punch
        hit: boolean         // the current punch has already landed
        stun: number
        blocking: boolean
        invuln: number       // dodge invulnerability ticks
        vx: number           // knockback or dodge velocity
        flash: number        // hit flash ticks
        counterTicks: number // > 0 after a perfect dodge: the next punch is a counter
        // AI planning state (unused for the player)
        blockTimer: number
        thinkTimer: number
        moveDir: number
        plannedPunch: number

        constructor(x: number, dir: number, isAI: boolean) {
            this.x = x
            this.dir = dir
            this.isAI = isAI
            this.hp = 100
            this.stamina = 100
            this.punch = NONE
            this.t = 0
            this.hit = false
            this.stun = 0
            this.blocking = false
            this.invuln = 0
            this.vx = 0
            this.flash = 0
            this.counterTicks = 0
            this.blockTimer = 0
            this.thinkTimer = 0
            this.moveDir = 0
            this.plannedPunch = NONE
        }
    }

    export class FighterInput {
        left: boolean
        right: boolean
        block: boolean
        dodge: boolean
        punch: number

        constructor() {
            this.left = false
            this.right = false
            this.block = false
            this.dodge = false
            this.punch = NONE
        }
    }

    export class Stats {
        thrown: number
        landed: number
        blocked: number       // your punches the opponent blocked
        hitsTaken: number     // times you were hit with your guard down
        tiredPunches: number  // punches thrown while exhausted
        perfectDodges: number
        counters: number      // counter punches landed after a perfect dodge

        constructor() {
            this.thrown = 0
            this.landed = 0
            this.blocked = 0
            this.hitsTaken = 0
            this.tiredPunches = 0
            this.perfectDodges = 0
            this.counters = 0
        }

        add(other: Stats): void {
            this.thrown += other.thrown
            this.landed += other.landed
            this.blocked += other.blocked
            this.hitsTaken += other.hitsTaken
            this.tiredPunches += other.tiredPunches
            this.perfectDodges += other.perfectDodges
            this.counters += other.counters
        }

        accuracy(): number {
            return this.thrown > 0 ? Math.round(100 * this.landed / this.thrown) : 0
        }
    }
}
