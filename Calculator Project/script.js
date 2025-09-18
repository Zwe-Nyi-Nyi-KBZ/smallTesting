const display = document.getElementById('display');
const buttons = document.querySelectorAll('.buttons button');
const historyList = document.getElementById('history-list');
let currentInput = '';
let history = [];

function updateDisplay(value) {
    display.textContent = value;
}

function addToHistory(expr, result) {
    if (history.length >= 10) history.shift();
    history.push(`${expr} = ${result}`);
}

function showHistory() {
    historyList.innerHTML = history.map(h => `<div>${h}</div>`).join('');
    historyList.style.display = 'block';
}

function hideHistory() {
    historyList.style.display = 'none';
}

function calculate(expr) {
    try {
        // Basic arithmetic and advanced functions
        let sanitized = expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/√/g, 'Math.sqrt').replace(/\^/g, '**');
        sanitized = sanitized.replace(/sin\(([^)]+)\)/g, (_, x) => `Math.sin(${x}*Math.PI/180)`);
        sanitized = sanitized.replace(/cos\(([^)]+)\)/g, (_, x) => `Math.cos(${x}*Math.PI/180)`);
        sanitized = sanitized.replace(/tan\(([^)]+)\)/g, (_, x) => `Math.tan(${x}*Math.PI/180)`);
        sanitized = sanitized.replace(/log\(([^)]+)\)/g, (_, x) => `Math.log10(${x})`);
        sanitized = sanitized.replace(/ln\(([^)]+)\)/g, (_, x) => `Math.log(${x})`);
        sanitized = sanitized.replace(/([0-9]+)!/g, (_, n) => `factorial(${n})`);
        // Factorial function
        function factorial(n) {
            if (n < 0) return NaN;
            if (n === 0 || n === 1) return 1;
            let res = 1;
            for (let i = 2; i <= n; i++) res *= i;
            return res;
        }
        // eslint-disable-next-line no-new-func
        let result = Function('factorial', `return (${sanitized})`)(factorial);
        if (!isFinite(result)) throw new Error('Division by zero');
        return Math.round(result * 10000) / 10000;
    } catch (e) {
        return e.message === 'Division by zero' ? 'Error: Division by zero' : 'Error: Invalid expression';
    }
}

buttons.forEach(btn => {
    btn.addEventListener('click', () => {
        const val = btn.textContent;
        if (val === 'C') {
            currentInput = '';
            updateDisplay('');
            hideHistory();
        } else if (val === '←') {
            currentInput = currentInput.slice(0, -1);
            updateDisplay(currentInput);
        } else if (val === '=') {
            const result = calculate(currentInput);
            updateDisplay(result);
            addToHistory(currentInput, result);
            currentInput = '';
        } else if (val === 'History') {
            showHistory();
        } else if (val === 'Exit') {
            alert('Thank you for using the calculator!');
        } else {
            hideHistory();
            currentInput += val;
            updateDisplay(currentInput);
        }
    });
});

document.addEventListener('keydown', (e) => {
    if (e.key.match(/[0-9.\+\-\*\/]/)) {
        currentInput += e.key;
        updateDisplay(currentInput);
    } else if (e.key === 'Enter') {
        const result = calculate(currentInput);
        updateDisplay(result);
        addToHistory(currentInput, result);
        currentInput = '';
    } else if (e.key === 'Backspace') {
        currentInput = currentInput.slice(0, -1);
        updateDisplay(currentInput);
    }
});
