export function loadMgame3Scene() {
  scene("mgame3", () => {
    loadSound("mgames", "sprites/mgamesmus.mp3");
    const mgamesound = play("mgames", {
      volume: 0.4,
      loop: true,
    });

    // --- KONFIGURACJA ---
    const SECRET_WORD = "CZARNY";
    const WORD_LENGTH = 6;
    const MAX_ATTEMPTS = 6;

    // Kolory
    const C_EMPTY = rgb(0, 0, 0);
    const C_BORDER = rgb(0, 100, 0);
    const C_ACTIVE = rgb(0, 255, 255);
    const C_CORRECT = rgb(0, 255, 0);
    const C_PRESENT = rgb(255, 255, 0);
    const C_ABSENT = rgb(50, 50, 50);
    const C_TEXT = rgb(255, 255, 255);

    let currentRow = 0;
    let currentCol = 0;
    let isGameOver = false;
    let isChecking = false;

    const grid = [];

    // --- TŁO I UI ---
    add([rect(width(), height()), color(10, 10, 20), fixed()]);

    // Tytuł (Powiększony)
    add([
      text("WORDLE (PODPOWIEDŻ, KSYWKA WAŻNEJ OSOBISTOŚCI)", {
        size: 50,
        font: "monospace",
      }),
      pos(center().x, 60),
      anchor("center"),
      color(0, 255, 255),
    ]);

    // Instrukcja (Powiększona)
    add([
      text("WPISZ HASŁO I ZATWIERDŹ (ENTER)", { size: 36, font: "monospace" }),
      pos(center().x, height() - 40),
      anchor("center"),
      color(150, 150, 150),
    ]);

    // --- GENEROWANIE SIATKI (Powiększona) ---
    const boxSize = 80; // Zwiększono z 50
    const gap = 15; // Zwiększono z 10

    // Obliczanie startX, aby siatka była idealnie na środku
    const totalWidth = WORD_LENGTH * (boxSize + gap) - gap;
    const startX = center().x - totalWidth / 2 + boxSize / 2;
    const startY = 160; // Przesunięto niżej

    for (let r = 0; r < MAX_ATTEMPTS; r++) {
      grid[r] = [];
      for (let c = 0; c < WORD_LENGTH; c++) {
        const x = startX + c * (boxSize + gap);
        const y = startY + r * (boxSize + gap);

        // Kontener kratki
        const box = add([
          rect(boxSize, boxSize, { radius: 8 }),
          pos(x, y),
          anchor("center"),
          outline(3, C_BORDER),
          color(C_EMPTY),
          scale(1),
        ]);

        // Litera
        const letter = add([
          text("", { size: 50, font: "monospace" }), // Większa czcionka
          pos(x, y),
          anchor("center"),
          color(C_TEXT),
        ]);

        grid[r][c] = { bg: box, text: letter, char: "" };
      }
    }

    // Kursor
    const cursor = add([
      rect(boxSize + 6, boxSize + 6, { radius: 8, fill: false }),
      pos(0, 0),
      anchor("center"),
      outline(5, C_ACTIVE),
      opacity(0),
      z(10),
    ]);

    function updateCursor() {
      if (
        currentRow < MAX_ATTEMPTS &&
        currentCol < WORD_LENGTH &&
        !isGameOver &&
        !isChecking
      ) {
        const target = grid[currentRow][currentCol].bg.pos;
        cursor.pos = target;
        cursor.opacity = 1;
      } else {
        cursor.opacity = 0;
      }
    }

    loop(0.5, () => {
      if (cursor.opacity > 0) cursor.hidden = !cursor.hidden;
    });
    updateCursor();

    // --- INPUT ---
    onCharInput((ch) => {
      if (isGameOver || isChecking) return;

      const upperChar = ch.toUpperCase();
      const allowedChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZĄĆĘŁŃÓŚŹŻ";

      if (allowedChars.includes(upperChar)) {
        if (currentCol < WORD_LENGTH) {
          const cell = grid[currentRow][currentCol];
          cell.char = upperChar;
          cell.text.text = upperChar;

          cell.bg.scale = vec2(1.1);
          tween(
            cell.bg.scale,
            vec2(1),
            0.1,
            (p) => (cell.bg.scale = p),
            easings.easeOutQuad
          );

          currentCol++;
          updateCursor();
        }
      }
    });

    onKeyPress("backspace", () => {
      if (isGameOver || isChecking) return;
      if (currentCol > 0) {
        currentCol--;
        const cell = grid[currentRow][currentCol];
        cell.char = "";
        cell.text.text = "";

        cell.bg.scale = vec2(0.9);
        tween(cell.bg.scale, vec2(1), 0.1, (p) => (cell.bg.scale = p));

        updateCursor();
      }
    });

    onKeyPress("enter", () => {
      if (isGameOver || isChecking) return;

      if (currentCol < WORD_LENGTH) {
        shake(5);
        const msg = add([
          text("ZA KRÓTKIE!", { size: 40, font: "monospace" }), // Większy tekst
          pos(center()),
          anchor("center"),
          color(255, 50, 50),
          lifespan(1),
          move(vec2(0, -1), 50),
        ]);
        return;
      }

      checkWord();
    });

    // --- LOGIKA SPRAWDZANIA ---
    function checkWord() {
      isChecking = true;
      cursor.opacity = 0;

      const rowData = grid[currentRow];
      const guessChars = rowData.map((c) => c.char);

      let secretCheck = SECRET_WORD.split("");
      let states = Array(WORD_LENGTH).fill("ABSENT");

      for (let i = 0; i < WORD_LENGTH; i++) {
        if (guessChars[i] === secretCheck[i]) {
          states[i] = "CORRECT";
          secretCheck[i] = null;
          guessChars[i] = null;
        }
      }

      for (let i = 0; i < WORD_LENGTH; i++) {
        if (guessChars[i] !== null) {
          const index = secretCheck.indexOf(guessChars[i]);
          if (index > -1) {
            states[i] = "PRESENT";
            secretCheck[index] = null;
          }
        }
      }

      let completedAnimations = 0;
      let correctCount = 0;

      for (let i = 0; i < WORD_LENGTH; i++) {
        const cell = rowData[i];
        const state = states[i];

        wait(i * 0.3, () => {
          tween(
            cell.bg.scale,
            vec2(1, 0),
            0.15,
            (p) => (cell.bg.scale = p),
            easings.easeInQuad
          ).then(() => {
            if (state === "CORRECT") {
              cell.bg.color = C_CORRECT;
              cell.bg.outline = null;
              cell.text.color = rgb(0, 0, 0);
              correctCount++;
            } else if (state === "PRESENT") {
              cell.bg.color = C_PRESENT;
              cell.bg.outline = null;
              cell.text.color = rgb(0, 0, 0);
            } else {
              cell.bg.color = C_ABSENT;
              cell.bg.outline = null;
            }

            tween(
              cell.bg.scale,
              vec2(1, 1),
              0.15,
              (p) => (cell.bg.scale = p),
              easings.easeOutQuad
            ).then(() => {
              completedAnimations++;

              if (completedAnimations === WORD_LENGTH) {
                if (correctCount === WORD_LENGTH) {
                  winGame();
                } else {
                  currentRow++;
                  currentCol = 0;
                  isChecking = false;
                  updateCursor();

                  if (currentRow >= MAX_ATTEMPTS) {
                    loseGame();
                  }
                }
              }
            });
          });
        });
      }
    }

    // --- EKRANY KOŃCOWE ---
    function winGame() {
      isGameOver = true;
      wait(0.5, () => {
        add([
          rect(700, 400, { radius: 12 }), // Większe okno
          pos(center()),
          anchor("center"),
          color(0, 0, 0),
          outline(6, C_CORRECT),
          z(100),
        ]);

        add([
          text("HASŁO ZŁAMANE", { size: 48, font: "monospace" }),
          pos(center().x, center().y - 80),
          anchor("center"),
          color(C_CORRECT),
          z(101),
        ]);

        add([
          text("DRUGA POŁOWA PINU:", { size: 32, font: "monospace" }),
          pos(center().x, center().y + 20),
          anchor("center"),
          color(255, 255, 255),
          z(101),
        ]);

        add([
          text("..42", { size: 80, font: "monospace" }),
          pos(center().x, center().y + 100),
          anchor("center"),
          color(255, 255, 0),
          z(101),
        ]);

        add([
          text("(ESC) WYJŚCIE", { size: 24, font: "monospace" }),
          pos(center().x, center().y + 160),
          anchor("center"),
          color(100, 100, 100),
          z(101),
        ]);
      });
      wait(3, () => {
        mgamesound.stop();
        go("lvl3");
      });
    }

    function loseGame() {
      isGameOver = true;
      wait(0.5, () => {
        add([
          text("ODMOWA DOSTĘPU, R - Restart", { size: 48, font: "monospace" }),
          pos(center().x, center().y - 80),
          anchor("center"),
          color(255, 0, 0),
          z(101),
        ]);
      });
    }

    // Obsługa ESC - wyjście do menu po zakończeniu gry
    onKeyPress("r", () => {
      if (isGameOver) {
        mgamesound.stop();
        go("mgame3");
      }
    });
  });
}
