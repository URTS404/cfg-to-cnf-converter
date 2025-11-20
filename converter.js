/**
 * CFG to CNF Converter
 * Handles simplification and conversion to Chomsky Normal Form
 */

class CFGConverter {
    constructor(productions, terminals, nonterminals, startSymbol) {
        this.productions = CFGParser.copyProductions(productions);
        this.terminals = new Set(terminals);
        this.nonterminals = new Set(nonterminals);
        this.startSymbol = startSymbol;
        this.steps = [];
        this.newVarCounter = 0;
        this.parser = new CFGParser();
    }

    /**
     * Generate a new nonterminal variable (P1 to P26 for A-Z)
     * @returns {string}
     */
    generateNewVariable() {
        if (this.newVarCounter > 26) {
            throw new Error('Cannot generate more variables (limit: P1-P26 for A-Z)');
        }
        let newVar;
        do {
            newVar = `P${this.newVarCounter++}`;
        } while (this.nonterminals.has(newVar));
        this.nonterminals.add(newVar);
        return newVar;
    }

    /**
     * Eliminate epsilon (null) productions
     * @returns {Object} Result with productions and steps
     */
    eliminateNullProductions() {
        this.steps = [];
        this.productions = CFGParser.copyProductions(this.productions);

        this.steps.push({
            title: 'Step 1: Identify nullable nonterminals',
            content: 'Find all nonterminals that can derive ε'
        });

        // Find nullable nonterminals
        const nullable = new Set();
        let changed = true;

        while (changed) {
            changed = false;
            this.productions.forEach((rhs, lhs) => {
                if (!nullable.has(lhs)) {
                    for (let production of rhs) {
                        if (production === 'ε') {
                            nullable.add(lhs);
                            changed = true;
                            break;
                        }
                        if (production.split('').every(s => nullable.has(s) || this.terminals.has(s))) {
                            if (production.split('').some(s => this.nonterminals.has(s))) {
                                nullable.add(lhs);
                                changed = true;
                                break;
                            }
                        }
                    }
                }
            });
        }

        this.steps.push({
            title: 'Nullable nonterminals found:',
            content: Array.from(nullable).join(', ') || 'None'
        });

        // Generate new productions
        const newProductions = new Map();
        this.productions.forEach((rhs, lhs) => {
            newProductions.set(lhs, new Set(rhs));
        });

        this.productions.forEach((rhs, lhs) => {
            rhs.forEach(production => {
                if (production !== 'ε') {
                    const variants = this.generateNullVariants(production, nullable);
                    variants.forEach(v => {
                        if (v !== '') {
                            newProductions.get(lhs).add(v);
                        }
                    });
                }
            });
        });

        // Remove epsilon productions
        newProductions.forEach((rhs, lhs) => {
            rhs.delete('ε');
            if (nullable.has(this.startSymbol) && lhs === this.startSymbol) {
                rhs.add('ε');
            }
        });

        // Convert sets back to arrays
        const finalProductions = new Map();
        newProductions.forEach((rhs, lhs) => {
            finalProductions.set(lhs, Array.from(rhs));
        });

        this.productions = finalProductions;

        this.steps.push({
            title: 'Result after null elimination:',
            content: CFGParser.formatProductions(this.productions)
        });

        return { productions: this.productions, steps: this.steps };
    }

    /**
     * Generate variants of a production by removing nullable nonterminals
     * @param {string} production - Production string
     * @param {Set} nullable - Nullable nonterminals
     * @returns {Set}
     */
    generateNullVariants(production, nullable) {
        const variants = new Set();
        const chars = production.split('');
        const nullableIndices = chars
            .map((c, i) => nullable.has(c) ? i : -1)
            .filter(i => i !== -1);

        // Generate all combinations
        for (let mask = 0; mask < (1 << nullableIndices.length); mask++) {
            let variant = chars.slice();
            for (let i = nullableIndices.length - 1; i >= 0; i--) {
                if (mask & (1 << i)) {
                    variant.splice(nullableIndices[i], 1);
                }
            }
            variants.add(variant.join(''));
        }

        return variants;
    }

    /**
     * Eliminate unit productions (A -> B where B is nonterminal)
     * @returns {Object} Result with productions and steps
     */
    eliminateUnitProductions() {
        this.steps = [];
        this.productions = CFGParser.copyProductions(this.productions);

        this.steps.push({
            title: 'Step 1: Identify unit productions',
            content: 'Find all productions of form A -> B'
        });

        let changed = true;
        const iterations = [];

        while (changed) {
            changed = false;
            const newProductions = new Map();

            this.productions.forEach((rhs, lhs) => {
                newProductions.set(lhs, new Set(rhs));
            });

            this.productions.forEach((rhs, lhs) => {
                rhs.forEach(production => {
                    if (production.length === 1 && this.nonterminals.has(production)) {
                        const B = production;
                        if (this.productions.has(B)) {
                            this.productions.get(B).forEach(bProduction => {
                                if (bProduction !== lhs) {
                                    newProductions.get(lhs).add(bProduction);
                                    changed = true;
                                }
                            });
                        }
                    }
                });
            });

            const converted = new Map();
            newProductions.forEach((rhs, lhs) => {
                converted.set(lhs, Array.from(rhs));
            });

            iterations.push(CFGParser.formatProductions(converted));
            this.productions = converted;
        }

        this.steps.push({
            title: 'Iterations:',
            content: iterations.join('\n---\n')
        });

        this.steps.push({
            title: 'Result after unit production elimination:',
            content: CFGParser.formatProductions(this.productions)
        });

        return { productions: this.productions, steps: this.steps };
    }

    /**
     * Eliminate useless productions
     * @returns {Object} Result with productions and steps
     */
    eliminateUselessProductions() {
        this.steps = [];
        this.productions = CFGParser.copyProductions(this.productions);

        this.steps.push({
            title: 'Step 1: Find productive nonterminals',
            content: 'Nonterminals that can derive terminal strings'
        });

        // Find productive nonterminals
        const productive = new Set();
        let changed = true;

        while (changed) {
            changed = false;
            this.productions.forEach((rhs, lhs) => {
                if (!productive.has(lhs)) {
                    for (let production of rhs) {
                        if (this.isProductive(production, productive)) {
                            productive.add(lhs);
                            changed = true;
                            break;
                        }
                    }
                }
            });
        }

        this.steps.push({
            title: 'Productive nonterminals:',
            content: Array.from(productive).join(', ')
        });

        // Remove non-productive productions
        const filtered1 = new Map();
        this.productions.forEach((rhs, lhs) => {
            if (productive.has(lhs)) {
                filtered1.set(lhs, rhs.filter(p => this.isProductiveProduction(p, productive)));
            }
        });

        this.steps.push({
            title: 'After removing non-productive productions:',
            content: CFGParser.formatProductions(filtered1)
        });

        // Find reachable nonterminals
        const reachable = new Set([this.startSymbol]);
        let changed2 = true;

        while (changed2) {
            changed2 = false;
            filtered1.forEach((rhs, lhs) => {
                if (reachable.has(lhs)) {
                    rhs.forEach(production => {
                        for (let char of production) {
                            if (this.nonterminals.has(char) && !reachable.has(char)) {
                                reachable.add(char);
                                changed2 = true;
                            }
                        }
                    });
                }
            });
        }

        this.steps.push({
            title: 'Reachable nonterminals:',
            content: Array.from(reachable).join(', ')
        });

        // Keep only reachable and productive
        const filtered2 = new Map();
        filtered1.forEach((rhs, lhs) => {
            if (reachable.has(lhs)) {
                filtered2.set(lhs, rhs);
            }
        });

        this.productions = filtered2;

        this.steps.push({
            title: 'Result after useless production elimination:',
            content: CFGParser.formatProductions(this.productions)
        });

        return { productions: this.productions, steps: this.steps };
    }

    /**
     * Check if a production is productive
     * @param {string} production - Production string
     * @param {Set} productive - Productive nonterminals
     * @returns {boolean}
     */
    isProductive(production, productive) {
        if (production === 'ε') return true;
        for (let char of production) {
            if (this.nonterminals.has(char) && !productive.has(char)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Check if a production contains only productive symbols
     * @param {string} production - Production string
     * @param {Set} productive - Productive nonterminals
     * @returns {boolean}
     */
    isProductiveProduction(production, productive) {
        if (production === 'ε') return true;
        for (let char of production) {
            if (this.nonterminals.has(char) && !productive.has(char)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Convert to Chomsky Normal Form
     * @returns {Object} Result with productions and steps
     */
    convertToCNF() {
        this.steps = [];
        this.productions = CFGParser.copyProductions(this.productions);
        this.newVarCounter = 1;

        this.steps.push({
            title: 'Starting CNF Conversion',
            content: 'Current productions:\n' + CFGParser.formatProductions(this.productions)
        });

        // Step 1: Break down long productions first
        this.breakLongProductions();

        // Step 2: Eliminate terminals in productions with length > 1
        this.eliminateTerminals();

        // Step 3: Handle start symbol if it appears on RHS
        if (this.hasStartSymbolOnRHS()) {
            const newStart = this.generateNewVariable();
            const newProductions = new Map();
            newProductions.set(newStart, [this.startSymbol]);
            this.productions.forEach((rhs, lhs) => {
                newProductions.set(lhs, rhs);
            });
            this.productions = newProductions;
            this.startSymbol = newStart;

            this.steps.push({
                title: 'Step 3: Handle start symbol on RHS',
                content: `Created new start symbol ${newStart}\n` + CFGParser.formatProductions(this.productions)
            });
        }

        this.steps.push({
            title: 'Final CNF Result:',
            content: CFGParser.formatProductions(this.productions)
        });

        return { productions: this.productions, steps: this.steps };
    }

    /**
     * Check if start symbol appears on RHS
     * @returns {boolean}
     */
    hasStartSymbolOnRHS() {
        for (let [lhs, rhs] of this.productions) {
            if (lhs !== this.startSymbol) {
                for (let production of rhs) {
                    if (production.includes(this.startSymbol)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    /**
     * Eliminate terminals in productions with length > 1
     */
    eliminateTerminals() {
        const terminalMap = new Map();
        const terminalProductions = new Map();

        // First pass: identify all terminals that need replacement
        this.productions.forEach((rhs, lhs) => {
            rhs.forEach(production => {
                // Only replace terminals in productions with length > 1
                if (production.length > 1) {
                    for (let char of production) {
                        if (this.terminals.has(char) && !terminalMap.has(char)) {
                            const newVar = this.generateNewVariable();
                            terminalMap.set(char, newVar);
                            terminalProductions.set(newVar, [char]);
                        }
                    }
                }
            });
        });

        // Second pass: replace terminals with variables
        const newProductions = new Map();
        this.productions.forEach((rhs, lhs) => {
            const newRhs = [];
            rhs.forEach(production => {
                if (production.length === 1) {
                    // Keep single terminal or nonterminal as is
                    newRhs.push(production);
                } else {
                    // Replace terminals in longer productions
                    let newProduction = '';
                    for (let char of production) {
                        if (terminalMap.has(char)) {
                            newProduction += terminalMap.get(char);
                        } else {
                            newProduction += char;
                        }
                    }
                    newRhs.push(newProduction);
                }
            });
            newProductions.set(lhs, newRhs);
        });

        // Add terminal productions (only if not already present)
        terminalProductions.forEach((rhs, lhs) => {
            if (!newProductions.has(lhs)) {
                newProductions.set(lhs, rhs);
            }
        });

        this.productions = newProductions;

        this.steps.push({
            title: 'Step 2: Eliminate terminals in long productions',
            content: CFGParser.formatProductions(this.productions)
        });
    }

    /**
     * Break down productions with more than 2 nonterminals
     */
    breakLongProductions() {
        const newProductions = new Map();
        const newVariableProductions = new Map();

        this.productions.forEach((rhs, lhs) => {
            const newRhs = [];
            rhs.forEach(production => {
                if (production.length <= 2) {
                    // Keep productions with 1 or 2 symbols
                    newRhs.push(production);
                } else {
                    // Break down long productions: ABC... -> A(BC...)
                    // where BC... is replaced by new variables
                    const symbols = production.split('');
                    
                    // Start from the rightmost pair and work backwards
                    let rightVar = symbols[symbols.length - 1];
                    
                    // Create new variables for each pair from right to left
                    for (let i = symbols.length - 2; i > 0; i--) {
                        const newVar = this.generateNewVariable();
                        if (!newVariableProductions.has(newVar)) {
                            newVariableProductions.set(newVar, []);
                        }
                        // This new variable produces: symbol[i] + rightVar
                        newVariableProductions.get(newVar).push(symbols[i] + rightVar);
                        rightVar = newVar;
                    }
                    
                    // Original rule produces: first symbol + rightVar
                    newRhs.push(symbols[0] + rightVar);
                }
            });
            newProductions.set(lhs, newRhs);
        });

        // Merge new variable productions with existing productions
        newVariableProductions.forEach((rhs, lhs) => {
            newProductions.set(lhs, rhs);
        });

        this.productions = newProductions;

        this.steps.push({
            title: 'Step 1: Break down long productions',
            content: CFGParser.formatProductions(this.productions)
        });
    }
}
