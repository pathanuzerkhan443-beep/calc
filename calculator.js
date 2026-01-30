// Simple calculator logic (ES module / plain JS)
// Usage: const calc = new Calculator();
// calc.input('1'); calc.input('+'); calc.input('2'); calc.evaluate(); console.log(calc.getDisplay());

class Calculator {
  constructor() {
    this._expr = '';    // expression string shown/edited
    this._display = '0';// current display value or 'Error'
  }

  // Returns current expression (string)
  getExpression() { return this._expr; }

  // Returns current display (string)
  getDisplay() { return this._display; }

  // Clear everything
  clear() {
    this._expr = '';
    this._display = '0';
  }

  // Remove last character
  backspace() {
    if (!this._expr) { this.clear(); return; }
    this._expr = this._expr.slice(0, -1);
    this._display = this._expr || '0';
  }

  // Insert a character (digit, operator, dot, parentheses or percent)
  input(ch) {
    if (typeof ch !== 'string' || ch.length === 0) return;
    // Normalize common operator symbols to simple ones for internal expr
    if (ch === '×') ch = '*';
    if (ch === '÷') ch = '/';
    if (ch === '−') ch = '-';

    // If previous state was Error, reset before accepting input
    if (this._display === 'Error') this.clear();

    // Prevent invalid consecutive operators (allow leading '-' for negative)
    const last = this._expr.slice(-1);
    const isOperator = c => /[+\-*/%]/.test(c);

    if (isOperator(ch)) {
      if (this._expr === '') {
        if (ch === '-') { this._expr = '-'; this._display = this._expr; }
        // ignore other leading operators
        return;
      }
      if (isOperator(last)) {
        // replace previous operator with new one (except percent which should be appended)
        if (ch === '%') {
          this._expr += ch;
        } else {
          // replace last operator with new one
          this._expr = this._expr.slice(0, -1) + ch;
        }
        this._display = this._expr;
        return;
      }
    }

    // Avoid multiple '.' in same number segment
    if (ch === '.') {
      // find last number token
      const match = this._expr.match(/([0-9.]+)$/);
      if (match && match[1].includes('.')) return; // already has dot
    }

    // Append normally
    this._expr += ch;
    this._display = this._expr;
  }

  // Evaluate the current expression and update display/expression
  evaluate() {
    if (!this._expr) return;
    try {
      // Normalize symbols again
      let normalized = this._expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

      // Convert percentage tokens like "50%" or "3.5%" to "(50/100)" etc.
      // This handles consecutive percent tokens reasonably: "50%%" -> "(50/100)%"
      normalized = normalized.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

      // Only allow characters we expect after percent conversion
      if (!/^[0-9+\-*/().\s]+$/.test(normalized)) {
        throw new Error('Invalid characters in expression');
      }

      // Use Function to evaluate — safer than eval in this controlled case
      // Wrap in parentheses to respect unary minus and grouping
      const fn = new Function('return (' + normalized + ')');
      let result = fn();

      if (!isFinite(result) || Number.isNaN(result)) throw new Error('Math error');

      // Trim to a reasonable number of decimal places
      if (!Number.isInteger(result)) {
        // keep up to 12 decimal places and remove trailing zeros
        result = parseFloat(result.toFixed(12));
      }

      this._display = String(result);
      this._expr = this._display; // allow chaining
    } catch (err) {
      this._display = 'Error';
      // keep expression as-is for user to clear/backspace, or you may choose to clear immediately
    }
  }
}

// Export for module environments (uncomment if using ES modules or bundlers)
// export default Calculator;

// If used in a browser without modules, attach to window
if (typeof window !== 'undefined') window.Calculator = Calculator;

// For Node.js compatibility:
if (typeof module !== 'undefined' && module.exports) module.exports = Calculator;