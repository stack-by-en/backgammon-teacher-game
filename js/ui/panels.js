// UI panel management for backgammon teacher

class PanelManager {
    constructor(game) {
        this.game = game;

        // Get DOM elements
        this.die1 = document.getElementById('die1');
        this.die2 = document.getElementById('die2');
        this.whitePip = document.getElementById('white-pip');
        this.blackPip = document.getElementById('black-pip');
        this.currentTurn = document.getElementById('current-turn');
        this.positionType = document.getElementById('position-type');
        this.analysisDetails = document.getElementById('analysis-details');
        this.moveSuggestions = document.getElementById('move-suggestions');
        this.teachingTips = document.getElementById('teaching-tips');
        this.gameMessage = document.getElementById('game-message');
    }

    updateDice(dice) {
        const [val1, val2] = dice.getDisplayValues();
        const [used1, used2] = dice.getDisplayUsed();

        this.die1.textContent = val1 !== null ? val1 : '-';
        this.die2.textContent = val2 !== null ? val2 : '-';

        this.die1.classList.toggle('used', used1);
        this.die2.classList.toggle('used', used2);
    }

    animateDiceRoll(callback) {
        this.die1.classList.add('rolling');
        this.die2.classList.add('rolling');

        let rolls = 0;
        const rollInterval = setInterval(() => {
            this.die1.textContent = Math.floor(Math.random() * 6) + 1;
            this.die2.textContent = Math.floor(Math.random() * 6) + 1;
            rolls++;

            if (rolls >= 10) {
                clearInterval(rollInterval);
                this.die1.classList.remove('rolling');
                this.die2.classList.remove('rolling');
                callback();
            }
        }, 50);
    }

    updateGameInfo(board) {
        this.whitePip.textContent = board.getPipCount(WHITE);
        this.blackPip.textContent = board.getPipCount(BLACK);
        this.currentTurn.textContent = board.currentPlayer === WHITE ? 'White (You)' : 'Black (AI)';
    }

    updatePositionAnalysis(analysis) {
        this.positionType.textContent = analysis.type;

        let detailsHtml = '<ul>';
        for (const detail of analysis.details) {
            detailsHtml += `<li>${detail}</li>`;
        }
        detailsHtml += '</ul>';

        this.analysisDetails.innerHTML = detailsHtml;
    }

    updateMoveSuggestions(suggestions, showHints) {
        if (!showHints || suggestions.length === 0) {
            this.moveSuggestions.innerHTML = '<p class="hint-text">Roll the dice and select a checker to see suggestions</p>';
            return;
        }

        let html = '';
        suggestions.forEach((sugg, index) => {
            const bestClass = index === 0 ? 'best' : '';
            html += `
                <div class="suggestion-item ${bestClass}" data-index="${index}">
                    <div class="suggestion-move">${sugg.moveText}</div>
                    <div class="suggestion-score">Score: ${sugg.score.toFixed(2)}</div>
                    <div class="suggestion-reason">${sugg.reason}</div>
                </div>
            `;
        });

        this.moveSuggestions.innerHTML = html;

        // Add click handlers for suggestions
        const items = this.moveSuggestions.querySelectorAll('.suggestion-item');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.game.highlightSuggestion(index);
            });
        });
    }

    updateTeachingTips(tips) {
        let html = '';
        if (Array.isArray(tips)) {
            html = '<ul>';
            for (const tip of tips) {
                html += `<li>${tip}</li>`;
            }
            html += '</ul>';
        } else {
            html = `<p>${tips}</p>`;
        }

        this.teachingTips.innerHTML = html;
    }

    showMessage(message, duration = 2000) {
        this.gameMessage.textContent = message;
        this.gameMessage.classList.add('visible');

        setTimeout(() => {
            this.gameMessage.classList.remove('visible');
        }, duration);
    }

    showGameOver(winner, multiplier) {
        const modal = document.getElementById('gameover-modal');
        const title = document.getElementById('gameover-title');
        const message = document.getElementById('gameover-message');

        const isPlayerWin = winner === WHITE;
        title.textContent = isPlayerWin ? 'You Win!' : 'Game Over';

        let winType = '';
        if (multiplier === 3) winType = ' (Backgammon!)';
        else if (multiplier === 2) winType = ' (Gammon!)';

        message.textContent = isPlayerWin
            ? `Congratulations! You beat the AI${winType}`
            : `The AI wins${winType}. Better luck next time!`;

        modal.classList.remove('hidden');
    }

    hideGameOver() {
        const modal = document.getElementById('gameover-modal');
        modal.classList.add('hidden');
    }

    showPuzzleModal(puzzles) {
        const modal = document.getElementById('puzzle-modal');
        const list = document.getElementById('puzzle-list');

        let html = '';
        puzzles.forEach((puzzle, index) => {
            const diffClass = puzzle.difficulty.toLowerCase();
            html += `
                <div class="puzzle-item" data-index="${index}">
                    <h4>${puzzle.name}</h4>
                    <p>${puzzle.description}</p>
                    <span class="puzzle-difficulty ${diffClass}">${puzzle.difficulty}</span>
                </div>
            `;
        });

        list.innerHTML = html;
        modal.classList.remove('hidden');

        // Add click handlers
        const items = list.querySelectorAll('.puzzle-item');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.game.loadPuzzle(index);
                modal.classList.add('hidden');
            });
        });
    }

    hidePuzzleModal() {
        const modal = document.getElementById('puzzle-modal');
        modal.classList.add('hidden');
    }

    showPuzzleFeedback(correct, explanation) {
        const feedback = document.getElementById('puzzle-feedback');
        feedback.classList.remove('hidden', 'correct', 'incorrect');
        feedback.classList.add(correct ? 'correct' : 'incorrect');
        feedback.innerHTML = `
            <strong>${correct ? 'Correct!' : 'Not quite right'}</strong>
            <p>${explanation}</p>
        `;
    }

    hidePuzzleFeedback() {
        const feedback = document.getElementById('puzzle-feedback');
        feedback.classList.add('hidden');
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PanelManager };
}
