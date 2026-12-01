// Controller buttons. Punch and dodge presses are buffered for a few ticks
// so a press during another action still counts once you are free.
namespace Boxing {
    const BUFFER_TICKS = 8
    let queuedPunch = 0
    let punchBufferTicks = 0
    let queuedDodge = false
    let dodgeBufferTicks = 0

    function queuePunch(p: number): void {
        queuedPunch = p
        punchBufferTicks = BUFFER_TICKS
    }

    function queueDodge(): void {
        queuedDodge = true
        dodgeBufferTicks = BUFFER_TICKS
    }

    export function clearQueuedPunch(): void {
        queuedPunch = NONE
    }

    export function clearQueuedDodge(): void {
        queuedDodge = false
    }

    export function clearInputBuffer(): void {
        queuedPunch = NONE
        punchBufferTicks = 0
        queuedDodge = false
        dodgeBufferTicks = 0
    }

    export function playerInput(): FighterInput {
        if (punchBufferTicks > 0) punchBufferTicks--
        else queuedPunch = NONE
        if (dodgeBufferTicks > 0) dodgeBufferTicks--
        else queuedDodge = false

        const i = new FighterInput()
        i.left = controller.left.isPressed()
        i.right = controller.right.isPressed()
        i.block = controller.down.isPressed()
        i.punch = queuedPunch
        i.dodge = queuedDodge
        return i
    }

    export function registerControls(): void {
        controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
            if (gameState == "fight") queuePunch(LIGHT)
            else if (gameState == "menu") menuSelect()
            else if (gameState == "howto") goToMenu()
            else if (gameState == "paused") pauseSelect()
            else if (gameState == "between" || gameState == "over") confirmScreen()
            else if (gameState == "quiz") quizAnswer()
            else if (gameState == "quizFeedback") quizNext()
            else if (gameState == "quizDone") startQuiz()
        })
        controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
            if (gameState == "fight") queuePunch(HEAVY)
            else if (gameState == "paused") resumeGame()
            else if (gameState == "howto" || gameState == "over" || gameState == "quiz" ||
                gameState == "quizFeedback" || gameState == "quizDone") goToMenu()
        })
        controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
            if (gameState == "fight") queueDodge()
            else if (gameState == "menu") menuMove(-1)
            else if (gameState == "paused") pauseMove(-1)
            else if (gameState == "quiz") quizMove(-1)
        })
        controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
            if (gameState == "menu") menuMove(1)
            else if (gameState == "paused") pauseMove(1)
            else if (gameState == "quiz") quizMove(1)
        })
        controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
            if (gameState == "menu") menuChange(-1)
        })
        controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
            if (gameState == "menu") menuChange(1)
        })
        controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
            if (gameState == "fight" || gameState == "intro") pauseGame()
            else if (gameState == "paused") resumeGame()
        })
    }
}
