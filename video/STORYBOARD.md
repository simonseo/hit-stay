# HIT, STAY — Explainer Video Storyboard

Instructional Manim explainer video that builds **HIT, STAY** from a simple open-hand game of chicken up to the full chip-betting sample round (**Alice vs. Bob**, adapted from `hit-stay/public/host-rules.js`).

---

## Production Defaults

- **Resolution / FPS:** 1080p (`1920×1080`), 30fps (480p15 draft preview first)
- **TTS:** Kokoro (`~/.manim-skill/.venv`, `HF_HUB_OFFLINE=1`), voice `bm_lewis`
- **Spoken vs. Display Text:** Separate `narration.txt` (spells out `minus one`, `five to twelve`, `eight-sided die`, `at or below nine`) from on-screen/subcaption text (`-1`, `5–12`, `d8`, `≤ 9`)
- **Sound FX (mixed at exact animation timestamps):**
  - **Card deal / draw flick** on every card dealt from the deck (and every `HIT` draw)
  - **Coin / chip clink** on each individual chip sliding from a player's stack into the pot
  - **Soft poof** when solid chickens turn into dashed uncertainty outlines
- **Output Directory:** `hit-stay/video/`

---

## Persistent Visual Layout & Reusable Props

Every scene shares locked coordinates so Frame 0 of Scene N+1 matches the final frame of Scene N:

- **Top Phase Rail:** Six slots (`Ante & Limit` → `Deal & Reveal` → `First Bets` → `HIT or STAY` → `Second Bets` → `Showdown`). Phases not yet introduced stay dimmed/greyed out and unlock progressively as each mechanic enters.
- **Left Zone (Alice) & Right Zone (Bob):** Hand of cards, speech bubbles for betting actions, and (in the full round) **rendered stacks of individual chips** with the numeric chip total shown right below each stack.
- **Center Zone (Table):**
  - **Deck prop:** Stylized layered drawing of a card deck + live counter (`Deck 35`), counting down `1` by `1` on every single dealt card with a deal SFX.
  - **8-sided die (`d8`):** Faceted octahedron rolling values `5–12` to set the mint `Limit` pill.
  - **Pot & Cap (full round):** An **outlined, semi-transparent cauldron** next to a small **trophy** icon where individual sliding chips land and pile up (with coin SFX) + `"cap: 18 per person"` badge.
- **Chicken Track (Teaching Scenes):** Horizontal number line from `0` to `Limit` (`9`) with a red **BUST** cliff past `9`.
  - **Solid Chicken + Chicks:** Mother hen stands at the player's current sum; **chicks** trailing behind represent the player's card count (tie-breaker). Each `HIT` walks the hen forward (or backward on `-1`) and hatches another chick.
  - **Dashed Chicken Outlines:** When cards are hidden, the solid chickens **poof** into dashed outlines showing where each player *might* be (and a `?`-filled outline anchored at the visible open card during the informal betting preview).
- **Palette (matched to `shared.css`):** Charcoal table `#111317`, crisp white open cards `#ffffff`, slate face-down `?` cards `#242933`, coral-red `-1` cards `#ff5c5c`, mint (`Limit`, `HIT`, `WIN`) `#a7ff9c`, orange (`Pot`, `RAISE`) `#ff6831`.

---

## Full-Round Sample Ledger (Verification)

- **Start of round:** Alice `22` chips, Bob `18` chips → **`cap: 18 per person`** (poorest player's stack)
- **Limit:** `9` (rolled on `8`-sided die, `5–12`), **Deck:** `35` cards (`7×1, 6×2, 5×3, 4×4, 3×5, 2×6, 1×7, 7×(-1)`)
- **Initial 3 cards dealt (deck counts down `35 → 29`):**
  - Alice: hidden `1`, hidden `-1`, revealed `3` (initial sum `3`)
  - Bob: revealed `2`, hidden `5`, hidden `1` (initial sum `8`)
- **`HIT or STAY` progression:**
  - Alice `HIT` → open `3` (`Deck 28`, open: `3, 3`, open sum `6`, true sum `6`)
  - Bob `HIT` → open `1` (`Deck 27`, open: `1, 2`, open sum `3`, true sum `9`)
  - Alice `HIT` → open `-1` (`Deck 26`, open: `3, 3, -1`, open sum `5`, true sum `5`)
  - Bob `STAY` (locked at `9` with `4` cards)
  - Alice `HIT` → open `4` (`Deck 25`, open: `3, 3, -1, 4`, open sum `9`, true sum `9`)
  - Alice `STAY` (locked at `9` with `6` cards)
- **Betting totals:**
  - **Ante:** Alice `-1` (`21`), Bob `-1` (`17`) → **Pot `2`**
  - **First Bets:** Alice `"CHECK"`, Bob `"RAISE +2"` (`15`, Pot `4`), Alice `"CALL"` (`-2`, `19`, Pot `6`)
  - **Second Bets:** Alice `"RAISE +2"` (`17`, Pot `8`), Bob `"RAISE +8"` (`-10`, Bob `5`, Pot `18`), Alice `"RAISE +5"` (`-13`, Alice `4`, Pot `31`, hits cap `18`), Bob `"CALL"` (`-5`, Bob `0`, Pot `36`, all-in)
- **Showdown:**
  - Alice: `[1, -1, 3, 3, -1, 4]` → **Sum `9` · `6` cards**
  - Bob: `[1, 2, 5, 1]` → **Sum `9` · `4` cards**
  - Tie-break (**more cards wins**): Alice wins `+36` → Alice `40`, Bob `0` (`OUT`)

---

## Scene-by-Scene Script & Visual Beats

### Game of Chicken — Open-Hand `HIT or STAY` (~32s)
*Rail active:* **`HIT or STAY`** only (all other 5 phases greyed out). *No chips, no betting, no hidden cards.*

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 1a | "At its heart, HIT, STAY is a game of chicken. Two players take turns drawing cards from a shared deck, trying to land as close to a target limit as possible without crossing it." | Title `HIT, STAY` settles at top. Phase rail appears with only `HIT or STAY` lit. Center shows the drawn `Deck 35` and `Limit 9`. Below the table sits the number line `0 … 9` with a red `BUST` cliff past `9`. |
| 1b | "Let's start with three cards each, all face up. Alice and Bob each have a chicken on the track showing their hand's sum, and chicks trailing behind showing how many cards they hold." | Alice (`1, 2, 2` → sum `5`, `3` chicks) and Bob (`1, 2, 3` → sum `6`, `3` chicks) appear with three face-up cards each; their mother hens stand at `5` and `6` on the track. |
| 1c | "On your turn, you choose HIT to draw a card, or STAY to lock in. Alice hits a three, marching right up to eight with four chicks. Bob hits a four—and tumbles straight off the cliff. He busts." | Alice: `HIT` → card `3` deals (`Deck` ticks down + deal SFX); Alice's hen marches `5 → 8` and hatches a 4th chick. Bob: `HIT` → card `4` deals (`Deck` ticks + SFX); Bob's hen marches `6 → 10`, tips over the `BUST` cliff. |
| 1d | "Stop too early and an opponent can pass you. Push too far and you bust. Even better, the thirty-five-card deck includes seven minus-one cards that step your chicken backward—giving you a rescue, or extra chicks to win ties." | Quick mini-replay: a red `-1` card deals onto Bob's `10` hand, pulling the hen back from the cliff onto `9` with a 5th chick; compact `Deck 35` breakdown (`1`–`7` + red `-1`) flashes cleanly. |

---

### Hidden Cards — `Deal & Reveal` + `Showdown` (~28s)
*Rail active:* **`Deal & Reveal`**, **`HIT or STAY`**, **`Showdown`** (betting & ante still greyed out).

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 2a | "With every card visible, the math is open to everyone. So HIT, STAY hides two of your three starting cards." | Rail unlocks `Deal & Reveal` and `Showdown`. Three cards deal to Alice and Bob (`Deck 35 → 29`, ticking down with deal SFX); two on each side flip face down (`? ? 3` and `2 ? ?`). |
| 2b | "Each player picks one card to reveal. Instantly, neither player knows where the other's chicken really stands—they could be at the revealed card, two steps behind it, or way ahead near the cliff." | Both solid chickens **poof** (soft poof SFX) into **3 dashed chicken outlines per player**: one at the revealed sum (`3` / `2`), one at `-2` (`1` / `0`), and one at `+7` (`10` / `9`). |
| 2c | "Now watch a fast round with hidden cards. Players hit and stay in turn, shifting those outlines without ever confirming the true total—until Showdown flips every card open and reveals where the chickens actually landed." | Fast-forward montage of `HIT` / `STAY` draws (cards fly + deal SFX, dashed outlines drift along the track). Rail lights `Showdown`: `? ?` cards flip open, dashed outlines snap into solid chickens at their true sums, highlighting the winner. |

---

### Why We Bet — Informal Betting Intuition (~26s)
*Rail active:* **`Deal & Reveal`**, **`First Bets`**, **`HIT or STAY`**, **`Second Bets`**, **`Showdown`** (`Ante & Limit` still greyed out).

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 3a | "Hidden information is what makes betting work. Before anyone draws, you only see your opponent's single open card—a chicken outline with a question mark parked at that visible value." | Rail unlocks `First Bets` and `Second Bets`. Alice (`? ? 3`) and Bob (`2 ? ?`) appear; on the track, dashed chicken outlines with a `?` inside sit at `3` and `2`. |
| 3b | "In First Bets, you put money behind your read. Maybe Alice says, 'I bet ten dollars that I beat you,' and Bob accepts." | Speech bubble from Alice: *"I bet $10 that I beat you."* Speech bubble from Bob: *"You're on."* |
| 3c | "Then players hit and stay, nudging those question-mark outlines down the track. When hands lock, Second Bets let you press a strong hand—or bluff when your opponent looks busted." | Fast-forward hits & stays advancing the two `?`-chicken outlines toward `9`. Speech bubbles in `Second Bets`: Bob: *"You look busted—I'll bet $20 more!"* Alice: *"Deal."* |
| 3d | "Only after both betting rounds do the real chickens appear at Showdown. Now let's play one complete round with real chips and exact betting rules." | `?`-outlines pop into solid chickens at their true positions, then the chicken track smoothly glides away as chip stacks rise into place for the full table. |

---

### Full Round: `Ante & Limit` (~20s)
*Rail active:* **All 6 phases** (`Ante & Limit` lit). *Cards + individual chip stacks only.*

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 4a | "In a real game, everyone plays with chips, and the last player with chips wins. Alice starts this round with twenty-two chips; Bob has eighteen." | Alice's stack of **22 individual chips** (`22` label below) and Bob's stack of **18 individual chips** (`18` label below) settle on left and right. |
| 4b | "First, both players pay a forced starting bet called the ante—one chip each into the center pot." | Speech bubbles / tags: `ANTE`. Center **outlined semi-transparent cauldron** + **trophy** appear; **one individual chip** slides from Alice's stack and **one chip** slides from Bob's stack into the cauldron (`Pot: 2`, coin clink SFX × 2). Stacks update to `21` and `17`. |
| 4c | "Next, the dealer rolls an eight-sided die numbered five through twelve to set the round's limit. It lands on nine." | 3D-style **8-sided die (`d8`)** tumbles in center (`5–12` faces cycle) and locks into mint pill `Limit 9` beside the drawn `Deck 35`. |

---

### Full Round: `Deal & Reveal` (~16s)
*Rail active:* **`Deal & Reveal`**.

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 5a | "The dealer deals three face-down cards to each player from the thirty-five-card deck." | Cards deal one by one (`Alice, Bob, Alice, Bob, Alice, Bob`): `Deck` counts down **`35 → 34 → 33 → 32 → 31 → 30 → 29`** with a card-deal SFX on every card. |
| 5b | "Each player picks one card to reveal. Alice shows a three; Bob shows a two—keeping their other two cards secret." | Alice flips `3` (`? ? 3`); Bob flips `2` (`2 ? ?`). |

---

### Full Round: `First Bets` (~48s)
*Rail active:* **`First Bets`**. *Slow-paced for players new to chip betting; all actions shown in speech bubbles.*

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 6a | "Now First Bets begin. On your turn, you have three choices: fold, check or call, or raise." | Slowly paced one-by-one reveal of three clean badges above the table: `FOLD`, then `CHECK / CALL`, then `RAISE`. |
| 6b | "First, folding. If your hand feels too weak—or you think you've busted—you can fold. You leave any chips you already put into the cauldron, step out of the round, and protect the rest of your stack. If everyone else folds, the last player left wins the pot right away without ever showing their hidden cards." | Brief visual callout on `FOLD`: one side dims with a `FOLD` bubble keeping its remaining stack intact while the cauldron slides toward the opponent with `? ?` cards still face down; resets smoothly to live state. |
| 6c | "Next, to keep short stacks in the game, total bets this round are capped at the poorest player's starting chips: eighteen per person." | Highlight pulses Bob's `18`, and badge **`cap: 18 per person`** docks beside the cauldron. |
| 6d | "Since nobody has bet yet, Alice checks—passing the turn for zero chips. Bob raises by two chips, sliding two into the cauldron. To stay in the hand, Alice calls by matching those two chips, bringing the pot to six." | Alice bubble: **`CHECK`** (`0` chips). Bob bubble: **`RAISE +2`** → 2 individual chips slide into cauldron (coin SFX × 2, `Pot: 4`, Bob `15`). Alice bubble: **`CALL`** → 2 individual chips slide into cauldron (coin SFX × 2, `Pot: 6`, Alice `19`). |
| 6e | "Notice the difference between those three words. Check and call both keep you in without raising the stakes: you check when there is no bet to match, and call when you must match an opponent's raise. Calling closes the bet so the round moves on—while raising adds extra chips on top, forcing your opponent to call, reraise, or fold." | Crisp two-step visual comparison above the table: `CHECK (0 to match)` vs `CALL (match bet)`, then `CALL (match & move on)` vs `RAISE (match + add more)`. Clears cleanly before `HIT or STAY`. |

---

### Full Round: `HIT or STAY` (~32s)
*Rail active:* **`HIT or STAY`**.

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 7a | "With first bets settled, players take turns choosing HIT or STAY." | Betting bubbles clear; focus moves to the deck and hands. |
| 7b | "Alice hits and draws a three. Bob hits and draws a one." | Alice: `HIT` → open `3` deals (`Deck 28` + deal SFX, hand `? ? 3 3`). Bob: `HIT` → open `1` deals (`Deck 27` + deal SFX, hand `1 2 ? ?`). |
| 7c | "Alice hits again and draws a minus one—pulling her visible total down to five, while adding another card to her hand. Bob likes his hidden total and chooses STAY." | Alice: `HIT` → red open `-1` deals (`Deck 26` + deal SFX, hand `? ? 3 3 -1`). Bob: `STAY` (Bob's hand locks with a slate frame). |
| 7d | "Even after Bob stays, Alice can keep hitting until she stays or the deck runs out. She hits a four—putting an exact nine on the table in plain sight—and stays." | Alice: `HIT` → open `4` deals (`Deck 25` + deal SFX, hand `? ? 3 3 -1 4`, subtle `open: 9` glow), then `STAY` (Alice's hand locks). |

---

### Full Round: `Second Bets` (~26s)
*Rail active:* **`Second Bets`**. *All actions in speech bubbles; individual chips slide with coin SFX.*

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 8a | "Now comes Second Bets. Looking across the table, Bob sees nine in Alice's open cards—so any positive hidden cards would mean she busted." | Soft bracket highlights Alice's open `3, 3, -1, 4` (`= 9`) beside her two `?` cards. |
| 8b | "Alice raises by two chips. Confident he has her beat, Bob reraises by eight—putting ten chips into the pot to match her two and add eight more." | Alice bubble: **`RAISE +2`** → 2 chips slide (`Pot: 8`, Alice `17`, coin SFX). Bob bubble: **`RAISE +8`** → 10 chips slide (`Pot: 18`, Bob `5`, coin SFX). |
| 8c | "Alice reraises five more, sliding thirteen chips in to hit the eighteen-chip cap per person. Bob calls with his last five chips, going all-in for a thirty-six-chip pot." | Alice bubble: **`RAISE +5`** → 13 chips slide (`Pot: 31`, Alice `4`, **`cap: 18 per person`** pulses, coin SFX). Bob bubble: **`CALL`** → final 5 chips slide (`Pot: 36`, Bob `0`, coin SFX). |

---

### Full Round: `Showdown`, `Elimination` & Bookend Zoom-Out (~30s)
*Rail active:* **`Showdown`**.

| Beat | Spoken Narration | Visual Action (Clause-Synced) |
|---|---|---|
| 9a | "At Showdown, all hidden cards flip open. Closest total at or below nine wins—and if everyone busts, the pot splits evenly." | Betting bubbles clear; anticipation pause before card flips. |
| 9b | "Bob reveals a five and a one: an exact nine with four cards." | Bob's `? ?` flip to `5` and `1` (`1, 2, 5, 1`). Pill below Bob locks **`Sum 9 · 4 cards`**. |
| 9c | "Alice reveals a one and a minus one. They cancel to zero, leaving her at nine too—but with six cards." | Alice's `? ?` flip to `1` and red `-1` (`1, -1, 3, 3, -1, 4`). `1` and `-1` briefly link and cancel (`0`), locking **`Sum 9 · 6 cards`**. |
| 9d | "Ties go to the player holding more cards. Alice's six-card nine beats Bob's four-card nine, sweeping all thirty-six chips." | `6 cards` glows mint over `4 cards`. Golden **crown** drops onto Alice alongside `WIN` pill (`LOSE` on Bob); cauldron chips stream into Alice's stack (`40` chips, `Pot: 0`, rapid coin sweep SFX). |
| 9e | "Any player who hits zero chips is eliminated. Bob is out, making Alice the last player standing." | Bob's empty `0` stack turns `OUT` and dims; Alice glows mint (`WIN · Last standing`). Brief linger. |
| 9f | "Ante and limit, deal and reveal, two rounds of betting around HIT or STAY, and a tie-breaking showdown—that's HIT, STAY." | Camera zooms out smoothly from the finished table to frame the full six-phase loop (`Ante & Limit` → `Deal & Reveal` → `First Bets` → `HIT or STAY` → `Second Bets` → `Showdown`). Fade out. |
