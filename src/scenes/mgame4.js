export function loadMgame4Scene() {
  loadSound("mgames", "sprites/mgamesmus.mp3");
  const mgamesound = play("mgames", {
    volume: 0.4,
    loop: true,
  });
  // --- ŁADOWANIE GRAFIK ---
  loadSprite("cookie", "sprites/cookie.png");
  loadSprite("wall", "sprites/szlaban.png");

  scene("mgame4", () => {
    // --- KONFIGURACJA ---
    const GRAVITY = 3200;
    const JUMP_FORCE = 800;
    const SPEED = 400;

    // Ustawiam bezpieczniejszą wartość otworu.
    const PIPE_OPEN = 400;
    const PIPE_MIN_HEIGHT = 80;
    const PIPE_WIDTH = 80;
    const TARGET_SCORE = 10;

    let score = 0;
    let isGameOver = false;

    setGravity(GRAVITY);

    // --- TŁO ---
    add([rect(width(), height()), color(10, 10, 20), fixed()]);

    // Paski w tle (efekt prędkości)
    loop(0.5, () => {
      if (isGameOver) return;
      add([
        rect(8, height()),
        pos(width(), 0),
        color(0, 50, 0),
        opacity(0.3),
        move(LEFT, SPEED * 0.5),
        offscreen({ destroy: true }),
      ]);
    });

    // Nagłówek
    add([
      text("OBROŃ PLIK COOKIE", { size: 40, font: "monospace" }),
      pos(center().x, 50),
      anchor("center"),
      color(0, 255, 255),
      z(10),
    ]);

    // Licznik
    const scoreLabel = add([
      text("ZABEZPIECZENIA: 0/10", { size: 32, font: "monospace" }),
      pos(30, 30),
      color(0, 255, 100),
      z(10),
    ]);

    // Instrukcja
    add([
      text("SPACJA / KLIK = SKOK", { size: 42   , font: "monospace" }),
      pos(center().x, height() - 40),
      anchor("center"),
      color(150, 150, 150),
      z(10),
    ]);

    // --- GRACZ (COOKIE) ---
    const player = add([
      sprite("cookie"),
      scale(5),
      pos(200, center().y),
      anchor("center"),
      area({ scale: 0.7 }),
      body(),
      "player",
    ]);

    // --- LOGIKA PRZESZKÓD (WALL) ---
    function spawnPipes() {
      if (isGameOver) return;

      const availableHeight = height() - PIPE_OPEN;
      const h1 = rand(PIPE_MIN_HEIGHT, availableHeight - PIPE_MIN_HEIGHT);
      const h2 = height() - h1 - PIPE_OPEN;
      const pad = 20;

      // Górna rura
      add([
        sprite("wall", {
          tiled: true,
          width: PIPE_WIDTH,
          height: h1 + pad,
        }),
        pos(width(), -pad),
        area(),
        move(LEFT, SPEED),
        offscreen({ destroy: true }),
        "pipe",
      ]);

      // Dolna rura
      add([
        sprite("wall", {
          tiled: true,
          width: PIPE_WIDTH,
          height: h2 + pad,
        }),
        pos(width(), h1 + PIPE_OPEN),
        area(),
        move(LEFT, SPEED),
        offscreen({ destroy: true }),
        "pipe",
        { passed: false },
      ]);
    }

    loop(1.5, spawnPipes);

    // --- STEROWANIE ---
    function jump() {
      if (isGameOver) return;
      player.jump(JUMP_FORCE);
    }

    onKeyPress("space", jump);
    onMousePress(jump);

    // --- KOLIZJE ---
    player.onCollide("pipe", () => {
      gameOver();
    });

    player.onUpdate(() => {
      if (player.pos.y > height() || player.pos.y < -50) {
        gameOver();
      }
    });

    onUpdate("pipe", (pipe) => {
      if (pipe.pos.x + PIPE_WIDTH < player.pos.x && pipe.passed === false) {
        pipe.passed = true;
        score++;
        scoreLabel.text = `ZABEZPIECZENIA: ${score}/${TARGET_SCORE}`;

        add([
          text("+1", { size: 40 }),
          pos(player.pos),
          color(0, 255, 0),
          move(vec2(0, -1), 150),
          opacity(0.8),
          lifespan(0.5),
          z(100),
        ]);

        if (score >= TARGET_SCORE) {
          winGame();
        }
      }
    });

    function gameOver() {
      if (isGameOver) return;
      isGameOver = true;
      shake(20);

      add([
        text("KOLIZJA! RESET SYSTEMU...", { size: 48 }),
        pos(center()),
        anchor("center"),
        color(255, 0, 0),
        z(100),
      ]);

      // Usunięto instrukcję wyjścia, dodano restart
      wait(1, () => {
        mgamesound.stop();
        go("mgame4");
      });
    }

    function winGame() {
      if (isGameOver) return;
      isGameOver = true;
      destroyAll("pipe");
      setGravity(0);

      add([
        rect(700, 300, { radius: 12 }),
        pos(center()),
        anchor("center"),
        color(0, 0, 0),
        outline(6, rgb(0, 255, 0)),
        z(100),
      ]);

      add([
        text("OBRONIŁEŚ CIASTECZKO", { size: 48 }),
        pos(center().x, center().y - 60),
        anchor("center"),
        color(0, 255, 0),
        z(101),
      ]);

      add([
        text("OSTATNIA CZĘŚĆ PINU:", { size: 32 }),
        pos(center().x, center().y + 20),
        anchor("center"),
        color(255, 255, 255),
        z(101),
      ]);

      add([
        text("..63", { size: 64 }),
        pos(center().x, center().y + 80),
        anchor("center"),
        color(255, 255, 0),
        z(101),
      ]);

      add([
        text("(ENTER) WYJŚCIE", { size: 24 }),
        pos(center().x, center().y + 140),
        anchor("center"),
        color(150, 150, 150),
        z(101),
      ]);
    }

    onKeyPress("enter", () => {
      if (isGameOver) {
        mgamesound.stop();
        go("lvl4");
      }
    });
  });
}
