# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Application

Open `index.html` directly in a browser - no build step or server required. This is a vanilla JavaScript application with no dependencies.

```bash
open index.html
```

## Architecture

### Core Data Model

**Board State** (`js/game/board.js`):
- `points[1-24]`: Board positions (positive = white checkers, negative = black)
- `points[25-26]`: Bar (white/black)
- `points[27-28]`: Bear-off (white/black)
- Constants `WHITE = 'white'`, `BLACK = 'black'` are global

**Move Generation** (`js/game/moves.js`):
- `MoveGenerator` generates all legal moves given board + dice state
- `generateAllTurnSequences()` returns all possible complete turn sequences
- Helper functions `formatMove()` and `formatMoveSequence()` for display

### Game Flow

The `BackgammonGame` class (`js/main.js`) orchestrates:
1. Human plays white, AI plays black
2. Turn cycle: roll → select checker → click destination → repeat until dice used
3. AI turn is automatic after human ends turn

### AI System

**Position Evaluation** (`js/ai/evaluator.js`):
- `PositionEvaluator.evaluate(board, player)` returns a score
- Weighted factors: pip count, points made, blots, primes, anchors, etc.

**Difficulty Levels** (`js/ai/player.js`):
- Four levels: beginner, intermediate, advanced, expert
- Controlled by `randomness`, `blunderChance`, and `evalNoise` parameters

### Teaching Components

- `PositionAnalyzer` (`js/teaching/analyzer.js`): Identifies position types (Racing, Priming, Blitz, Holding, Backgame, Contact)
- `SuggestionEngine` (`js/teaching/suggestions.js`): Ranks moves with explanations
- `PuzzleManager` (`js/teaching/puzzles.js`): 10 built-in puzzles with solutions

### UI Layer

- `BoardRenderer` (`js/ui/renderer.js`): Canvas-based rendering, 800x600
- `InputHandler` (`js/ui/input.js`): Click/touch handling for checker selection
- `PanelManager` (`js/ui/panels.js`): Side panel updates (dice, analysis, suggestions)

## Key Conventions

- Scripts load in dependency order via `<script>` tags in `index.html`
- Classes use CommonJS export pattern for potential future module use
- Board coordinates: White moves 24→1, Black moves 1→24
- Move notation: `from/to` (e.g., `13/7`), `*` for hits, `bar` for entering, `off` for bearing off
