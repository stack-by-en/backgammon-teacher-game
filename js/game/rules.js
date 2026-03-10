// Game rules and validation for backgammon

class Rules {
    // Validate if a move is legal
    static isValidMove(board, dice, from, to, player) {
        const generator = new MoveGenerator(board, dice);
        const moves = generator.generateMoves(player);
        return moves.some(m => m.from === from && m.to === to);
    }

    // Check if player must move from bar
    static mustMoveFromBar(board, player) {
        return board.getBar(player) > 0;
    }

    // Check if player can bear off
    static canBearOff(board, player) {
        return board.allCheckersInHome(player);
    }

    // Check if game is over
    static isGameOver(board) {
        return board.gameOver;
    }

    // Get winner
    static getWinner(board) {
        return board.winner;
    }

    // Check for gammon (loser hasn't borne off any checkers)
    static isGammon(board) {
        if (!board.gameOver) return false;
        const loser = board.winner === WHITE ? BLACK : WHITE;
        return board.getBorneOff(loser) === 0;
    }

    // Check for backgammon (gammon + loser has checker on bar or in winner's home)
    static isBackgammon(board) {
        if (!this.isGammon(board)) return false;
        const loser = board.winner === WHITE ? BLACK : WHITE;

        // Check bar
        if (board.getBar(loser) > 0) return true;

        // Check winner's home board
        if (board.winner === WHITE) {
            // Check if black has checkers in white's home (points 1-6)
            for (let i = 1; i <= 6; i++) {
                if (board.points[i] < 0) return true;
            }
        } else {
            // Check if white has checkers in black's home (points 19-24)
            for (let i = 19; i <= 24; i++) {
                if (board.points[i] > 0) return true;
            }
        }

        return false;
    }

    // Calculate multiplier for win (1 = normal, 2 = gammon, 3 = backgammon)
    static getWinMultiplier(board) {
        if (this.isBackgammon(board)) return 3;
        if (this.isGammon(board)) return 2;
        return 1;
    }

    // Check if turn is complete (all usable dice used)
    static isTurnComplete(board, dice, player) {
        if (dice.allUsed()) return true;

        const generator = new MoveGenerator(board, dice);
        return !generator.hasAnyMoves(player);
    }

    // Get the die value needed for a specific move
    static getDieForMove(board, from, to, player) {
        if (to === board.WHITE_OFF || to === board.BLACK_OFF) {
            // Bear off move
            if (player === WHITE) {
                return from; // White bears off towards 0
            } else {
                return 25 - from; // Black bears off towards 25
            }
        }

        // Normal move
        const diff = Math.abs(to - from);
        return diff;
    }

    // Validate a complete sequence of moves
    static validateMoveSequence(board, dice, moves, player) {
        const testBoard = board.clone();
        const testDice = dice.clone();

        for (const move of moves) {
            // Check if move is valid
            const generator = new MoveGenerator(testBoard, testDice);
            const validMoves = generator.generateMoves(player);
            const isValid = validMoves.some(m => m.from === move.from && m.to === move.to);

            if (!isValid) {
                return { valid: false, reason: `Invalid move: ${move.from} -> ${move.to}` };
            }

            // Apply move
            testBoard.moveChecker(move.from, move.to, player);
            testDice.useDie(move.die);
        }

        return { valid: true };
    }

    // Get explanation for why a move is invalid
    static explainInvalidMove(board, dice, from, to, player) {
        // Check if player has checkers on bar
        if (this.mustMoveFromBar(board, player)) {
            const bar = player === WHITE ? board.WHITE_BAR : board.BLACK_BAR;
            if (from !== bar) {
                return "You must move your checker from the bar first.";
            }
        }

        // Check if there's a checker to move
        if (from !== board.WHITE_BAR && from !== board.BLACK_BAR) {
            if (board.getCheckers(from, player) === 0) {
                return "You don't have a checker on that point.";
            }
        }

        // Check if destination is blocked
        if (to !== board.WHITE_OFF && to !== board.BLACK_OFF) {
            if (!board.isPointOpen(to, player)) {
                return "That point is blocked by your opponent.";
            }
        }

        // Check for valid die value
        const neededDie = Math.abs(to - from);
        if (!dice.hasValue(neededDie)) {
            return `You don't have a ${neededDie} available.`;
        }

        // Check bearing off rules
        if (to === board.WHITE_OFF || to === board.BLACK_OFF) {
            if (!this.canBearOff(board, player)) {
                return "You cannot bear off until all your checkers are in your home board.";
            }
        }

        return "Invalid move.";
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Rules };
}
