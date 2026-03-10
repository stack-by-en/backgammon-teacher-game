// Board state representation for backgammon
// Points are numbered 1-24 from white's perspective
// Point 1 is white's home board, Point 24 is black's home board
// White moves from 24 -> 1, Black moves from 1 -> 24

const WHITE = 'white';
const BLACK = 'black';

class Board {
    constructor() {
        this.reset();
    }

    reset() {
        // points[0] is unused (we use 1-24)
        // points[25] = white's bar, points[26] = black's bar
        // points[27] = white's bear-off, points[28] = black's bear-off
        // Positive numbers = white checkers, Negative = black checkers
        this.points = new Array(29).fill(0);

        // Standard starting position
        // White checkers (positive)
        this.points[1] = 2;    // 2 white on point 1
        this.points[12] = 5;   // 5 white on point 12
        this.points[17] = 3;   // 3 white on point 17
        this.points[19] = 5;   // 5 white on point 19

        // Black checkers (negative)
        this.points[24] = -2;  // 2 black on point 24
        this.points[13] = -5;  // 5 black on point 13
        this.points[8] = -3;   // 3 black on point 8
        this.points[6] = -5;   // 5 black on point 6

        // Bar indices
        this.WHITE_BAR = 25;
        this.BLACK_BAR = 26;

        // Bear-off indices
        this.WHITE_OFF = 27;
        this.BLACK_OFF = 28;

        this.currentPlayer = WHITE;
        this.gameOver = false;
        this.winner = null;
    }

    clone() {
        const newBoard = new Board();
        newBoard.points = [...this.points];
        newBoard.currentPlayer = this.currentPlayer;
        newBoard.gameOver = this.gameOver;
        newBoard.winner = this.winner;
        return newBoard;
    }

    // Get number of checkers for a player on a point (always positive)
    getCheckers(point, player) {
        if (player === WHITE) {
            return this.points[point] > 0 ? this.points[point] : 0;
        } else {
            return this.points[point] < 0 ? -this.points[point] : 0;
        }
    }

    // Get total checkers on bar for a player
    getBar(player) {
        const barIdx = player === WHITE ? this.WHITE_BAR : this.BLACK_BAR;
        return Math.abs(this.points[barIdx]);
    }

    // Get total checkers borne off for a player
    getBorneOff(player) {
        const offIdx = player === WHITE ? this.WHITE_OFF : this.BLACK_OFF;
        return Math.abs(this.points[offIdx]);
    }

    // Check if a point is owned by a player (2+ checkers)
    isPointMade(point, player) {
        if (player === WHITE) {
            return this.points[point] >= 2;
        } else {
            return this.points[point] <= -2;
        }
    }

    // Check if point has a blot (single checker)
    isBlot(point, player) {
        if (player === WHITE) {
            return this.points[point] === 1;
        } else {
            return this.points[point] === -1;
        }
    }

    // Check if point is open for landing (empty or has player's checkers or opponent blot)
    isPointOpen(point, player) {
        if (player === WHITE) {
            return this.points[point] >= -1; // Can land if >= -1 (empty, white owned, or black blot)
        } else {
            return this.points[point] <= 1;  // Can land if <= 1 (empty, black owned, or white blot)
        }
    }

    // Move a checker (assumes move is valid)
    moveChecker(from, to, player) {
        const direction = player === WHITE ? 1 : -1;

        // Remove from source
        if (from === this.WHITE_BAR || from === this.BLACK_BAR) {
            this.points[from] -= direction;
        } else {
            this.points[from] -= direction;
        }

        // Check for hit
        if (to !== this.WHITE_OFF && to !== this.BLACK_OFF) {
            const opponent = player === WHITE ? BLACK : WHITE;
            if (this.isBlot(to, opponent)) {
                // Hit! Move opponent to bar
                const opponentBar = opponent === WHITE ? this.WHITE_BAR : this.BLACK_BAR;
                this.points[to] = 0; // Remove opponent's blot
                this.points[opponentBar] += (opponent === WHITE ? 1 : -1);
            }
        }

        // Add to destination
        this.points[to] += direction;

        // Check for game over
        this.checkGameOver();
    }

    // Check if all checkers are in home board (for bearing off)
    allCheckersInHome(player) {
        if (this.getBar(player) > 0) return false;

        if (player === WHITE) {
            // White's home is points 1-6
            for (let i = 7; i <= 24; i++) {
                if (this.points[i] > 0) return false;
            }
        } else {
            // Black's home is points 19-24
            for (let i = 1; i <= 18; i++) {
                if (this.points[i] < 0) return false;
            }
        }
        return true;
    }

    // Get the furthest checker from bearing off
    getFurthestChecker(player) {
        if (player === WHITE) {
            for (let i = 6; i >= 1; i--) {
                if (this.points[i] > 0) return i;
            }
        } else {
            for (let i = 19; i <= 24; i++) {
                if (this.points[i] < 0) return i;
            }
        }
        return 0;
    }

    checkGameOver() {
        if (this.points[this.WHITE_OFF] === 15) {
            this.gameOver = true;
            this.winner = WHITE;
        } else if (this.points[this.BLACK_OFF] === -15) {
            this.gameOver = true;
            this.winner = BLACK;
        }
    }

    // Calculate pip count for a player
    getPipCount(player) {
        let count = 0;

        if (player === WHITE) {
            // White moves towards point 0 (bearing off)
            for (let i = 1; i <= 24; i++) {
                if (this.points[i] > 0) {
                    count += i * this.points[i];
                }
            }
            // Add bar checkers (count as 25 pips)
            count += this.getBar(WHITE) * 25;
        } else {
            // Black moves towards point 25 (bearing off)
            for (let i = 1; i <= 24; i++) {
                if (this.points[i] < 0) {
                    count += (25 - i) * (-this.points[i]);
                }
            }
            // Add bar checkers (count as 25 pips)
            count += this.getBar(BLACK) * 25;
        }

        return count;
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === WHITE ? BLACK : WHITE;
    }

    // Get the point index from the opposite player's perspective
    getOppositePoint(point) {
        return 25 - point;
    }

    // Serialize board state for comparison/hashing
    serialize() {
        return this.points.join(',') + '|' + this.currentPlayer;
    }

    // Load from serialized state
    static deserialize(str) {
        const [pointsStr, player] = str.split('|');
        const board = new Board();
        board.points = pointsStr.split(',').map(Number);
        board.currentPlayer = player;
        board.checkGameOver();
        return board;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Board, WHITE, BLACK };
}
