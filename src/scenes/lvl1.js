import { startDialogue } from "./dialogueSystem";

export function loadLvl1Scene() {
  // 1. WYŁĄCZAMY GRAWITACJĘ CAŁKOWICIE
  setGravity(0);

  // debug.inspect = true;

  const SPEED = 300;
  const CAM_THRESHOLD = 300;
  let isreading = false;
  let aftertext = false;
  let elevopen = false;

  scene("lvl1", () => {
    loadSound("game", "sprites/gameplaymus.mp3");
    const gamesound = play("game", {
      volume: 0.4,
      loop: true,
    });

    loadSprite("bg", "sprites/levels/lvl1.png");
    loadSprite("elevator", "sprites/winda.png", {
      sliceX: 5,
      sliceY: 1,
      anims: {
        closed: { from: 0, to: 0, loop: false },
        open: { from: 4, to: 4, loop: false },
        oppening: { from: 0, to: 4, loop: false },
        closing: { from: 4, to: 0, loop: false },
      },
    });

    const elevator = add([
      sprite("elevator"),
      pos(2385, 600),
      scale(8),
      area(),
    ]);

    loadSprite("player", "sprites/player.png", {
      sliceX: 5,
      sliceY: 1,
      anims: {
        idle: { from: 0, to: 0, loop: false },
        walk: { from: 0, to: 4, loop: true, speed: 10 },
      },
    });

    // TŁO
    add([sprite("bg"), pos(208, -808), scale(8), z(-100)]);

    // Ściana (ogranicznik) z lewej
    add([
      rect(20, height()),
      pos(3650, 600),
      area(),
      body({ isStatic: true }), // Ściana nadal działa, blokuje gracza
      opacity(0),
    ]);
    const player = add([
      sprite("player"),
      // Ustaw Y idealnie tam, gdzie chcesz, żeby postać chodziła.
      // Ona już stąd nie spadnie, bo nie ma grawitacji.
      pos(3400, 995),
      scale(12),
      area(),
      body(), // body() zostaje, żeby działały kolizje ze ścianami
      anchor("bot"),
      "player",
    ]);

    const colider = add([
      rect(20, 20),
      pos(2800, 805),
      opacity(0),
      area(),
      "colider",
    ]);

    const elevcolider = add([
      rect(20, 20),
      pos(2400, 800),
      opacity(0),
      area(),
      "elevcolider",
    ]);

    add([
      rect(20, height()),
      pos(350, 0),
      area(),
      body({ isStatic: true }), // Ściana nadal działa, blokuje gracza
      opacity(0),
    ]);

    onCollide("player", "elevcolider", () => {
      if (elevopen == true) {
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
          go("lvl2");
        });
      }
    });

    // rozmowa
    onCollide("player", "colider", () => {
      if (aftertext == true) return;
      isreading = true;
      player.play("idle");

      startDialogue({
        char: "Mr. Hacker",
        text: "Kurde... Chyba nie wjade po tych schodach... jadę na windę. (Grę kontrolujemy strzałkami, a interakcje w grach za pomocą space oraz enter. Na końcu każdego poziomu jest winda na pin. Po wykonaniu zadań odradzasz się na początku, więc pilnuj byś nie wykonał tej samej misji kilka razy!)",
      });
      elevator.play("oppening");
      wait(8, () => {
        elevopen = true;
        isreading = false;
        pressButton("space");
      });
    });

    player.play("idle");
    camPos(player.pos.x, center().y);

    // --- KAMERA ---
    player.onUpdate(() => {
      const currCam = camPos();
      if (player.pos.x > currCam.x + CAM_THRESHOLD) {
        camPos(player.pos.x - CAM_THRESHOLD, currCam.y);
      }
      if (player.pos.x < currCam.x - CAM_THRESHOLD) {
        camPos(player.pos.x + CAM_THRESHOLD, currCam.y);
      }
      // Blokada kamery z lewej strony
      if (camPos().x < center().x) {
        camPos(center().x, camPos().y);
      }
    });

    // --- STEROWANIE (UPROSZCZONE) ---
    player.onUpdate(() => {
      if (isreading) {
        player.vel.x = 0;
        return;
      }
      // USUNĄŁEM isGrounded() - bo przy grawitacji 0 to nie ma sensu

      if (isKeyDown("left")) {
        player.vel.x = -SPEED;
        player.flipX = false;

        // Jeśli nie idzie, zacznij iść
        if (player.curAnim() !== "walk") {
          player.play("walk");
        }
      } else if (isKeyDown("right")) {
        player.vel.x = SPEED;
        player.flipX = true;

        if (player.curAnim() !== "walk") {
          player.play("walk");
        }
      } else {
        player.vel.x = 0; // Zatrzymaj się natychmiast

        if (player.curAnim() !== "idle") {
          player.play("idle");
        }
      }
    });
  });
}
