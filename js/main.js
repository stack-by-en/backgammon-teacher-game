// Main game controller for Backgammon Teacher

class BackgammonGame {
    constructor() {
        // Initialize game state
        this.board = new Board();
        this.dice = new Dice();

        // Initialize AI
        this.aiPlayer = new AIPlayer('advanced');

        // Initialize UI components
        this.canvas = document.getElementById('board');
        this.renderer = new BoardRenderer(this.canvas);
        this.inputHandler = new InputHandler(this, this.renderer);
        this.panelManager = new PanelManager(this);

        // Initialize teaching components
        this.analyzer = new PositionAnalyzer();
        this.suggestionEngine = new SuggestionEngine();
        this.puzzleManager = new PuzzleManager();

        // Game state
        this.moveHistory = [];
        this.currentTurnMoves = [];
        this.isPuzzleMode = false;
        this.showHints = true;

        // Bind event handlers
        this.setupEventListeners();

        // Initial render
        this.render();
        this.updatePanels();
    }

    setupEventListeners() {
        // New game button
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.newGame();
        });

        // Roll dice button
        document.getElementById('roll-btn').addEventListener('click', () => {
            this.rollDice();
        });

        // Hint button
        document.getElementById('hint-btn').addEventListener('click', () => {
            this.showHint();
        });

        // Puzzle button
        document.getElementById('puzzle-btn').addEventListener('click', () => {
            this.openPuzzles();
        });

        // Difficulty selector
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.aiPlayer.setDifficulty(e.target.value);
        });

        // Hints toggle
        document.getElementById('show-hints').addEventListener('change', (e) => {
            this.showHints = e.target.checked;
            this.updateSuggestions();
        });

        // Play again button
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.panelManager.hideGameOver();
            this.newGame();
        });

        // Puzzle modal close
        document.getElementById('puzzle-close').addEventListener('click', () => {
            this.panelManager.hidePuzzleModal();
        });

        // Click outside modal to close
        document.getElementById('puzzle-modal').addEventListener('click', (e) => {
            if (e.target.id === 'puzzle-modal') {
                this.panelManager.hidePuzzleModal();
            }
        });

        // Bear-off area click
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Check if clicked on bear-off area
            if (x > this.canvas.width - 50) {
                this.inputHandler.handleBearOffClick();
            }
        });
    }

    newGame() {
        this.board = new Board();
        this.dice = new Dice();
        this.moveHistory = [];
        this.currentTurnMoves = [];
        this.isPuzzleMode = false;

        this.renderer.clearHighlights();
        this.render();
        this.updatePanels();

        document.getElementById('roll-btn').disabled = false;
        this.showMessage('New game started. Roll the dice!');
    }

    rollDice() {
        if (this.board.currentPlayer !== WHITE) return;
        if (this.dice.rolled && !this.dice.allUsed()) return;

        // Animate and roll
        this.panelManager.animateDiceRoll(() => {
            this.dice.roll();
            this.panelManager.updateDice(this.dice);
            this.currentTurnMoves = [];

            // Check if any moves possible
            const generator = new MoveGenerator(this.board, this.dice);
            if (!generator.hasAnyMoves(WHITE)) {
                this.showMessage('No legal moves available!');
                setTimeout(() => this.endTurn(), 1500);
            } else {
                this.updateSuggestions();

                // Check if must enter from bar
                if (this.board.getBar(WHITE) > 0) {
                    this.showMessage('Enter from the bar');
                }
            }
        });
    }

    executeMove(from, to, die) {
        // Record the move
        const move = {
            from,
            to,
            die,
            isHit: this.board.isBlot(to, BLACK) && to !== this.board.WHITE_OFF,
            isBearOff: to === this.board.WHITE_OFF,
            player: WHITE
        };

        // Execute the move
        this.board.moveChecker(from, to, WHITE);
        this.dice.useDie(die);
        this.currentTurnMoves.push(move);

        // Update display
        this.panelManager.updateDice(this.dice);
        this.render();
        this.updatePanels();

        // Check for puzzle mode
        if (this.isPuzzleMode) {
            // Don't auto-end turn in puzzle mode
            if (this.dice.allUsed() || !new MoveGenerator(this.board, this.dice).hasAnyMoves(WHITE)) {
                this.checkPuzzleSolution();
            }
            return;
        }

        // Check if turn is complete
        if (this.dice.allUsed()) {
            this.showMessage('Turn complete');
            setTimeout(() => this.endTurn(), 500);
        } else {
            const generator = new MoveGenerator(this.board, this.dice);
            if (!generator.hasAnyMoves(WHITE)) {
                this.showMessage('No more legal moves');
                setTimeout(() => this.endTurn(), 1000);
            } else {
                this.updateSuggestions();
            }
        }
    }

    endTurn() {
        if (this.board.gameOver) {
            this.handleGameOver();
            return;
        }

        // Record turn in history
        if (this.currentTurnMoves.length > 0) {
            this.moveHistory.push({
                player: WHITE,
                moves: [...this.currentTurnMoves],
                dice: this.dice.getDisplayValues()
            });
        }

        // Switch to AI
        this.board.switchPlayer();
        this.dice.reset();
        this.currentTurnMoves = [];
        this.renderer.clearHighlights();

        this.panelManager.updateGameInfo(this.board);
        this.panelManager.updateDice(this.dice);

        // AI turn
        setTimeout(() => this.aiTurn(), 500);
    }

    aiTurn() {
        this.showMessage("AI is thinking...");

        // Roll dice for AI
        const roll = this.dice.roll();
        this.panelManager.updateDice(this.dice);

        setTimeout(() => {
            // Get AI's chosen moves
            const moves = this.aiPlayer.chooseMoves(this.board, this.dice);

            if (moves.length === 0) {
                this.showMessage('AI has no legal moves');
            } else {
                // Execute AI moves with animation
                this.executeAIMoves(moves, 0);
                return;
            }

            // End AI turn
            setTimeout(() => this.endAITurn(), 1000);
        }, 500);
    }

    executeAIMoves(moves, index) {
        if (index >= moves.length) {
            // All moves executed
            const explanation = this.aiPlayer.explainMove(this.board, moves);
            this.updateTeachingTips(`AI played: ${formatMoveSequence(moves)}. ${explanation}`);
            setTimeout(() => this.endAITurn(), 1000);
            return;
        }

        const move = moves[index];

        // Highlight the move
        this.renderer.setHighlightedMoves([move]);
        this.render();

        setTimeout(() => {
            // Execute the move
            this.board.moveChecker(move.from, move.to, BLACK);
            this.dice.useDie(move.die);
            this.panelManager.updateDice(this.dice);
            this.renderer.clearHighlights();
            this.render();

            // Next move
            setTimeout(() => this.executeAIMoves(moves, index + 1), 400);
        }, 400);
    }

    endAITurn() {
        if (this.board.gameOver) {
            this.handleGameOver();
            return;
        }

        // Switch back to player
        this.board.switchPlayer();
        this.dice.reset();
        this.currentTurnMoves = [];

        this.panelManager.updateGameInfo(this.board);
        this.panelManager.updateDice(this.dice);
        this.updatePanels();

        this.showMessage('Your turn - roll the dice');
    }

    handleGameOver() {
        const multiplier = Rules.getWinMultiplier(this.board);
        this.panelManager.showGameOver(this.board.winner, multiplier);
    }

    showHint() {
        if (!this.dice.rolled || this.board.currentPlayer !== WHITE) {
            this.showMessage('Roll the dice first');
            return;
        }

        const suggestions = this.suggestionEngine.getSuggestions(this.board, this.dice, WHITE);
        if (suggestions.length > 0) {
            // Highlight best move
            this.highlightSuggestion(0);
            this.showMessage(`Best move: ${suggestions[0].moveText}`);
        }
    }

    highlightSuggestion(index) {
        const suggestions = this.suggestionEngine.getSuggestions(this.board, this.dice, WHITE);
        if (index < suggestions.length) {
            this.renderer.setHighlightedMoves(suggestions[index].moves);
            this.render();
        }
    }

    openPuzzles() {
        const puzzles = this.puzzleManager.getPuzzles();
        this.panelManager.showPuzzleModal(puzzles);
    }

    loadPuzzle(index) {
        const puzzleData = this.puzzleManager.loadPuzzle(index);
        if (!puzzleData) return;

        this.isPuzzleMode = true;
        this.board = puzzleData.board;
        this.dice = new Dice();
        this.dice.setValues(puzzleData.dice);
        this.currentTurnMoves = [];

        this.panelManager.updateDice(this.dice);
        this.renderer.clearHighlights();
        this.render();
        this.updatePanels();

        document.getElementById('roll-btn').disabled = true;

        this.showMessage(`Puzzle: ${puzzleData.puzzle.name}`);
        this.updateTeachingTips([
            puzzleData.puzzle.description,
            `Dice: ${puzzleData.dice[0]}-${puzzleData.dice[1]}`,
            'Find the best move!'
        ]);
        this.updateSuggestions();
    }

    checkPuzzleSolution() {
        const result = this.puzzleManager.checkSolution(this.currentTurnMoves);

        if (result.correct) {
            this.panelManager.showPuzzleFeedback(true, result.explanation);
            this.showMessage('Correct!');
        } else {
            this.panelManager.showPuzzleFeedback(false, result.explanation);
            this.showMessage('Try again');

            // Reset puzzle for retry
            setTimeout(() => {
                const puzzleData = this.puzzleManager.loadPuzzle(this.puzzleManager.currentPuzzleIndex);
                if (puzzleData) {
                    this.board = puzzleData.board;
                    this.dice.setValues(puzzleData.dice);
                    this.currentTurnMoves = [];
                    this.render();
                }
            }, 2000);
        }
    }

    render() {
        this.renderer.render(this.board);
    }

    updatePanels() {
        this.panelManager.updateGameInfo(this.board);

        // Update position analysis
        const analysis = this.analyzer.analyzePosition(this.board, WHITE);
        this.panelManager.updatePositionAnalysis(analysis);
    }

    updateSuggestions() {
        if (!this.dice.rolled || this.dice.allUsed()) {
            this.panelManager.updateMoveSuggestions([], this.showHints);
            return;
        }

        const suggestions = this.suggestionEngine.getSuggestions(this.board, this.dice, WHITE);
        this.panelManager.updateMoveSuggestions(suggestions, this.showHints);
    }

    updateTeachingTips(tips) {
        this.panelManager.updateTeachingTips(tips);
    }

    showMessage(message, duration = 2000) {
        this.panelManager.showMessage(message, duration);
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new BackgammonGame();
});
