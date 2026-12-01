// Shared game state used across files.
namespace Boxing {
    // "menu", "howto", "intro", "fight", "bell", "paused", "between" (round summary) or "over"
    export let gameState = "menu"

    export let player: Fighter = null
    export let opponent: Fighter = null

    export let roundStats: Stats = null
    export let boutStats: Stats = null

    export let round = 1
    export let roundsWon = [0, 0]   // [player, AI]
    export let ticksLeft = 0
    export let introTicks = 0
    export let bellTicks = 0
    export let bellText = ""
    export let knockout = false
    export let playerWon = false

    // Options (saved with settings)
    export let difficulty = 1
    export let soundOn = true

    // Menu selections
    export let menuIndex = 0
    export let pauseIndex = 0

    export let backgroundImage: Image = null
}
