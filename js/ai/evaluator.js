// Position evaluation for backgammon AI

class PositionEvaluator {
    constructor() {
        // Weights for different factors (tuned for good play)
        this.weights = {
            pipCount: -0.1,           // Lower pip count is better
            pointsMade: 15,           // Points with 2+ checkers
            homePoints: 20,           // Points made in home board
            blots: -12,               // Exposed single checkers
            blotInHomeRisk: -20,      // Blots in opponent's home board
            barCheckers: -30,         // Checkers on the bar
            primeLength: 25,          // Consecutive blocked points
            anchorInOpponentHome: 15, // Point held in opponent's home board
            bearOffProgress: 10,      // Checkers borne off
            racing: 0.15              // Pip advantage in racing positions
        };
    }

    // Evaluate a position for a player (higher is better for that player)
    evaluate(board, player) {
        let score = 0;

        const opponent = player === WHITE ? BLACK : WHITE;

        // Pip count differential
        const pipDiff = board.getPipCount(opponent) - board.getPipCount(player);
        score += this.weights.pipCount * board.getPipCount(player);
        score += this.weights.racing * pipDiff;

        // Points made
        const pointsMade = this.countPointsMade(board, player);
        score += this.weights.pointsMade * pointsMade;

        // Home board points (more valuable)
        const homePoints = this.countHomePoints(board, player);
        score += this.weights.homePoints * homePoints;

        // Blots (exposed checkers)
        const blots = this.countBlots(board, player);
        score += this.weights.blots * blots;

        // Blots in opponent's home board (very risky)
        const riskyBlots = this.countBlotsInOpponentHome(board, player);
        score += this.weights.blotInHomeRisk * riskyBlots;

        // Checkers on bar
        const barCheckers = board.getBar(player);
        score += this.weights.barCheckers * barCheckers;

        // Prime length (consecutive blocked points)
        const primeLength = this.getLongestPrime(board, player);
        if (primeLength >= 4) {
            score += this.weights.primeLength * (primeLength - 3);
        }

        // Anchors in opponent's home
        const anchors = this.countAnchorsInOpponentHome(board, player);
        score += this.weights.anchorInOpponentHome * anchors;

        // Bear off progress
        const borneOff = board.getBorneOff(player);
        score += this.weights.bearOffProgress * borneOff;

        return score;
    }

    // Count points with 2+ checkers
    countPointsMade(board, player) {
        let count = 0;
        for (let i = 1; i <= 24; i++) {
            if (board.isPointMade(i, player)) count++;
        }
        return count;
    }

    // Count points made in home board
    countHomePoints(board, player) {
        let count = 0;
        const homeRange = player === WHITE ? [1, 6] : [19, 24];

        for (let i = homeRange[0]; i <= homeRange[1]; i++) {
            if (board.isPointMade(i, player)) count++;
        }
        return count;
    }

    // Count exposed blots
    countBlots(board, player) {
        let count = 0;
        for (let i = 1; i <= 24; i++) {
            if (board.isBlot(i, player)) count++;
        }
        return count;
    }

    // Count blots in opponent's home board
    countBlotsInOpponentHome(board, player) {
        let count = 0;
        const opponentHome = player === WHITE ? [19, 24] : [1, 6];

        for (let i = opponentHome[0]; i <= opponentHome[1]; i++) {
            if (board.isBlot(i, player)) count++;
        }
        return count;
    }

    // Get longest consecutive prime (blocked points)
    getLongestPrime(board, player) {
        let maxPrime = 0;
        let currentPrime = 0;

        for (let i = 1; i <= 24; i++) {
            if (board.isPointMade(i, player)) {
                currentPrime++;
                maxPrime = Math.max(maxPrime, currentPrime);
            } else {
                currentPrime = 0;
            }
        }

        return maxPrime;
    }

    // Count anchors (points made) in opponent's home board
    countAnchorsInOpponentHome(board, player) {
        let count = 0;
        const opponentHome = player === WHITE ? [19, 24] : [1, 6];

        for (let i = opponentHome[0]; i <= opponentHome[1]; i++) {
            if (board.isPointMade(i, player)) count++;
        }
        return count;
    }

    // Evaluate a move sequence
    evaluateMoveSequence(board, moves, player) {
        const testBoard = board.clone();

        for (const move of moves) {
            testBoard.moveChecker(move.from, move.to, player);
        }

        return this.evaluate(testBoard, player);
    }

    // Get evaluation breakdown for teaching purposes
    getEvaluationBreakdown(board, player) {
        const opponent = player === WHITE ? BLACK : WHITE;
        const breakdown = [];

        const pipCount = board.getPipCount(player);
        const oppPipCount = board.getPipCount(opponent);
        breakdown.push({
            factor: 'Pip Count',
            value: pipCount,
            assessment: pipCount < oppPipCount ? 'Ahead in race' : pipCount > oppPipCount ? 'Behind in race' : 'Even race'
        });

        const pointsMade = this.countPointsMade(board, player);
        breakdown.push({
            factor: 'Points Made',
            value: pointsMade,
            assessment: pointsMade >= 6 ? 'Good board control' : 'Need more points'
        });

        const homePoints = this.countHomePoints(board, player);
        breakdown.push({
            factor: 'Home Board',
            value: homePoints + '/6 points',
            assessment: homePoints >= 4 ? 'Strong home board' : 'Weak home board'
        });

        const blots = this.countBlots(board, player);
        breakdown.push({
            factor: 'Blots',
            value: blots,
            assessment: blots === 0 ? 'Safe' : blots <= 2 ? 'Some risk' : 'Too exposed'
        });

        const primeLength = this.getLongestPrime(board, player);
        if (primeLength >= 3) {
            breakdown.push({
                factor: 'Prime',
                value: primeLength + ' points',
                assessment: primeLength >= 5 ? 'Powerful prime!' : 'Building prime'
            });
        }

        return breakdown;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PositionEvaluator };
}
