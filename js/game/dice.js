// Dice rolling and management for backgammon

class Dice {
    constructor() {
        this.values = [];
        this.used = [];
        this.rolled = false;
    }

    roll() {
        const die1 = Math.floor(Math.random() * 6) + 1;
        const die2 = Math.floor(Math.random() * 6) + 1;

        // Doubles give 4 moves of that value
        if (die1 === die2) {
            this.values = [die1, die1, die1, die1];
        } else {
            this.values = [die1, die2];
        }

        this.used = new Array(this.values.length).fill(false);
        this.rolled = true;

        return [die1, die2];
    }

    // Get remaining (unused) dice values
    getRemaining() {
        return this.values.filter((_, i) => !this.used[i]);
    }

    // Use a die with a specific value
    useDie(value) {
        const idx = this.values.findIndex((v, i) => v === value && !this.used[i]);
        if (idx !== -1) {
            this.used[idx] = true;
            return true;
        }
        return false;
    }

    // Check if all dice are used
    allUsed() {
        return this.used.every(u => u);
    }

    // Check if a specific value is available
    hasValue(value) {
        return this.values.some((v, i) => v === value && !this.used[i]);
    }

    // Get display values (for UI, shows both dice even for doubles)
    getDisplayValues() {
        if (this.values.length === 0) return [null, null];
        if (this.values.length === 4) {
            // Doubles - show two dice with same value
            return [this.values[0], this.values[0]];
        }
        return [this.values[0], this.values[1]];
    }

    // Get used status for display (for doubles, show proportion used)
    getDisplayUsed() {
        if (this.values.length === 4) {
            const usedCount = this.used.filter(u => u).length;
            return [usedCount >= 2, usedCount >= 4];
        }
        return [this.used[0] || false, this.used[1] || false];
    }

    // Reset for new turn
    reset() {
        this.values = [];
        this.used = [];
        this.rolled = false;
    }

    // Clone dice state
    clone() {
        const newDice = new Dice();
        newDice.values = [...this.values];
        newDice.used = [...this.used];
        newDice.rolled = this.rolled;
        return newDice;
    }

    // Set specific values (for puzzles)
    setValues(values) {
        if (values[0] === values[1]) {
            this.values = [values[0], values[0], values[0], values[0]];
        } else {
            this.values = [...values];
        }
        this.used = new Array(this.values.length).fill(false);
        this.rolled = true;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Dice };
}
