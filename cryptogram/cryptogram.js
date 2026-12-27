document.addEventListener('DOMContentLoaded', () => {
    const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const board = document.getElementById('cryptogramBoard');
    const status = document.getElementById('cryptogramStatus');

    let quote;
    let lastRight = {};
    let cells = []; // one per letter: { input, number, plain }

    function shuffle(items) {
        const a = [...items];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    // Deals from a shuffled deck, so nothing repeats until every quote has come up
    function drawQuote() {
        let deck = [];
        try { deck = JSON.parse(localStorage.getItem('cryptogram-deck')) || []; } catch { /* storage is blocked */ }
        deck = deck.filter(i => i < QUOTES.length);
        if (!deck.length) deck = shuffle(QUOTES.keys());
        const next = QUOTES[deck.pop()];
        try { localStorage.setItem('cryptogram-deck', JSON.stringify(deck)); } catch { /* storage is blocked */ }
        return next;
    }

    function startNewGame() {
        quote = drawQuote();
        cells = [];
        say('');

        const numbers = shuffle(ALPHA);
        const words = quote.text.toUpperCase().split(' ');
        const container = make('cryptogram-container');
        container.style.setProperty('--longest', Math.max(...words.map(word => word.length)));

        words.forEach(word => {
            const wordBox = make('cryptogram-word');
            [...word].forEach(char => {
                if (ALPHA.includes(char)) {
                    wordBox.append(makeCell(char, numbers.indexOf(char) + 1));
                } else {
                    wordBox.append(make('cryptogram-static', char));
                }
            });
            container.append(wordBox);
        });
        board.replaceChildren(container);
    }

    function make(className, text = '') {
        const el = document.createElement('div');
        el.className = className;
        el.textContent = text;
        return el;
    }

    function makeCell(plain, number) {
        const box = make('cryptogram-cell-container');
        const cell = make('cryptogram-cell');
        const input = document.createElement('input');
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('autocapitalize', 'characters');
        input.setAttribute('aria-label', 'Letter for number ' + number);
        cell.append(input);
        box.append(make('cryptogram-number', number), cell);

        const entry = { input, number, plain };
        cells.push(entry);
        input.addEventListener('focus', () => caretToEnd(input));
        input.addEventListener('input', event => handleInput(event, entry));
        input.addEventListener('keydown', event => handleKeyDown(event, entry));
        return box;
    }

    // Selecting the letter instead would open the phone's Copy menu over the puzzle
    function caretToEnd(input) {
        input.setSelectionRange(input.value.length, input.value.length);
    }

    // Shows a guess in every box with the same number
    function fill(number, letter, state) {
        cells.filter(c => c.number === number).forEach(c => {
            c.input.value = letter;
            c.input.classList.remove('correct', 'incorrect', 'shake');
            void c.input.offsetWidth; // restart the shake
            if (state === 'incorrect') c.input.classList.add('incorrect', 'shake');
            if (state === 'correct') c.input.classList.add('correct');
            c.locked = state === 'correct';
        });
    }

    function say(message, state = '') {
        status.textContent = message;
        status.className = 'cryptogram-status ' + state;
    }

    function handleInput(event, entry) {
        const typed = (event.data || entry.input.value).toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
        if (!typed) {
            fill(entry.number, '');
            say('');
        } else if (typed === lastRight.letter && Date.now() - lastRight.time < 250) {
            fill(entry.number, ''); // some phone keyboards repeat a letter into the next box
        } else if (typed !== entry.plain) {
            fill(entry.number, typed, 'incorrect');
            say(`${typed} is wrong for number ${entry.number}. Try another letter.`, 'incorrect');
            caretToEnd(entry.input);
        } else {
            fill(entry.number, typed, 'correct');
            say(`Yes! Number ${entry.number} is ${typed}.`, 'correct');
            lastRight = { letter: typed, time: Date.now() };
            if (cells.every(c => c.locked)) handleGameOver();
            else move(entry, 1);
            cells.forEach(c => { c.input.disabled = !!c.locked; });
        }
    }

    function handleKeyDown(event, entry) {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(entry, event.key === 'ArrowRight' ? 1 : -1);
        } else if (event.key === 'Backspace' && !entry.input.value) {
            event.preventDefault();
            move(entry, -1);
        }
    }

    // Goes to the next box that isn't solved yet
    function move(entry, step) {
        const start = cells.indexOf(entry);
        for (let k = 1; k < cells.length; k++) {
            const c = cells[(start + step * k + cells.length * k) % cells.length];
            if (!c.locked) {
                c.input.focus();
                return;
            }
        }
    }

    function handleGameOver() {
        document.activeElement.blur();
        createSoloGameOverlay(
            `Congratulations! You solved the cryptogram:<br><br>"<strong>${quote.text}</strong>"<br><br>- ${quote.author}, ${quote.source}`,
            () => {},
            () => location.reload(), // Replay button reloads the page
            () => window.location.href = '../index.html', // Home button redirects to index.html
            { accentColor: 'var(--primary-color)' } // Use the accent color from styles.css
        );
    }

    document.getElementById('newGame').addEventListener('click', startNewGame);
    document.getElementById('showHint').addEventListener('click', () => {
        alert(`Hint: The phrase starts with "${quote.text[0].toUpperCase()}"`);
    });

    startNewGame();
});
