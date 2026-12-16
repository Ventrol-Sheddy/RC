const game = document.getElementById("game");
const road = document.querySelector(".road");
const player = document.getElementById("player");

const scoreDisplay = document.getElementById("score");
const speedDisplay = document.getElementById("speed");
const livesDisplay = document.getElementById("lives");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const pauseScreen = document.getElementById("pauseScreen");

const finalScore = document.getElementById("finalScore");
const bestScoreDisplay = document.getElementById("bestScore");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const pauseButton = document.getElementById("pauseButton");
const resumeButton = document.getElementById("resumeButton");

const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");

const roadLines = document.querySelectorAll(".road-line");


/* ==============================
   GAME VARIABLES
============================== */

let gameRunning = false;
let paused = false;

let score = 0;
let lives = 3;
let speed = 5;

let playerLane = 1;

let enemies = [];

let lastEnemyTime = 0;
let animationFrame;

let bestScore =
    Number(localStorage.getItem("racingBestScore")) || 0;

bestScoreDisplay.textContent = bestScore;


/* ==============================
   LANES
============================== */

function getLanePosition(lane) {

    const roadWidth = road.clientWidth;

    const laneWidth = roadWidth / 3;

    return (
        laneWidth * lane +
        laneWidth / 2 -
        32
    );
}


/* ==============================
   PLAYER
============================== */

function updatePlayer() {

    const x = getLanePosition(playerLane);

    player.style.left = `${x}px`;

    player.style.transform = "none";
}


function moveLeft() {

    if (!gameRunning || paused) return;

    if (playerLane > 0) {
        playerLane--;
        updatePlayer();
    }
}


function moveRight() {

    if (!gameRunning || paused) return;

    if (playerLane < 2) {
        playerLane++;
        updatePlayer();
    }
}


/* ==============================
   ROAD ANIMATION
============================== */

let roadOffset = 0;

function animateRoad() {

    roadOffset += speed;

    roadLines.forEach((line, index) => {

        let position =
            (roadOffset + index * 210) % 750;

        line.style.top =
            `${position - 100}px`;
    });
}


/* ==============================
   CREATE ENEMY
============================== */

function createEnemy() {

    const enemy = document.createElement("div");

    enemy.className = "enemy";

    const cars = [
        "🚙",
        "🚕",
        "🚓",
        "🚐",
        "🚗"
    ];

    enemy.textContent =
        cars[Math.floor(Math.random() * cars.length)];

    const lane =
        Math.floor(Math.random() * 3);

    enemy.dataset.lane = lane;

    enemy.style.left =
        `${getLanePosition(lane)}px`;

    enemy.style.top = "-120px";

    road.appendChild(enemy);

    enemies.push({
        element: enemy,
        lane: lane,
        y: -120,
        speed:
            speed * 0.7 +
            Math.random() * 2
    });
}


/* ==============================
   MOVE ENEMIES
============================== */

function moveEnemies() {

    for (let i = enemies.length - 1; i >= 0; i--) {

        const enemy = enemies[i];

        enemy.y += enemy.speed;

        enemy.element.style.top =
            `${enemy.y}px`;

        /* Collision */

        if (checkCollision(enemy.element, player)) {

            enemy.element.remove();

            enemies.splice(i, 1);

            lives--;

            updateStats();

            if (lives <= 0) {
                endGame();
            }

            continue;
        }

        /* Enemy passed player */

        if (enemy.y > road.clientHeight) {

            enemy.element.remove();

            enemies.splice(i, 1);

            score += 10;

            increaseDifficulty();

            updateStats();
        }
    }
}


/* ==============================
   COLLISION DETECTION
============================== */

function checkCollision(a, b) {

    const rectA =
        a.getBoundingClientRect();

    const rectB =
        b.getBoundingClientRect();

    return (
        rectA.left < rectB.right &&
        rectA.right > rectB.left &&
        rectA.top < rectB.bottom &&
        rectA.bottom > rectB.top
    );
}


/* ==============================
   DIFFICULTY
============================== */

function increaseDifficulty() {

    speed =
        5 +
        Math.floor(score / 100);

    speed =
        Math.min(speed, 18);
}


/* ==============================
   GAME LOOP
============================== */

function gameLoop(time) {

    if (!gameRunning) {
        return;
    }

    if (paused) {

        animationFrame =
            requestAnimationFrame(gameLoop);

        return;
    }

    animateRoad();

    const enemyDelay =
        Math.max(
            400,
            1200 - speed * 45
        );

    if (time - lastEnemyTime > enemyDelay) {

        createEnemy();

        lastEnemyTime = time;
    }

    moveEnemies();

    animationFrame =
        requestAnimationFrame(gameLoop);
}


/* ==============================
   START GAME
============================== */

function startGame() {

    score = 0;
    lives = 3;
    speed = 5;

    playerLane = 1;

    gameRunning = true;
    paused = false;

    enemies.forEach(enemy => {
        enemy.element.remove();
    });

    enemies = [];

    updatePlayer();
    updateStats();

    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");

    lastEnemyTime = performance.now();

    cancelAnimationFrame(animationFrame);

    animationFrame =
        requestAnimationFrame(gameLoop);
}


/* ==============================
   GAME OVER
============================== */

function endGame() {

    gameRunning = false;

    cancelAnimationFrame(animationFrame);

    finalScore.textContent = score;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem(
            "racingBestScore",
            bestScore
        );
    }

    bestScoreDisplay.textContent =
        bestScore;

    gameOverScreen.classList.remove("hidden");
}


/* ==============================
   PAUSE
============================== */

function togglePause() {

    if (!gameRunning) return;

    paused = !paused;

    if (paused) {

        pauseScreen.classList.remove("hidden");

    } else {

        pauseScreen.classList.add("hidden");
    }
}


/* ==============================
   STATS
============================== */

function updateStats() {

    scoreDisplay.textContent =
        score;

    speedDisplay.textContent =
        speed;

    livesDisplay.textContent =
        "❤️".repeat(lives) +
        "🖤".repeat(3 - lives);
}


/* ==============================
   KEYBOARD
============================== */

document.addEventListener(
    "keydown",
    event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            moveLeft();
        }

        if (event.key === "ArrowRight") {

            event.preventDefault();

            moveRight();
        }

        if (event.key === " ") {

            event.preventDefault();

            togglePause();
        }
    }
);


/* ==============================
   BUTTON CONTROLS
============================== */

leftButton.addEventListener(
    "click",
    moveLeft
);

rightButton.addEventListener(
    "click",
    moveRight
);

pauseButton.addEventListener(
    "click",
    togglePause
);

resumeButton.addEventListener(
    "click",
    togglePause
);

startButton.addEventListener(
    "click",
    startGame
);

restartButton.addEventListener(
    "click",
    startGame
);


/* ==============================
   RESIZE
============================== */

window.addEventListener(
    "resize",
    updatePlayer
);


/* ==============================
   INITIALIZE
============================== */

updatePlayer();
updateStats();