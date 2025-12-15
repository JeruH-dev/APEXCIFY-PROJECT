(function () {
    const display = document.getElementById('display');
    const form = document.getElementById('calc-form');
    const buttons = Array.from(form.querySelectorAll('input[type="button"]'));

    function setDisplay(val) {
        display.value = String(val);
    }

    function getDisplay() {
        return display.value || '';
    }

    function sanitizeExpression(expr) {
        // allow digits, operators, parentheses, decimal point and whitespace
        const allowed = /^[0-9+\-*/().\s%]*$/;
        return allowed.test(expr);
    }

    function formatResult(num) {
        // Avoid long floating noise, keep up to 12 decimal places and trim zeros
        if (!isFinite(num)) return 'Error';
        const rounded = parseFloat(Number(num).toFixed(12));
        return String(rounded);
    }

    function evaluateExpression(expr) {
        if (!expr) return '';
        // replace repeated operators at the end
        expr = expr.trim();
        // handle percent: convert trailing % into /100 for quick behavior
        // but more complex percent behavior could be implemented later
        if (expr.endsWith('%')) {
            // replace every % with /100
            expr = expr.replace(/%/g, '/100');
        }

        if (!sanitizeExpression(expr)) throw new Error('Invalid characters');

        // remove trailing operator if any
        expr = expr.replace(/[+\-*/.\s]+$/, '');

        // use Function instead of eval (still executes code, but after sanitization)
        const fn = new Function('return ' + expr);
        return fn();
    }

    function getLastToken() {
        const val = getDisplay();
        const match = val.match(/([0-9.]+)$/);
        return match ? match[1] : '';
    }

    function appendValue(value) {
        if (value === '.') {
            const last = getLastToken();
            if (last.includes('.')) return; // prevent multiple decimals in a number
            if (last === '') value = '0.'; // start decimal with 0.
        }

        // when appending an operator after operator, replace the last operator
        if (/^[+\-*/]$/.test(value)) {
            if (getDisplay() === '') return; // don't allow starting with operator
            if (/[+\-*/]$/.test(getDisplay())) {
                setDisplay(getDisplay().slice(0, -1) + value);
                return;
            }
        }

        setDisplay(getDisplay() + value);
    }

    function doClear() {
        setDisplay('');
    }

    function doDelete() {
        setDisplay(getDisplay().slice(0, -1));
    }

    function doPercent() {
        const expr = getDisplay();
        if (!expr) return;
        try {
            const val = evaluateExpression(expr);
            setDisplay(formatResult(val / 100));
        } catch (err) {
            setDisplay('Error');
        }
    }

    function doReciprocal() {
        const expr = getDisplay();
        if (!expr) return;
        try {
            const val = evaluateExpression(expr);
            if (val === 0) return setDisplay('Error');
            setDisplay(formatResult(1 / val));
        } catch (err) {
            setDisplay('Error');
        }
    }

    function doSquare() {
        const expr = getDisplay();
        if (!expr) return;
        try {
            const val = evaluateExpression(expr);
            setDisplay(formatResult(val * val));
        } catch (err) {
            setDisplay('Error');
        }
    }

    function doSqrt() {
        const expr = getDisplay();
        if (!expr) return;
        try {
            const val = evaluateExpression(expr);
            if (val < 0) return setDisplay('Error');
            setDisplay(formatResult(Math.sqrt(val)));
        } catch (err) {
            setDisplay('Error');
        }
    }

    function doCbrt() {
        const expr = getDisplay();
        if (!expr) return;
        try {
            const val = evaluateExpression(expr);
            setDisplay(formatResult(Math.cbrt(val)));
        } catch (err) {
            setDisplay('Error');
        }
    }

    function doEquals() {
        const expr = getDisplay();
        if (!expr) return;
        try {
            const val = evaluateExpression(expr);
            setDisplay(formatResult(val));
        } catch (err) {
            setDisplay('Error');
        }
    }

    // wire button clicks
    buttons.forEach(btn => {
        const action = btn.dataset.action;
        const value = btn.dataset.value;
        btn.addEventListener('click', () => {
            if (action) {
                if (action === 'clear') return doClear();
                if (action === 'delete') return doDelete();
                if (action === 'percent') return doPercent();
                if (action === 'reciprocal') return doReciprocal();
                if (action === 'square') return doSquare();
                if (action === 'sqrt') return doSqrt();
                if (action === 'cbrt') return doCbrt();
                if (action === 'equals') return doEquals();
            } else if (value !== undefined) {
                appendValue(value);
            }
        });
    });

    // keyboard support
    window.addEventListener('keydown', (e) => {
        const key = e.key;
        const k = key.toLowerCase();
        if ((/^[0-9]$/).test(key)) {
            appendValue(key);
            e.preventDefault();
            return;
        }

        if (k === 'enter' || key === 'Enter') {
            doEquals();
            e.preventDefault();
            return;
        }

        if (key === 'Backspace') {
            doDelete();
            e.preventDefault();
            return;
        }

        if (key === 'Escape') {
            doClear();
            e.preventDefault();
            return;
        }

        if (key === '.') {
            appendValue('.');
            e.preventDefault();
            return;
        }

        if (['+', '-', '*', '/'].includes(key)) {
            appendValue(key);
            e.preventDefault();
            return;
        }

        if (key === '%') {
            doPercent();
            e.preventDefault();
            return;
        }

        // custom shortcuts for additional functions (case-insensitive)
        // 'r' => reciprocal (1/x)
        // 'p' => power / square (x²)
        // 's' => square root (√)
        // 'c' => cube root (∛)
        if (k === 'r') {
            doReciprocal();
            e.preventDefault();
            return;
        }

        if (k === 'p') {
            doSquare();
            e.preventDefault();
            return;
        }

        if (k === 's') {
            doSqrt();
            e.preventDefault();
            return;
        }

        if (k === 'c') {
            doCbrt();
            e.preventDefault();
            return;
        }
    });

    // small UX improvement: focus form to enable keyboard interactions
    form.addEventListener('click', () => form.focus());

})();
