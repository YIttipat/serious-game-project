// The coach: short live tips during the fight and advice after each round.
namespace Boxing {
    export const COACH_IDLE = "Coach tips appear here during the fight."
    export let coachText = COACH_IDLE
    let tipTicks = 0

    // Shows a tip unless another tip is still on screen.
    export function coachTip(message: string): void {
        if (tipTicks <= 0) coachTipNow(message)
    }

    // Shows a tip straight away, replacing any tip on screen.
    export function coachTipNow(message: string): void {
        coachText = "Coach: " + message
        tipTicks = TIP_TICKS
    }

    export function tickCoach(): void {
        if (tipTicks > 0) tipTicks--
    }

    export function resetCoach(): void {
        tipTicks = 0
        coachText = COACH_IDLE
    }

    // Picks the single most important thing to work on.
    export function advice(s: Stats): string {
        if (s.tiredPunches >= 2) {
            return "Stamina: you threw " + s.tiredPunches + " punches while exhausted. Recover with Block or a step back before committing again."
        }
        if (s.hitsTaken > 2 && s.hitsTaken >= s.landed) {
            return "Defense: you were hit " + s.hitsTaken + " times. Block the red !, or dodge on the yellow !! for a free counter."
        }
        if (s.thrown > 3 && s.landed / s.thrown < 0.35) {
            return "Range: only " + s.accuracy() + "% of your punches landed. Use light punches to measure distance before going heavy."
        }
        if (s.perfectDodges > s.counters) {
            return "Great dodging! After a perfect dodge, step in and punch right away to land the counter."
        }
        return "Good balance of offense and defense. Next, mix light and heavy punches and move off the line."
    }

    export function statLines(s: Stats): string[] {
        return [
            "Punches thrown: " + s.thrown,
            "Landed: " + s.landed + " (" + s.accuracy() + "%)",
            "Your punches blocked: " + s.blocked,
            "Hit with guard down: " + s.hitsTaken,
            "Thrown while exhausted: " + s.tiredPunches,
            "Perfect dodges: " + s.perfectDodges,
            "Counters landed: " + s.counters
        ]
    }
}
