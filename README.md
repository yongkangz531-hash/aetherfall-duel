[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yongkangz531-hash/aetherfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yongkangz531-hash/aetherfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

# ⚔️ AETHERFALL DUEL — 52-Card Lane Battler · 4 Factions · 9 Keywords · 3 Lanes · 5-Rival Campaign · Lethal-Hunting AI

**The sky is falling. Hold three lanes.** A complete, original, fully offline card battler in your browser: build a 30-card deck from your chosen faction plus the Starfall Order, mulligan your opening hand, curve out creatures into the **Ember / Aether / Thorn lanes**, break through with keyword combos, and reduce five named rivals — from Pip Emberwick, the Kindling Kid, to **AURELION, the falling sky itself** — to 0 HP. Every card is drawn in code (faction gradient frames, sigil art, rarity gems, cost/attack/health badges), every sound is synthesized with WebAudio, and the rival AI checks lethal, takes clean trades, removes your biggest threat and pressures open lanes. No downloads, no network, no libraries: open `game/index.html` and duel.

## ✨ What's inside

- **52 original cards** — 13 per faction, each with mana cost, attack/health or spell effect, rarity (common → legendary), keyword abilities, rules text and flavor text. All art is CSS-drawn: faction-colored frames, glowing sigil glyphs, cost gems, ⚔ attack and ❤ health badges.
- **4 factions with distinct playstyles**
  - 🔥 **Ember Covenant** — Rush, burn and glorious trades (Cinder Pup, Phoenix Matriarch, Worldpyre Dragon).
  - 🌊 **Tidebound Court** — Draw, mend and drown the lanes (Reef Stinger, Deep Oracle, Kraken of the Ninth Deep).
  - 🌿 **Thornwild Pact** — Bulwarks, barbs and venom (Briar Titan, Nightshade Assassin, Ancient Worldroot).
  - ✨ **Starfall Order** — Aegis shields and falling comets (Astral Knight, Eclipse Serpent, Celestine, First Light).
- **9 implemented keywords** — 🛡 **Bulwark** (must be attacked first in its lane), ⚡ **Rush** (attacks immediately), 🩸 **Drain** (damage heals your hero), 🌵 **Barbs** (attackers take 1 back), 🔮 **Aegis** (negates the first damage), ☠ **Venom** (destroys any creature it damages), 📯 **Rally** (+1 attack to your board), 🌀 **Echo** (draw on arrival), 💚 **Mend** (heal on arrival) — plus arrival blasts, lane-clearing spells, bounces, board buffs, summons and fatigue.
- **3-lane battlefield** — creatures fight only inside their own lane (max 2 per lane per side). Clear a lane to strike the hero directly; a lone Bulwark can hold a whole flank. Lane pressure, not just card value, wins games.
- **5-rival campaign ladder** with named opponents, taunts, win/lose dialogue, unique hero powers, escalating HP (22 → 36) and faction decks; beating a rival unlocks the next and earns 1–3 ★ stars (saved in `localStorage`).
- **Quick Duel** vs a random unlocked rival, **faction picker** (your deck = your faction + Starfall), **3 difficulties** — Story / Classic / Expert (rival HP and AI aggression scale).
- **A real rival AI** (`game/src/rival-ai.js`): lethal search through open lanes, curve plays into empty lanes, Bulwarks placed in front of your biggest attacker, removal/bounce/lane-clear targeting by creature value, clean-trade detection, venom up-trades, hero-power timing, and its own mulligan.
- **Full duel table** — both heroes with HP bars and mana crystals, your fanned hand, the rival's hand as card backs with count, deck/discard piles, turn banner, scrolling combat log, hero powers for both sides, mulligan phase, hand limit and fatigue.
- **Card Codex** listing all 52 cards by faction, **How to Play** overlay, **Settings** (sound on/off, animation speed, campaign reset).
- **Juice** — card deal-in, hover lift, attack lunges, floating damage/heal numbers, death bursts, hero-hit shake, keyword banners (☠ VENOM!, 📯 RALLY!, 🌠 STARFALL!), victory confetti, synthesized SFX (draw/play/spell/attack/death/heal/win/lose) and an ambient chord pad.
- **Win & loss screens** with rival dialogue, star rating, unlock message, and a stat line (HP left, turns, cards played, creatures slain, damage dealt), plus Next Rival / Rematch / Retry.

## 🃏 The campaign ladder

| # | Rival | Title | HP | Hero power |
|---|-------|-------|----|------------|
| 1 | 🔥 Pip Emberwick | The Kindling Kid | 22 | Spark — deal 1 to a random enemy creature |
| 2 | 🌊 Captain Mara Vane | Terror of the Ninth Deep | 26 | Undertow — heal 2 and draw |
| 3 | 🌳 Old Bramble | Warden of the Worldroot | 30 | Rootmend — a creature gains +0/+3 and Barbs |
| 4 | ✨ Seraphine Vale | Knight of the Fallen Constellation | 32 | Novabolt — deal 2 to any creature |
| 5 | 🐉 AURELION | The Aetherfall Itself | 36 | Aetherfall — deal 1 to all enemy creatures |

Your hero power is 🌅 **Dawncall** (2💎: heal your hero for 2), once per turn.

## 🎮 How to play

1. Pick your faction and difficulty on the title screen, then **Campaign Ladder** or **Quick Duel**.
2. **Mulligan**: click opening cards to toss them back for fresh draws, then begin.
3. Each turn your mana crystals grow by 1 (max 10) and refill; draw 1 card. Click a hand card (or press **1–9**), then click a glowing lane (creatures) or target (spells).
4. Click a green-glowing creature to attack a red-glowing target **in its own lane**; if the lane is empty, press **F** (or click again) to strike the rival hero. Creatures wait a turn unless they have ⚡ Rush.
5. **Space** or the END TURN button passes to the rival AI. **Esc** cancels selection. **←/→** cycle hand cards, **Enter** plays the selected card.
6. Reduce the rival to 0 HP before they do it to you. Watch the combat log — every keyword trigger is announced.

## 🛠 Structure

```
game/index.html                 table layout, card frames, lanes, overlays (all CSS art)
game/src/card-catalog.js        52 cards, 4 factions, 9 keywords, 5 rivals, hero powers
game/src/duel-engine.js         rules: lanes, mana, combat, spells, keywords, mulligan, fatigue
game/src/rival-ai.js            lethal search, value trades, lane pressure, removal targeting
game/src/sound-synth.js         WebAudio SFX + ambient pad (no audio files)
game/src/table-ui.js            rendering, hands/heroes/log, click & keyboard play, FX
game/src/screens-and-shots.js   title, campaign, codex, how-to, settings, win/loss, ?shot= states
main.ts                         copies game/ + screenshots/ to output, writes dossier.json
vendor/makefun-game.ts          vendored make.fun dossier library (unchanged from kit)
screenshots/                    1-battle (cover) · 2-title · 3-victory · 4-defeat, 1280×720
```

Deterministic demo states for screenshots: `game/index.html?shot=title|battle|victory|defeat&seed=20261218` renders a rich turn-7 table vs AURELION (both hands, all three lanes contested, ☠ Venom ready) instantly.

## ▶️ Run it

- Play: open `game/index.html` in desktop Chrome (works from `file://`, fully offline), or serve `game/` with any static server.
- Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` — writes `out/game/`, `out/screenshots/` and `out/dossier.json`.

Original game: all names, cards, factions, rivals, art and sounds were created for this entry. MIT licensed.
