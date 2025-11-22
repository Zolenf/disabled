export function loadMgame2Scene() {
  // Ładowanie grafiki (musi być wywołane raz, tutaj jest OK)
  loadSprite("virus", "sprites/wirus.png");
  loadSprite("kursor", "sprites/kursor.png");
  loadSprite("tarcza", "sprites/tarcza.png");

  scene("mgame2", () => {
    loadSound("mgames", "sprites/mgamesmus.mp3");
    const mgamesound = play("mgames", {
      volume: 0.4,
      loop: true,
    });

    // --- KONFIGURACJA ---
    const SPEED = 900;
    const VIRUS_SPEED = 400;
    const DATA_SPEED = 350;
    const SPAWN_RATE_VIRUS = 0.8;
    const SPAWN_RATE_DATA = 1.5;
    const TARGET_SCORE = 10;

    let score = 0;
    let isGameOver = false;

    // --- UI & TŁO ---
    add([rect(width(), height()), color(10, 10, 20), fixed()]);

    // Siatka
    for (let i = 0; i < width(); i += 40) {
      add([rect(1, height()), pos(i, 0), color(0, 50, 0), opacity(0.3)]);
    }

    add([
      text("ZBIERAJ TARCZE I UNIKAJ WIRUSÓW", { size: 32, font: "monospace" }),
      pos(center().x, 30),
      anchor("center"),
      color(0, 255, 255),
    ]);

    const scoreLabel = add([
      text("DANE: 0/10", { size: 24, font: "monospace" }),
      pos(20, 20),
      color(0, 255, 100),
    ]);

    add([
      text("STEROWANIE: STRZAŁKI < > | UNIKAJ CZERWONEGO", {
        size: 24,
        font: "monospace",
      }),
      pos(center().x, height() - 20),
      anchor("center"),
      color(150, 150, 150),
    ]);

    // --- GRACZ ---
    const player = add([
      sprite("kursor"),
      scale(3),
      pos(center().x, height() - 90),
      anchor("center"),
      area(),
      "player",
      { dir: 0 },
    ]);

    // --- LOGIKA SPAWNOWANIA ---

    loop(SPAWN_RATE_VIRUS, () => {
      if (isGameOver) return;

      const startX = rand(20, width() - 20);
      add([
        // NAPRAWA: Używamy sprite("virus") zamiast SpriteData
        sprite("virus"),
        scale(2.5), // Opcjonalnie: skalowanie jeśli grafika jest za duża
        pos(startX, -40),
        anchor("center"),
        area(), // area() automatycznie dopasuje się do grafiki
        // color(255, 50, 50), // Usuń kolor, jeśli używasz sprite'a (chyba że chcesz go zabarwić)
        move(DOWN, VIRUS_SPEED),
        offscreen({ destroy: true }),
        "virus",
      ]);
    });

    loop(SPAWN_RATE_DATA, () => {
      if (isGameOver) return;
      const startX = rand(20, width() - 20);
      add([
        sprite("tarcza"),
        pos(startX, -40),
        anchor("center"),
        area(),
        scale(3.5),
        move(DOWN, DATA_SPEED),
        offscreen({ destroy: true }),
        "data",
      ]);
    });

    // --- LOGIKA GRY ---

    onKeyDown("left", () => {
      if (player.pos.x > 50) player.move(-SPEED, 0);
    });

    onKeyDown("right", () => {
      if (player.pos.x < width() - 50) player.move(SPEED, 0);
    });

    // Kolizja z WIRUSEM
    player.onCollide("virus", (virus) => {
      destroy(virus);
      shake(10);

      score = 0;
      scoreLabel.text = `DANE: ${score}/${TARGET_SCORE}`;
      scoreLabel.color = rgb(255, 0, 0);

      wait(0.2, () => {
        if (scoreLabel) scoreLabel.color = rgb(0, 255, 100);
      });

      add([
        rect(width(), height()),
        pos(0, 0),
        color(255, 0, 0),
        opacity(0.4),
        lifespan(0.2, { fade: 0.5 }),
        fixed(),
        z(100),
      ]);

      add([
        text("WIRUS WYKRYTY!", { size: 24 }),
        pos(center()),
        anchor("center"),
        color(255, 0, 0),
        lifespan(1),
        opacity(1),
        move(vec2(0, -1), 50),
      ]);
    });

    player.onCollide("data", (data) => {
      destroy(data);
      score++;
      scoreLabel.text = `DANE: ${score}/${TARGET_SCORE}`;

      add([
        rect(width(), height()),
        color(0, 255, 100),
        opacity(0.1),
        lifespan(0.1),
        fixed(),
      ]);

      if (score >= TARGET_SCORE) {
        winGame();
      }
    });

    function winGame() {
      isGameOver = true;
      destroyAll("virus");
      destroyAll("data");

      add([
        rect(500, 200, { radius: 10 }),
        pos(center()),
        anchor("center"),
        color(0, 0, 0),
        outline(4, rgb(0, 255, 0)),
      ]);

      add([
        text("FIREWALL ZABEZPIECZONY", { size: 28 }),
        pos(center().x, center().y - 40),
        anchor("center"),
        color(0, 255, 0),
      ]);

      add([
        text("POŁOWA PINU:", { size: 20 }),
        pos(center().x, center().y + 20),
        anchor("center"),
        color(255, 255, 255),
      ]);

      add([
        text("90..", { size: 48 }),
        pos(center().x, center().y + 60),
        anchor("center"),
        color(255, 255, 0),
      ]);
      wait(3, () => {
        mgamesound.stop();
        go("lvl3");
      });
    }
  });
}
