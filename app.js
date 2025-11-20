/**
 * Main Application Logic
 */

class CFGToCNFApp {
    constructor() {
        this.parser = new CFGParser();
        this.converter = null;
        this.currentCFG = null;
        this.currentCNF = null;
        this.simplificationSteps = [];

        this.initializeElements();
        this.attachEventListeners();
        this.loadExample();
    }

    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.cfgInput = document.getElementById('cfgInput');
        this.cfgOutput = document.getElementById('cfgOutput');
        this.cnfOutput = document.getElementById('cnfOutput');
        this.stepsOutput = document.getElementById('stepsOutput');
        this.convertBtn = document.getElementById('convertBtn');
        this.eliminateUselessBtn = document.getElementById('eliminateUselessBtn');
        this.eliminateUnitBtn = document.getElementById('eliminateUnitBtn');
        this.eliminateNullBtn = document.getElementById('eliminateNullBtn');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.convertBtn.addEventListener('click', () => this.handleConvert());
        this.eliminateUselessBtn.addEventListener('click', () => this.handleEliminateUseless());
        this.eliminateUnitBtn.addEventListener('click', () => this.handleEliminateUnit());
        this.eliminateNullBtn.addEventListener('click', () => this.handleEliminateNull());
    }

    /**
     * Load example CFG
     */
    loadExample() {
        const example = `S -> bA | aB
A -> bAA | aS | a
B -> aBB | bS | b`;
        this.cfgInput.value = example;
    }

    /**
     * Parse input CFG
     * @returns {boolean} Success status
     */
    parseInput() {
        try {
            const input = this.cfgInput.value.trim();
            if (!input) {
                this.showError('Please enter CFG productions');
                return false;
            }

            this.currentCFG = this.parser.parse(input);
            this.displayCFG(this.currentCFG.productions);
            this.clearOutput();
            return true;
        } catch (error) {
            this.showError(error.message);
            return false;
        }
    }

    /**
     * Handle convert to CNF
     */
    handleConvert() {
        if (!this.parseInput()) return;

        try {
            this.converter = new CFGConverter(
                this.currentCFG.productions,
                this.currentCFG.terminals,
                this.currentCFG.nonterminals,
                this.currentCFG.startSymbol
            );

            const result = this.converter.convertToCNF();
            this.currentCNF = result.productions;
            this.displayCNF(result.productions);
            this.displaySteps(result.steps);
            this.showSuccess('Successfully converted to CNF!');
        } catch (error) {
            this.showError('Conversion error: ' + error.message);
        }
    }

    /**
     * Handle eliminate useless productions
     */
    handleEliminateUseless() {
        if (!this.parseInput()) return;

        try {
            this.converter = new CFGConverter(
                this.currentCFG.productions,
                this.currentCFG.terminals,
                this.currentCFG.nonterminals,
                this.currentCFG.startSymbol
            );

            const result = this.converter.eliminateUselessProductions();
            this.currentCFG.productions = result.productions;
            this.displayCFG(result.productions);
            this.displaySteps(result.steps);
            this.showSuccess('Useless productions eliminated!');
            this.markButtonActive(this.eliminateUselessBtn);
        } catch (error) {
            this.showError('Error: ' + error.message);
        }
    }

    /**
     * Handle eliminate unit productions
     */
    handleEliminateUnit() {
        if (!this.parseInput()) return;

        try {
            this.converter = new CFGConverter(
                this.currentCFG.productions,
                this.currentCFG.terminals,
                this.currentCFG.nonterminals,
                this.currentCFG.startSymbol
            );

            const result = this.converter.eliminateUnitProductions();
            this.currentCFG.productions = result.productions;
            this.displayCFG(result.productions);
            this.displaySteps(result.steps);
            this.showSuccess('Unit productions eliminated!');
            this.markButtonActive(this.eliminateUnitBtn);
        } catch (error) {
            this.showError('Error: ' + error.message);
        }
    }

    /**
     * Handle eliminate null productions
     */
    handleEliminateNull() {
        if (!this.parseInput()) return;

        try {
            this.converter = new CFGConverter(
                this.currentCFG.productions,
                this.currentCFG.terminals,
                this.currentCFG.nonterminals,
                this.currentCFG.startSymbol
            );

            const result = this.converter.eliminateNullProductions();
            this.currentCFG.productions = result.productions;
            this.displayCFG(result.productions);
            this.displaySteps(result.steps);
            this.showSuccess('Null productions eliminated!');
            this.markButtonActive(this.eliminateNullBtn);
        } catch (error) {
            this.showError('Error: ' + error.message);
        }
    }

    /**
     * Display CFG productions
     * @param {Map} productions - Productions map
     */
    displayCFG(productions) {
        const formatted = CFGParser.formatProductions(productions);
        this.cfgOutput.textContent = formatted;
        this.cfgOutput.classList.remove('empty');
    }

    /**
     * Display CNF productions
     * @param {Map} productions - Productions map
     */
    displayCNF(productions) {
        const formatted = CFGParser.formatProductions(productions);
        this.cnfOutput.textContent = formatted;
        this.cnfOutput.classList.remove('empty');
    }

    /**
     * Display conversion steps
     * @param {Array} steps - Steps array
     */
    displaySteps(steps) {
        let html = '';
        steps.forEach((step, index) => {
            html += `<div class="step">
                <div class="step-title">Step ${index + 1}: ${step.title}</div>
                <div class="step-content">${this.escapeHtml(step.content)}</div>
            </div>`;
        });
        this.stepsOutput.innerHTML = html;
        this.stepsOutput.classList.remove('empty');
    }

    /**
     * Clear output
     */
    clearOutput() {
        this.cnfOutput.textContent = 'Output will appear here';
        this.cnfOutput.classList.add('empty');
        this.stepsOutput.textContent = 'Steps will appear here';
        this.stepsOutput.classList.add('empty');
    }

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '❌ ' + message;
        this.stepsOutput.innerHTML = '';
        this.stepsOutput.appendChild(errorDiv);
        this.stepsOutput.classList.remove('empty');
    }

    /**
     * Show success message
     * @param {string} message - Success message
     */
    showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success';
        successDiv.textContent = '✓ ' + message;
        this.stepsOutput.insertBefore(successDiv, this.stepsOutput.firstChild);
    }

    /**
     * Mark button as active
     * @param {HTMLElement} button - Button element
     */
    markButtonActive(button) {
        document.querySelectorAll('.simplify-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');
    }

    /**
     * Escape HTML special characters
     * @param {string} text - Text to escape
     * @returns {string}
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new CFGToCNFApp();
});
