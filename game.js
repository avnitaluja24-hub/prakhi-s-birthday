const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 600;

const TARGET_SCORE = 6; // set to 1 while testing, then back to 6
const START_LIVES = 1;

// ===== EDIT THESE: your personal content =====
const CARD_TITLE = "Happiest Birthday, Cutuu!";
const CARD_LINES = [
  "You are the best blessing for me 🥰",
  "Life is way too difficult without u,",
  "tu hota h toh it feels complete 💞",
  "like someone has my back always 🫶",
  "Do not leave me ever 🥺",
  "I wanna stay with u 💕",
  "Tere saare birthdays special",
  "banana is my responsibility 😌 hehehe",
  "Loveeee uuu sooo muchhh 😘💗",
  "My fav fav hooman being 🧸💖",
];

const COUPONS = [
  "🎬 One movie night, your pick",
  "🍕 One date, my treat",
  "💌 One wish, I will make it happen",
];

// The bouquet: e = flower, x/y = position, s = size, d = delay before it blooms
const FLOWERS = [
  { e: "🌷", x: 105, y: 300, s: 50, d: 0 },
  { e: "🌷", x: 295, y: 300, s: 50, d: 8 },
  { e: "🌸", x: 150, y: 255, s: 56, d: 16 },
  { e: "🌸", x: 250, y: 255, s: 56, d: 24 },
  { e: "🌹", x: 200, y: 215, s: 66, d: 32 },
  { e: "🌺", x: 140, y: 330, s: 52, d: 40 },
  { e: "🌺", x: 260, y: 330, s: 52, d: 48 },
  { e: "🌹", x: 200, y: 310, s: 72, d: 56 },
];
// =============================================

// STATE
const player = { x: 164, y: 530, w: 72, h: 40, speed: 6 };
let items = [];
let spawnTimer = 0;
let score = 0;
let lives = START_LIVES;
let confetti = [];
let bloomTimer = 0; // frames since the bouquet appeared
let gameState = "start"; // "start", "playing", "lost", "won", "bouquet", "gifts"

const goodItems = ["❤️", "🎁", "🍫", "🎂", "⭐"];
const badItems = ["🪲", "🌶️"];

// ---------- INPUT ----------
const keys = {};
document.addEventListener("keydown", (e) => {
  keys[e.key] = true;
});
document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

function toCanvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) * canvas.width) / rect.width,
    y: ((e.clientY - rect.top) * canvas.height) / rect.height,
  };
}

canvas.addEventListener("pointermove", (e) => {
  if (gameState !== "playing") return;
  const p = toCanvasPoint(e);
  player.x = p.x - player.w / 2;
});

function goToBouquet() {
  bloomTimer = 0;
  gameState = "bouquet";
}

function goToGifts() {
  gameState = "gifts";
}

function goToStart() {
  items = [];
  confetti = [];
  gameState = "start";
}

// Which buttons exist depends on the game state
function getButtons() {
  if (gameState === "start")
    return [{ label: "Play", x: 130, y: 380, w: 140, h: 48, action: resetGame }];

  if (gameState === "lost")
    return [{ label: "Try again", x: 130, y: 350, w: 140, h: 48, action: resetGame }];

  if (gameState === "won")
    return [{ label: "Next ➜", x: 270, y: 512, w: 95, h: 38, action: goToBouquet }];

  if (gameState === "bouquet")
    return [{ label: "Next ➜", x: 270, y: 512, w: 95, h: 38, action: goToGifts }];

  if (gameState === "gifts")
    return [{ label: "Back to start", x: 120, y: 495, w: 160, h: 44, action: goToStart }];

  return [];
}

canvas.addEventListener("pointerdown", (e) => {
  const p = toCanvasPoint(e);
  for (const b of getButtons()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      break;
    }
  }
});

// ---------- GAME LOGIC ----------
function resetGame() {
  items = [];
  confetti = [];
  spawnTimer = 0;
  score = 0;
  lives = START_LIVES;
  player.x = 164;
  gameState = "playing";
}

function startConfetti() {
  const colors = ["#c8203f", "#e58a9b", "#f6e7d0", "#5b7bd6"];
  confetti = [];
  for (let i = 0; i < 80; i++) {
    confetti.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      speed: 1.5 + Math.random() * 3,
      size: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
}

function spawnItem() {
  const isBad = Math.random() < 0.22;
  items.push({
    x: 24 + Math.random() * (canvas.width - 48),
    y: -30,
    size: 34,
    speed: 2 + Math.random() * 2,
    bad: isBad,
    emoji: isBad
      ? badItems[Math.floor(Math.random() * badItems.length)]
      : goodItems[Math.floor(Math.random() * goodItems.length)],
  });
}

function isCaught(item) {
  const half = item.size / 2;
  return (
    item.y + half >= player.y &&
    item.y - half <= player.y + player.h &&
    item.x >= player.x - half &&
    item.x <= player.x + player.w + half
  );
}

function update() {
  // Confetti keeps falling on the card, bouquet and gifts screens
  for (const piece of confetti) {
    piece.y += piece.speed;
    piece.x += Math.sin(piece.y / 20);
    if (piece.y > canvas.height) piece.y = -10;
  }

  if (gameState === "bouquet") bloomTimer++; // drives the blooming animation

  if (gameState !== "playing") return;

  if (keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["ArrowRight"]) player.x += player.speed;

  if (player.x < 0) player.x = 0;
  if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

  spawnTimer++;
  if (spawnTimer >= 40) {
    spawnItem();
    spawnTimer = 0;
  }

  for (const item of items) {
    item.y += item.speed;
  }

  items = items.filter((item) => {
    if (isCaught(item)) {
      if (item.bad) {
        lives--;
        if (lives <= 0) gameState = "lost";
      } else {
        score++;
        if (score >= TARGET_SCORE) {
          gameState = "won";
          startConfetti();
        }
      }
      return false;
    }
    return item.y < canvas.height + 40;
  });
}

// ---------- DRAWING ----------
function dim() {
  ctx.fillStyle = "rgba(11, 18, 48, 0.88)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawButton(b) {
  ctx.fillStyle = "#c8203f";
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 22);
  ctx.fill();
  ctx.fillStyle = "#f6e7d0";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
}

function drawConfetti() {
  for (const piece of confetti) {
    ctx.fillStyle = piece.color;
    ctx.fillRect(piece.x, piece.y, piece.size, piece.size * 1.6);
  }
}

function drawCard() {
  ctx.fillStyle = "#5a0f2e"; // wine
  ctx.strokeStyle = "#e58a9b"; // dusty rose
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(25, 40, 350, 520, 20);
  ctx.fill();
  ctx.stroke();
}

function drawBouquet() {
  // 1. stems: a green line from each flower down to one point
  ctx.strokeStyle = "#3f7d58";
  ctx.lineWidth = 4;
  for (const f of FLOWERS) {
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.lineTo(200, 430);
    ctx.stroke();
  }

  // 2. the wrapping paper (a triangle)
  ctx.fillStyle = "#e58a9b";
  ctx.strokeStyle = "#f6e7d0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(105, 340);
  ctx.lineTo(295, 340);
  ctx.lineTo(200, 462);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. flowers, each one grows from nothing after its own delay
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const f of FLOWERS) {
    const t = Math.min(1, Math.max(0, (bloomTimer - f.d) / 30));
    const eased = 1 - (1 - t) * (1 - t);
    if (eased > 0) {
      ctx.font = Math.floor(f.s * eased) + "px serif";
      ctx.fillText(f.e, f.x, f.y);
    }
  }

  // 4. the bow
  ctx.font = "40px serif";
  ctx.fillText("🎀", 200, 392);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Falling items and basket
  ctx.font = "34px serif";
  for (const item of items) {
    ctx.fillText(item.emoji, item.x, item.y);
  }
  ctx.font = "56px serif";
  ctx.fillText("🧺", player.x + player.w / 2, player.y + player.h / 2);

  // Score
  if (gameState === "playing") {
    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = "#f6e7d0";
    ctx.textAlign = "left";
    ctx.fillText(score + " / " + TARGET_SCORE, 16, 30);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // START SCREEN
  if (gameState === "start") {
    dim();
    ctx.fillStyle = "#f6e7d0";
    ctx.font = "bold 34px serif";
    ctx.fillText("Catch the Memories", canvas.width / 2, 190, 340);
    ctx.font = "18px sans-serif";
    ctx.fillText("Catch the good stuff 🎁", canvas.width / 2, 260);
    ctx.fillText("Dodge the bugs 🪲", canvas.width / 2, 295);
    ctx.fillText("Collect " + TARGET_SCORE + " to unlock your gift", canvas.width / 2, 330);
  }

  // LOST SCREEN
  if (gameState === "lost") {
    dim();
    ctx.fillStyle = "#f6e7d0";
    ctx.font = "bold 36px serif";
    ctx.fillText("Ouch!", canvas.width / 2, 250);
    ctx.font = "18px sans-serif";
    ctx.fillText("A bug got you 🪲", canvas.width / 2, 300);
  }

  // BIRTHDAY CARD
  if (gameState === "won") {
    dim();
    drawConfetti();
    drawCard();

    ctx.fillStyle = "#f6e7d0";
    ctx.font = "bold 26px serif";
    ctx.fillText(CARD_TITLE, canvas.width / 2, 90, 310);
    ctx.font = "38px serif";
    ctx.fillText("🎂", canvas.width / 2, 140);

    ctx.font = "17px sans-serif";
    CARD_LINES.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, 190 + i * 28, 310);
    });
  }

  // BOUQUET
  if (gameState === "bouquet") {
    dim();
    drawConfetti();
    drawCard();

    ctx.fillStyle = "#f6e7d0";
    ctx.font = "bold 26px serif";
    ctx.fillText("For you, Cutuu 💐", canvas.width / 2, 90, 310);

    drawBouquet();

    ctx.fillStyle = "#e58a9b";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Picked just for you ❤️", canvas.width / 2, 495);
  }

  // GIFTS SCREEN
  if (gameState === "gifts") {
    dim();
    drawConfetti();
    drawCard();

    ctx.fillStyle = "#f6e7d0";
    ctx.font = "bold 26px serif";
    ctx.fillText("Your birthday gifts 🎁", canvas.width / 2, 90, 310);

    ctx.font = "17px sans-serif";
    COUPONS.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, 190 + i * 75, 310);
    });
  }

  // Buttons are drawn last, on top of everything
  for (const b of getButtons()) drawButton(b);
}

// ---------- LOOP ----------
const STEP = 1000 / 60; // one game update every 16.67 ms
let lastTime = 0;
let accumulator = 0;

function loop(time) {
  if (!lastTime) lastTime = time;
  accumulator += Math.min(time - lastTime, 100); // cap it so a paused tab can't cause a huge jump
  lastTime = time;

  while (accumulator >= STEP) {
    update();
    accumulator -= STEP;
  }

  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);