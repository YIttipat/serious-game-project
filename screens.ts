// Main menu, how-to-play, pause, quiz, round summary and result screens, plus the render dispatcher.
namespace Boxing {
    let menuLeft: Fighter = null
    let menuRight: Fighter = null

    function pageHeader(title: string, color: number): void {
        backgroundImage.fill(C_BG)
        backgroundImage.fillRect(0, 0, SCREEN_W, 14, C_DARK)
        backgroundImage.fillRect(0, 14, SCREEN_W, 1, color)
        printShadow(title, 3, color, C_BG, image.font8)
    }

    function drawMenuItem(label: string, y: number, selected: boolean, changeable: boolean): void {
        if (selected) {
            backgroundImage.fillRect(37, y - 2, 86, 9, C_ACCENT)
            printCentered(changeable ? "< " + label + " >" : label, y, C_TEXT, image.font5)
        } else {
            printCentered(label, y, C_MUTED, image.font5)
        }
    }

    function drawMenu(): void {
        if (!menuLeft) {
            menuLeft = new Fighter(220, 1, false)
            menuRight = new Fighter(580, -1, true)
        }
        setCamera(400, 0.3)
        drawScene(menuLeft, menuRight)
        printShadow("TRAINING", 3, C_PROMPT, C_ACCENT, image.font12)
        printShadow("BOUT", 17, C_PROMPT, C_ACCENT, image.font12)
        backgroundImage.fillRect(0, 30, SCREEN_W, 9, C_BG)
        printShadow("A BOXING COACH SIM", 32, C_INFO, C_BG, image.font5)

        panel(36, 52, 88, 50)
        for (let n = 0; n < MENU_ITEMS; n++) {
            drawMenuItem(menuLabel(n), 57 + n * 9, n == menuIndex, n == MENU_AI || n == MENU_SOUND)
        }
        printShadow("UP/DOWN: CHOOSE  A: OK", 105, C_TEXT, C_BG, image.font5)
        printShadow("A SIM, NOT A REAL COACH", 113, C_MUTED, C_BG, image.font5)
    }

    function drawHowTo(): void {
        pageHeader("HOW TO PLAY", C_PROMPT)
        let y = printParagraph("3 rounds of 40 seconds. The coach watches your stamina, guard and range.", 18, C_TEXT)
        y = printParagraph("A heavy punch shows a red ! first. Dodge when it turns to a yellow !! for a PERFECT dodge and a counter.", y, C_PROMPT)
        const keys = ["LEFT/RIGHT", "A", "B", "DOWN (HOLD)", "UP", "MENU"]
        const actions = ["MOVE", "LIGHT PUNCH", "HEAVY PUNCH", "BLOCK", "DODGE BACK", "PAUSE"]
        for (let n = 0; n < keys.length; n++) {
            backgroundImage.print(keys[n], 4, y, C_INFO, image.font5)
            backgroundImage.print(actions[n], 76, y, C_TEXT, image.font5)
            y += LINE_H
        }
        printCentered("B: BACK", 112, C_PROMPT, image.font5)
    }

    function drawPause(): void {
        drawFight()
        dimScreen()
        panel(36, 34, 88, 54)
        printShadow("PAUSED", 38, C_PROMPT, C_DARK, image.font8)
        for (let n = 0; n < PAUSE_ITEMS.length; n++) {
            drawMenuItem(PAUSE_ITEMS[n], 53 + n * 9, n == pauseIndex, false)
        }
        printCentered("B: RESUME", 81, C_MUTED, image.font5)
    }

    function drawBetween(): void {
        pageHeader("ROUND " + round + " DONE", C_PROMPT)
        printCentered("ROUNDS  YOU " + roundsWon[0] + " - " + roundsWon[1] + " AI", 18, C_MUTED, image.font5)
        const y = printLines(statLines(roundStats), 26, C_TEXT) + 3
        printParagraph("Coach: " + advice(roundStats), y, C_INFO)
        printCentered("A: START ROUND " + (round + 1), 112, C_PROMPT, image.font5)
    }

    function drawOver(): void {
        pageHeader((playerWon ? "YOU WIN" : "YOU LOSE") + (knockout ? " BY KO" : " ON POINTS"), playerWon ? C_PROMPT : C_ACCENT)
        let y = printParagraph("Learning matters more than the result. Bout totals:", 18, C_TEXT)
        y = printLines(statLines(boutStats), y, C_TEXT) + 3
        printParagraph("Coach: " + advice(boutStats), y, C_INFO)
        printCentered("A: FIGHT AGAIN  B: MENU", 112, C_PROMPT, image.font5)
    }

    // ---------- quiz ----------

    function quizHeader(title: string, color: number): void {
        pageHeader(title, color)
        backgroundImage.print((quizIndex + 1) + "/" + QUIZ_LENGTH, 2, 5, C_MUTED, image.font5)
        const score = "" + quizScore
        backgroundImage.print(score, SCREEN_W - 2 - score.length * 6, 5, C_PROMPT, image.font5)
    }

    function drawQuiz(): void {
        quizHeader("BOXING QUIZ", C_INFO)
        let y = printLines(wrap(currentQuestion().text, MAX_CHARS), 19, C_TEXT) + 4
        for (let n = 0; n < 3; n++) {
            const lines = wrap(optionText(n), 24)
            const h = lines.length * LINE_H + 2
            const selected = n == quizChoice
            if (selected) {
                backgroundImage.fillRect(1, y - 2, SCREEN_W - 2, h, C_ACCENT)
                backgroundImage.print(">", 2, y, C_PROMPT, image.font5)
            } else {
                backgroundImage.drawRect(1, y - 2, SCREEN_W - 2, h, C_DARK)
            }
            for (let m = 0; m < lines.length; m++) {
                backgroundImage.print(lines[m], 9, y + m * LINE_H, selected ? C_TEXT : C_MUTED, image.font5)
            }
            y += h + 3
        }
        printCentered("UP/DOWN: CHOOSE  A: ANSWER", 113, C_PROMPT, image.font5)
    }

    function drawQuizFeedback(): void {
        const q = currentQuestion()
        quizHeader(quizLastCorrect ? "CORRECT!" : "NOT QUITE", quizLastCorrect ? 7 : C_ACCENT)
        let y = printLines(wrap(q.text, MAX_CHARS), 19, C_MUTED) + 3
        y = printParagraph("Answer: " + q.options[q.answer], y, C_PROMPT)
        printParagraph(q.explain, y, C_TEXT)
        printCentered(quizIndex + 1 >= QUIZ_LENGTH ? "A: SEE RESULTS" : "A: NEXT QUESTION", 113, C_PROMPT, image.font5)
    }

    function drawQuizDone(): void {
        pageHeader("QUIZ COMPLETE", C_INFO)
        printShadow(quizScore + "/" + QUIZ_LENGTH, 24, C_PROMPT, C_ACCENT, image.font12)
        printCentered("BEST: " + quizBest + "/" + QUIZ_LENGTH, 42, C_MUTED, image.font5)
        const y = printParagraph(quizMessage(), 54, C_TEXT)
        printParagraph("Real skill comes from training with a qualified coach.", y + 2, C_MUTED)
        printCentered("A: TRY AGAIN  B: MENU", 113, C_PROMPT, image.font5)
    }

    export function render(): void {
        if (!backgroundImage) return
        if (gameState == "menu") {
            drawMenu()
        } else if (gameState == "howto") {
            drawHowTo()
        } else if (gameState == "quiz") {
            drawQuiz()
        } else if (gameState == "quizFeedback") {
            drawQuizFeedback()
        } else if (gameState == "quizDone") {
            drawQuizDone()
        } else if (gameState == "between") {
            drawBetween()
        } else if (gameState == "over") {
            drawOver()
        } else if (gameState == "paused") {
            drawPause()
        } else {
            updateFightCamera()
            drawFight()
            if (gameState == "intro") {
                if (introTicks > 40) drawBanner("ROUND " + round, C_TEXT)
                else drawBanner("FIGHT!", C_PROMPT)
            } else if (gameState == "bell") {
                drawBanner(bellText, knockout ? C_ACCENT : C_TEXT)
            }
        }
    }
}
