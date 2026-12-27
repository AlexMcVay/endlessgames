// Home page: categories and search
document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll(".categories button");
    const cards = document.querySelectorAll(".games-grid > a");
    const search = document.getElementById("gameSearch");
    if (!search) return; // game pages load this file too
    let category = "all";

    function filter() {
        const words = search.value.trim().toLowerCase();
        let shown = 0;
        cards.forEach(card => {
            const tags = [...card.querySelectorAll(".category")].map(tag => tag.textContent.trim());
            const match = (category === "all" || tags.includes(category)) && card.querySelector("h3").textContent.toLowerCase().includes(words);
            card.hidden = !match;
            if (match) shown++;
        });
        document.getElementById("noGames").hidden = shown > 0;
    }

    buttons.forEach(button => button.addEventListener("click", () => {
        buttons.forEach(other => other.classList.toggle("active", other === button));
        category = button.dataset.category;
        filter();
    }));
    search.addEventListener("input", filter);
});

// Game End
/**
 * Creates and displays a game end overlay showing the winner and action buttons
 * @param {string} winnerName - Name of the winner to display
 * @param {Function} donateCallback - Function to call when donate button is clicked
 * @param {Function} playAgainCallback - Function to call when play again button is clicked
 * @param {Function} homeCallback - Function to call when home button is clicked
 * @param {Object} options - Optional configuration settings
 * @param {string} options.backgroundColor - Background color of the overlay (default: 'rgba(0, 0, 0, 0.8)')
 * @param {string} options.textColor - Color of the text (default: '#ffffff')
 * @param {string} options.accentColor - Color for button highlights (default: '#ff9900')
 * @returns {HTMLElement} - The created overlay element
 */
function createGameEndOverlay(winnerName, donateCallback, playAgainCallback, homeCallback, options = {}) {
    // Default options
    const config = {
        backgroundColor: options.backgroundColor || 'rgba(0, 0, 0, 0.8)',
        textColor: options.textColor || '#ffffff',
        accentColor: options.accentColor || '#ff9900'
    };

    // Create overlay container
    const overlay = document.createElement('div');
    overlay.id = 'game-end-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = config.backgroundColor;
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '9999';
    overlay.style.fontFamily = 'Arial, sans-serif';
    overlay.style.color = config.textColor;

    // Create winner announcement
    const winnerText = document.createElement('h1');
    // "Black" needs the heading, "Red wins!" or "Draw" doesn't
    winnerText.textContent = /win|won|lost|draw|over/i.test(winnerName) ? 'Game over' : 'The winner is';
    winnerText.style.fontSize = '3rem';
    winnerText.style.marginBottom = '10px';
    winnerText.style.textAlign = 'center';

    // Create winner name display
    const winner = document.createElement('h2');
    winner.textContent = winnerName;
    winner.style.fontSize = '4rem';
    winner.style.marginBottom = '40px';
    winner.style.textAlign = 'center';
    winner.style.color = config.accentColor === 'var(--primary-color)' ? 'var(--secondary-color)' : config.accentColor;

    // Create button container
    const buttonContainer = document.createElement('div');
    buttonContainer.style.display = 'flex';
    buttonContainer.style.justifyContent = 'center';
    buttonContainer.style.gap = '20px';
    buttonContainer.style.flexWrap = 'wrap';
    buttonContainer.style.maxWidth = '800px';
    buttonContainer.style.margin = '0 auto';

    // Helper function to create styled buttons using CSS classes
    function createButton(text, callback, link = false) {
        const button = document.createElement(link ? 'a' : 'button');
        button.textContent = text;
        button.className = 'play-btn'; // Use the button styles from styles.css
        button.style.minWidth = '180px';
        button.style.textAlign = 'center';
        button.style.textDecoration = 'none'; // Ensure links look like buttons

        if (link) {
            button.href = callback; // Set the link if it's a button with a URL
            button.target = '_blank'; // Open in a new tab
        } else {
            button.onclick = function () {
                if (typeof callback === 'function') {
                    callback();
                }
            };
        }

        return button;
    }

    // Create the buttons
    const tipPage = window.support?.page;
    const donateButton = tipPage ? createButton('Leave a tip', tipPage, true) : null;
    const playAgainButton = createButton('Play Again', playAgainCallback);
    const homeButton = createButton('Home Screen', homeCallback);

    // Add buttons to container
    if (donateButton) buttonContainer.appendChild(donateButton);
    buttonContainer.appendChild(playAgainButton);
    buttonContainer.appendChild(homeButton);

    // Assemble overlay
    overlay.appendChild(winnerText);
    overlay.appendChild(winner);
    overlay.appendChild(buttonContainer);

    // Add to document body
    document.body.appendChild(overlay);

    window.support?.milestone({
        title: 'Good game!',
        text: 'These games are free to play. If you had fun, you can leave a tip. It goes to me, Alex, and helps me add more games.',
        after: 2
    });

    // Return the overlay element in case the caller needs to modify it
    return overlay;
}

/**
 * Removes the game end overlay from the DOM
 */
function removeGameEndOverlay() {
    const overlay = document.getElementById('game-end-overlay');
    if (overlay) {
        overlay.remove();
    }
}

/**
 * Creates and displays a solo game overlay showing a message and action buttons
 * @param {string} message - Message to display
 * @param {Function} donateCallback - Function to call when donate button is clicked
 * @param {Function} playAgainCallback - Function to call when play again button is clicked
 * @param {Function} homeCallback - Function to call when home button is clicked
 * @param {Object} options - Optional configuration settings
 * @param {string} options.backgroundColor - Background color of the overlay (default: 'rgba(0, 0, 0, 0.8)')
 * @param {string} options.textColor - Color of the text (default: 'var(--text-primary)')
 * @param {string} options.accentColor - Color for button highlights (default: 'var(--primary-color)')
 * @returns {HTMLElement} - The created overlay element
 */
function createSoloGameOverlay(message, donateCallback, playAgainCallback, homeCallback, options = {}) {
    // Default options
    const config = {
        backgroundColor: options.backgroundColor || 'white',
        textColor: options.textColor || 'var(--primary-color)',
        accentColor: options.accentColor || 'var(--accent-color)'
    };

    // Create overlay container
    const overlay = document.createElement('div');
    overlay.id = 'solo-game-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = config.backgroundColor;
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '9999';
    overlay.style.fontFamily = 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
    overlay.style.color = config.textColor;
    overlay.style.textAlign = 'center';
    overlay.style.padding = '20px';

    // Create message display
    const messageText = document.createElement('div');
    messageText.innerHTML = message.replace(/\n/g, '<br>'); // Replace newlines with line breaks for proper formatting
    messageText.style.fontSize = '1.5rem';
    messageText.style.marginBottom = '30px';
    messageText.style.lineHeight = '1.8';

    // Create button container
    const buttonContainer = document.createElement('div');
    buttonContainer.style.display = 'flex';
    buttonContainer.style.justifyContent = 'center';
    buttonContainer.style.gap = '20px';
    buttonContainer.style.flexWrap = 'wrap';
    buttonContainer.style.maxWidth = '800px';

    // Helper function to create styled buttons
    function createButton(text, callback) {
        const button = document.createElement('button');
        button.textContent = text;
        button.className = 'play-btn'; // Use the button styles from styles.css
        button.style.minWidth = '200px'; // Increase button size
        button.style.padding = '15px 20px'; // Add padding for larger buttons
        button.style.fontSize = '1.2rem'; // Increase font size
        button.style.cursor = 'pointer';
        button.onclick = callback;
        return button;
    }

    // Create the buttons
    const tipPage = window.support?.page;
    const donateButton = tipPage ? createButton('Leave a tip', () => window.open(tipPage, '_blank', 'noopener')) : null;
    const playAgainButton = createButton('Play Again', playAgainCallback);
    const homeButton = createButton('Home Screen', homeCallback);

    // Add buttons to container
    if (donateButton) buttonContainer.appendChild(donateButton);
    buttonContainer.appendChild(playAgainButton);
    buttonContainer.appendChild(homeButton);

    // Assemble overlay
    overlay.appendChild(messageText);
    overlay.appendChild(buttonContainer);

    // Add to document body
    document.body.appendChild(overlay);

    window.support?.milestone({
        title: 'Good game!',
        text: 'These games are free to play. If you had fun, you can leave a tip. It goes to me, Alex, and helps me add more games.',
        after: 2
    });

    // Return the overlay element in case the caller needs to modify it
    return overlay;
}

// Example usage:
/*
createGameEndOverlay(
    'Player One', 
    () => { console.log('Donate clicked'); window.location.href = '/donate'; },
    () => { console.log('Play Again clicked'); restartGame(); },
    () => { console.log('Home clicked'); window.location.href = '/home'; },
    { accentColor: '#ff5500' }
);

// To remove the overlay later
// removeGameEndOverlay();
*/