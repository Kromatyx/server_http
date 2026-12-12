const canvas = document.getElementById("snake");
const ctx = canvas.getContext("2d");
const scoreText = document.getElementById("score");

const CELL = 20;
const COUNT = canvas.width / CELL;

let snake, direction, turns, apple, score, over;

function reset() {
	snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
	direction = { x: 1, y: 0 };
	turns = [];
	score = 0;
	over = false;
	placeApple();
}

function placeApple() {
	const free = [];
	for (let x = 0; x < COUNT; x++) {
		for (let y = 0; y < COUNT; y++) {
			if (!snake.some(s => s.x === x && s.y === y)) free.push({ x, y });
		}
	}
	apple = free[Math.floor(Math.random() * free.length)];
}

function step() {
	if (over) return;
	direction = turns.shift() || direction;

	const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
	const eats = apple && head.x === apple.x && head.y === apple.y;
	// La queue avance pendant ce tour, sauf si le serpent grandit
	const body = eats ? snake : snake.slice(0, -1);

	const hitsWall = head.x < 0 || head.y < 0 || head.x >= COUNT || head.y >= COUNT;
	if (hitsWall || body.some(s => s.x === head.x && s.y === head.y)) {
		over = true;
	} else {
		snake = [head, ...body];
		if (eats) {
			score++;
			placeApple();
			over = !apple; // grille pleine
		}
	}
	draw();
}

function draw() {
	ctx.fillStyle = "#eef0ea";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	if (apple) {
		ctx.fillStyle = "#c0392b";
		ctx.beginPath();
		ctx.arc(apple.x * CELL + CELL / 2, apple.y * CELL + CELL / 2, CELL / 2 - 2, 0, 2 * Math.PI);
		ctx.fill();
	}

	ctx.fillStyle = "#526b5b";
	for (const s of snake) {
		ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
	}

	scoreText.textContent = over
		? `Perdu ! Score : ${score}. Appuie sur Espace pour rejouer.`
		: `Score : ${score}`;
}

const KEYS = {
	ArrowUp: { x: 0, y: -1 },
	ArrowDown: { x: 0, y: 1 },
	ArrowLeft: { x: -1, y: 0 },
	ArrowRight: { x: 1, y: 0 },
};

document.addEventListener("keydown", event => {
	if (event.code === "Space" && over) {
		event.preventDefault();
		reset();
		draw();
		return;
	}

	const turn = KEYS[event.key];
	if (!turn) return;
	event.preventDefault(); // empêche la page de défiler

	// Pas de demi-tour, et au plus deux virages en attente
	const last = turns[turns.length - 1] || direction;
	if (turns.length < 2 && turn.x !== -last.x && turn.y !== -last.y) {
		turns.push(turn);
	}
});

reset();
draw();
setInterval(step, 120);
