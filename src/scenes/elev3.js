// Zmienna stanu windy - domyślnie zamknięta
export let elvopen = false;

export function loadElevator3Scene() {
  // Ładowanie grafik (opcjonalne, jeśli chcesz mieć tło, tu używamy kolorów)
  // loadSprite("panel_bg", "sprites/panel.png");

  scene("elev3", () => {
    // --- KONFIGURACJA ---
    const CORRECT_PIN = "8863"; // Tutaj ustaw właściwy PIN (np. ten z minigry 1)
    const MAX_DIGITS = 4; // Długość PINu

    let currentInput = "";
    let isLocked = false; // Blokada wpisywania podczas animacji sprawdzania

    // --- UI: TŁO ---
    // Ciemne tło przykrywające grę
    add([
      rect(width(), height()),
      color(10, 10, 15),
      opacity(0.9), // Lekko przezroczyste
      fixed(),
    ]);

    // Główny panel windy (Ramka)
    const panel = add([
      rect(400, 650, { radius: 16 }),
      pos(center()),
      anchor("center"),
      color(40, 40, 50),
      outline(4, rgb(100, 100, 120)), // Metaliczna ramka
    ]);

    // --- UI: WYŚWIETLACZ ---
    // Tło wyświetlacza
    const displayBg = add([
      rect(320, 80, { radius: 4 }),
      pos(center().x, center().y - 220),
      anchor("center"),
      color(10, 10, 10), // Czarny ekran
      outline(2, rgb(0, 255, 255)), // Cyjanowa ramka (domyślna)
    ]);

    // Tekst wpisywanego pinu
    const displayText = add([
      text("", { size: 48, font: "monospace" }),
      pos(center().x, center().y - 220),
      anchor("center"),
      color(0, 255, 255), // Cyjanowy tekst
    ]);

    // Status (np. "WPROWADŹ PIN")
    const statusText = add([
      text("WPROWADŹ KOD DOSTĘPU", { size: 20, font: "monospace" }),
      pos(center().x, center().y - 150),
      anchor("center"),
      color(150, 150, 150),
    ]);

    // --- KLAWIATURA NUMERYCZNA ---
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "<-", "0", "OK"];

    const startX = center().x - 100; // Pozycja początkowa X
    const startY = center().y - 50; // Pozycja początkowa Y
    const btnSize = 80;
    const gap = 20;

    // Generowanie przycisków
    keys.forEach((key, index) => {
      const row = Math.floor(index / 3);
      const col = index % 3;

      const x = startX + col * (btnSize + gap);
      const y = startY + row * (btnSize + gap);

      // Kolor przycisku (specjalne kolory dla X i OK)
      let btnColor = rgb(60, 60, 70);
      if (key === "<-") btnColor = rgb(100, 40, 40); // Czerwonawy
      if (key === "OK") btnColor = rgb(40, 100, 40); // Zielonkawy

      // Obiekt przycisku
      const btn = add([
        rect(btnSize, btnSize, { radius: 8 }),
        pos(x, y),
        anchor("center"),
        color(btnColor),
        outline(2, rgb(30, 30, 30)),
        area(),
        scale(1),
        "key_btn", // Tag do identyfikacji
        { value: key, baseColor: btnColor }, // Własne właściwości
      ]);

      // Tekst na przycisku
      add([
        text(key, { size: 32, font: "monospace" }),
        pos(x, y),
        anchor("center"),
        color(255, 255, 255),
      ]);

      // --- INTERAKCJA MYSZKĄ ---

      // Hover (najazd myszką)
      btn.onHover(() => {
        if (isLocked) return;
        btn.color = btn.baseColor.lighten(50); // Jaśniejszy kolor
        btn.scale = vec2(1.1); // Powiększenie
        document.body.style.cursor = "pointer";
      });

      btn.onHoverEnd(() => {
        btn.color = btn.baseColor;
        btn.scale = vec2(1);
        document.body.style.cursor = "default";
      });

      // Kliknięcie
      btn.onClick(() => {
        if (isLocked) return;
        processInput(key);

        // Animacja wciśnięcia
        btn.scale = vec2(0.95);
        wait(0.1, () => (btn.scale = vec2(1.1))); // Powrót do stanu hover
      });
    });

    // --- LOGIKA INPUTU ---

    function processInput(key) {
      if (key === "X") {
        // Backspace
        currentInput = currentInput.slice(0, -1);
      } else if (key === "OK") {
        // Zatwierdź
        checkPin();
        return; // checkPin zajmie się resztą
      } else {
        // Cyfra
        if (currentInput.length < MAX_DIGITS) {
          currentInput += key;
        }
      }
      updateDisplay();
    }

    function updateDisplay() {
      // Wyświetlamy tekst z kursorem "_"
      displayText.text = currentInput + "_";

      // Reset kolorów do domyślnych (cyjan)
      displayText.color = rgb(0, 255, 255);
      displayBg.outline.color = rgb(0, 255, 255);
    }

    function checkPin() {
      isLocked = true; // Blokujemy klawiaturę na czas sprawdzania

      if (currentInput === CORRECT_PIN) {
        // === SUKCES ===
        statusText.text = "DOSTĘP PRZYZNANY";
        statusText.color = rgb(0, 255, 0);

        displayText.text = "OPEN";
        displayText.color = rgb(0, 255, 0);
        displayBg.outline.color = rgb(0, 255, 0);

        elvopen = true; // <--- ZMIANA ZMIENNEJ GLOBALNEJ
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
          // Dopiero jak ekran jest czarny, zmieniamy scenę
          go("end_menu");
        });
      } else {
        // === BŁĄD ===
        statusText.text = "OFFICE";
        statusText.color = rgb(255, 0, 0);

        displayText.color = rgb(255, 0, 0);
        displayBg.outline.color = rgb(255, 0, 0);

        shake(10); // Wstrząs ekranem
        // play("error");

        wait(1, () => {
          // Reset formularza
          currentInput = "";
          statusText.text = "WPROWADŹ KOD DOSTĘPU";
          statusText.color = rgb(150, 150, 150);
          updateDisplay();
          isLocked = false;
        });
      }
    }

    // --- OBSŁUGA KLAWIATURY FIZYCZNEJ ---
    onCharInput((ch) => {
      if (isLocked) return;
      // Sprawdzamy czy wpisano cyfrę 0-9
      if (ch >= "0" && ch <= "9") processInput(ch);
    });

    onKeyPress("backspace", () => {
      if (!isLocked) processInput("X");
    });
    onKeyPress("enter", () => {
      if (!isLocked) processInput("OK");
    });
    onKeyPress("escape", () => {
      // Wyjście bez wpisywania (powrót do gry)
      go("lvl4"); // Podmień na nazwę swojej sceny
    });
  });
}
