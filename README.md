# Backgammon Teacher

A browser-based backgammon game designed to help players learn and improve their strategy. Play against an AI opponent with adjustable difficulty while receiving real-time position analysis, move suggestions, and teaching tips.

## Features

- **Play Against AI**: Four difficulty levels (Beginner, Intermediate, Advanced, Expert)
- **Position Analysis**: Automatic detection of position types (Racing, Priming, Blitz, Holding, Backgame, Contact)
- **Move Suggestions**: See ranked move options with strategic explanations
- **Hint System**: Get help finding the best move when you're stuck
- **Practice Puzzles**: 10 built-in puzzles covering various strategic concepts:
  - Easy: Making points, safe vs risky plays, entering from bar
  - Medium: Building primes, holding games, duplication
  - Hard: Backgame setup, blitzing, bearing off decisions, gammon saves
- **Pip Count Tracking**: Monitor race progress for both players

## Getting Started

No installation or build step required. Simply open `index.html` in a web browser:

```bash
open index.html
```

Or double-click the file in your file explorer.

## How to Play

1. **Start a Game**: Click "New Game" or begin with the default starting position
2. **Roll Dice**: Click "Roll Dice" to roll when it's your turn
3. **Make Moves**:
   - Click a checker to select it
   - Valid destination points will be highlighted
   - Click a highlighted point to move
4. **Use Hints**: Click "Show Hint" to see the recommended move
5. **Try Puzzles**: Click "Puzzles" to practice specific strategic situations

### Controls

- **New Game**: Start a fresh game
- **Show Hint**: Highlight the best available move
- **Puzzles**: Open the puzzle selection menu
- **AI Difficulty**: Adjust opponent strength via dropdown
- **Show move suggestions**: Toggle automatic move suggestions on/off

## Project Structure

```
backgammon-teacher-game/
├── index.html              # Main application entry point
├── css/
│   └── styles.css          # Application styling
├── js/
│   ├── game/
│   │   ├── board.js        # Board state management
│   │   ├── dice.js         # Dice rolling and tracking
│   │   ├── moves.js        # Move generation and validation
│   │   └── rules.js        # Game rules (win conditions, etc.)
│   ├── ai/
│   │   ├── evaluator.js    # Position evaluation engine
│   │   └── player.js       # AI player with difficulty settings
│   ├── ui/
│   │   ├── renderer.js     # Canvas-based board rendering
│   │   ├── input.js        # Mouse/touch input handling
│   │   └── panels.js       # Side panel UI updates
│   ├── teaching/
│   │   ├── analyzer.js     # Position type classification
│   │   ├── suggestions.js  # Move ranking with explanations
│   │   └── puzzles.js      # Puzzle management
│   └── main.js             # Main game controller
└── data/
    └── puzzles.json        # Puzzle definitions
```

## Game Rules

- **Objective**: Bear off all 15 checkers before your opponent
- **Movement**: White moves from point 24 toward point 1; Black moves from point 1 toward point 24
- **Hitting**: Landing on a point with a single opponent checker sends it to the bar
- **Bar**: Checkers on the bar must re-enter before other moves can be made
- **Bearing Off**: Once all checkers are in your home board, you can bear them off
- **Winning**: First player to bear off all checkers wins; gammons and backgammons award extra points

## Technical Details

- Pure vanilla JavaScript with no external dependencies
- Canvas-based rendering (800x600 pixels)
- Human plays as White, AI plays as Black
- AI evaluation considers: pip count, points made, blots, primes, anchors, and more

## License

This project is provided as-is for educational purposes.
