export function loadMgame5Scene() {
  scene("mgame5", () => {
    setGravity(0);
    // --- KONFIGURACJA ---
    const WIN_ROUNDS = 3;

    loadSound("mgames", "sprites/mgamesmus.mp3");
    const mgamesound = play("mgames", {
      volume: 0.4,
      loop: true,
    });

    // Parametry dla każdego poziomu
    const LEVELS = [
      { speed: 140, size: 60 }, // Wolno, szeroki kąt (łatwo)
      { speed: 200, size: 40 }, // Średnio
      { speed: 300, size: 30 }, // Szybko, wąski kąt (trudno)
    ];

    let currentLevelIdx = 0;
    let isSpinning = true;
    let lockRotation = 0;
    let isGameOver = false; // Flaga końca gry

    // Losujemy startowy kąt celu
    let targetAngle = rand(45, 315);

    // --- UI & TŁO ---
    add([rect(width(), height()), color(10, 10, 20), fixed()]);

    // Nagłówek
    add([
      text("ŁAMANIE ZABEZPIECZEŃ", { size: 32, font: "monospace" }),
      pos(center().x, 50),
      anchor("center"),
      color(0, 255, 255),
    ]);

    // Instrukcja
    const instructionLabel = add([
      text("NACIŚNIJ (SPACJA) W ZIELONEJ STREFIE", {
        size: 20,
        font: "monospace",
      }),
      pos(center().x, height() - 50),
      anchor("center"),
      color(150, 150, 150),
    ]);

    // Wskaźnik poziomu
    const levelLabel = add([
      text(`POZIOM ZABEZPIECZEŃ: 1/${WIN_ROUNDS}`, {
        size: 24,
        font: "monospace",
      }),
      pos(center().x, 100),
      anchor("center"),
      color(0, 255, 100),
    ]);

    // --- GŁÓWNY ZAMEK ---

    const LOCK_RADIUS = 150;

    // Kontener zamka (to on się będzie kręcił)
    const lockContainer = add([
      pos(center()),
      rotate(0),
      anchor("center"),
      "lock",
    ]);

    // 1. Tło zamka (Ciemne koło)
    lockContainer.add([
      circle(LOCK_RADIUS),
      color(20, 20, 30),
      outline(4, rgb(100, 100, 100)),
      anchor("center"),
    ]);

    // 2. STREFA CELU (Target Zone) - Rysowana jako wycinek koła
    const targetZone = lockContainer.add([
      pos(0, 0),
      rotate(targetAngle),
      anchor("center"),
      {
        draw() {
          // NAPRAWA BŁĘDU: Zabezpieczenie przed wyjściem poza tablicę poziomów
          if (currentLevelIdx >= LEVELS.length) return;

          const levelData = LEVELS[currentLevelIdx];
          const angleWidth = levelData.size;

          const pts = [vec2(0, 0)];
          const steps = 20;
          const startDeg = -angleWidth / 2;
          const endDeg = angleWidth / 2;

          for (let i = 0; i <= steps; i++) {
            const a = startDeg + (endDeg - startDeg) * (i / steps);
            const rad = deg2rad(a);
            pts.push(
              vec2(Math.cos(rad) * LOCK_RADIUS, Math.sin(rad) * LOCK_RADIUS)
            );
          }

          drawPolygon({
            pts: pts,
            color: rgb(0, 200, 0), // Zielona strefa
            opacity: 0.6,
          });
        },
      },
    ]);

    // 3. Środek zamka
    lockContainer.add([
      circle(20),
      color(50, 50, 50),
      outline(2, rgb(200, 200, 200)),
      anchor("center"),
    ]);

    // --- STRZAŁKA (Marker) ---
    add([
      polygon([vec2(-15, -20), vec2(15, -20), vec2(0, 10)]),
      pos(center().x, center().y - LOCK_RADIUS - 20),
      color(255, 255, 0),
      outline(2, rgb(0, 0, 0)),
      anchor("center"),
      z(10),
    ]);

    // --- LOGIKA GRY ---

    onUpdate(() => {
      if (isSpinning && !isGameOver) {
        // Zabezpieczenie przed undefined w update
        if (currentLevelIdx >= LEVELS.length) return;

        const speed = LEVELS[currentLevelIdx].speed;
        lockRotation += speed * dt();

        if (lockRotation >= 360) lockRotation -= 360;

        lockContainer.angle = lockRotation;
      }
    });

    onKeyPress("space", () => {
      if (!isSpinning || isGameOver) return;
      checkHit();
    });

    onMousePress(() => {
      if (!isSpinning || isGameOver) return;
      checkHit();
    });

    function checkHit() {
      const globalTargetAngle = (lockRotation + targetAngle) % 360;
      const markerAngle = 270;

      let diff = Math.abs(globalTargetAngle - markerAngle);
      if (diff > 180) diff = 360 - diff;

      // Zabezpieczenie
      if (currentLevelIdx >= LEVELS.length) return;
      const tolerance = LEVELS[currentLevelIdx].size / 2;

      if (diff <= tolerance) {
        handleSuccess();
      } else {
        handleFail();
      }
    }

    function handleSuccess() {
      isSpinning = false;
      shake(5);

      // Błysk sukcesu
      add([
        circle(LOCK_RADIUS),
        pos(center()),
        anchor("center"),
        color(0, 255, 0),
        opacity(0.3),
        lifespan(0.3),
      ]);

      currentLevelIdx++;

      if (currentLevelIdx >= WIN_ROUNDS) {
        // Wygrana - czekamy chwilę, potem niszczymy zamek i pokazujemy ekran wygranej
        wait(0.5, () => {
          destroy(lockContainer); // Usuwamy zamek, żeby nie powodował błędów rysowania
          winGame();
        });
      } else {
        instructionLabel.text = "DOBRZE! PRZYGOTUJ SIĘ...";
        instructionLabel.color = rgb(0, 255, 0);

        wait(1, () => {
          resetRound();
        });
      }
    }

    function handleFail() {
      isSpinning = false;
      isGameOver = true; // Blokujemy grę
      shake(20);

      // Błysk błędu
      add([
        circle(LOCK_RADIUS),
        pos(center()),
        anchor("center"),
        color(255, 0, 0),
        opacity(0.5),
        lifespan(0.5),
      ]);

      // Ekran przegranej (Reset)
      wait(0.5, () => {
        add([
          rect(600, 300, { radius: 12 }),
          pos(center()),
          anchor("center"),
          color(0, 0, 0),
          outline(6, rgb(255, 0, 0)),
          z(100),
        ]);

        add([
          text("BŁĄD KRYTYCZNY", { size: 40, font: "monospace" }),
          pos(center().x, center().y - 40),
          anchor("center"),
          color(255, 0, 0),
          z(101),
        ]);

        add([
          text("(R) SPRÓBUJ PONOWNIE", { size: 24, font: "monospace" }),
          pos(center().x, center().y + 40),
          anchor("center"),
          color(255, 255, 255),
          z(101),
        ]);
      });
    }

    function resetRound() {
      isSpinning = true;
      targetAngle = rand(45, 315);
      targetZone.angle = targetAngle;

      lockRotation = 0;
      lockContainer.angle = 0;

      levelLabel.text = `POZIOM ZABEZPIECZEŃ: ${
        currentLevelIdx + 1
      }/${WIN_ROUNDS}`;
      instructionLabel.text = "TRAF W ZIELONE!";
      instructionLabel.color = rgb(150, 150, 150);
    }

    function winGame() {
      isGameOver = true; // Zatrzymujemy logikę gry

      add([
        rect(600, 300, { radius: 12 }),
        pos(center()),
        anchor("center"),
        color(0, 0, 0),
        outline(6, rgb(0, 255, 0)),
        z(100),
      ]);

      add([
        text("ZABEZPIECZENIA ZŁAMANE", { size: 36, font: "monospace" }),
        pos(center().x, center().y - 50),
        anchor("center"),
        color(0, 255, 0),
        z(101),
      ]);

      add([
        text("PIERWSZA ĆZEŚĆ PINU:", { size: 24, font: "monospace" }),
        pos(center().x, center().y + 20),
        anchor("center"),
        color(255, 255, 255),
        z(101),
      ]);

      add([
        text("88..", { size: 64, font: "monospace" }),
        pos(center().x, center().y + 80),
        anchor("center"),
        color(255, 255, 0),
        z(101),
      ]);

      add([
        text("(ENTER) WYJŚCIE", { size: 20, font: "monospace" }),
        pos(center().x, center().y + 130),
        anchor("center"),
        color(100, 100, 100),
        z(101),
      ]);
    }

    // Restart po przegranej
    onKeyPress("r", () => {
      if (isGameOver && currentLevelIdx < WIN_ROUNDS) {
        mgamesound.stop();
        // Tylko jeśli przegrałeś, nie wygrałeś
        go("mgame5");
      }
    });

    // Wyjście
    onKeyPress("enter", () => {
      if (isGameOver) {
        mgamesound.stop();
        go("lvl4");
      }
    });
  });
}
