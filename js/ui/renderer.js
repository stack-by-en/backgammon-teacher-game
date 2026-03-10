// Canvas-based board rendering for backgammon

class BoardRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Board dimensions
        this.width = canvas.width;
        this.height = canvas.height;

        // Layout calculations
        this.margin = 20;
        this.barWidth = 40;
        this.boardWidth = this.width - (2 * this.margin);
        this.boardHeight = this.height - (2 * this.margin);
        this.pointWidth = (this.boardWidth - this.barWidth) / 12;
        this.pointHeight = this.boardHeight * 0.42;
        this.checkerRadius = this.pointWidth * 0.4;

        // Colors
        this.colors = {
            boardBg: '#8b6914',
            boardBorder: '#5c4a0f',
            bar: '#6b5a1a',
            pointDark: '#1a472a',
            pointLight: '#c9a66b',
            checkerWhite: '#f5f5f5',
            checkerWhiteBorder: '#ccc',
            checkerBlack: '#1a1a1a',
            checkerBlackBorder: '#444',
            highlight: 'rgba(74, 158, 255, 0.5)',
            validMove: 'rgba(76, 175, 80, 0.6)',
            hitMove: 'rgba(255, 152, 0, 0.6)'
        };

        // State
        this.selectedPoint = null;
        this.validMoves = [];
        this.highlightedMoves = [];
    }

    render(board) {
        this.ctx.clearRect(0, 0, this.width, this.height);

        this.drawBoard();
        this.drawPoints();
        this.drawBar();
        this.drawCheckers(board);
        this.drawBearOff(board);
        this.drawHighlights();
        this.drawValidMoveIndicators();
    }

    drawBoard() {
        const ctx = this.ctx;

        // Outer border
        ctx.fillStyle = this.colors.boardBorder;
        ctx.fillRect(this.margin - 5, this.margin - 5,
            this.boardWidth + 10, this.boardHeight + 10);

        // Board background
        ctx.fillStyle = this.colors.boardBg;
        ctx.fillRect(this.margin, this.margin, this.boardWidth, this.boardHeight);

        // Bar
        const barX = this.margin + (this.boardWidth - this.barWidth) / 2;
        ctx.fillStyle = this.colors.bar;
        ctx.fillRect(barX, this.margin, this.barWidth, this.boardHeight);
    }

    drawPoints() {
        const ctx = this.ctx;

        // Draw triangular points
        for (let i = 0; i < 24; i++) {
            const point = this.getPointCoords(i + 1);
            const isTop = i < 12;
            const isDark = i % 2 === 0;

            ctx.fillStyle = isDark ? this.colors.pointDark : this.colors.pointLight;

            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            if (isTop) {
                ctx.lineTo(point.x + this.pointWidth / 2, point.y + this.pointHeight);
                ctx.lineTo(point.x + this.pointWidth, point.y);
            } else {
                ctx.lineTo(point.x + this.pointWidth / 2, point.y - this.pointHeight);
                ctx.lineTo(point.x + this.pointWidth, point.y);
            }
            ctx.closePath();
            ctx.fill();

            // Point number
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'center';
            const numY = isTop ? point.y - 5 : point.y + 12;
            ctx.fillText((i + 1).toString(), point.x + this.pointWidth / 2, numY);
        }
    }

    drawBar() {
        // Already drawn in drawBoard
    }

    drawCheckers(board) {
        // Draw checkers on each point
        for (let point = 1; point <= 24; point++) {
            const count = board.points[point];
            if (count === 0) continue;

            const isWhite = count > 0;
            const absCount = Math.abs(count);
            const coords = this.getPointCoords(point);
            const isTop = point >= 13;

            this.drawCheckersStack(coords.x + this.pointWidth / 2, coords.y,
                absCount, isWhite, isTop);
        }

        // Draw bar checkers
        this.drawBarCheckers(board);
    }

    drawCheckersStack(centerX, baseY, count, isWhite, stackUp) {
        const ctx = this.ctx;
        const maxDisplay = 5;
        const displayCount = Math.min(count, maxDisplay);
        const spacing = this.checkerRadius * 1.8;

        for (let i = 0; i < displayCount; i++) {
            const y = stackUp
                ? baseY + spacing * i + this.checkerRadius + 5
                : baseY - spacing * i - this.checkerRadius - 5;

            this.drawChecker(centerX, y, isWhite);
        }

        // Show count if more than maxDisplay
        if (count > maxDisplay) {
            const countY = stackUp
                ? baseY + spacing * (maxDisplay - 1) + this.checkerRadius + 5
                : baseY - spacing * (maxDisplay - 1) - this.checkerRadius - 5;

            ctx.fillStyle = isWhite ? '#333' : '#fff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(count.toString(), centerX, countY);
        }
    }

    drawChecker(x, y, isWhite) {
        const ctx = this.ctx;

        // Shadow
        ctx.beginPath();
        ctx.arc(x + 2, y + 2, this.checkerRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fill();

        // Checker
        ctx.beginPath();
        ctx.arc(x, y, this.checkerRadius, 0, Math.PI * 2);
        ctx.fillStyle = isWhite ? this.colors.checkerWhite : this.colors.checkerBlack;
        ctx.fill();
        ctx.strokeStyle = isWhite ? this.colors.checkerWhiteBorder : this.colors.checkerBlackBorder;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner ring decoration
        ctx.beginPath();
        ctx.arc(x, y, this.checkerRadius * 0.7, 0, Math.PI * 2);
        ctx.strokeStyle = isWhite ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    drawBarCheckers(board) {
        const barX = this.margin + this.boardWidth / 2;

        // White bar checkers (top half of bar)
        const whiteCount = board.getBar(WHITE);
        if (whiteCount > 0) {
            const baseY = this.margin + this.boardHeight / 2 - 30;
            for (let i = 0; i < Math.min(whiteCount, 4); i++) {
                this.drawChecker(barX, baseY - i * this.checkerRadius * 1.5, true);
            }
            if (whiteCount > 4) {
                const ctx = this.ctx;
                ctx.fillStyle = '#333';
                ctx.font = 'bold 12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(whiteCount.toString(), barX, baseY - 3 * this.checkerRadius * 1.5);
            }
        }

        // Black bar checkers (bottom half of bar)
        const blackCount = board.getBar(BLACK);
        if (blackCount > 0) {
            const baseY = this.margin + this.boardHeight / 2 + 30;
            for (let i = 0; i < Math.min(blackCount, 4); i++) {
                this.drawChecker(barX, baseY + i * this.checkerRadius * 1.5, false);
            }
            if (blackCount > 4) {
                const ctx = this.ctx;
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(blackCount.toString(), barX, baseY + 3 * this.checkerRadius * 1.5);
            }
        }
    }

    drawBearOff(board) {
        const ctx = this.ctx;
        const offWidth = 30;
        const offHeight = this.boardHeight / 2 - 20;

        // White bear-off area (right side, bottom)
        const whiteOff = board.getBorneOff(WHITE);
        const whiteX = this.width - this.margin + 10;
        const whiteY = this.margin + this.boardHeight / 2 + 10;

        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(whiteX, whiteY, offWidth, offHeight);

        if (whiteOff > 0) {
            ctx.fillStyle = this.colors.checkerWhite;
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(whiteOff.toString(), whiteX + offWidth / 2, whiteY + offHeight / 2);
        }

        // Black bear-off area (right side, top)
        const blackOff = board.getBorneOff(BLACK);
        const blackY = this.margin + 10;

        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(whiteX, blackY, offWidth, offHeight);

        if (blackOff > 0) {
            ctx.fillStyle = this.colors.checkerBlack;
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(blackOff.toString(), whiteX + offWidth / 2, blackY + offHeight / 2);
        }
    }

    drawHighlights() {
        if (this.selectedPoint === null) return;

        const coords = this.getPointCoords(this.selectedPoint);
        if (!coords) return;

        const ctx = this.ctx;
        ctx.fillStyle = this.colors.highlight;
        ctx.fillRect(coords.x, this.margin, this.pointWidth, this.boardHeight);
    }

    drawValidMoveIndicators() {
        const ctx = this.ctx;

        for (const move of this.validMoves) {
            let coords;

            if (move.to === 27 || move.to === 28) {
                // Bear off
                const x = this.width - this.margin + 10;
                const y = move.to === 27
                    ? this.margin + this.boardHeight / 2 + 10 + (this.boardHeight / 2 - 20) / 2
                    : this.margin + 10 + (this.boardHeight / 2 - 20) / 2;
                coords = { x: x + 15, y };
            } else {
                coords = this.getPointCoords(move.to);
                if (!coords) continue;
                coords = {
                    x: coords.x + this.pointWidth / 2,
                    y: move.to >= 13
                        ? this.margin + this.pointHeight / 2
                        : this.margin + this.boardHeight - this.pointHeight / 2
                };
            }

            ctx.beginPath();
            ctx.arc(coords.x, coords.y, this.checkerRadius * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = move.isHit ? this.colors.hitMove : this.colors.validMove;
            ctx.fill();
        }

        // Draw highlighted suggestion moves
        for (const move of this.highlightedMoves) {
            let coords;

            if (move.to === 27 || move.to === 28) continue; // Skip bear-off for now

            coords = this.getPointCoords(move.to);
            if (!coords) continue;

            ctx.strokeStyle = '#4a9eff';
            ctx.lineWidth = 3;
            ctx.strokeRect(coords.x + 2, this.margin + 2,
                this.pointWidth - 4, this.boardHeight - 4);
        }
    }

    getPointCoords(point) {
        // Point 1-6: bottom right, moving left
        // Point 7-12: bottom left, moving left
        // Point 13-18: top left, moving right
        // Point 19-24: top right, moving right

        const barX = this.margin + (this.boardWidth - this.barWidth) / 2;
        let x, y;

        if (point >= 1 && point <= 6) {
            // Bottom right quadrant
            x = barX + this.barWidth + (6 - point) * this.pointWidth;
            y = this.margin + this.boardHeight;
        } else if (point >= 7 && point <= 12) {
            // Bottom left quadrant
            x = this.margin + (12 - point) * this.pointWidth;
            y = this.margin + this.boardHeight;
        } else if (point >= 13 && point <= 18) {
            // Top left quadrant
            x = this.margin + (point - 13) * this.pointWidth;
            y = this.margin;
        } else if (point >= 19 && point <= 24) {
            // Top right quadrant
            x = barX + this.barWidth + (point - 19) * this.pointWidth;
            y = this.margin;
        } else {
            return null;
        }

        return { x, y };
    }

    // Get point from canvas coordinates
    getPointFromCoords(canvasX, canvasY) {
        const barX = this.margin + (this.boardWidth - this.barWidth) / 2;
        const barEndX = barX + this.barWidth;

        // Check if in bar area
        if (canvasX >= barX && canvasX <= barEndX) {
            if (canvasY < this.height / 2) {
                return { type: 'bar', player: WHITE };
            } else {
                return { type: 'bar', player: BLACK };
            }
        }

        // Determine which half (top/bottom) and which side (left/right)
        const isTop = canvasY < this.height / 2;
        const isRight = canvasX > barEndX;

        let point;

        if (isTop && !isRight) {
            // Top left: points 13-18
            const col = Math.floor((canvasX - this.margin) / this.pointWidth);
            point = 13 + col;
        } else if (isTop && isRight) {
            // Top right: points 19-24
            const col = Math.floor((canvasX - barEndX) / this.pointWidth);
            point = 19 + col;
        } else if (!isTop && !isRight) {
            // Bottom left: points 7-12
            const col = Math.floor((canvasX - this.margin) / this.pointWidth);
            point = 12 - col;
        } else {
            // Bottom right: points 1-6
            const col = Math.floor((canvasX - barEndX) / this.pointWidth);
            point = 6 - col;
        }

        if (point >= 1 && point <= 24) {
            return { type: 'point', point };
        }

        return null;
    }

    setSelectedPoint(point) {
        this.selectedPoint = point;
    }

    setValidMoves(moves) {
        this.validMoves = moves;
    }

    setHighlightedMoves(moves) {
        this.highlightedMoves = moves;
    }

    clearHighlights() {
        this.selectedPoint = null;
        this.validMoves = [];
        this.highlightedMoves = [];
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BoardRenderer };
}
