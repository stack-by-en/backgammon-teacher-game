// Position analysis for teaching

class PositionAnalyzer {
    constructor() {
        this.evaluator = new PositionEvaluator();
    }

    // Analyze the current position and return teaching insights
    analyzePosition(board, player) {
        const analysis = {
            type: this.getPositionType(board, player),
            details: [],
            tips: []
        };

        // Add relevant details based on position type
        this.addPositionDetails(board, player, analysis);

        // Add strategic tips
        this.addStrategicTips(board, player, analysis);

        return analysis;
    }

    // Determine the type of position
    getPositionType(board, player) {
        const opponent = player === WHITE ? BLACK : WHITE;

        // Check if it's a pure racing position (no contact)
        if (this.isRacingPosition(board)) {
            return 'Racing';
        }

        // Check for backgame (holding multiple anchors while behind)
        if (this.isBackgame(board, player)) {
            return 'Backgame';
        }

        // Check for blitzing (aggressive attacking)
        if (this.isBlitzing(board, player)) {
            return 'Blitz';
        }

        // Check for priming game
        if (this.isPrimingGame(board, player)) {
            return 'Priming';
        }

        // Check for holding game
        if (this.isHoldingGame(board, player)) {
            return 'Holding';
        }

        // Default: mutual holding / contact game
        return 'Contact';
    }

    isRacingPosition(board) {
        // Racing if no contact between checkers
        // Find furthest white checker moving towards 0
        let whiteFurthest = 0;
        for (let i = 24; i >= 1; i--) {
            if (board.points[i] > 0) {
                whiteFurthest = i;
                break;
            }
        }

        // Find furthest black checker moving towards 25
        let blackFurthest = 25;
        for (let i = 1; i <= 24; i++) {
            if (board.points[i] < 0) {
                blackFurthest = i;
                break;
            }
        }

        // No contact if white's furthest is past black's furthest
        return whiteFurthest < blackFurthest;
    }

    isBackgame(board, player) {
        // Backgame: player holds 2+ anchors in opponent's home and is behind in pip count
        const opponent = player === WHITE ? BLACK : WHITE;
        const opponentHome = player === WHITE ? [19, 24] : [1, 6];

        let anchors = 0;
        for (let i = opponentHome[0]; i <= opponentHome[1]; i++) {
            if (board.isPointMade(i, player)) anchors++;
        }

        const pipDiff = board.getPipCount(player) - board.getPipCount(opponent);
        return anchors >= 2 && pipDiff > 30;
    }

    isBlitzing(board, player) {
        // Blitzing: player has strong home board and opponent has checkers on bar
        const opponent = player === WHITE ? BLACK : WHITE;
        const homePoints = this.evaluator.countHomePoints(board, player);
        const opponentOnBar = board.getBar(opponent);

        return homePoints >= 4 && opponentOnBar > 0;
    }

    isPrimingGame(board, player) {
        // Priming: player has 4+ consecutive points made
        const primeLength = this.evaluator.getLongestPrime(board, player);
        return primeLength >= 4;
    }

    isHoldingGame(board, player) {
        // Holding: player maintains an anchor while trying to escape/race
        const opponent = player === WHITE ? BLACK : WHITE;
        const opponentHome = player === WHITE ? [19, 24] : [1, 6];

        let hasAnchor = false;
        for (let i = opponentHome[0]; i <= opponentHome[1]; i++) {
            if (board.isPointMade(i, player)) {
                hasAnchor = true;
                break;
            }
        }

        return hasAnchor && !this.isBackgame(board, player);
    }

    addPositionDetails(board, player, analysis) {
        const opponent = player === WHITE ? BLACK : WHITE;

        // Pip count analysis
        const playerPip = board.getPipCount(player);
        const opponentPip = board.getPipCount(opponent);
        const pipDiff = opponentPip - playerPip;

        if (Math.abs(pipDiff) > 20) {
            analysis.details.push(
                pipDiff > 0
                    ? `You lead by ${pipDiff} pips in the race`
                    : `You trail by ${-pipDiff} pips in the race`
            );
        }

        // Home board strength
        const homePoints = this.evaluator.countHomePoints(board, player);
        if (homePoints >= 5) {
            analysis.details.push('Very strong home board (5+ points)');
        } else if (homePoints >= 3) {
            analysis.details.push(`Solid home board (${homePoints} points made)`);
        } else if (homePoints <= 1) {
            analysis.details.push('Weak home board - prioritize building it');
        }

        // Blots
        const blots = this.evaluator.countBlots(board, player);
        if (blots >= 3) {
            analysis.details.push(`Warning: ${blots} exposed blots`);
        } else if (blots === 0) {
            analysis.details.push('All checkers are safe');
        }

        // Bar status
        const onBar = board.getBar(player);
        if (onBar > 0) {
            analysis.details.push(`${onBar} checker(s) on the bar - must enter first`);
        }

        const oppOnBar = board.getBar(opponent);
        if (oppOnBar > 0) {
            analysis.details.push(`Opponent has ${oppOnBar} checker(s) on the bar`);
        }

        // Prime status
        const primeLength = this.evaluator.getLongestPrime(board, player);
        if (primeLength >= 5) {
            analysis.details.push(`Powerful ${primeLength}-prime blocking opponent`);
        } else if (primeLength >= 4) {
            analysis.details.push(`Building a ${primeLength}-prime`);
        }

        // Bearing off status
        if (board.allCheckersInHome(player)) {
            analysis.details.push('All checkers home - can bear off');
            const borneOff = board.getBorneOff(player);
            if (borneOff > 0) {
                analysis.details.push(`${borneOff} checkers already borne off`);
            }
        }
    }

    addStrategicTips(board, player, analysis) {
        switch (analysis.type) {
            case 'Racing':
                analysis.tips.push('Pure race - focus on pip efficiency');
                analysis.tips.push('Avoid wasting pips by leaving gaps');
                analysis.tips.push('Bear off efficiently - exact numbers are ideal');
                break;

            case 'Blitz':
                analysis.tips.push('Keep attacking! Maintain pressure');
                analysis.tips.push('Build your home board while opponent is on bar');
                analysis.tips.push('Cover blots when you can to trap opponent');
                break;

            case 'Priming':
                analysis.tips.push('Extend your prime if possible');
                analysis.tips.push('Keep opponent trapped behind the prime');
                analysis.tips.push('Time your escape carefully');
                break;

            case 'Holding':
                analysis.tips.push('Maintain your anchor until you can escape');
                analysis.tips.push('Look for shots when opponent advances');
                analysis.tips.push('Build your board while holding');
                break;

            case 'Backgame':
                analysis.tips.push('Keep both anchors as long as possible');
                analysis.tips.push('Build your home board for when you hit');
                analysis.tips.push('Timing is critical - avoid being forced to break');
                break;

            case 'Contact':
            default:
                analysis.tips.push('Balance offense and defense');
                analysis.tips.push('Make points when possible, especially in home');
                analysis.tips.push('Avoid unnecessary blots');
                break;
        }
    }

    // Get a brief summary suitable for display
    getSummary(board, player) {
        const analysis = this.analyzePosition(board, player);
        return {
            type: analysis.type,
            mainTip: analysis.tips[0] || 'Play solid'
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PositionAnalyzer };
}
