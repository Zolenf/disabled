export function loadLvl2Scene() {
  // 1. WYŁĄCZAMY GRAWITACJĘ CAŁKOWICIE
  setGravity(0);

  // debug.inspect = true;
  const SPEED = 800;
  const CAM_THRESHOLD = 300;
  let aftertext = false;
  let elevopen = false;

  scene("lvl2", () => {
    loadSound("game", "sprites/gameplaymus.mp3");
    const gamesound = play("game", {
      volume: 0.4,
      loop: true,
    });

    loadSprite("bg", "sprites/levels/lvl2.png");
    loadSprite("button", "sprites/button_anim.png", {
      sliceX: 12,
      sliceY: 1,
      anims: {
        open: { from: 0, to: 11, loop: false },
        show: { from: 11, to: 11, loop: false },
        close: { from: 11, to: 0, loop: false },
      },
    });

    loadSprite("elevator", "sprites/winda.png", {
      sliceX: 5,
      sliceY: 1,
      anims: {
        closed: { from: 0, to: 0, loop: false },
        open: { from: 4, to: 4, loop: false, speed: 9 },
        oppening: { from: 0, to: 4, loop: false },
        closing: { from: 4, to: 0, loop: false, speed: 9 },
      },
    });

    let button = add([
      sprite("button"),
      pos(1800, 650),
      scale(6),
      area(),
      "button",
    ]);

    let exit = add([
      sprite("button"),
      pos(4790, 650),
      scale(4),
      area(),
      "exit",
    ]);

    exit.play("show");

    const elevator = add([sprite("elevator"), pos(590, 600), scale(8), area()]);
    elevator.play("open");

    loadSprite("player", "sprites/player.png", {
      sliceX: 5,
      sliceY: 1,
      anims: {
        idle: { from: 0, to: 0, loop: false },
        walk: { from: 0, to: 4, loop: true, speed: 10 },
      },
    });

    let buttoncollider = add([
      rect(600, 20),
      pos(1650, 805),
      opacity(0),
      area(),
      "buttoncollider",
    ]);

    let exitcollider = add([
      rect(600, 20),
      pos(4550, 805),
      opacity(0),
      area(),
      "exitcollider",
    ]);

    // --- NAPRAWIONY RECT ---
    add([
      rect(10000, 10000),
      pos(0, -700),
      color(0, 0, 0),
      z(-200), // WAŻNE: Musi być niżej niż tło (które ma -100)
      // Usunięto area() -> brak kolizji
    ]);

    // TŁO
    add([sprite("bg"), pos(208, -680), scale(8), z(-100)]);

    // Ściana (ogranicznik) z lewej
    add([
      rect(20, height()),
      pos(350, 0),
      area(),
      body({ isStatic: true }), // Ściana nadal działa, blokuje gracza
      opacity(0),
    ]);

    add([
      rect(20, height()),
      pos(5300, 0),
      area(),
      body({ isStatic: true }), // Ściana nadal działa, blokuje gracza
      opacity(0),
    ]);

    const player = add([
      sprite("player"),
      // Ustaw Y idealnie tam, gdzie chcesz, żeby postać chodziła.
      // Ona już stąd nie spadnie, bo nie ma grawitacji.
      pos(700, 995),
      scale(12),
      area(),
      body(), // body() zostaje, żeby działały kolizje ze ścianami
      anchor("bot"),
      "player",
    ]);
    player.flipX = true;

    // const elevcolider = add([
    //    rect(20, 20),
    //    pos(2300, 805),
    //    opacity(0),
    //    area(),
    //    "elevcolider",
    // ]);

    onCollide("player", "buttoncollider", () => {
      button.play("open");
      onKeyPress("enter", () => {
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
          go("mgame1");
        });
        onClick("button", () => {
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
            go("mgame1");
          });
        });
      });

      onCollideEnd("player", "buttoncollider", () => {
        button.play("close");
      });

      onCollide("player", "exitcollider", () => {
        exit.play("open");
        onClick("exit", () => {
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
            go("elev1");
          });
        });
        onKeyPress("enter", () => {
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
            go("elev1");
          });
        });
      });

      onCollideEnd("player", "exitcollider", () => {
        exit.play("close");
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
