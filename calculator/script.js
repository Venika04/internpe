document.addEventListener('DOMContentLoaded', () => {
    const expressionDisplay = document.getElementById('expression');
    const resultDisplay = document.getElementById('result');
    const buttons = document.querySelectorAll('.btn');
    
    let currentInput = '';
    let operator = '';
    let previousInput = '';
    let memory = 0;
    let expression = '';

    // Update displays with animation
    function updateDisplays() {
        gsap.to([expressionDisplay, resultDisplay], { opacity: 0, duration: 0.1, onComplete: () => {
            expressionDisplay.textContent = expression;
            resultDisplay.textContent = calculateLive() || '';
            gsap.to([expressionDisplay, resultDisplay], { opacity: 1, duration: 0.1 });
        }});
    }

    // Calculate live result for preview
    function calculateLive() {
        if (!previousInput || !currentInput || !operator) return '';
        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);
        if (isNaN(prev) || isNaN(current)) return '';
        
        switch (operator) {
            case '+': return (prev + current).toString();
            case '-': return (prev - current).toString();
            case '*': return (prev * current).toString();
            case '/': return (prev / current).toString();
            case '%': return (prev % current).toString();
            default: return '';
        }
    }

    // Final calculation
    function calculate() {
        const liveResult = calculateLive();
        if (liveResult) {
            expression = liveResult;
            currentInput = liveResult;
            operator = '';
            previousInput = '';
            updateDisplays();
        }
    }

    // Memory operations
    function memoryOp(action) {
        const num = parseFloat(currentInput);
        switch (action) {
            case 'MC': memory = 0; break;
            case 'MR': currentInput = memory.toString(); expression += memory.toString(); break;
            case 'M+': memory += num; break;
            case 'M-': memory -= num; break;
        }
        updateDisplays();
    }

    // Button clicks
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            gsap.to(button, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
            
            if (button.classList.contains('number')) {
                currentInput += button.textContent;
                expression += button.textContent;
                updateDisplays();
            } else if (button.classList.contains('decimal')) {
                if (!currentInput.includes('.')) {
                    currentInput += '.';
                    expression += '.';
                    updateDisplays();
                }
            } else if (button.classList.contains('operator')) {
                if (currentInput === '') return;
                if (previousInput !== '') calculate();
                operator = button.dataset.op;
                previousInput = currentInput;
                expression += ` ${button.dataset.op} `;
                currentInput = '';
                updateDisplays();
            } else if (button.classList.contains('equals')) {
                calculate();
            } else if (button.classList.contains('clear')) {
                currentInput = '';
                previousInput = '';
                operator = '';
                expression = '';
                updateDisplays();
            } else if (button.classList.contains('memory')) {
                memoryOp(button.dataset.action);
            }
        });
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        const key = e.key;
        if (key >= '0' && key <= '9') {
            currentInput += key;
            expression += key;
            updateDisplays();
        } else if (key === '.') {
            if (!currentInput.includes('.')) {
                currentInput += '.';
                expression += '.';
                updateDisplays();
            }
        } else if (['+', '-', '*', '/', '%'].includes(key)) {
            if (currentInput === '') return;
            if (previousInput !== '') calculate();
            operator = key;
            previousInput = currentInput;
            expression += ` ${key} `;
            currentInput = '';
            updateDisplays();
        } else if (key === 'Enter' || key === '=') {
            calculate();
        } else if (key === 'Escape' || key === 'c') {
            currentInput = '';
            previousInput = '';
            operator = '';
            expression = '';
            updateDisplays();
        }
    });
});