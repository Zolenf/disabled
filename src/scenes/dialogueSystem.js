export function startDialogue(dialogueData, onFinish) {
  // 1. Zmienne stanu
  let currentLineIndex = 0;
  let isTyping = false;
  let currentText = "";
  let targetText = "";
  let typeInterval = null;

  // Zabezpieczenie: jeśli przekazano puste dane
  if (!dialogueData || dialogueData.length === 0) {
    if (onFinish) onFinish();
    return;
  }

  // 2. UI - Tło
  const boxHeight = 300;
  const box = add([
    rect(width() - 100, boxHeight),
    pos(50, height() - boxHeight - 50),
    fixed(),
    color(0, 0, 0),
    outline(4, rgb(255, 255, 255)),
    opacity(0.8),
    z(1000),
    "dialogue_ui",
  ]);

  // 3. UI - Imię
  const nameLabel = add([
    text("", { size: 56, font: "monospace" }),
    pos(80, height() - boxHeight - 30),
    fixed(),
    color(255, 255, 0),
    z(1001),
    "dialogue_ui",
  ]);

  // 4. UI - Tekst
  const textLabel = add([
    text("", {
      size: 42,
      width: width() - 160,
      lineSpacing: 12,
    }),
    pos(80, height() - boxHeight + 30),
    fixed(),
    color(255, 255, 255),
    z(1001),
    "dialogue_ui",
  ]);

  // 5. Ikona "Dalej"
  const nextIcon = add([
    text("Spacja >>", { size: 24 }),
    pos(width() - 200, height() - 80),
    fixed(),
    opacity(0),
    z(1001),
    "dialogue_ui",
  ]);

  // --- FUNKCJE POMOCNICZE ---

  function finishTyping() {
    if (typeInterval) clearInterval(typeInterval);
    typeInterval = null;

    textLabel.text = targetText; // Pokaż cały tekst natychmiast
    isTyping = false;
    nextIcon.opacity = 1;

    // Prosta animacja migania
    const blinker = loop(0.5, () => {
      if (nextIcon.exists()) {
        nextIcon.opacity = nextIcon.opacity === 1 ? 0.5 : 1;
      } else {
        blinker.cancel(); // Sprzątaj po sobie
      }
    });
  }

  function showLine(index) {
    // Wyczyść poprzedni interwał, jeśli jakiś trwał
    if (typeInterval) clearInterval(typeInterval);

    if (index >= dialogueData.length) {
      // Koniec dialogu
      destroyAll("dialogue_ui");
      if (onFinish) onFinish();
      return;
    }

    const line = dialogueData;

    // ZABEZPIECZENIE: Sprawdź czy linia i tekst istnieją
    // Jeśli brak pola 'text', użyj pustego stringa, żeby nie wywaliło błędu
    nameLabel.text = line?.char || "???";
    targetText = line?.text || "Błąd: Brak tekstu w danych dialogu.";

    textLabel.text = "";
    currentText = "";
    isTyping = true;
    nextIcon.opacity = 0;

    let charIndex = 0;

    typeInterval = setInterval(() => {
      // ZABEZPIECZENIE: Sprawdź czy targetText nadal istnieje i czy index jest poprawny
      if (!targetText || charIndex >= targetText.length) {
        finishTyping();
        return;
      }

      // Bezpieczne dodawanie znaku
      const charToAdd = targetText[charIndex];
      if (charToAdd !== undefined) {
        currentText += charToAdd;
        textLabel.text = currentText;
        charIndex++;
      } else {
        finishTyping();
      }
    }, 30);
  }

  // --- STEROWANIE ---

  const inputHandler = onKeyPress("space", () => {
    if (!box.exists()) return; // Nie rób nic, jeśli UI już zniknęło
    destroy(box);
    destroy(textLabel);
    destroy(nameLabel);
    destroy(nextIcon);

    if (isTyping) {
      finishTyping();
    } else {
      currentLineIndex++;
      showLine(currentLineIndex);
    }
  });

  // Sprzątanie eventów gdy dialog znika
  const cleanupCheck = onUpdate(() => {
    if (box.exists() === false) {
      if (typeInterval) clearInterval(typeInterval);
      inputHandler.cancel();
      cleanupCheck.cancel();
    }
  });

  // Start
  showLine(0);
}
