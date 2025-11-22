export function loadMenuScene() {
  loadSprite("logo", "sprites/logo.png");

  scene("menu", () => {
    loadSound("game", "sprites/gameplaymus.mp3");
    const gamesound = play("game", {
      volume: 0.4,
      loop: true,
    });

    // --- TŁO ---
    add([rect(width(), height()), color(10, 10, 20), fixed()]);

    // Efekt siatki w tle (przesuwający się)
    loop(0.1, () => {
      add([
        rect(width(), 2),
        pos(0, rand(0, height())),
        color(0, 255, 255),
        opacity(0.1),
        move(DOWN, 50),
        lifespan(2),
      ]);
    });

    add([
      sprite("logo"),
      pos(center().x, center().y - 100),
      anchor("center"),
      scale(4),
    ]);

    // Tekstowe Logo (Placeholder)

    // --- PRZYCISK START ---
    const startBtn = add([
      text("NACISNIJ BY ZACZĄĆ.", { size: 32, font: "monospace" }),
      pos(center().x, center().y + 50),
      anchor("center"),
      color(0, 255, 100),
    ]);

    // Efekt migania (Blink)
    loop(0.8, () => {
      startBtn.hidden = !startBtn.hidden;
    });

    // --- NOTATKA O ZOOMIE ---
    // Pasek tła dla notatki
    add([
      rect(width(), 50),
      pos(0, height() - 50),
      color(0, 0, 0),
      opacity(0.8),
    ]);

    // Tekst ostrzeżenia
    add([
      text(
        "⚠ UWAGA: ABY GRA DZIAŁAŁA POPRAWNIE, USTAW PRZYBLIŻENIE STRONY NA 50% ⚠",
        {
          size: 30,
          font: "monospace",
        }
      ),
      pos(center().x, height() - 330),
      anchor("center"),
      color(255, 50, 50), // Czerwony kolor ostrzegawczy
    ]);

    // --- INTERAKCJA ---

    // Przejście do gry po naciśnięciu czegokolwiek
    function startGame() {
      const fadeOutScreen = add([
        rect(width(), height()),
        color(0, 0, 0),
        pos(0, 0),
        fixed(),
        opacity(0), // Zaczynamy od przezroczystości
        z(9999),
      ]);

      // Animacja od 0 do 1 (pełna czerń)
      tween(
        0,
        1,
        1,
        (val) => (fadeOutScreen.opacity = val),
        easings.linear
      ).onEnd(() => {
        gamesound.stop();
        // Dopiero jak ekran jest czarny, zmieniamy scenę
        go("lvl1");
      });
    }

    onKeyPress(startGame);
    onMousePress(startGame);
    onTouchStart(startGame);
  });
}
