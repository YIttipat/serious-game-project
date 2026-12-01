// The AI opponent: reacts to your punches, manages its stamina and picks punches.
// How sharp it is depends on the difficulty chosen in the menu (see AI_SKILLS in config.ts).
namespace Boxing {
    export function aiInput(): FighterInput {
        const a = opponent
        const skill = AI_SKILLS[difficulty]
        const d = Math.abs(a.x - player.x)
        const i = new FighterInput()

        if (a.blockTimer > 0) {
            a.blockTimer--
            i.block = true
        }

        // Sometimes read your heavy punch and perfect-dodge it at the last moment.
        if (player.punch == HEAVY && !player.hit && player.t == PUNCHES[HEAVY].startup - 4 &&
            d < 130 && a.punch == NONE && a.stun == 0 && Math.random() < skill.perfect) {
            a.blockTimer = 0
            i.block = false
            i.dodge = true
            return i
        }

        // React to a punch you just started: usually block, sometimes dodge.
        if (player.punch != NONE && player.t == 1 && d < 120 && a.punch == NONE && Math.random() < skill.react) {
            if (Math.random() < 0.65) {
                a.blockTimer = 26
                i.block = true
            } else {
                i.dodge = true
            }
        }

        if (a.punch != NONE || a.stun > 0) return i

        a.thinkTimer--
        if (a.thinkTimer <= 0) {
            a.thinkTimer = skill.thinkMin + Math.floor(Math.random() * skill.thinkRange)
            a.moveDir = 0
            a.plannedPunch = NONE

            const playerRecovering = player.punch != NONE && player.t >= PUNCHES[player.punch].landEnd()

            if (a.stamina < 22) {
                // Tired: back off and cover up.
                a.moveDir = d < 130 ? 1 : 0
                if (Math.random() < 0.5) a.blockTimer = 20
            } else if (d > 108) {
                a.moveDir = -1   // close the distance
            } else if (playerRecovering || player.stun > 0 || Math.random() < skill.attack) {
                a.plannedPunch = Math.random() < skill.heavyChance && a.stamina > 40 ? HEAVY : LIGHT
            } else {
                a.moveDir = Math.random() < 0.5 ? 1 : 0
            }
        }

        i.left = a.moveDir < 0
        i.right = a.moveDir > 0
        i.punch = a.plannedPunch
        a.plannedPunch = NONE
        return i
    }
}
