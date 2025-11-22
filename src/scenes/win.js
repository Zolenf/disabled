export function loadEndMenuScene() {
    // Komentarz: Grafika została usunięta na rzecz tekstu
    // loadSprite("ending_image", "sprites/ending_image.png"); 

    scene("end_menu", () => {
        // --- TŁO ---
        add([
            rect(width(), height()),
            color(5, 5, 10), // Bardzo ciemne tło
            fixed()
        ]);

        // Efekt konfetti / Matrixa w tle (zielone cząsteczki)
        loop(0.2, () => {
            add([
                rect(4, 4),
                pos(rand(0, width()), 0),
                color(0, 255, 0),
                move(DOWN, rand(50, 200)),
                opacity(0.5),
                lifespan(3),
            ]);
        });

        // --- TYTUŁ ---
        add([
            text("MISJA ZAKOŃCZONA", { 
                size: 48, 
                font: "monospace",
                letterSpacing: 4
            }),
            pos(center().x, height() / 2 - 180), // Pozycja na górze
            anchor("center"),
            color(0, 255, 100),
        ]);

        add([
            text("SYSTEM PRZEJĘTY POMYŚLNIE", { size: 20, font: "monospace" }),
            pos(center().x, height() / 2 - 130), // Pod tytułem
            anchor("center"),
            color(0, 150, 50),
        ]);

        // --- CREDITS (AUTORZY) ---
        add([
            text("STWORZONE PRZEZ:", { size: 16, font: "monospace" }),
            pos(center().x, height() / 2 - 50),
            anchor("center"),
            color(100, 100, 100),
        ]);

        // Lista twórców
        const creators = [
            "Filip Paderecki",
            "Olaf Żyłowski",
            "Gabriel Bujakowski",
            "Jaśmina Konińska"
        ];

        let currentY = height() / 2; // Pozycja startowa dla listy
        for (const creator of creators) {
            add([
                text(creator, { size: 24, font: "monospace" }),
                pos(center().x, currentY),
                anchor("center"),
                color(255, 255, 255),
            ]);
            currentY += 35; // Odstęp między nazwiskami
        }

        // --- PRZYCISK POWROTU ---
        const restartBtn = add([
            text("[ SPACJA ] ZAGRAJ PONOWNIE", { size: 20, font: "monospace" }), // Zmieniony tekst
            pos(center().x, height() - 50),
            anchor("center"),
            color(0, 255, 255),
        ]);

        // Miganie przycisku
        loop(0.8, () => {
            restartBtn.hidden = !restartBtn.hidden;
        });

        // --- INTERAKCJA ---
        onKeyPress("space", () => {
            go("menu");
        });
        
        onKeyPress("enter", () => {
            go("menu");
        });
        
        onClick(() => {
            go("menu");
        });
    });
}