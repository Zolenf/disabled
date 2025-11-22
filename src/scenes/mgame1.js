export function loadMgame1Scene() {
  scene("mgame1", () => {
    loadSound("mgames", "sprites/mgamesmus.mp3");
    const mgamesound = play("mgames", {
      volume: 0.4,
      loop: true,
    });
    mgamesound.play();

    // --- KONFIGURACJA KOLORÓW ---
    const NEON_GREEN = rgb(0, 255, 100);
    const NEON_RED = rgb(255, 50, 50);
    const NEON_YELLOW = rgb(255, 255, 0);
    const DARK_BG = rgb(10, 10, 15);
    const TERMINAL_BG = rgb(20, 20, 25);

    // --- ZMIENNE GRY ---
    const COMMANDS = [
      "sudo",
      "ping",
      "root",
      "exec",
      "init",
      "kill",
      "void",
      "sync",
      "exit",
      "boot",
    ];

    const MAX_TIME = 5.0;
    const MAX_MISTAKES = 2;

    let timeLeft = MAX_TIME;
    let points = 0;
    let mistakes = 0;
    let currentWord = choose(COMMANDS);
    let userInput = "";
    let isGameActive = true;

    // --- UI: TŁO I RAMKI ---

    add([rect(width(), height()), color(DARK_BG), fixed()]);

    // Okno terminala (POWIĘKSZONE)
    add([
      rect(1200, 800, { radius: 16 }), // 2x większe
      pos(center()),
      anchor("center"),
      color(TERMINAL_BG),
      outline(8, NEON_GREEN), // Grubsza ramka
    ]);

    // --- UI: ELEMENTY INTERFEJSU ---

    // 1. Punkty
    const scoreLabel = add([
      text("PKT: 00/10", { size: 48, font: "monospace" }), // Czcionka 24 -> 48
      pos(center().x - 400, center().y - 300), // Zwiększony rozstaw
      color(NEON_GREEN),
    ]);

    // 2. Licznik Błędów
    const mistakesLabel = add([
      text(`BŁĘDY: 0/${MAX_MISTAKES}`, { size: 48, font: "monospace" }), // Czcionka 24 -> 48
      pos(center().x + 200, center().y - 300), // Zwiększony rozstaw
      color(NEON_RED),
    ]);

    // 3. Instrukcja
    const instructionLabel = add([
      text("WPISZ KOMENDE", {
        size: 52, // Czcionka 18 -> 32
        font: "monospace",
      }),
      pos(center().x, center().y - 200),
      anchor("center"),
      color(100, 100, 100),
    ]);

    // 4. Wzorzec słowa (CEL)
    const targetLabel = add([
      text(currentWord, { size: 120, font: "monospace" }), // Ogromne słowo (64 -> 120)
      pos(center().x, center().y - 20),
      anchor("center"),
      color(NEON_GREEN),
    ]);

    // 5. Tekst wpisywany
    const inputLabel = add([
      text("", { size: 80, font: "monospace" }), // Czcionka 48 -> 80
      pos(center().x, center().y + 120),
      anchor("center"),
      color(255, 255, 255),
    ]);

    // 6. Pasek czasu (POWIĘKSZONY)
    const BAR_WIDTH = 1000; // Było 500
    const BAR_HEIGHT = 20; // Było 10

    const timeBarBg = add([
      rect(BAR_WIDTH, BAR_HEIGHT),
      pos(center().x, center().y + 250),
      anchor("center"),
      color(50, 50, 50),
    ]);

    const timeBar = add([
      rect(BAR_WIDTH, BAR_HEIGHT),
      pos(center().x, center().y + 250),
      anchor("center"),
      color(NEON_GREEN),
    ]);

    // --- LOGIKA ---

    function handleMistake(reason) {
      mistakes++;
      mistakesLabel.text = `BŁĘDY: ${mistakes}/${MAX_MISTAKES}`;
      shake(20); // Mocniejszy shake dla dużej rozdzielczości

      userInput = "";
      inputLabel.text = "_";
      inputLabel.color = rgb(255, 255, 255);

      if (mistakes >= MAX_MISTAKES) {
        resetGameLoop();
      }
    }

    function resetGameLoop() {
      points = 0;
      mistakes = 0;
      timeLeft = MAX_TIME;

      scoreLabel.text = "PKT: 00/10";
      mistakesLabel.text = `BŁĘDY: 0/${MAX_MISTAKES}`;
      instructionLabel.text = "SYSTEM ZRESETOWANY!";
      instructionLabel.color = NEON_RED;

      currentWord = choose(COMMANDS);
      targetLabel.text = currentWord;

      shake(40);
      wait(1, () => {
        instructionLabel.text = "STATUS: OCZEKIWANIE NA KOMENDĘ...";
        instructionLabel.color = rgb(100, 100, 100);
      });
    }

    onCharInput((ch) => {
      if (!isGameActive) return;

      // Backspace handling hack (niektóre przeglądarki nie wysyłają backspace w charInput)
      // Tutaj tylko litery
      const expectedChar = currentWord[userInput.length];

      if (ch === expectedChar) {
        userInput += ch;
        inputLabel.text = userInput + "_";
        inputLabel.color = rgb(255, 255, 255);
      } else {
        inputLabel.color = NEON_RED;
        handleMistake("typo");
        return;
      }

      if (userInput === currentWord) {
        // Sukces
        userInput = "";
        inputLabel.text = "";
        points++;
        timeLeft = MAX_TIME;

        if (points >= 10) {
          finishGame();
        } else {
          currentWord = choose(COMMANDS);
          targetLabel.text = currentWord;
          scoreLabel.text = `PKT: ${points.toString().padStart(2, "0")}/10`;

          shake(5);
          // Efekt powiększenia (tween)
          targetLabel.scale = vec2(1.5);
          tween(
            targetLabel.scale,
            vec2(1),
            0.2,
            (p) => (targetLabel.scale = p),
            easings.easeOutQuad
          );
        }
      }
    });
    onUpdate(() => {
      if (!isGameActive) return;

      timeLeft -= dt();

      const timePercent = timeLeft / MAX_TIME;
      timeBar.width = BAR_WIDTH * timePercent; // Używamy nowej szerokości

      if (timePercent < 0.3) {
        const alertColor =
          wave(0, 1, time() * 10) > 0.5 ? NEON_RED : rgb(255, 100, 100);
        timeBar.color = NEON_RED;
        targetLabel.color = alertColor;
      } else {
        timeBar.color = NEON_GREEN;
        targetLabel.color = NEON_GREEN;
      }

      if (timeLeft <= 0) {
        timeLeft = MAX_TIME;
        handleMistake("timeout");
      }
    });

    function finishGame() {
      isGameActive = false;
      scoreLabel.text = "PKT: 10/10";

      destroy(targetLabel);
      destroy(inputLabel);
      destroy(timeBar);
      destroy(timeBarBg);
      destroy(scoreLabel);
      destroy(mistakesLabel);
      destroy(instructionLabel);

      add([
        text("DOSTĘP PRZYZNANY", { size: 80, font: "monospace" }), // 40 -> 80
        pos(center().x, center().y - 100),
        anchor("center"),
        color(NEON_GREEN),
      ]);

      add([
        text("PIN DO WINDY:", { size: 40, font: "monospace" }), // 24 -> 40
        pos(center().x, center().y + 50),
        anchor("center"),
        color(255, 255, 255),
      ]);

      add([
        text("7359", { size: 120, font: "monospace" }), // 64 -> 120
        pos(center().x, center().y + 150),
        anchor("center"),
        color(NEON_YELLOW),
      ]);

      // Po 3 sekundach wracamy do głównej gry
      wait(3, () => {
        mgamesound.stop();
        go("lvl2");
      });
    }
  });
}
