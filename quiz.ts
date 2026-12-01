// Boxing Quiz: multiple-choice questions about real boxing fundamentals and safety.
// Each quiz picks QUIZ_LENGTH random questions; answers are shuffled every time.
namespace Boxing {
    export class QuizQuestion {
        text: string
        options: string[]   // options[answer] is the right one
        answer: number
        explain: string

        constructor(text: string, right: string, wrong1: string, wrong2: string, explain: string) {
            this.text = text
            this.options = [right, wrong1, wrong2]
            this.answer = 0
            this.explain = explain
        }
    }

    const QUESTIONS: QuizQuestion[] = [
        new QuizQuestion("What is a jab?",
            "A quick straight punch with the lead hand", "A wide swinging punch to the body", "An uppercut thrown from the hips",
            "The jab uses your front hand. It is fast, measures distance and sets up your other punches."),
        new QuizQuestion("Where should your chin be when you hold your guard?",
            "Tucked down behind your gloves and shoulder", "Lifted up so you can see better", "Pushed forward toward the opponent",
            "A tucked chin is harder to hit cleanly. Clean shots to an exposed chin cause many knockdowns."),
        new QuizQuestion("Which hand throws a cross?",
            "Your rear (back) hand", "Your lead (front) hand", "Both hands at the same time",
            "The cross is a straight rear-hand punch. Its power comes from turning your hips and back foot."),
        new QuizQuestion("In an orthodox stance, which foot is in front?",
            "The left foot", "The right foot", "Neither: feet stay side by side",
            "Orthodox boxers lead with the left foot and hand. Southpaws lead with the right."),
        new QuizQuestion("What should your hand do right after you punch?",
            "Come straight back to your guard", "Stay out to block the next punch", "Drop down so your arm can rest",
            "Snapping the hand back protects your face and gets you ready to punch or defend again."),
        new QuizQuestion("What does slipping a punch mean?",
            "Moving your head just off the punch's line", "Falling down on purpose", "Grabbing your opponent's arm",
            "Slipping is a small head movement to the side. You stay in range and can counter right away."),
        new QuizQuestion("Why do boxers wrap their hands?",
            "To support the wrists and protect the knuckles", "To keep the hands warm", "To make their punches legal",
            "Wraps hold the small bones of the hand and wrist together, which lowers the risk of injury."),
        new QuizQuestion("What is a punch that lands below the belt?",
            "A foul: you can be warned or lose points", "A bonus score worth double", "A legal body shot",
            "Low blows are illegal. The referee can warn you, take points away or even disqualify you."),
        new QuizQuestion("How long is a standard professional boxing round?",
            "3 minutes", "1 minute", "5 minutes",
            "Pro rounds are 3 minutes with 1 minute of rest. Some amateur and youth bouts use shorter rounds."),
        new QuizQuestion("What is the main job of good footwork?",
            "Control distance and keep your balance", "Impress the judges with fancy steps", "Tire out the referee",
            "Good footwork keeps you balanced and lets you move in to attack and out of range to defend."),
        new QuizQuestion("You feel dizzy or get a headache after a hit. What should you do?",
            "Stop and tell your coach right away", "Keep going to toughen up", "Hide it so you can keep training",
            "These can be signs of a concussion. Stop, tell your coach and get checked by a doctor."),
        new QuizQuestion("How should you breathe when you punch?",
            "Breathe out sharply with each punch", "Hold your breath the whole round", "Breathe in hard as you punch",
            "A short exhale with each punch keeps your core tight and stops you running out of air."),
        new QuizQuestion("What is a counter punch?",
            "A punch thrown right after their attack misses", "The first punch of a round", "A punch thrown during a count",
            "Attackers are open for a moment after they punch. Countering makes them pay for that gap."),
        new QuizQuestion("What protects your teeth when you spar?",
            "A mouthguard", "Hand wraps", "A groin protector",
            "A mouthguard protects your teeth, lips and tongue. Always wear one when sparring."),
        new QuizQuestion("Why can a wide hook be risky for the puncher?",
            "It opens your guard and leaves your chin open", "It is against the rules", "It can only hit the body",
            "Keep hooks short and tight, and bring the hand back fast so your chin is not exposed."),
        new QuizQuestion("In the 10-point must system, the round winner usually gets...",
            "10 points, the loser 9 or fewer", "1 point, the loser 0", "100 points",
            "Judges give the round winner 10. The loser gets 9, or fewer after knockdowns or fouls.")
    ]

    export const QUIZ_LENGTH = 8
    export let quizIndex = 0
    export let quizScore = 0
    export let quizChoice = 0
    export let quizLastCorrect = false
    export let quizBest = -1
    let order: number[] = []
    let optionOrder: number[] = []   // display position -> index into options

    function shuffled(count: number): number[] {
        const list: number[] = []
        for (let n = 0; n < count; n++) list.push(n)
        for (let n = count - 1; n > 0; n--) {
            const j = Math.randomRange(0, n)
            const tmp = list[n]
            list[n] = list[j]
            list[j] = tmp
        }
        return list
    }

    function prepareQuestion(): void {
        optionOrder = shuffled(3)
        quizChoice = 0
    }

    export function startQuiz(): void {
        if (quizBest < 0) quizBest = settings.exists("boxQuizBest") ? settings.readNumber("boxQuizBest") : 0
        order = shuffled(QUESTIONS.length)
        quizIndex = 0
        quizScore = 0
        prepareQuestion()
        gameState = "quiz"
        sfx(660, 30)
    }

    export function currentQuestion(): QuizQuestion {
        return QUESTIONS[order[quizIndex]]
    }

    export function optionText(n: number): string {
        return currentQuestion().options[optionOrder[n]]
    }

    export function quizMove(step: number): void {
        quizChoice = (quizChoice + step + 3) % 3
        sfx(880, 20)
    }

    export function quizAnswer(): void {
        quizLastCorrect = optionOrder[quizChoice] == currentQuestion().answer
        if (quizLastCorrect) {
            quizScore++
            sfx(1047, 150)
        } else {
            sfx(196, 200)
        }
        gameState = "quizFeedback"
    }

    export function quizNext(): void {
        quizIndex++
        if (quizIndex >= QUIZ_LENGTH) {
            if (quizScore > quizBest) {
                quizBest = quizScore
                settings.writeNumber("boxQuizBest", quizBest)
            }
            gameState = "quizDone"
            sfx(784, 300)
        } else {
            prepareQuestion()
            gameState = "quiz"
        }
    }

    export function quizMessage(): string {
        if (quizScore == QUIZ_LENGTH) return "Perfect score! You know your fundamentals."
        if (quizScore >= 6) return "Strong work. Review the ones you missed and try again."
        if (quizScore >= 4) return "Good start. Ask your coach about the questions you missed."
        return "Keep learning: read each explanation and try again."
    }
}
