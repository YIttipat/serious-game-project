// Rounds, scoring and the fixed-timestep main loop.
namespace Boxing {
    let lastTick = 0
    let accumulator = 0

    export function setupRound(firstRound: boolean): void {
        if (firstRound) {
            player = new Fighter(PLAYER_START_X, 1, false)
            opponent = new Fighter(AI_START_X, -1, true)
            roundsWon = [0, 0]
            boutStats = new Stats()
            round = 1
        } else {
            // Both fighters recover a little health between rounds.
            const playerHp = player.hp
            const aiHp = opponent.hp
            player = new Fighter(PLAYER_START_X, 1, false)
            opponent = new Fighter(AI_START_X, -1, true)
            player.hp = Math.min(100, playerHp + HP_BETWEEN_ROUNDS)
            opponent.hp = Math.min(100, aiHp + HP_BETWEEN_ROUNDS)
        }
        roundStats = new Stats()
        ticksLeft = ROUND_TICKS
        introTicks = INTRO_TICKS
        gameState = "intro"
        resetCoach()
        clearInputBuffer()
        clearEffects()
        resetHud()
        sfx(660, 150)
    }

    export function startBout(): void {
        setupRound(true)
    }

    // The round stops: show "K.O.!" or "TIME!" before the summary.
    function endRound(): void {
        boutStats.add(roundStats)
        if (player.hp > opponent.hp) roundsWon[0]++
        else if (opponent.hp > player.hp) roundsWon[1]++
        knockout = player.hp <= 0 || opponent.hp <= 0
        bellText = knockout ? "K.O.!" : "TIME!"
        bellTicks = BELL_TICKS
        gameState = "bell"
        sfx(knockout ? 196 : 988, 300)
    }

    function finishRound(): void {
        if (knockout || round >= ROUNDS) {
            if (knockout) {
                playerWon = opponent.hp <= 0
            } else {
                playerWon = roundsWon[0] > roundsWon[1] || (roundsWon[0] == roundsWon[1] && player.hp >= opponent.hp)
            }
            gameState = "over"
            sfx(playerWon ? 784 : 262, 400)
        } else {
            gameState = "between"
            sfx(523, 200)
        }
    }

    // A on the round summary or result screen.
    export function confirmScreen(): void {
        if (gameState == "over") {
            setupRound(true)
        } else if (gameState == "between") {
            round++
            setupRound(false)
        }
    }

    function tick(): void {
        if (gameState != "intro" && gameState != "fight" && gameState != "bell") return
        tickCoach()
        tickEffects()

        if (gameState == "intro") {
            introTicks--
            if (introTicks <= 0) gameState = "fight"
            return
        }
        if (gameState == "bell") {
            bellTicks--
            if (bellTicks <= 0) finishRound()
            return
        }

        // Hit-stop: freeze the fighters for a moment on big hits and perfect dodges.
        if (hitStop > 0) {
            hitStop--
            return
        }

        ticksLeft--
        updateFighter(player, opponent, playerInput())
        updateFighter(opponent, player, aiInput())
        if (player.stamina < 15 && !player.blocking) {
            coachTip("Stamina is low. Stop punching: block or step back.")
        }
        if (player.hp <= 0 || opponent.hp <= 0 || ticksLeft <= 0) endRound()
    }

    export function boot(): void {
        if (settings.exists("boxDifficulty")) difficulty = settings.readNumber("boxDifficulty")
        if (settings.exists("boxSound")) soundOn = settings.readNumber("boxSound") == 1

        backgroundImage = image.create(SCREEN_W, SCREEN_H)
        scene.setBackgroundImage(backgroundImage)
        registerControls()
        gameState = "menu"

        lastTick = control.millis()
        game.onUpdate(function () {
            const now = control.millis()
            accumulator += Math.min(100, now - lastTick)
            lastTick = now
            while (accumulator >= TICK_MS) {
                tick()
                accumulator -= TICK_MS
            }
            render()
        })
        render()
    }
}
