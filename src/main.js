import kaplay from "kaplay";

// Importujemy funkcje, które ładują sceny z innych plików
import { loadLvl1Scene } from "./scenes/lvl1.js";
import { loadMgame1Scene } from "./scenes/mgame1.js";
import { loadMgame2Scene } from "./scenes/mgame2.js";
import { loadMgame3Scene } from "./scenes/mgame3.js";
import { loadMgame4Scene } from "./scenes/mgame4.js";
import { loadLvl2Scene } from "./scenes/lvl2.js";
import { loadMgame5Scene } from "./scenes/mgame5.js";
import { loadElevator1Scene } from "./scenes/elev1.js";
import { loadLvl3Scene } from "./scenes/lvl3.js";
import { loadMenuScene } from "./scenes/menu.js";
import { loadElevator2Scene } from "./scenes/elev2.js";
import { loadElevator3Scene } from "./scenes/elev3.js";
import { loadEndMenuScene } from "./scenes/win.js";
import { loadLvl4Scene } from "./scenes/lvl4.js";

// 1. Inicjalizacja KAPLAY
kaplay({
  width: 1920,
  height: 1080,
  font: "sans-serif",
  canvas: document.querySelector("#mycanvas"), // Twój selector
  background: [255, 255, 255],

  // !!! KLUCZOWE DLA PRACY ZESPOŁOWEJ !!!
  global: true,

  buttons: {
    left: {
      keyboard: ["a", "left"],
    },
    right: {
      keyboard: ["d", "right"],
    },
    space: {
      keyboard: ["space"],
    },
  },
  // Dzięki temu 'scene()', 'go()', 'add()' działają w innych plikach
  // bez potrzeby importowania 'k' wszędzie.
});

// 2. Ładowanie zasobów (Assets) - najlepiej robić to tutaj centralnie
loadBean(); // testowa grafika

// 3. Rejestracja scen (wywołujemy funkcje z importów)
loadLvl1Scene();
loadMgame1Scene();
loadMgame2Scene();
loadMgame3Scene();
loadMgame4Scene();
loadMgame5Scene();
loadLvl2Scene();
loadElevator1Scene();
loadLvl3Scene();
loadMenuScene();
loadElevator2Scene();
loadEndMenuScene();
loadLvl4Scene();
loadElevator3Scene();
// loadHackScene();

// 4. Start gry

go("menu");
