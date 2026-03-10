// Move suggestion engine for teaching

class SuggestionEngine {
    constructor() {
        this.aiPlayer = new AIPlayer('expert');
        this.analyzer = new PositionAnalyzer();
    }

    // Get top move suggestions with explanations
    getSuggestions(board, dice, player = WHITE) {
        const rankedMoves = this.aiPlayer.getRankedMoves(board, dice, player);

        if (rankedMoves.length === 0) {
            return [];
        }

        // Enhance suggestions with additional teaching context
        return rankedMoves.map((suggestion, index) => ({
            ...suggestion,
            rank: index + 1,
            isRecommended: index === 0,
            detailedExplanation: this.getDetailedExplanation(board, suggestion.moves, player, index === 0)
        }));
    }

    getDetailedExplanation(board, moves, player, isBest) {
        const explanations = [];

        // Apply moves to analyze result
        const testBoard = board.clone();
        for (const move of moves) {
            testBoard.moveChecker(move.from, move.to, player);
        }

        // Analyze the move sequence
        for (const move of moves) {
            if (move.isHit) {
                explanations.push(this.explainHit(board, move, player));
            } else if (move.isBearOff) {
                explanations.push(`Bearing off from ${move.from} is efficient.`);
            } else {
                explanations.push(this.explainMove(board, move, player));
            }
        }

        // Position improvement analysis
        const evalBefore = this.aiPlayer.evaluator.evaluate(board, player);
        const evalAfter = this.aiPlayer.evaluator.evaluate(testBoard, player);

        if (evalAfter > evalBefore + 10) {
            explanations.push('This significantly improves your position.');
        }

        // Strategic context
        const posTypeBefore = this.analyzer.getPositionType(board, player);
        const posTypeAfter = this.analyzer.getPositionType(testBoard, player);

        if (posTypeBefore !== posTypeAfter) {
            explanations.push(`This transitions from ${posTypeBefore} to ${posTypeAfter} game.`);
        }

        if (isBest) {
            return explanations.join(' ');
        }

        return explanations.slice(0, 2).join(' ');
    }

    explainHit(board, move, player) {
        const opponent = player === WHITE ? BLACK : WHITE;
        const opponentHome = player === WHITE ? [19, 24] : [1, 6];

        // Check where the hit occurred
        if (move.to >= opponentHome[0] && move.to <= opponentHome[1]) {
            return `Hitting in opponent's home board sends them back 25 pips.`;
        }

        // Count opponent's board strength
        const oppHomePoints = this.aiPlayer.evaluator.countHomePoints(board, opponent);
        if (oppHomePoints >= 4) {
            return `Hitting is risky with opponent's strong board, but may be necessary.`;
        }

        return `Hitting the blot on ${move.to} puts opponent on the bar.`;
    }

    explainMove(board, move, player) {
        const explanations = [];

        // Check if making a point
        const checkersOnDest = board.getCheckers(move.to, player);
        if (checkersOnDest === 1) {
            explanations.push(`Making the ${move.to}-point secures that position.`);
        }

        // Check if entering home board
        const homeRange = player === WHITE ? [1, 6] : [19, 24];
        const wasInHome = move.from >= homeRange[0] && move.from <= homeRange[1];
        const nowInHome = move.to >= homeRange[0] && move.to <= homeRange[1];

        if (!wasInHome && nowInHome) {
            explanations.push(`Bringing a checker into your home board.`);
        }

        // Check if escaping from opponent's home
        const oppHome = player === WHITE ? [19, 24] : [1, 6];
        const wasTrapped = move.from >= oppHome[0] && move.from <= oppHome[1];
        const escaped = move.to < oppHome[0] || move.to > oppHome[1];

        if (wasTrapped && escaped) {
            explanations.push(`Escaping from opponent's home board.`);
        }

        // Check if leaving a blot
        const checkersOnSrc = board.getCheckers(move.from, player);
        if (checkersOnSrc === 2) {
            explanations.push(`This leaves a blot on ${move.from}.`);
        }

        if (explanations.length === 0) {
            return `Moving from ${move.from} to ${move.to}.`;
        }

        return explanations[0];
    }

    // Compare player's move to best move
    evaluatePlayerMove(board, dice, playerMoves, player = WHITE) {
        const suggestions = this.getSuggestions(board, dice, player);

        if (suggestions.length === 0) {
            return { quality: 'ok', feedback: 'No moves available.' };
        }

        const playerMoveText = formatMoveSequence(playerMoves);
        const bestMoveText = suggestions[0].moveText;

        // Check if player made the best move
        if (this.movesEqual(playerMoves, suggestions[0].moves)) {
            return {
                quality: 'best',
                feedback: 'Excellent! You found the best move.',
                scoreDiff: 0
            };
        }

        // Find player's move in suggestions
        for (let i = 1; i < suggestions.length; i++) {
            if (this.movesEqual(playerMoves, suggestions[i].moves)) {
                return {
                    quality: 'good',
                    feedback: `Good move, but ${bestMoveText} was slightly better.`,
                    scoreDiff: suggestions[0].score - suggestions[i].score,
                    betterMove: suggestions[0]
                };
            }
        }

        // Player's move wasn't in top suggestions - evaluate it
        const playerScore = this.aiPlayer.evaluator.evaluateMoveSequence(board, playerMoves, player);
        const bestScore = suggestions[0].score;
        const diff = bestScore - playerScore;

        if (diff < 5) {
            return {
                quality: 'ok',
                feedback: 'Reasonable move, but consider the suggested alternatives.',
                scoreDiff: diff,
                betterMove: suggestions[0]
            };
        } else if (diff < 20) {
            return {
                quality: 'mistake',
                feedback: `This was a mistake. ${bestMoveText} was better because: ${suggestions[0].reason}`,
                scoreDiff: diff,
                betterMove: suggestions[0]
            };
        } else {
            return {
                quality: 'blunder',
                feedback: `Significant error! ${bestMoveText} was much better. ${suggestions[0].detailedExplanation}`,
                scoreDiff: diff,
                betterMove: suggestions[0]
            };
        }
    }

    movesEqual(moves1, moves2) {
        if (moves1.length !== moves2.length) return false;

        // Sort moves by from point for comparison
        const sorted1 = [...moves1].sort((a, b) => a.from - b.from);
        const sorted2 = [...moves2].sort((a, b) => a.from - b.from);

        for (let i = 0; i < sorted1.length; i++) {
            if (sorted1[i].from !== sorted2[i].from || sorted1[i].to !== sorted2[i].to) {
                return false;
            }
        }

        return true;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SuggestionEngine };
}
