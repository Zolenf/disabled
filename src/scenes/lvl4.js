export function loadLvl4Scene() {
  // 1. WYŁĄCZAMY GRAWITACJĘ CAŁKOWICIE
  setGravity(0);

  // debug.inspect = true;

  const SPEED = 800;
  const CAM_THRESHOLD = 300;
  let aftertext = false;
  let elevopen = false;

  scene("lvl4", () => {
    loadSound("game", "sprites/gameplaymus.mp3");
    const gamesound = play("game", {
      volume: 0.4,
      loop: true,
    });

    loadSprite("bg", "sprites/levels/lvl4.png");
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

    let button1 = add([
      sprite("button"),
      pos(2700, 650),
      scale(6),
      area(),
      "button1",
    ]);

    let button2 = add([
      sprite("button"),
      pos(3850, 650),
      scale(6),
      area(),
      "button2",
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

    let button1collider = add([
      rect(500, 20),
      pos(2550, 805),
      opacity(0),
      area(),
      "button1collider",
    ]);
    let button2collider = add([
      rect(500, 20),
      pos(3750, 805),
      opacity(0),
      area(),
      "button2collider",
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
    add([sprite("bg"), pos(208, -800), scale(8), z(-100)]);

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
      pos(5350, 0),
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

    onCollide("player", "button1collider", () => {
      button1.play("open");
      onClick("button1", () => {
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
          go("mgame4");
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
          go("mgame4");
        });
      });
    });

    onCollideEnd("player", "button1collider", () => {
      button1.play("close");
    });

    onCollide("player", "button2collider", () => {
      button2.play("open");
      onClick("button2", () => {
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
          go("mgame5");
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
          go("mgame5");
        });
      });
    });

    onCollideEnd("player", "button2collider", () => {
      button2.play("close");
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
          go("elev3");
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
          go("elev3");
        });
      });
    });

    onCollideEnd("player", "exitcollider", () => {
      exit.play("close");
    });

    // onClick("exit", () => {
    //   const fadeOutScreen = add([
    //     rect(width(), height()),
    //     color(0, 0, 0),
    //     pos(0, 0),
    //     fixed(),
    //     opacity(0), // Zaczynamy od przezroczystości
    //     z(9999),
    //   ]);

    //   // Animacja od 0 do 1 (pełna czerń)
    //   tween(
    //     0,
    //     1,
    //     1,
    //     (val) => (fadeOutScreen.opacity = val),
    //     easings.linear
    //   ).onEnd(() => {
    //     // Dopiero jak ekran jest czarny, zmieniamy scenę
    //     go("elev2");
    //   });
    // });

    // onCollide("player", "elevcolider", () => {
    //   if (elevopen == true) {
    //     const fadeOutScreen = add([
    //       rect(width(), height()),
    //       color(0, 0, 0),
    //       pos(0, 0),
    //       fixed(),
    //       opacity(0), // Zaczynamy od przezroczystości
    //       z(9999),
    //     ]);

    //     // Animacja od 0 do 1 (pełna czerń)
    //     tween(
    //       0,
    //       1,
    //       1,
    //       (val) => (fadeOutScreen.opacity = val),
    //       easings.linear
    //     ).onEnd(() => {
    //       // Dopiero jak ekran jest czarny, zmieniamy scenę
    //       go("lvl3");
    //     });
    //   }
    // });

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
