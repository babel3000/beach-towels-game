# Beach Towels

A two-player browser game built with [p5.js](https://p5js.org/). Lay as many towels as you can on a shared 6×6 board — one player only places horizontal towels, the other only vertical.

## Play

**Live:** [https://babel3000.github.io/beach-towels-game/](https://babel3000.github.io/beach-towels-game/)

Or run it locally:

```bash
python3 -m http.server 8765
```

Then visit [http://127.0.0.1:8765/](http://127.0.0.1:8765/).

## Rules

- The board is a **6×6** grid of empty sand squares.
- Each towel covers **exactly two** adjacent squares.
- **Horizontal** (teal) may only place sideways towels.
- **Vertical** (coral) may only place upright towels.
- Before the board appears, choose **who goes first** (Horizontal or Vertical).
- Players alternate turns. Click a square to place a towel in your orientation (a hover preview shows the landing spot).
- If a player has no legal move left, that player is **done**. The other player may keep placing while they still can.
- When neither player can place another towel, the game ends. **Most towels wins** (ties are possible).

## Controls

| Action | How |
| --- | --- |
| Choose first player | Click **Horizontal** or **Vertical** on the start screen |
| Place a towel | Click an empty square on your turn |
| Preview placement | Hover over the board |
| Start over | Click **New game** (returns to first-player choice) |

## Project layout

```
beach-towels-game/
├── index.html   # Page shell, scores, and p5.js CDN
├── sketch.js    # Board, placement rules, and rendering
└── style.css    # Beach-themed layout and HUD
```

## Stack

- Plain HTML / CSS / JavaScript
- p5.js (via CDN) for the canvas board
