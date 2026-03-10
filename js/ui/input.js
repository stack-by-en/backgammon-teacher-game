// User input handling for backgammon

class InputHandler {
    constructor(game, renderer) {
        this.game = game;
        this.renderer = renderer;
        this.canvas = renderer.canvas;

        this.isDragging = false;
        this.dragStart = null;
        this.selectedChecker = null;

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.canvas.addEventListener('click', this.handleClick.bind(this));
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));

        // Touch support
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }

    handleClick(event) {
        if (this.game.board.currentPlayer !== WHITE) return; // Only handle human (white) clicks
        if (!this.game.dice.rolled) return; // Must roll first

        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const clicked = this.renderer.getPointFromCoords(x, y);
        if (!clicked) return;

        // Handle bar click
        if (clicked.type === 'bar' && clicked.player === WHITE) {
            if (this.game.board.getBar(WHITE) > 0) {
                this.selectChecker(this.game.board.WHITE_BAR);
            }
            return;
        }

        // Handle point click
        if (clicked.type === 'point') {
            const point = clicked.point;

            // If clicking on a valid move destination
            if (this.selectedChecker !== null) {
                const validMove = this.renderer.validMoves.find(m => m.to === point);
                if (validMove) {
                    this.makeMove(this.selectedChecker, point, validMove.die);
                    return;
                }
            }

            // If clicking on own checker, select it
            if (this.game.board.getCheckers(point, WHITE) > 0) {
                // Don't allow selecting if must move from bar
                if (this.game.board.getBar(WHITE) > 0) {
                    this.game.showMessage("You must enter from the bar first!");
                    return;
                }
                this.selectChecker(point);
            } else {
                this.deselectChecker();
            }
        }
    }

    handleMouseMove(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const hovered = this.renderer.getPointFromCoords(x, y);

        // Change cursor based on what's under it
        if (hovered) {
            if (hovered.type === 'point') {
                const hasOwnChecker = this.game.board.getCheckers(hovered.point, WHITE) > 0;
                const isValidDestination = this.renderer.validMoves.some(m => m.to === hovered.point);

                if (hasOwnChecker || isValidDestination) {
                    this.canvas.style.cursor = 'pointer';
                    return;
                }
            } else if (hovered.type === 'bar' && hovered.player === WHITE) {
                if (this.game.board.getBar(WHITE) > 0) {
                    this.canvas.style.cursor = 'pointer';
                    return;
                }
            }
        }

        this.canvas.style.cursor = 'default';
    }

    handleTouchStart(event) {
        event.preventDefault();
        const touch = event.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        // Treat touch as click
        const fakeEvent = { clientX: touch.clientX, clientY: touch.clientY };
        this.handleClick(fakeEvent);
    }

    handleTouchEnd(event) {
        event.preventDefault();
    }

    selectChecker(point) {
        this.selectedChecker = point;
        this.renderer.setSelectedPoint(point);

        // Get valid moves for this checker
        const generator = new MoveGenerator(this.game.board, this.game.dice);
        const validDests = generator.getValidDestinations(point, WHITE);
        this.renderer.setValidMoves(validDests);

        this.game.render();
    }

    deselectChecker() {
        this.selectedChecker = null;
        this.renderer.clearHighlights();
        this.game.render();
    }

    makeMove(from, to, die) {
        // Execute the move
        this.game.executeMove(from, to, die);
        this.deselectChecker();
    }

    // Handle clicking on bear-off area
    handleBearOffClick() {
        if (this.selectedChecker === null) return;

        const validMove = this.renderer.validMoves.find(m => m.isBearOff);
        if (validMove) {
            this.makeMove(this.selectedChecker, validMove.to, validMove.die);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { InputHandler };
}
