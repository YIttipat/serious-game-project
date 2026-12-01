// Hit sparks, hit-stop, screen shake and flash, pop-up text and sound effects.
namespace Boxing {
    export class Spark {
        x: number      // arena units
        up: number     // height above the floor, arena units
        vx: number
        vup: number
        life: number
        color: number

        constructor(x: number, up: number, color: number) {
            this.x = x
            this.up = up
            this.vx = (Math.random() * 2 - 1) * 5
            this.vup = Math.random() * 5 - 1
            this.life = 8 + Math.randomRange(0, 6)
            this.color = color
        }
    }

    export let sparks: Spark[] = []
    export let shakeTicks = 0
    export let hitStop = 0        // ticks the fighters freeze on a big moment
    export let screenFlash = 0
    export let popText = ""
    export let popX = 0
    export let popUp = 0
    export let popTicks = 0
    export let popColor = 1

    export function setPop(text: string, x: number, up: number, color: number): void {
        popText = text
        popX = x
        popUp = up
        popColor = color
        popTicks = 30
    }

    export function spawnHit(x: number, up: number, heavy: boolean, blocked: boolean): void {
        const count = blocked ? 5 : heavy ? 12 : 7
        for (let n = 0; n < count; n++) {
            let c = 0
            if (blocked) c = n % 2 == 0 ? 9 : 1
            else c = n % 3 == 0 ? 1 : n % 3 == 1 ? 5 : 4
            sparks.push(new Spark(x, up, c))
        }
        if (heavy && !blocked) {
            shakeTicks = 8
            hitStop = 3
        }
        if (blocked) setPop("BLOCK", x, up + 30, 9)
        else if (heavy) setPop("POW!", x, up + 30, 5)
        else setPop("HIT", x, up + 30, 1)
    }

    export function spawnPerfect(x: number, up: number): void {
        for (let n = 0; n < 10; n++) sparks.push(new Spark(x, up - 20, n % 2 == 0 ? 5 : 1))
        setPop("PERFECT!", x, up, 5)
        hitStop = 8
        screenFlash = 10
    }

    export function tickEffects(): void {
        for (let n = sparks.length - 1; n >= 0; n--) {
            const s = sparks[n]
            s.x += s.vx
            s.up += s.vup
            s.vup -= 0.4
            s.life--
            if (s.life <= 0) sparks.removeAt(n)
        }
        if (shakeTicks > 0) shakeTicks--
        if (screenFlash > 0) screenFlash--
        if (popTicks > 0) popTicks--
    }

    export function clearEffects(): void {
        sparks = []
        shakeTicks = 0
        hitStop = 0
        screenFlash = 0
        popTicks = 0
    }

    export function sfx(frequency: number, ms: number): void {
        if (soundOn) music.play(music.tonePlayable(frequency, ms), music.PlaybackMode.InBackground)
    }
}
