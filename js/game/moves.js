// Move generation for backgammon

class MoveGenerator {
    constructor(board, dice) {
        this.board = board;
        this.dice = dice;
    }

    // Generate all legal moves for the current player with the remaining dice
    generateMoves(player = null) {
        player = player || this.board.currentPlayer;
        const remainingDice = this.dice.getRemaining();

        if (remainingDice.length === 0) return [];

        const moves = [];

        // Check if player has checkers on the bar
        const bar = player === WHITE ? this.board.WHITE_BAR : this.board.BLACK_BAR;
        const hasCheckersOnBar = this.board.getBar(player) > 0;

        if (hasCheckersOnBar) {
            // Must move from bar first
            moves.push(...this.getMovesFromBar(player, remainingDice));
        } else {
            // Can move any checker
            moves.push(...this.getMovesFromBoard(player, remainingDice));
        }

        return moves;
    }

    // Get moves entering from the bar
    getMovesFromBar(player, remainingDice) {
        const moves = [];
        const bar = player === WHITE ? this.board.WHITE_BAR : this.board.BLACK_BAR;
        const uniqueDice = [...new Set(remainingDice)];

        for (const die of uniqueDice) {
            // White enters on points 24-19 (25-die), Black enters on points 1-6 (die)
            const entryPoint = player === WHITE ? (25 - die) : die;

            if (this.board.isPointOpen(entryPoint, player)) {
                const isHit = this.isHit(entryPoint, player);
                moves.push({
                    from: bar,
                    to: entryPoint,
                    die: die,
                    isHit: isHit,
                    isBearOff: false,
                    player: player
                });
            }
        }

        return moves;
    }

    // Get moves from board positions
    getMovesFromBoard(player, remainingDice) {
        const moves = [];
        const uniqueDice = [...new Set(remainingDice)];
        const canBearOff = this.board.allCheckersInHome(player);

        // Check each point for player's checkers
        for (let point = 1; point <= 24; point++) {
            if (this.board.getCheckers(point, player) === 0) continue;

            for (const die of uniqueDice) {
                const move = this.getMoveForDie(point, die, player, canBearOff);
                if (move) moves.push(move);
            }
        }

        return moves;
    }

    // Get move for a specific point and die value
    getMoveForDie(from, die, player, canBearOff) {
        // Calculate destination
        const to = player === WHITE ? from - die : from + die;

        // Check for bearing off
        if (player === WHITE && to <= 0) {
            if (!canBearOff) return null;
            return this.getBearOffMove(from, die, player);
        }

        if (player === BLACK && to >= 25) {
            if (!canBearOff) return null;
            return this.getBearOffMove(from, die, player);
        }

        // Normal move - check if destination is open
        if (!this.board.isPointOpen(to, player)) return null;

        return {
            from: from,
            to: to,
            die: die,
            isHit: this.isHit(to, player),
            isBearOff: false,
            player: player
        };
    }

    // Get bearing off move
    getBearOffMove(from, die, player) {
        const off = player === WHITE ? this.board.WHITE_OFF : this.board.BLACK_OFF;

        // Exact bear off
        if (player === WHITE && from === die) {
            return { from, to: off, die, isHit: false, isBearOff: true, player };
        }
        if (player === BLACK && (25 - from) === die) {
            return { from, to: off, die, isHit: false, isBearOff: true, player };
        }

        // Can bear off with higher die if no checkers on higher points
        const furthest = this.board.getFurthestChecker(player);
        if (from === furthest) {
            const distanceToOff = player === WHITE ? from : (25 - from);
            if (die > distanceToOff) {
                return { from, to: off, die, isHit: false, isBearOff: true, player };
            }
        }

        return null;
    }

    // Check if move would hit an opponent's blot
    isHit(point, player) {
        const opponent = player === WHITE ? BLACK : WHITE;
        return this.board.isBlot(point, opponent);
    }

    // Generate all possible complete turn sequences (using all dice that can be used)
    generateAllTurnSequences(player = null) {
        player = player || this.board.currentPlayer;
        const sequences = [];

        this.generateSequencesRecursive(
            this.board.clone(),
            this.dice.clone(),
            [],
            player,
            sequences
        );

        // Filter to keep only maximal sequences (use most dice possible)
        const maxLength = Math.max(...sequences.map(s => s.length), 0);
        return sequences.filter(s => s.length === maxLength);
    }

    generateSequencesRecursive(board, dice, currentSequence, player, allSequences) {
        const generator = new MoveGenerator(board, dice);
        const moves = generator.generateMoves(player);

        if (moves.length === 0) {
            // No more moves possible
            if (currentSequence.length > 0) {
                allSequences.push([...currentSequence]);
            }
            return;
        }

        // Try each possible move
        for (const move of moves) {
            const newBoard = board.clone();
            const newDice = dice.clone();

            // Apply the move
            newBoard.moveChecker(move.from, move.to, player);
            newDice.useDie(move.die);

            // Recurse
            this.generateSequencesRecursive(
                newBoard,
                newDice,
                [...currentSequence, move],
                player,
                allSequences
            );
        }

        // Also consider stopping here (if some moves were made)
        // But only if we've used at least one die
        if (currentSequence.length > 0 && dice.getRemaining().length < this.dice.values.length) {
            // Check if we could have used more dice - if not, this is a valid stopping point
            // (handled by maxLength filter above)
        }
    }

    // Check if any moves are possible
    hasAnyMoves(player = null) {
        return this.generateMoves(player).length > 0;
    }

    // Get valid destinations for a specific point
    getValidDestinations(from, player = null) {
        player = player || this.board.currentPlayer;
        const moves = this.generateMoves(player);
        return moves.filter(m => m.from === from).map(m => ({
            to: m.to,
            die: m.die,
            isHit: m.isHit,
            isBearOff: m.isBearOff
        }));
    }
}

// Format a move for display
function formatMove(move) {
    const fromStr = move.from === 25 || move.from === 26 ? 'bar' : move.from;
    const toStr = move.to === 27 || move.to === 28 ? 'off' : move.to;
    let str = `${fromStr}/${toStr}`;
    if (move.isHit) str += '*';
    return str;
}

// Format a sequence of moves for display
function formatMoveSequence(moves) {
    return moves.map(formatMove).join(' ');
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MoveGenerator, formatMove, formatMoveSequence };
}
