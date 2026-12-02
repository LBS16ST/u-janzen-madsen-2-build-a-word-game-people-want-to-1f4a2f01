# MORPH — One Letter at a Time

![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/LBS16ST/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/LBS16ST/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)

Bounty: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

A word-ladder game with a rotating constraint card. You get a start word and a target word of the same length (4 or 5 letters). Each move you change **exactly one letter** to make another real word, climbing a ladder from start to target before your moves run out.

**The twist:** every 2 moves a constraint card changes — "next word must contain A", "no letter E", "must end in T", "must start with S". A move that breaks the active card is blocked, with the reason shown on screen. A move that satisfies the card scores +25, and every 3 constraint hits earn a bonus move. The card is always visible, so the puzzle is planning a ladder that bends around it.

## Rules

- Change exactly one letter per move; the result must be a word in the game's dictionary.
- Reach the target before moves run out. Par is the shortest possible ladder (3, 5 or 7 moves by tier); you get par + 4 moves.
- Moves 1–2 are warm-up (no constraint). From move 3, the constraint card changes every 2 moves.
- Feedback on every move: the changed letter lights up, a meter shows how many letters are already in place, and a blocked move names its exact reason ("not in the dictionary", "changed 2 letters — change exactly one", "breaks the constraint: must contain A").
- Win screen: score breakdown (base, moves to spare, constraint hits, par bonus) and 1–3 stars. Out of moves: the game shows one legal way through the cards.
- Every dealt round is solvable by construction: pairs come from a breadth-first search of the word graph, and each constraint card is derived from a known solution ladder, so a legal path always exists.

## Controls

- Click a tile (or use ← →) to choose the letter to change.
- Type a letter, or click the A–Z pad.
- **Enter** submits the move · **Esc** resets the word · **Backspace** restores a letter.

## Run it

Play locally (Node 22, no dependencies):

```sh
node serve.ts
# open http://localhost:8080
```

Hand in / verify the entry output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`). The game itself is plain static files (`game/index.html` + ES modules under `game/src/`), playable offline with no network request.

## Layout

- `game/src/words.js` — dictionary and word graph (neighbors, ladders, distances)
- `game/src/morph.js` — one-letter rule, constraint checks, distance to target
- `game/src/rounds.js` — solvable round dealing and constraint-card derivation
- `game/src/state.js` — round state machine and scoring
- `game/src/render.js` — title, play and end screens
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=cover|title|invalid|win`)
- `tests/` — logic tests (`node tests/run.mjs`)

## License

MIT — see `LICENSE`.
