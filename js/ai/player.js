// AI player for backgammon with adjustable difficulty

class AIPlayer {
    constructor(difficulty = 'advanced') {
        this.difficulty = difficulty;
        this.evaluator = new PositionEvaluator();

        // Difficulty settings
        this.settings = {
            beginner: {
                randomness: 0.5,      // High randomness
                blunderChance: 0.2,   // Sometimes make bad moves
                evalNoise: 50         // Add noise to evaluation
            },
            intermediate: {
                randomness: 0.2,
                blunderChance: 0.05,
                evalNoise: 20
            },
            advanced: {
                randomness: 0.05,
                blunderChance: 0,
                evalNoise: 5
            },
            expert: {
                randomness: 0,
                blunderChance: 0,
                evalNoise: 0
            }
        };
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
    }

    // Choose the best move sequence for the current position
    chooseMoves(board, dice) {
        const generator = new MoveGenerator(board, dice);
        const sequences = generator.generateAllTurnSequences(BLACK);

        if (sequences.length === 0) {
            return [];
        }

        const settings = this.settings[this.difficulty];

        // Evaluate all sequences
        const evaluatedSequences = sequences.map(seq => ({
            moves: seq,
            score: this.evaluateSequence(board, seq, settings)
        }));

        // Sort by score (highest first)
        evaluatedSequences.sort((a, b) => b.score - a.score);

        // Apply difficulty-based selection
        const selected = this.selectSequence(evaluatedSequences, settings);

        return selected.moves;
    }

    evaluateSequence(board, moves, settings) {
        let score = this.evaluator.evaluateMoveSequence(board, moves, BLACK);

        // Add noise based on difficulty
        if (settings.evalNoise > 0) {
            score += (Math.random() - 0.5) * settings.evalNoise * 2;
        }

        return score;
    }

    selectSequence(evaluatedSequences, settings) {
        // Check for blunder
        if (settings.blunderChance > 0 && Math.random() < settings.blunderChance) {
            // Pick a random worse move
            const worstIndex = Math.min(
                evaluatedSequences.length - 1,
                Math.floor(Math.random() * Math.max(3, evaluatedSequences.length))
            );
            return evaluatedSequences[worstIndex];
        }

        // Apply randomness - sometimes pick non-optimal move
        if (settings.randomness > 0 && Math.random() < settings.randomness) {
            // Pick from top 3
            const topN = Math.min(3, evaluatedSequences.length);
            const index = Math.floor(Math.random() * topN);
            return evaluatedSequences[index];
        }

        // Pick the best
        return evaluatedSequences[0];
    }

    // Get explanation for why AI chose its move
    explainMove(board, moves) {
        if (moves.length === 0) {
            return "No legal moves available.";
        }

        const reasons = [];

        // Analyze each move
        for (const move of moves) {
            if (move.isHit) {
                reasons.push(`Hit opponent's blot on point ${move.to}`);
            }
            if (move.isBearOff) {
                reasons.push(`Bear off checker from point ${move.from}`);
            }
        }

        // Analyze resulting position
        const testBoard = board.clone();
        for (const move of moves) {
            testBoard.moveChecker(move.from, move.to, BLACK);
        }

        const evalBefore = this.evaluator.evaluate(board, BLACK);
        const evalAfter = this.evaluator.evaluate(testBoard, BLACK);
        const improvement = evalAfter - evalBefore;

        if (improvement > 20) {
            reasons.push("Significantly improves position");
        } else if (improvement > 5) {
            reasons.push("Improves position");
        }

        // Check for strategic features
        const primeAfter = this.evaluator.getLongestPrime(testBoard, BLACK);
        const primeBefore = this.evaluator.getLongestPrime(board, BLACK);
        if (primeAfter > primeBefore) {
            reasons.push(`Extends prime to ${primeAfter} points`);
        }

        const homeAfter = this.evaluator.countHomePoints(testBoard, BLACK);
        const homeBefore = this.evaluator.countHomePoints(board, BLACK);
        if (homeAfter > homeBefore) {
            reasons.push("Strengthens home board");
        }

        if (reasons.length === 0) {
            reasons.push("Maintains solid position");
        }

        return reasons.join('. ') + '.';
    }

    // Get ranked list of moves for suggestions
    getRankedMoves(board, dice, player = WHITE) {
        const generator = new MoveGenerator(board, dice);
        const sequences = generator.generateAllTurnSequences(player);

        if (sequences.length === 0) {
            return [];
        }

        // Evaluate all sequences without noise
        const evaluatedSequences = sequences.map(seq => ({
            moves: seq,
            score: this.evaluator.evaluateMoveSequence(board, seq, player),
            moveText: formatMoveSequence(seq)
        }));

        // Sort by score
        evaluatedSequences.sort((a, b) => b.score - a.score);

        // Generate reasons for top moves
        return evaluatedSequences.slice(0, 3).map((seq, index) => ({
            ...seq,
            reason: this.generateMoveReason(board, seq.moves, player, index === 0)
        }));
    }

    generateMoveReason(board, moves, player, isBest) {
        const reasons = [];

        // Apply moves to see result
        const testBoard = board.clone();
        for (const move of moves) {
            testBoard.moveChecker(move.from, move.to, player);
        }

        // Count hits
        const hits = moves.filter(m => m.isHit).length;
        if (hits > 0) {
            reasons.push(hits === 1 ? 'Hits a blot' : `Hits ${hits} blots`);
        }

        // Count bear-offs
        const bearOffs = moves.filter(m => m.isBearOff).length;
        if (bearOffs > 0) {
            reasons.push(bearOffs === 1 ? 'Bears off a checker' : `Bears off ${bearOffs} checkers`);
        }

        // Check for making points
        const pointsBefore = this.evaluator.countPointsMade(board, player);
        const pointsAfter = this.evaluator.countPointsMade(testBoard, player);
        if (pointsAfter > pointsBefore) {
            const newPoints = pointsAfter - pointsBefore;
            reasons.push(newPoints === 1 ? 'Makes a new point' : `Makes ${newPoints} new points`);
        }

        // Check for prime building
        const primeBefore = this.evaluator.getLongestPrime(board, player);
        const primeAfter = this.evaluator.getLongestPrime(testBoard, player);
        if (primeAfter > primeBefore && primeAfter >= 4) {
            reasons.push(`Builds ${primeAfter}-point prime`);
        }

        // Check blot exposure
        const blotsBefore = this.evaluator.countBlots(board, player);
        const blotsAfter = this.evaluator.countBlots(testBoard, player);
        if (blotsAfter < blotsBefore) {
            reasons.push('Reduces exposure');
        } else if (blotsAfter > blotsBefore) {
            reasons.push('Creates some exposure');
        }

        // Pip comparison
        const pipImprove = board.getPipCount(player) - testBoard.getPipCount(player);
        if (reasons.length === 0) {
            reasons.push(`Advances ${pipImprove} pips`);
        }

        if (isBest && reasons.length > 0) {
            return reasons[0] + (reasons.length > 1 ? '; ' + reasons.slice(1).join(', ') : '');
        }

        return reasons.join('; ') || 'Solid move';
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AIPlayer };
}
