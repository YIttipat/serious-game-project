// Fighter rules: punches, blocking, dodging (including perfect dodges), movement and stamina.
namespace Boxing {
    // Called while a punch is in its active frames.
    function strike(a: Fighter, b: Fighter): void {
        const k = PUNCHES[a.punch]
        if (Math.abs(a.x - b.x) > k.reach || b.invuln > 0) return
        a.hit = true

        const heavy = a.punch == HEAVY
        const blocked = b.blocking && b.punch == NONE && b.stun == 0
        const counter = a.counterTicks > 0 && !blocked
        let damage = k.damage * (a.stamina < 20 ? 0.5 : 1)   // tired punches are weak
        const impactX = b.x - a.dir * 16
        spawnHit(impactX, heavy ? 110 : 108, heavy || counter, blocked)

        if (counter) {
            damage *= COUNTER_MULT
            a.counterTicks = 0
            setPop("COUNTER!", impactX, 140, 5)
            if (a == player) roundStats.counters++
        }

        if (blocked) {
            damage *= 0.15
            b.stamina = Math.max(0, b.stamina - k.damage * 0.8 - 4)
            b.vx = a.dir * 2
            if (a == player) {
                roundStats.blocked++
                coachTip("Blocked. Probe with a light punch, then go heavy.")
            }
            sfx(220, 40)
        } else {
            const recovering = b.punch != NONE && b.t >= PUNCHES[b.punch].landEnd()
            b.stun = heavy || counter ? 16 : 10
            b.punch = NONE
            b.t = 0
            b.hit = false
            b.vx = a.dir * (3 + k.damage / 3)
            b.flash = 8
            if (a == player) {
                roundStats.landed++
            } else {
                roundStats.hitsTaken++
                if (recovering) {
                    coachTip("Hit while recovering. Check your range before swinging.")
                } else if (heavy) {
                    coachTip("Watch for the red ! and block, or dodge on the yellow !!")
                } else {
                    coachTip("Hit with your guard down. Hold Block when they wind up.")
                }
            }
            sfx(heavy || counter ? 130 : 330, heavy || counter ? 90 : 50)
        }
        b.hp = Math.max(0, b.hp - damage)
    }

    // True if o's heavy punch is about to land: the yellow "!!" window.
    function inPerfectWindow(f: Fighter, o: Fighter): boolean {
        if (o.punch != HEAVY || o.hit) return false
        const k = PUNCHES[HEAVY]
        return o.t >= k.startup - PERFECT_WINDOW && o.t < k.landEnd() && Math.abs(f.x - o.x) <= k.reach + 20
    }

    // f dodged o's heavy punch at the last moment: o is stunned and f gets a counter.
    function perfectDodge(f: Fighter, o: Fighter): void {
        f.vx = -f.dir * 3                // a short step, so the counter is still in range
        f.counterTicks = COUNTER_TICKS
        o.punch = NONE
        o.t = 0
        o.hit = false
        o.blocking = false
        o.stun = PERFECT_STUN
        o.vx = o.dir * 2                 // the attacker stumbles forward
        spawnPerfect(f.x, 160)
        sfx(1319, 120)
        if (f == player) {
            roundStats.perfectDodges++
            coachTipNow("Perfect dodge! They are stunned: counter now.")
        } else {
            coachTipNow("They read your heavy punch. Set it up with light punches first.")
        }
    }

    // Advances one fighter by one tick. o is the other fighter.
    export function updateFighter(f: Fighter, o: Fighter, i: FighterInput): void {
        if (f.flash > 0) f.flash--
        if (f.invuln > 0) f.invuln--
        if (f.counterTicks > 0) f.counterTicks--
        f.x = Math.max(ARENA_MIN_X, Math.min(ARENA_MAX_X, f.x + f.vx))
        f.vx *= 0.85
        if (Math.abs(f.vx) < 0.1) f.vx = 0

        if (f.stun > 0) {
            f.stun--
            f.blocking = false
            return
        }

        // A punch in progress: wind-up, active, then recovery.
        if (f.punch != NONE) {
            f.t++
            const d = PUNCHES[f.punch]
            if (f.t >= d.startup && f.t < d.landEnd() && !f.hit) strike(f, o)
            if (f.t >= d.total()) {
                f.punch = NONE
                f.t = 0
                f.hit = false
            }
            return
        }

        f.blocking = i.block && f.stamina > 1

        if (i.dodge && f.stamina >= 8 && !f.blocking) {
            f.invuln = 14
            if (f == player) clearQueuedDodge()
            if (inPerfectWindow(f, o)) {
                perfectDodge(f, o)       // a perfect dodge costs no stamina
            } else {
                f.stamina -= 8
                f.vx = -f.dir * 8
                if (f == player) sfx(990, 30)
            }
            return
        }

        if (i.punch != NONE && !f.blocking) {
            const d = PUNCHES[i.punch]
            if (f.stamina >= d.cost) {
                if (f == player) {
                    roundStats.thrown++
                    clearQueuedPunch()
                    if (f.stamina < 20) {
                        roundStats.tiredPunches++
                        coachTip("You punched while exhausted. Weak punches leave you open.")
                    }
                }
                f.punch = i.punch
                f.t = 0
                f.hit = false
                f.stamina -= d.cost
                return
            } else if (f == player) {
                coachTip("Too tired for that punch. Block or step back to recover.")
                clearQueuedPunch()
            }
        }

        const move = (i.right ? 1 : 0) - (i.left ? 1 : 0)
        if (move != 0 && !f.blocking) {
            const nx = f.x + move * WALK_SPEED
            if (Math.abs(nx - o.x) > MIN_GAP) f.x = nx
        }

        // Stamina recovers fastest standing still, slower moving, slowest blocking.
        f.stamina = Math.min(100, f.stamina + (f.blocking ? 0.06 : move != 0 ? 0.12 : 0.24))
    }
}
