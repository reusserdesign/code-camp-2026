/* ============================================
   COSMIC CEREAL CATCHER - GAME LOGIC
   ============================================ */

// ============================================
// GAME CONFIGURATION
// ============================================

const CONFIG = {
    // Bowl (player) settings
    bowlSpeed: 15,           // How fast the bowl moves
    bowlWidth: 120,          // Width of the bowl for collision detection

    // Cereal settings
    cerealSize: 50,          // Size of cereal pieces
    cerealSpeed: 3,          // Starting fall speed
    spawnInterval: 1000,     // Time between spawns (milliseconds)

    // Power-up settings
    powerUpChance: 0.1,      // 10% chance to spawn a power-up
    powerUpPoints: 50,       // Points for catching a power-up

    // Scoring
    pointsPerCatch: 10,

    // Leveling
    pointsPerLevel: 100,     // Points needed to level up
    speedIncreasePerLevel: 0.5,
    spawnDecreasePerLevel: 100,  // Spawn faster each level
    minSpawnInterval: 400,   // Fastest spawn rate

    // Lives
    startingLives: 3
};

// ============================================
// GAME STATE
// ============================================

let gameState = {
    isRunning: false,
    score: 0,
    lives: 3,
    level: 1,
    bowlPosition: 0,
    keysPressed: {},
    cerealPieces: [],
    spawnIntervalId: null,
    gameLoopId: null,
    currentSpawnInterval: CONFIG.spawnInterval,
    currentCerealSpeed: CONFIG.cerealSpeed
};

// ============================================
// DOM ELEMENTS
// ============================================

const elements = {
    startScreen: document.getElementById('start-screen'),
    gameScreen: document.getElementById('game-screen'),
    gameOverScreen: document.getElementById('game-over-screen'),
    startButton: document.getElementById('start-button'),
    restartButton: document.getElementById('restart-button'),
    gameArea: document.getElementById('game-area'),
    bowl: document.getElementById('bowl'),
    scoreDisplay: document.getElementById('score'),
    livesDisplay: document.getElementById('lives'),
    levelDisplay: document.getElementById('level'),
    finalScore: document.getElementById('final-score'),
    finalLevel: document.getElementById('final-level')
};

// Cereal types (colors)
const cerealTypes = ['blue', 'pink', 'red', 'yellow'];
const powerUpTypes = ['space-cat', 'space-monkey'];

// ============================================
// SCREEN MANAGEMENT
// ============================================

function showScreen(screenName) {
    // Hide all screens
    elements.startScreen.classList.add('hidden');
    elements.gameScreen.classList.add('hidden');
    elements.gameOverScreen.classList.add('hidden');

    // Show the requested screen
    if (screenName === 'start') {
        elements.startScreen.classList.remove('hidden');
    } else if (screenName === 'game') {
        elements.gameScreen.classList.remove('hidden');
    } else if (screenName === 'gameOver') {
        elements.gameOverScreen.classList.remove('hidden');
    }
}

// ============================================
// GAME INITIALIZATION
// ============================================

function initGame() {
    // Reset game state
    gameState = {
        isRunning: true,
        score: 0,
        lives: CONFIG.startingLives,
        level: 1,
        bowlPosition: elements.gameArea.offsetWidth / 2,
        keysPressed: {},
        cerealPieces: [],
        spawnIntervalId: null,
        gameLoopId: null,
        currentSpawnInterval: CONFIG.spawnInterval,
        currentCerealSpeed: CONFIG.cerealSpeed
    };

    // Clear any existing cereal pieces
    document.querySelectorAll('.cereal-piece, .power-up').forEach(el => el.remove());

    // Update displays
    updateDisplays();

    // Position bowl in center
    updateBowlPosition();

    // Show game screen
    showScreen('game');

    // Start the game
    startGameLoop();
    startSpawning();
}

// ============================================
// GAME LOOP
// ============================================

function startGameLoop() {
    function gameLoop() {
        if (!gameState.isRunning) return;

        // Move bowl based on keys pressed
        handleMovement();

        // Move cereal pieces down
        moveCerealPieces();

        // Check for collisions
        checkCollisions();

        // Continue the loop
        gameState.gameLoopId = requestAnimationFrame(gameLoop);
    }

    gameState.gameLoopId = requestAnimationFrame(gameLoop);
}

function stopGameLoop() {
    if (gameState.gameLoopId) {
        cancelAnimationFrame(gameState.gameLoopId);
    }
    if (gameState.spawnIntervalId) {
        clearInterval(gameState.spawnIntervalId);
    }
}

// ============================================
// SPAWNING CEREAL
// ============================================

function startSpawning() {
    spawnCereal(); // Spawn one immediately

    gameState.spawnIntervalId = setInterval(() => {
        if (gameState.isRunning) {
            spawnCereal();
        }
    }, gameState.currentSpawnInterval);
}

function spawnCereal() {
    const gameAreaWidth = elements.gameArea.offsetWidth;

    // Decide if this is a power-up or regular cereal
    const isPowerUp = Math.random() < CONFIG.powerUpChance;

    // Create the element
    const piece = document.createElement('div');

    if (isPowerUp) {
        piece.classList.add('power-up');
        piece.classList.add(powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)]);
        piece.dataset.type = 'powerup';
        piece.style.width = '70px';
        piece.style.height = '70px';
    } else {
        piece.classList.add('cereal-piece');
        piece.classList.add(cerealTypes[Math.floor(Math.random() * cerealTypes.length)]);
        piece.dataset.type = 'cereal';
    }

    // Random horizontal position (keeping it within bounds)
    const pieceWidth = isPowerUp ? 70 : CONFIG.cerealSize;
    const maxX = gameAreaWidth - pieceWidth;
    const randomX = Math.random() * maxX;

    piece.style.left = randomX + 'px';
    piece.style.top = '-60px';

    // Store the position data
    piece.dataset.x = randomX;
    piece.dataset.y = -60;

    // Add to game area
    elements.gameArea.appendChild(piece);

    // Add to tracking array
    gameState.cerealPieces.push(piece);
}

// ============================================
// MOVEMENT
// ============================================

function handleMovement() {
    const gameAreaWidth = elements.gameArea.offsetWidth;
    const halfBowl = CONFIG.bowlWidth / 2;

    // Move left
    if (gameState.keysPressed['ArrowLeft'] || gameState.keysPressed['KeyA']) {
        gameState.bowlPosition -= CONFIG.bowlSpeed;
    }

    // Move right
    if (gameState.keysPressed['ArrowRight'] || gameState.keysPressed['KeyD']) {
        gameState.bowlPosition += CONFIG.bowlSpeed;
    }

    // Keep bowl within bounds
    if (gameState.bowlPosition < halfBowl) {
        gameState.bowlPosition = halfBowl;
    }
    if (gameState.bowlPosition > gameAreaWidth - halfBowl) {
        gameState.bowlPosition = gameAreaWidth - halfBowl;
    }

    updateBowlPosition();
}

function updateBowlPosition() {
    elements.bowl.style.left = gameState.bowlPosition + 'px';
}

function moveCerealPieces() {
    const gameAreaHeight = elements.gameArea.offsetHeight;

    gameState.cerealPieces.forEach(piece => {
        // Get current Y position
        let y = parseFloat(piece.dataset.y);

        // Move down
        y += gameState.currentCerealSpeed;
        piece.dataset.y = y;
        piece.style.top = y + 'px';
    });
}

// ============================================
// COLLISION DETECTION
// ============================================

function checkCollisions() {
    const gameAreaHeight = elements.gameArea.offsetHeight;
    const bowlTop = gameAreaHeight - 100; // Bowl is 20px from bottom + some height
    const bowlLeft = gameState.bowlPosition - CONFIG.bowlWidth / 2;
    const bowlRight = gameState.bowlPosition + CONFIG.bowlWidth / 2;

    // Check each cereal piece
    for (let i = gameState.cerealPieces.length - 1; i >= 0; i--) {
        const piece = gameState.cerealPieces[i];
        const pieceY = parseFloat(piece.dataset.y);
        const pieceX = parseFloat(piece.dataset.x);
        const pieceWidth = piece.dataset.type === 'powerup' ? 70 : CONFIG.cerealSize;
        const pieceCenter = pieceX + pieceWidth / 2;

        // Check if caught by bowl
        if (pieceY > bowlTop - 30 && pieceY < bowlTop + 30) {
            if (pieceCenter > bowlLeft && pieceCenter < bowlRight) {
                // Caught!
                catchPiece(piece, i);
                continue;
            }
        }

        // Check if missed (fell past bowl)
        if (pieceY > gameAreaHeight) {
            missPiece(piece, i);
        }
    }
}

function catchPiece(piece, index) {
    // Calculate points
    const points = piece.dataset.type === 'powerup' ? CONFIG.powerUpPoints : CONFIG.pointsPerCatch;

    // Add score
    gameState.score += points;

    // Show score popup
    showScorePopup(piece, '+' + points);

    // Animate the catch
    piece.classList.add('caught');

    // Remove from array
    gameState.cerealPieces.splice(index, 1);

    // Remove element after animation
    setTimeout(() => piece.remove(), 300);

    // Update display
    updateDisplays();

    // Check for level up
    checkLevelUp();
}

function missPiece(piece, index) {
    // Only lose life for regular cereal, not power-ups
    if (piece.dataset.type === 'cereal') {
        gameState.lives--;

        // Animate the miss
        piece.classList.add('missed');
    }

    // Remove from array
    gameState.cerealPieces.splice(index, 1);

    // Remove element after animation
    setTimeout(() => piece.remove(), 300);

    // Update display
    updateDisplays();

    // Check for game over
    if (gameState.lives <= 0) {
        gameOver();
    }
}

// ============================================
// LEVELING SYSTEM
// ============================================

function checkLevelUp() {
    const newLevel = Math.floor(gameState.score / CONFIG.pointsPerLevel) + 1;

    if (newLevel > gameState.level) {
        gameState.level = newLevel;

        // Increase difficulty
        gameState.currentCerealSpeed = CONFIG.cerealSpeed + (gameState.level - 1) * CONFIG.speedIncreasePerLevel;

        // Spawn faster (but not too fast)
        const newInterval = CONFIG.spawnInterval - (gameState.level - 1) * CONFIG.spawnDecreasePerLevel;
        gameState.currentSpawnInterval = Math.max(newInterval, CONFIG.minSpawnInterval);

        // Restart spawning with new interval
        clearInterval(gameState.spawnIntervalId);
        gameState.spawnIntervalId = setInterval(() => {
            if (gameState.isRunning) {
                spawnCereal();
            }
        }, gameState.currentSpawnInterval);

        // Show level up notification
        showLevelUp();

        // Update display
        updateDisplays();
    }
}

function showLevelUp() {
    const notification = document.createElement('div');
    notification.classList.add('level-up');
    notification.textContent = 'LEVEL ' + gameState.level + '!';
    elements.gameArea.appendChild(notification);

    setTimeout(() => notification.remove(), 1500);
}

// ============================================
// UI UPDATES
// ============================================

function updateDisplays() {
    elements.scoreDisplay.textContent = gameState.score;
    elements.levelDisplay.textContent = gameState.level;

    // Update lives with hearts
    let hearts = '';
    for (let i = 0; i < gameState.lives; i++) {
        hearts += '❤️';
    }
    elements.livesDisplay.textContent = hearts || '💔';
}

function showScorePopup(piece, text) {
    const popup = document.createElement('div');
    popup.classList.add('score-popup');
    popup.textContent = text;
    popup.style.left = piece.style.left;
    popup.style.top = piece.style.top;
    elements.gameArea.appendChild(popup);

    setTimeout(() => popup.remove(), 800);
}

// ============================================
// GAME OVER
// ============================================

function gameOver() {
    gameState.isRunning = false;
    stopGameLoop();

    // Update final score display
    elements.finalScore.textContent = gameState.score;
    elements.finalLevel.textContent = gameState.level;

    // Show game over screen after a short delay
    setTimeout(() => {
        showScreen('gameOver');
    }, 500);
}

// ============================================
// EVENT LISTENERS
// ============================================

// Keyboard controls
document.addEventListener('keydown', (e) => {
    gameState.keysPressed[e.code] = true;

    // Prevent arrow keys from scrolling the page
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    gameState.keysPressed[e.code] = false;
});

// Button clicks
elements.startButton.addEventListener('click', initGame);
elements.restartButton.addEventListener('click', initGame);

// Handle window resize
window.addEventListener('resize', () => {
    if (gameState.isRunning) {
        // Keep bowl within new bounds
        const gameAreaWidth = elements.gameArea.offsetWidth;
        if (gameState.bowlPosition > gameAreaWidth - CONFIG.bowlWidth / 2) {
            gameState.bowlPosition = gameAreaWidth - CONFIG.bowlWidth / 2;
            updateBowlPosition();
        }
    }
});

// ============================================
// TOUCH CONTROLS (for mobile/tablet)
// ============================================

let touchStartX = 0;

elements.gameArea.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
});

elements.gameArea.addEventListener('touchmove', (e) => {
    if (!gameState.isRunning) return;

    e.preventDefault();
    const touchX = e.touches[0].clientX;
    const gameAreaRect = elements.gameArea.getBoundingClientRect();

    // Set bowl position directly to touch position
    gameState.bowlPosition = touchX - gameAreaRect.left;

    // Keep within bounds
    const halfBowl = CONFIG.bowlWidth / 2;
    if (gameState.bowlPosition < halfBowl) {
        gameState.bowlPosition = halfBowl;
    }
    if (gameState.bowlPosition > gameAreaRect.width - halfBowl) {
        gameState.bowlPosition = gameAreaRect.width - halfBowl;
    }

    updateBowlPosition();
});

// ============================================
// START THE GAME!
// ============================================

// Show start screen when page loads
showScreen('start');

console.log('🥣 Cosmic Cereal Catcher loaded! Click "Start Game" to play.');
