// Puzzle mode for backgammon teaching

class PuzzleManager {
    constructor() {
        this.puzzles = [];
        this.currentPuzzle = null;
        this.currentPuzzleIndex = -1;
        this.suggestionEngine = new SuggestionEngine();

        this.loadPuzzles();
    }

    loadPuzzles() {
        // Built-in puzzles with various teaching scenarios
        this.puzzles = [
            // Easy puzzles - basic concepts
            {
                name: "Making a Point",
                description: "Use your dice to make an important point",
                difficulty: "Easy",
                dice: [3, 1],
                position: this.createPosition({
                    white: { 6: 5, 8: 3, 13: 5, 24: 2 },
                    black: { 1: 2, 12: 5, 17: 3, 19: 5 }
                }),
                hint: "The 5-point is the most important point in your home board",
                bestMove: "8/5 6/5",
                explanation: "Making your 5-point (the golden point) is almost always the best play. It strengthens your home board significantly."
            },
            {
                name: "Safe vs Risky",
                description: "Choose between a safe play and hitting",
                difficulty: "Easy",
                dice: [6, 4],
                position: this.createPosition({
                    white: { 6: 4, 8: 3, 13: 5, 24: 3 },
                    black: { 1: 2, 11: 1, 12: 4, 17: 3, 19: 5 }
                }),
                hint: "Consider hitting the blot",
                bestMove: "24/14*",
                explanation: "Hitting is correct here. You send the opponent back while making progress. The risk of leaving a blot is acceptable."
            },
            {
                name: "Entering from Bar",
                description: "You have a checker on the bar",
                difficulty: "Easy",
                dice: [4, 2],
                position: this.createPosition({
                    white: { 6: 4, 8: 3, 13: 4, 24: 2, bar: 2 },
                    black: { 1: 2, 12: 5, 17: 3, 19: 5 }
                }),
                hint: "Enter from the bar first, then use the other die",
                bestMove: "bar/21 13/11",
                explanation: "When you have checkers on the bar, you must enter them first before making any other moves."
            },

            // Medium puzzles - strategic thinking
            {
                name: "Building a Prime",
                description: "Continue building your prime",
                difficulty: "Medium",
                dice: [5, 3],
                position: this.createPosition({
                    white: { 4: 2, 5: 2, 6: 3, 7: 2, 8: 2, 13: 2, 24: 2 },
                    black: { 1: 2, 2: 1, 12: 5, 17: 3, 19: 4 }
                }),
                hint: "A 6-prime is almost unpassable",
                bestMove: "13/8 13/10",
                explanation: "Extending your prime to 6 points traps the opponent's back checkers almost indefinitely."
            },
            {
                name: "The Holding Game",
                description: "Maintain your anchor while advancing",
                difficulty: "Medium",
                dice: [6, 5],
                position: this.createPosition({
                    white: { 6: 3, 8: 3, 13: 4, 20: 2, 24: 3 },
                    black: { 1: 2, 6: 3, 12: 5, 17: 2, 19: 3 }
                }),
                hint: "Don't break your anchor prematurely",
                bestMove: "13/7 13/8",
                explanation: "Keep the 20-point anchor while building your board. Breaking it would give opponent an easy escape."
            },
            {
                name: "Duplication",
                description: "Use duplication to minimize opponent's hits",
                difficulty: "Medium",
                dice: [4, 1],
                position: this.createPosition({
                    white: { 5: 3, 6: 2, 8: 3, 11: 1, 13: 4, 24: 2 },
                    black: { 1: 2, 7: 1, 12: 5, 17: 3, 19: 4 }
                }),
                hint: "Position your blots so opponent needs the same number to hit both",
                bestMove: "11/7 8/7",
                explanation: "Making the 7-point uses duplication - opponent now needs a 6 to hit either blot, reducing their chances."
            },

            // Hard puzzles - advanced concepts
            {
                name: "Backgame Setup",
                description: "You're behind - set up a backgame",
                difficulty: "Hard",
                dice: [6, 2],
                position: this.createPosition({
                    white: { 1: 2, 3: 2, 6: 3, 8: 2, 21: 3, 23: 3 },
                    black: { 6: 5, 8: 3, 12: 5, 19: 2 }
                }),
                hint: "Hold two anchors deep in opponent's home",
                bestMove: "8/2 6/4",
                explanation: "When significantly behind, playing a backgame with anchors on the 1 and 3 points gives you the best winning chances."
            },
            {
                name: "The Blitz",
                description: "Attack aggressively!",
                difficulty: "Hard",
                dice: [5, 5],
                position: this.createPosition({
                    white: { 4: 3, 5: 2, 6: 3, 8: 2, 13: 3, bar: 2 },
                    black: { 1: 2, 3: 1, 12: 5, 17: 3, 19: 2, 21: 2 }
                }),
                hint: "Keep attacking while opponent is on the bar",
                bestMove: "13/3* 8/3",
                explanation: "Hitting again while making an inner board point maximizes your blitz attack."
            },
            {
                name: "Bearing Off Decision",
                description: "Bear off or play safe?",
                difficulty: "Hard",
                dice: [6, 1],
                position: this.createPosition({
                    white: { 1: 3, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, off: 2 },
                    black: { 1: 2, 19: 4, 21: 3, 22: 2, 23: 2, 24: 2 }
                }),
                hint: "Consider the racing situation",
                bestMove: "6/off 2/1",
                explanation: "Bear off the checker on 6. With the race close, bearing off is more valuable than rearranging."
            },
            {
                name: "Gammon Save",
                description: "Try to avoid being gammoned",
                difficulty: "Hard",
                dice: [6, 4],
                position: this.createPosition({
                    white: { 19: 3, 21: 4, 22: 3, 23: 3, 24: 2 },
                    black: { 1: 3, 2: 3, 3: 3, 4: 3, off: 3 }
                }),
                hint: "Getting one checker off saves the gammon",
                bestMove: "24/14",
                explanation: "The priority is avoiding the gammon. Running with 24/14 gives the best chance to bear off at least one checker."
            }
        ];
    }

    createPosition(setup) {
        // Create a board position from a simple setup object
        const points = new Array(29).fill(0);

        // Set up white checkers
        if (setup.white) {
            for (const [point, count] of Object.entries(setup.white)) {
                if (point === 'bar') {
                    points[25] = count;
                } else if (point === 'off') {
                    points[27] = count;
                } else {
                    points[parseInt(point)] = count;
                }
            }
        }

        // Set up black checkers (negative values)
        if (setup.black) {
            for (const [point, count] of Object.entries(setup.black)) {
                if (point === 'bar') {
                    points[26] = -count;
                } else if (point === 'off') {
                    points[28] = -count;
                } else {
                    points[parseInt(point)] = -count;
                }
            }
        }

        return points;
    }

    getPuzzles() {
        return this.puzzles.map((p, i) => ({
            index: i,
            name: p.name,
            description: p.description,
            difficulty: p.difficulty
        }));
    }

    loadPuzzle(index) {
        if (index < 0 || index >= this.puzzles.length) {
            return null;
        }

        this.currentPuzzleIndex = index;
        this.currentPuzzle = this.puzzles[index];

        return {
            puzzle: this.currentPuzzle,
            board: this.createBoardFromPuzzle(this.currentPuzzle),
            dice: this.currentPuzzle.dice
        };
    }

    createBoardFromPuzzle(puzzle) {
        const board = new Board();
        board.points = [...puzzle.position];
        board.currentPlayer = WHITE;
        return board;
    }

    checkSolution(playerMoves) {
        if (!this.currentPuzzle) {
            return { correct: false, explanation: "No puzzle loaded" };
        }

        // Get the best moves for comparison
        const board = this.createBoardFromPuzzle(this.currentPuzzle);
        const dice = new Dice();
        dice.setValues(this.currentPuzzle.dice);

        const suggestions = this.suggestionEngine.getSuggestions(board, dice, WHITE);

        if (suggestions.length === 0) {
            return { correct: false, explanation: "Error analyzing puzzle" };
        }

        // Check if player's move matches the best move
        const playerMoveText = formatMoveSequence(playerMoves);
        const bestMove = suggestions[0];

        if (this.suggestionEngine.movesEqual(playerMoves, bestMove.moves)) {
            return {
                correct: true,
                explanation: this.currentPuzzle.explanation
            };
        }

        // Check if it's a good alternative
        for (let i = 1; i < suggestions.length; i++) {
            if (this.suggestionEngine.movesEqual(playerMoves, suggestions[i].moves)) {
                const scoreDiff = bestMove.score - suggestions[i].score;
                if (scoreDiff < 3) {
                    return {
                        correct: true,
                        explanation: `Good move! The book answer was ${this.currentPuzzle.bestMove}, but your move is nearly as good.`
                    };
                }
            }
        }

        return {
            correct: false,
            explanation: `The best move was ${this.currentPuzzle.bestMove}. ${this.currentPuzzle.explanation}`,
            hint: this.currentPuzzle.hint
        };
    }

    getHint() {
        if (!this.currentPuzzle) return null;
        return this.currentPuzzle.hint;
    }

    nextPuzzle() {
        const nextIndex = this.currentPuzzleIndex + 1;
        if (nextIndex < this.puzzles.length) {
            return this.loadPuzzle(nextIndex);
        }
        return null;
    }

    getPuzzlesByDifficulty(difficulty) {
        return this.puzzles
            .map((p, i) => ({ ...p, index: i }))
            .filter(p => p.difficulty === difficulty);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PuzzleManager };
}
