# CFG to CNF Converter

A web-based tool to convert Context Free Grammar (CFG) to Chomsky Normal Form (CNF) with step-by-step visualization.

## Features

- **CFG Input**: Enter your Context Free Grammar productions
- **Simplification Options**:
  - Elimination of Useless Productions
  - Elimination of Unit Productions
  - Elimination of Null (ε) Productions
- **CNF Conversion**: Convert simplified CFG to Chomsky Normal Form
- **Step-by-Step Visualization**: See each conversion step in detail
- **Side-by-Side Comparison**: View original CFG and resulting CNF

## How to Use

1. Open `index.html` in a web browser
2. Enter your CFG productions in the input area
3. Use the simplification buttons to clean up your grammar:
   - Click "Elimination of Useless Productions" to remove non-productive rules
   - Click "Elimination of Unit Productions" to remove A → B rules
   - Click "Elimination of Null (ε) Productions" to handle epsilon productions
4. Click "Convert to CNF" to convert to Chomsky Normal Form
5. View the results and steps in the output section

## Input Format

Enter productions in the following format:
```
S -> bA | aB
A -> bAA | aS | a
B -> aBB | bS | b
```

- Use `->` or `>` to separate left-hand side from right-hand side
- Use `|` to separate multiple productions
- Use uppercase letters for nonterminals (e.g., S, A, B)
- Use lowercase letters for terminals (e.g., a, b)
- First production's left-hand side is the start symbol (must be S)
- Use `<ep>` for epsilon (ε) productions, e.g., `A -> <ep> | a` or `A -> <ep>`
- Maximum 26 generated variables (P1 to P26 for A to Z)
- **Note**: Only S can be the start symbol

## Chomsky Normal Form (CNF)

A grammar is in CNF if all productions are of the form:
- `A → BC` (two nonterminals)
- `A → a` (single terminal)
- `S → ε` (only for start symbol, if needed)

## Algorithm Steps

### 1. Elimination of Null Productions
- Identifies nullable nonterminals (those that can derive ε)
- Generates new productions by removing nullable symbols
- Removes epsilon productions except for start symbol if needed

### 2. Elimination of Unit Productions
- Finds all unit productions (A → B)
- Replaces them with the productions of B
- Iterates until no unit productions remain

### 3. Elimination of Useless Productions
- Identifies productive nonterminals (can derive terminals)
- Identifies reachable nonterminals (can be derived from start symbol)
- Removes non-productive and non-reachable productions

### 4. CNF Conversion
- Handles start symbol appearing on RHS
- Eliminates terminals in productions with multiple symbols
- Breaks down productions with more than 2 nonterminals

## Example

**Input CFG:**
```
S -> bA | aB
A -> bAA | aS | a
B -> aBB | bS | b
```

**Output CNF:**
```
S > P1A | P2B
A > P1P3 | P2S | a
B > P2P4 | P1S | b
P1 > b
P2 > a
P3 > AA
P4 > BB
```

## Technical Details

- **Parser**: Parses CFG input and validates syntax
- **Converter**: Implements all simplification and CNF conversion algorithms
- **UI**: Modern, responsive design with real-time feedback

## Browser Compatibility

Works on all modern browsers supporting ES6 JavaScript:
- Chrome/Chromium
- Firefox
- Safari
- Edge

## Files

- `index.html` - Main HTML structure
- `styles.css` - Styling and layout
- `parser.js` - CFG parser and utilities
- `converter.js` - Conversion algorithms
- `app.js` - Main application logic
