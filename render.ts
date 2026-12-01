// Scene drawing: zooming camera, crowd, ring, fighters, heavy-punch warnings, hit effects, HUD and coach box.
namespace Boxing {
    export const GROUND_Y = 90
    export const COACH_Y = 99
    export const LINE_H = 6        // line height for the small font
    export const MAX_CHARS = 26    // small-font characters that fit across the screen
    const MAT_TOP = 85
    const MAT_BOTTOM = 95
    const HUD_H = 18

    // Default Arcade palette colours
    export const C_BG = 15
    export const C_DARK = 12
    export const C_TEXT = 1
    export const C_MUTED = 11
    export const C_ACCENT = 2
    export const C_INFO = 9
    export const C_PROMPT = 5
    export const C_PLAYER = 2
    export const C_AI = 8
    const C_SKIN = 13
    const C_SKIN_DARK = 14
    const C_MAT = 9
    const C_MAT_SHADE = 8
    const C_HEALTH = 7
    const C_STAMINA = 5

    let zoom = 0.3
    let viewLeft = 0
    let shakeX = 0
    let shakeY = 0
    let crowd: Image = null
    let playerTrail = 100
    let aiTrail = 100

    // ---------- camera ----------

    export function setCamera(centerX: number, z: number): void {
        zoom = z
        viewLeft = centerX - SCREEN_W / zoom / 2
        shakeX = 0
        shakeY = 0
    }

    // Zooms in when the fighters are close and out when they are far apart.
    export function updateFightCamera(): void {
        const dist = Math.abs(player.x - opponent.x)
        const target = Math.max(0.2, Math.min(0.36, SCREEN_W / (dist + 260)))
        zoom += (target - zoom) * 0.08
        const viewW = SCREEN_W / zoom
        const mid = (player.x + opponent.x) / 2
        viewLeft = Math.max(0, Math.min(800 - viewW, mid - viewW / 2))
        if (shakeTicks > 0) {
            shakeX = Math.randomRange(-2, 2)
            shakeY = Math.randomRange(-1, 1)
        } else {
            shakeX = 0
            shakeY = 0
        }
    }

    function sx(x: number): number {
        return Math.round((x - viewLeft) * zoom) + shakeX
    }

    function sy(up: number): number {
        return Math.round(GROUND_Y - up * zoom) + shakeY
    }

    function size(units: number): number {
        return Math.max(1, Math.round(units * zoom))
    }

    // ---------- text and panel helpers ----------

    export function wrap(text: string, maxChars: number): string[] {
        const words = text.split(" ")
        const lines: string[] = []
        let line = ""
        for (const w of words) {
            const next = line.length > 0 ? line + " " + w : w
            if (next.length > maxChars && line.length > 0) {
                lines.push(line)
                line = w
            } else {
                line = next
            }
        }
        if (line.length > 0) lines.push(line)
        return lines
    }

    export function printCentered(text: string, y: number, color: number, font: image.Font): void {
        const x = Math.max(0, Math.idiv(SCREEN_W - text.length * font.charWidth, 2))
        backgroundImage.print(text, x, y, color, font)
    }

    export function printShadow(text: string, y: number, color: number, shadow: number, font: image.Font): void {
        const x = Math.max(0, Math.idiv(SCREEN_W - text.length * font.charWidth, 2))
        backgroundImage.print(text, x + 1, y + 1, shadow, font)
        backgroundImage.print(text, x, y, color, font)
    }

    // Prints lines in the small font and returns the y below them.
    export function printLines(lines: string[], y: number, color: number): number {
        for (const line of lines) {
            backgroundImage.print(line, 2, y, color, image.font5)
            y += LINE_H
        }
        return y
    }

    export function printParagraph(text: string, y: number, color: number): number {
        return printLines(wrap(text, MAX_CHARS), y, color) + 3
    }

    export function panel(x: number, y: number, w: number, h: number): void {
        backgroundImage.fillRect(x, y, w, h, C_BG)
        backgroundImage.drawRect(x, y, w, h, C_MUTED)
        backgroundImage.fillRect(x + 1, y + 1, w - 2, 1, C_DARK)
    }

    // Darkens whatever is on screen with a checkerboard.
    export function dimScreen(): void {
        for (let y = 0; y < SCREEN_H; y++) {
            for (let x = y % 2; x < SCREEN_W; x += 2) backgroundImage.setPixel(x, y, C_BG)
        }
    }

    // ---------- crowd and ring ----------

    function makeCrowd(): Image {
        const img = image.create(220, 44)
        img.fill(C_BG)
        const colors = [12, 11, 10, 14, 13, 12]
        for (let row = 0; row < 5; row++) {
            const y = 6 + row * 8
            for (let x = (row % 2) * 3; x < 220; x += 6) {
                const c = row < 2 ? C_DARK : colors[Math.randomRange(0, colors.length - 1)]
                img.fillRect(x - 2, y + 1, 5, 6, c)   // shoulders
                img.fillCircle(x, y - 1, 2, c)        // head
            }
        }
        img.fillRect(0, 40, 220, 4, C_DARK)            // barrier
        img.fillRect(0, 40, 220, 1, C_MUTED)
        return img
    }

    function drawCrowd(): void {
        if (!crowd) crowd = makeCrowd()
        const ox = -Math.round(viewLeft / 800 * (crowd.width - SCREEN_W))
        backgroundImage.drawImage(crowd, ox, HUD_H)
        if (Math.percentChance(10)) {   // camera flashes
            backgroundImage.fillRect(Math.randomRange(0, SCREEN_W - 2), Math.randomRange(HUD_H + 2, HUD_H + 34), 2, 1, C_TEXT)
        }
    }

    function drawPost(x: number, pad: number): void {
        const w = size(10)
        const left = sx(x) - Math.idiv(w, 2)
        const top = sy(212)
        backgroundImage.fillRect(left, top, w, MAT_TOP + shakeY - top, C_MUTED)
        backgroundImage.fillRect(left - 1, top, w + 2, size(30), pad)
    }

    function drawRing(): void {
        const left = sx(RING_LEFT)
        const right = sx(RING_RIGHT)
        backgroundImage.fillRect(left, MAT_TOP + shakeY, right - left, MAT_BOTTOM - MAT_TOP, C_MAT)
        backgroundImage.fillRect(left, MAT_TOP + shakeY, right - left, 1, C_TEXT)
        backgroundImage.fillRect(left, MAT_BOTTOM + shakeY, right - left, COACH_Y - MAT_BOTTOM, C_MAT_SHADE)
        backgroundImage.fillRect(left, sy(190), right - left, 1, 2)    // red rope
        backgroundImage.fillRect(left, sy(150), right - left, 1, 1)    // white rope
        backgroundImage.fillRect(left, sy(110), right - left, 1, 8)    // blue rope
        drawPost(RING_LEFT, C_PLAYER)
        drawPost(RING_RIGHT, C_AI)
    }

    // ---------- fighters ----------

    function limb(x0: number, y0: number, x1: number, y1: number, w: number, color: number): void {
        const horizontal = Math.abs(x1 - x0) > Math.abs(y1 - y0)
        const half = Math.idiv(w, 2)
        for (let o = 0; o < w; o++) {
            const k = o - half
            if (horizontal) backgroundImage.drawLine(x0, y0 + k, x1, y1 + k, color)
            else backgroundImage.drawLine(x0 + k, y0, x1 + k, y1, color)
        }
    }

    function glove(x: number, y: number, team: number, glow: boolean): void {
        const r = size(11)
        if (glow) backgroundImage.drawCircle(x, y, r + 1, Math.idiv(control.millis(), 80) % 2 == 0 ? C_PROMPT : C_TEXT)
        backgroundImage.fillCircle(x, y, r, team)
        backgroundImage.setPixel(x - 1, y - Math.idiv(r, 2), C_TEXT)
    }

    function drawFighter(f: Fighter): void {
        const team = f.isAI ? C_AI : C_PLAYER
        const d = f.dir

        // Shadow on the mat.
        const shadowW = size(44)
        backgroundImage.fillRect(sx(f.x) - Math.idiv(shadowW, 2), GROUND_Y + 1 + shakeY, shadowW, 2, C_MAT_SHADE)

        if (f.invuln > 0 && f.invuln % 4 < 2) return   // flicker while dodging
        const flash = f.flash > 0 && f.flash % 4 < 2
        const skin = flash ? C_TEXT : C_SKIN
        const skinBack = flash ? C_TEXT : C_SKIN_DARK
        const bob = f.punch == NONE && f.stun == 0 ? Math.round(Math.sin(control.millis() / 180 + (f.isAI ? 1.5 : 0))) : 0

        // Glove targets, as distance in front of the fighter (g = lead, r = rear) and height.
        let lean = 0
        let gx = 30
        let gy = 100
        let rx = 16
        let ry = 96
        if (f.blocking) {
            gx = 20
            gy = 120
            rx = 14
            ry = 124
        }
        if (f.punch != NONE) {
            const k = PUNCHES[f.punch]
            if (f.punch == LIGHT) {
                const e = f.t < k.landEnd() ? Math.min(1, f.t / k.startup) : Math.max(0, 1 - (f.t - k.landEnd()) / k.recovery)
                gx = 30 + k.reach * 0.9 * e
                gy = 108
                lean = 3 * e
            } else {
                const cock = k.startup * 0.5
                if (f.t < cock) {
                    // Wind-up: the rear glove pulls back. This is the tell to block.
                    rx = 2
                    ry = 120
                    lean = -5
                } else {
                    const e = f.t < k.landEnd() ? Math.min(1, (f.t - cock) / (k.startup - cock)) : Math.max(0, 1 - (f.t - k.landEnd()) / k.recovery)
                    rx = 16 + k.reach * 0.9 * e
                    ry = 110
                    lean = 8 * e
                }
            }
        }

        const bx = f.x + d * lean
        const shX = sx(bx + d * 4)
        const shY = sy(108) + bob
        const armW = size(8)

        // Rear arm (behind the body)
        const rgx = sx(f.x + d * rx)
        const rgy = sy(ry) + bob
        limb(shX, shY, rgx, rgy, armW, skinBack)
        glove(rgx, rgy, team, f.counterTicks > 0)

        // Legs and shoes
        const legW = size(9)
        const footY = GROUND_Y + shakeY - size(3)
        const backFoot = sx(f.x - d * 16)
        const frontFoot = sx(f.x + d * 16)
        limb(sx(bx - d * 6), sy(46) + bob, backFoot, footY, legW, skinBack)
        limb(sx(bx + d * 6), sy(46) + bob, frontFoot, footY, legW, skin)
        const shoeW = size(13)
        const shoeH = size(6)
        backgroundImage.fillRect(backFoot - Math.idiv(shoeW, 2), GROUND_Y + shakeY - shoeH + 1, shoeW, shoeH, C_BG)
        backgroundImage.fillRect(frontFoot - Math.idiv(shoeW, 2), GROUND_Y + shakeY - shoeH + 1, shoeW, shoeH, C_BG)

        // Torso
        const tl = sx(bx - 16)
        const tr = sx(bx + 16)
        const tt = sy(120) + bob
        const tb = sy(56) + bob
        backgroundImage.fillRect(tl, tt, tr - tl, tb - tt, skin)
        backgroundImage.fillRect(d > 0 ? tl : tr - 1, tt, 1, tb - tt, skinBack)

        // Trunks with a white waistband
        const kl = sx(bx - 19)
        const kr = sx(bx + 19)
        const kt = sy(62) + bob
        const kb = sy(34) + bob
        backgroundImage.fillRect(kl, kt, kr - kl, kb - kt, team)
        backgroundImage.fillRect(kl, kt, kr - kl, 1, C_TEXT)

        // Head with training headgear
        const r = size(17)
        const hx = sx(bx + d * 3)
        const hy = sy(136) + bob
        backgroundImage.fillCircle(hx, hy, r, team)
        backgroundImage.fillCircle(hx + d * Math.idiv(r, 3), hy + Math.idiv(r, 4), r - Math.idiv(r, 3), skin)
        backgroundImage.setPixel(hx + d * Math.idiv(r * 2, 3), hy - 1, C_BG)

        // Dizzy stars while stunned
        if (f.stun > 0) {
            const a = control.millis() / 100
            for (let n = 0; n < 3; n++) {
                const ang = a + n * 2.09
                backgroundImage.setPixel(hx + Math.round(Math.cos(ang) * (r + 2)), hy - r - 2 + Math.round(Math.sin(ang) * 2), C_PROMPT)
            }
        }

        // Heavy punch warning: red "!" during the wind-up, flashing yellow "!!" in the perfect-dodge window.
        if (f.punch == HEAVY && f.t < PUNCHES[HEAVY].startup) {
            const perfectNow = f.t >= PUNCHES[HEAVY].startup - PERFECT_WINDOW
            const blink = Math.idiv(control.millis(), 80) % 2 == 0
            const c = perfectNow ? (blink ? C_PROMPT : C_TEXT) : C_ACCENT
            const mark = perfectNow ? "!!" : "!"
            backgroundImage.print(mark, hx - mark.length * 3 + 1, Math.max(HUD_H + 1, hy - r - 12), c, image.font8)
            if (perfectNow) backgroundImage.drawCircle(hx, hy, r + 3, c)
        }

        // Lead arm (in front)
        const lgx = sx(f.x + d * gx)
        const lgy = sy(gy) + bob
        limb(shX, shY, lgx, lgy, armW, skin)
        glove(lgx, lgy, team, f.counterTicks > 0)
    }

    function drawEffects(): void {
        for (const s of sparks) {
            const px = sx(s.x)
            const py = sy(s.up)
            backgroundImage.setPixel(px, py, s.color)
            if (s.life > 6) backgroundImage.setPixel(px + 1, py, s.color)
        }
        if (popTicks > 0) {
            const x = sx(popX) - Math.idiv(popText.length * 6, 2)
            const y = sy(popUp) - Math.idiv(30 - popTicks, 3)
            backgroundImage.print(popText, x + 1, y + 1, C_BG, image.font5)
            backgroundImage.print(popText, x, y, popColor, image.font5)
        }
    }

    // Crowd, ring, both fighters (b behind a) and effects.
    export function drawScene(a: Fighter, b: Fighter): void {
        backgroundImage.fill(C_BG)
        drawCrowd()
        drawRing()
        drawFighter(b)
        drawFighter(a)
        drawEffects()
        if (screenFlash > 0) {
            // Gold frame on a perfect dodge
            backgroundImage.drawRect(0, HUD_H, SCREEN_W, COACH_Y - HUD_H, C_PROMPT)
            backgroundImage.drawRect(1, HUD_H + 1, SCREEN_W - 2, COACH_Y - HUD_H - 2, C_PROMPT)
        }
    }

    // ---------- HUD, banners and coach ----------

    export function resetHud(): void {
        playerTrail = player.hp
        aiTrail = opponent.hp
    }

    // Health bars show recent damage as a white trail that drains away.
    function drawBar(x: number, y: number, w: number, h: number, value: number, trail: number, color: number, fromRight: boolean): void {
        backgroundImage.drawRect(x - 1, y - 1, w + 2, h + 2, C_DARK)
        backgroundImage.fillRect(x, y, w, h, C_BG)
        const tw = Math.round(w * Math.max(0, trail) / 100)
        if (tw > 0) backgroundImage.fillRect(fromRight ? x + w - tw : x, y, tw, h, C_TEXT)
        const fw = Math.round(w * Math.max(0, value) / 100)
        if (fw > 0) backgroundImage.fillRect(fromRight ? x + w - fw : x, y, fw, h, color)
    }

    function hpColor(hp: number): number {
        if (hp >= 30) return C_HEALTH
        return Math.idiv(control.millis(), 200) % 2 == 0 ? C_ACCENT : 4
    }

    function drawHud(): void {
        playerTrail = Math.max(player.hp, playerTrail - 0.5)
        aiTrail = Math.max(opponent.hp, aiTrail - 0.5)

        backgroundImage.fillRect(0, 0, SCREEN_W, HUD_H, C_BG)
        backgroundImage.fillRect(0, HUD_H - 1, SCREEN_W, 1, C_DARK)

        // Name tags and round-win pips
        backgroundImage.fillRect(2, 1, 20, 7, C_PLAYER)
        backgroundImage.print("YOU", 3, 2, C_TEXT, image.font5)
        backgroundImage.fillRect(144, 1, 14, 7, C_AI)
        backgroundImage.print("AI", 145, 2, C_TEXT, image.font5)
        for (let n = 0; n < roundsWon[0]; n++) backgroundImage.fillRect(25 + n * 5, 3, 3, 3, C_PROMPT)
        for (let n = 0; n < roundsWon[1]; n++) backgroundImage.fillRect(138 - n * 5, 3, 3, 3, C_PROMPT)

        drawBar(2, 10, 54, 3, player.hp, playerTrail, hpColor(player.hp), false)
        drawBar(2, 15, 54, 1, player.stamina, 0, C_STAMINA, false)
        drawBar(104, 10, 54, 3, opponent.hp, aiTrail, hpColor(opponent.hp), true)
        drawBar(104, 15, 54, 1, opponent.stamina, 0, C_STAMINA, true)

        // Round and clock
        backgroundImage.fillRect(60, 0, 40, HUD_H - 1, C_DARK)
        printCentered("ROUND " + round, 2, C_MUTED, image.font5)
        const secs = Math.max(0, Math.ceil(ticksLeft / 60))
        const s = secs % 60
        printCentered(Math.idiv(secs, 60) + ":" + (s < 10 ? "0" : "") + s, 9, secs <= 10 ? C_PROMPT : C_TEXT, image.font5)
    }

    export function drawBanner(text: string, color: number): void {
        backgroundImage.fillRect(0, 36, SCREEN_W, 18, C_BG)
        backgroundImage.fillRect(0, 36, SCREEN_W, 1, color)
        backgroundImage.fillRect(0, 53, SCREEN_W, 1, color)
        printShadow(text, 39, color, C_DARK, image.font12)
    }

    function drawCoach(): void {
        backgroundImage.fillRect(0, COACH_Y, SCREEN_W, SCREEN_H - COACH_Y, C_BG)
        backgroundImage.fillRect(0, COACH_Y, SCREEN_W, 1, C_INFO)
        const lines = wrap(coachText, MAX_CHARS)
        const color = coachText == COACH_IDLE ? C_MUTED : C_TEXT
        for (let n = 0; n < lines.length && n < 3; n++) {
            backgroundImage.print(lines[n], 2, COACH_Y + 3 + n * LINE_H, color, image.font5)
        }
    }

    export function drawFight(): void {
        drawScene(player, opponent)
        drawHud()
        drawCoach()
    }
}
