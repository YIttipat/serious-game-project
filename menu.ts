// Main menu and pause menu logic. Drawing is in screens.ts.
namespace Boxing {
    export const MENU_ITEMS = 5
    export const MENU_FIGHT = 0
    export const MENU_QUIZ = 1
    export const MENU_AI = 2
    export const MENU_SOUND = 3
    export const MENU_HOWTO = 4
    export const PAUSE_ITEMS = ["RESUME", "RESTART BOUT", "QUIT TO MENU"]
    let pausedFrom = "fight"

    export function menuLabel(n: number): string {
        if (n == MENU_FIGHT) return "FIGHT"
        if (n == MENU_QUIZ) return "BOXING QUIZ"
        if (n == MENU_AI) return "AI: " + DIFFICULTY_NAMES[difficulty]
        if (n == MENU_SOUND) return "SOUND: " + (soundOn ? "ON" : "OFF")
        return "HOW TO PLAY"
    }

    export function menuMove(step: number): void {
        menuIndex = (menuIndex + step + MENU_ITEMS) % MENU_ITEMS
        sfx(880, 20)
    }

    // LEFT/RIGHT on the difficulty or sound rows.
    export function menuChange(step: number): void {
        if (menuIndex == MENU_AI) {
            difficulty = (difficulty + step + 3) % 3
            settings.writeNumber("boxDifficulty", difficulty)
        } else if (menuIndex == MENU_SOUND) {
            soundOn = !soundOn
            settings.writeNumber("boxSound", soundOn ? 1 : 0)
        } else {
            return
        }
        sfx(660, 30)
    }

    export function menuSelect(): void {
        if (menuIndex == MENU_FIGHT) {
            startBout()
        } else if (menuIndex == MENU_QUIZ) {
            startQuiz()
        } else if (menuIndex == MENU_HOWTO) {
            gameState = "howto"
            sfx(660, 30)
        } else {
            menuChange(1)
        }
    }

    export function goToMenu(): void {
        gameState = "menu"
        clearEffects()
        clearInputBuffer()
    }

    export function pauseGame(): void {
        pausedFrom = gameState
        pauseIndex = 0
        gameState = "paused"
        sfx(440, 40)
    }

    export function resumeGame(): void {
        gameState = pausedFrom
        clearInputBuffer()
    }

    export function pauseMove(step: number): void {
        pauseIndex = (pauseIndex + step + PAUSE_ITEMS.length) % PAUSE_ITEMS.length
        sfx(880, 20)
    }

    export function pauseSelect(): void {
        if (pauseIndex == 0) resumeGame()
        else if (pauseIndex == 1) startBout()
        else goToMenu()
    }
}
