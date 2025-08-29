document.addEventListener('DOMContentLoaded', () => {
    // Game canvas setup
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('high-score');

    // Game settings
    const gridSize = 20;
    const gridWidth = canvas.width / gridSize;
    const gridHeight = canvas.height / gridSize;
    let gameSpeed = 150; // milliseconds between moves
    let gameInterval;
    let gameRunning = false;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    highScoreElement.textContent = highScore;

    // Snake initial state
    let snake = [
        { x: Math.floor(gridWidth / 2), y: Math.floor(gridHeight / 2) }
    ];
    let direction = 'right';
    let nextDirection = 'right';
    let food = generateFood();

    // Colors
    const colors = {
        background: '#222',
        snake: '#4CAF50',
        snakeHead: '#45a049',
        food: '#f44336',
        grid: '#333'
    };

    // Initialize game
    function init() {
        snake = [
            { x: Math.floor(gridWidth / 2), y: Math.floor(gridHeight / 2) }
        ];
        direction = 'right';
        nextDirection = 'right';
        score = 0;
        scoreElement.textContent = score;
        gameSpeed = 150;
        food = generateFood();
        drawGame();
    }

    // Generate food at random position
    function generateFood() {
        let newFood;
        let foodOnSnake;
        
        do {
            foodOnSnake = false;
            newFood = {
                x: Math.floor(Math.random() * gridWidth),
                y: Math.floor(Math.random() * gridHeight)
            };
            
            // Check if food is on snake
            for (let segment of snake) {
                if (segment.x === newFood.x && segment.y === newFood.y) {
                    foodOnSnake = true;
                    break;
                }
            }
        } while (foodOnSnake);
        
        return newFood;
    }

    // Draw game elements
    function drawGame() {
        // Clear canvas
        ctx.fillStyle = colors.background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid (optional)
        drawGrid();
        
        // Draw food
        ctx.fillStyle = colors.food;
        ctx.fillRect(
            food.x * gridSize,
            food.y * gridSize,
            gridSize,
            gridSize
        );
        
        // Draw snake
        snake.forEach((segment, index) => {
            // Different color for head
            ctx.fillStyle = index === 0 ? colors.snakeHead : colors.snake;
            ctx.fillRect(
                segment.x * gridSize,
                segment.y * gridSize,
                gridSize,
                gridSize
            );
            
            // Add a small border to make segments distinct
            ctx.strokeStyle = colors.background;
            ctx.strokeRect(
                segment.x * gridSize,
                segment.y * gridSize,
                gridSize,
                gridSize
            );
        });
    }

    // Draw grid lines
    function drawGrid() {
        ctx.strokeStyle = colors.grid;
        ctx.lineWidth = 0.5;
        
        // Vertical lines
        for (let x = 0; x <= canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y <= canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }

    // Game loop
    function gameLoop() {
        // Update direction from nextDirection
        direction = nextDirection;
        
        // Get current head position
        const head = { ...snake[0] };
        
        // Update head position based on direction
        switch (direction) {
            case 'up':
                head.y -= 1;
                break;
            case 'down':
                head.y += 1;
                break;
            case 'left':
                head.x -= 1;
                break;
            case 'right':
                head.x += 1;
                break;
        }
        
        // Check for collisions
        if (checkCollision(head)) {
            gameOver();
            return;
        }
        
        // Add new head to snake
        snake.unshift(head);
        
        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
            // Increase score
            score += 10;
            scoreElement.textContent = score;
            
            // Update high score if needed
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            // Generate new food
            food = generateFood();
            
            // Increase game speed
            if (score % 50 === 0 && gameSpeed > 50) {
                gameSpeed -= 10;
                clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, gameSpeed);
            }
        } else {
            // Remove tail if snake didn't eat food
            snake.pop();
        }
        
        // Draw updated game
        drawGame();
    }

    // Check for collisions with walls or self
    function checkCollision(head) {
        // Check wall collisions
        if (
            head.x < 0 ||
            head.y < 0 ||
            head.x >= gridWidth ||
            head.y >= gridHeight
        ) {
            return true;
        }
        
        // Check self collision (skip the last segment as it will be removed)
        for (let i = 0; i < snake.length - 1; i++) {
            if (snake[i].x === head.x && snake[i].y === head.y) {
                return true;
            }
        }
        
        return false;
    }

    // Game over function
    function gameOver() {
        clearInterval(gameInterval);
        gameRunning = false;
        startBtn.disabled = false;
        
        // Display game over message
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '30px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 15);
        
        ctx.font = '20px Arial';
        ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    }

    // Start game
    function startGame() {
        if (!gameRunning) {
            init();
            gameRunning = true;
            startBtn.disabled = true;
            gameInterval = setInterval(gameLoop, gameSpeed);
        }
    }

    // Event listeners
    startBtn.addEventListener('click', startGame);
    
    restartBtn.addEventListener('click', () => {
        clearInterval(gameInterval);
        startGame();
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        // Prevent default behavior for arrow keys
        if ([37, 38, 39, 40].includes(e.keyCode)) {
            e.preventDefault();
        }
        
        // Update direction based on key press
        // Prevent 180-degree turns
        switch (e.keyCode) {
            case 38: // Up arrow
            case 87: // W key
                if (direction !== 'down') nextDirection = 'up';
                break;
            case 40: // Down arrow
            case 83: // S key
                if (direction !== 'up') nextDirection = 'down';
                break;
            case 37: // Left arrow
            case 65: // A key
                if (direction !== 'right') nextDirection = 'left';
                break;
            case 39: // Right arrow
            case 68: // D key
                if (direction !== 'left') nextDirection = 'right';
                break;
            case 32: // Space bar
                if (!gameRunning) startGame();
                break;
        }
    });

    // Initial draw
    init();
});