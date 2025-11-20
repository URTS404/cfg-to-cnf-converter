/**
 * CFG Parser - Parses CFG input and creates a structured representation
 */

class CFGParser {
    constructor() {
        this.productions = new Map();
        this.terminals = new Set();
        this.nonterminals = new Set();
        this.startSymbol = null;
    }

    /**
     * Parse CFG input string
     * @param {string} input - CFG input in format "A -> a | b | AB"
     * @returns {Object} Parsed CFG with productions, terminals, nonterminals
     */
    parse(input) {
        this.productions.clear();
        this.terminals.clear();
        this.nonterminals.clear();
        this.startSymbol = null;

        const lines = input.trim().split('\n').filter(line => line.trim());
        
        if (lines.length === 0) {
            throw new Error('No productions provided');
        }

        lines.forEach((line, index) => {
            this.parseLine(line, index === 0);
        });

        if (!this.startSymbol) {
            throw new Error('No start symbol found');
        }

        return {
            productions: this.productions,
            terminals: this.terminals,
            nonterminals: this.nonterminals,
            startSymbol: this.startSymbol
        };
    }

    /**
     * Parse a single production line
     * @param {string} line - Production line
     * @param {boolean} isFirst - Whether this is the first line (start symbol)
     */
    parseLine(line, isFirst) {
        // Support both -> and > as separators
        let parts;
        if (line.includes('->')) {
            parts = line.split('->');
        } else if (line.includes('>')) {
            parts = line.split('>');
        } else {
            throw new Error(`Invalid production format: ${line}`);
        }
        
        if (parts.length !== 2) {
            throw new Error(`Invalid production format: ${line}`);
        }

        const lhs = parts[0].trim();
        const rhsStr = parts[1].trim();

        if (!this.isNonterminal(lhs)) {
            throw new Error(`Invalid nonterminal: ${lhs}`);
        }

        if (isFirst) {
            this.startSymbol = lhs;
        }

        this.nonterminals.add(lhs);

        const rhs = rhsStr.split('|').map(s => s.trim());

        if (!this.productions.has(lhs)) {
            this.productions.set(lhs, []);
        }

        rhs.forEach(production => {
            if (production === '' || production === '<ep>') {
                // Epsilon production
                this.productions.get(lhs).push('ε');
            } else {
                // Replace <ep> with ε in the middle of productions
                const processedProduction = production.replace(/<ep>/g, 'ε');
                this.productions.get(lhs).push(processedProduction);
                this.analyzeProduction(processedProduction);
            }
        });
    }

    /**
     * Analyze a production to extract terminals and nonterminals
     * @param {string} production - Production string
     */
    analyzeProduction(production) {
        for (let i = 0; i < production.length; i++) {
            const char = production[i];
            if (this.isNonterminal(char)) {
                this.nonterminals.add(char);
            } else if (char !== 'ε') {
                this.terminals.add(char);
            }
        }
    }

    /**
     * Check if a symbol is a nonterminal (uppercase letter or special)
     * @param {string} symbol - Symbol to check
     * @returns {boolean}
     */
    isNonterminal(symbol) {
        return /^[A-Z_][A-Za-z0-9_]*$/.test(symbol);
    }

    /**
     * Check if a symbol is a terminal (lowercase letter or digit)
     * @param {string} symbol - Symbol to check
     * @returns {boolean}
     */
    isTerminal(symbol) {
        return /^[a-z0-9]$/.test(symbol) || symbol === 'ε';
    }

    /**
     * Format productions for display with proper ordering
     * @param {Map} productions - Productions map
     * @returns {string}
     */
    static formatProductions(productions) {
        let result = '';
        
        // Sort keys: S first, then A-Z, then P1-P26
        const keys = Array.from(productions.keys()).sort((a, b) => {
            // S comes first
            if (a === 'S') return -1;
            if (b === 'S') return 1;
            
            // Then A-Z (single uppercase letters)
            const aIsLetter = /^[A-Z]$/.test(a);
            const bIsLetter = /^[A-Z]$/.test(b);
            
            if (aIsLetter && bIsLetter) {
                return a.localeCompare(b);
            }
            if (aIsLetter) return -1;
            if (bIsLetter) return 1;
            
            // Then P1-P26 (sort numerically)
            const aMatch = a.match(/P(\d+)/);
            const bMatch = b.match(/P(\d+)/);
            if (aMatch && bMatch) {
                return parseInt(aMatch[1]) - parseInt(bMatch[1]);
            }
            
            return a.localeCompare(b);
        });
        
        keys.forEach(lhs => {
            result += `${lhs} > ${productions.get(lhs).join(' | ')}\n`;
        });
        return result.trim();
    }

    /**
     * Deep copy productions
     * @param {Map} productions - Productions to copy
     * @returns {Map}
     */
    static copyProductions(productions) {
        const copy = new Map();
        productions.forEach((rhs, lhs) => {
            copy.set(lhs, [...rhs]);
        });
        return copy;
    }
}
