# 🔧 Garaža Minesweeper – Avtoservis Klasika

A nostalgic 90s car-workshop Minesweeper that runs in the browser (phone and desktop).

Play: https://linden-ship-it.github.io/minesweeper-car-shop/

- Classic rules: left click / tap to inspect, right click or long-press to mark with a cone 🚧, "Flag mode" button for touch, first click safe, flood fill, chording, timer, mine counter.
- Difficulties: Beginner 9×9 (10), Intermediate 16×16 (40), Expert 30×16 (99; scrolls sideways on phones).
- Win: "Avto popravljen!" · Loss: "Počena guma!"
- Leaderboard "Najboljši mehaniki": top 10 best times per difficulty, saved in your browser (localStorage), name entry on a win.
- Music: synthesized 8-bit garage groove (Web Audio API, no audio files), off until you press 🔇 Music.

Single file: `index.html`. Test: `node test/test.js [url]` (needs puppeteer-core + Chrome).
