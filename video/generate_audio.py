#!/usr/bin/env python3
"""Generate Kokoro TTS beat audio (bm_lewis) and procedural SFX for HIT, STAY explainer."""

import json
import os
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")

import numpy as np
import soundfile as sf
from kokoro import KPipeline

SR = 24000
VOICE = "bm_lewis"
BASE = Path(__file__).resolve().parent
BEATS_DIR = BASE / "audio" / "beats"
SFX_DIR = BASE / "audio" / "sfx"
BEATS_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)

BEATS = [
    # Scene 1: Game of Chicken (HIT or STAY only)
    (
        "1a",
        "At its heart, Hit, Stay is a game of chicken. Two players take turns drawing cards from a shared deck, trying to land as close to a target limit as possible without crossing it.",
        "At its heart, HIT, STAY is a game of chicken. Two players draw cards from a shared deck, aiming as close to the limit as possible without crossing it.",
    ),
    (
        "1b",
        "Let's start with three cards each, all face up. Alice and Bob each have a chicken on the track showing their hand's sum, and chicks trailing behind showing how many cards they hold.",
        "Start with 3 face-up cards each. Each chicken marks the hand's sum; trailing chicks show the card count.",
    ),
    (
        "1c",
        "On your turn, you choose Hit to draw a card, or Stay to lock in. Alice hits a three, marching right up to eight with four chicks. Bob hits a four, and tumbles straight off the cliff. He busts.",
        "Choose HIT to draw or STAY to lock in. Alice hits 3 (sum 8, 4 chicks). Bob hits 4 (sum 10) and busts!",
    ),
    (
        "1d",
        "Stop too early and an opponent can pass you. Push too far and you bust. Even better, the thirty-five-card deck includes seven minus-one cards that step your chicken backward, giving you a rescue, or extra chicks to win ties.",
        "The 35-card deck has seven -1 cards that step your chicken back — rescuing busts or adding chicks for ties.",
    ),
    # Scene 2: Hidden Cards (Deal & Reveal + HIT or STAY + Showdown)
    (
        "2a",
        "With every card visible, the math is open to everyone. So Hit, Stay hides two of your three starting cards.",
        "To create mystery, HIT, STAY hides 2 of your 3 starting cards.",
    ),
    (
        "2b",
        "Each player picks one card to reveal. Instantly, neither player knows where the other's chicken really stands. They could be at the revealed card, two steps behind it, or way ahead near the cliff.",
        "Each player reveals 1 card. Neither player knows where the other's chicken really stands (revealed, -2, or +7).",
    ),
    (
        "2c",
        "Now watch a fast round with hidden cards. Players hit and stay in turn, shifting those outlines without ever confirming the true total, until Showdown flips every card open and reveals where the chickens actually landed.",
        "Players hit and stay in turn, shifting outlines until Showdown flips every card and reveals the true positions.",
    ),
    # Scene 3: Why We Bet (First Bets + Second Bets intuition)
    (
        "3a",
        "Hidden information is what makes betting work. Before anyone draws, you only see your opponent's single open card, a chicken outline with a question mark parked at that visible value.",
        "Before drawing, you only see one open card — a ?-chicken parked at that visible value.",
    ),
    (
        "3b",
        "In First Bets, you put money behind your read. Maybe Alice says, I bet ten dollars that I beat you, and Bob accepts.",
        "First Bets: put money behind your read (\"I bet $10 that I beat you.\" / \"You're on.\").",
    ),
    (
        "3c",
        "Then players hit and stay, nudging those question-mark outlines down the track. When hands lock, Second Bets let you press a strong hand, or bluff when your opponent looks busted.",
        "HIT or STAY advances the ?-outlines. Second Bets let you press a strong hand or bluff.",
    ),
    (
        "3d",
        "Only after both betting rounds do the real chickens appear at Showdown. Now let's play one complete round with real chips and exact betting rules.",
        "Only after both betting rounds do the real chickens appear. Now let's play a full round with chips.",
    ),
    # Scene 4: Full Round — Ante & Limit
    (
        "4a",
        "In a real game, everyone plays with chips, and the last player with chips wins. Alice starts this round with twenty-two chips; Bob has eighteen.",
        "Last player with chips wins. Alice starts with 22 chips; Bob has 18.",
    ),
    (
        "4b",
        "First, both players pay a forced starting bet called the ante: one chip each into the center pot.",
        "Both players pay the ante: 1 chip each into the center pot.",
    ),
    (
        "4c",
        "Next, the dealer rolls an eight-sided die numbered five through twelve to set the round's limit. It lands on nine.",
        "The dealer rolls an 8-sided die (5–12) to set the limit: Limit 9.",
    ),
    # Scene 5: Full Round — Deal & Reveal
    (
        "5a",
        "The dealer deals three face-down cards to each player from the thirty-five-card deck.",
        "Deal 3 face-down cards each from the 35-card deck (Deck 35 → 29).",
    ),
    (
        "5b",
        "Each player picks one card to reveal. Alice shows a three; Bob shows a two, keeping their other two cards secret.",
        "Reveal 1 card each: Alice shows 3; Bob shows 2.",
    ),
    # Scene 6: Full Round — First Bets (slow-paced beginner breakdown)
    (
        "6a",
        "Now First Bets begin. On your turn, you have three choices: fold, check or call, or raise.",
        "First Bets: three choices — FOLD, CHECK / CALL, or RAISE.",
    ),
    (
        "6b",
        "First, folding. If your hand feels too weak, or you think you've busted, you can fold. You leave any chips you already put into the cauldron, step out of the round, and protect the rest of your stack. If everyone else folds, the last player left wins the pot right away without ever showing their hidden cards.",
        "FOLD: forfeit chips in the pot, exit the round, and save your stack. Last player left wins without revealing cards.",
    ),
    (
        "6c",
        "Next, to keep short stacks in the game, total bets this round are capped at the poorest player's starting chips: eighteen per person.",
        "Round bets are capped at the poorest player's starting stack: cap: 18 per person.",
    ),
    (
        "6d",
        "Since nobody has bet yet, Alice checks, passing the turn for zero chips. Bob raises by two chips, sliding two into the cauldron. To stay in the hand, Alice calls by matching those two chips, bringing the pot to six.",
        "Alice: CHECK (0). Bob: RAISE +2 (Pot: 4). Alice: CALL (Pot: 6).",
    ),
    (
        "6e",
        "Notice the difference between those three words. Check and call both keep you in without raising the stakes: you check when there is no bet to match, and call when you must match an opponent's raise. Calling closes the bet so the round moves on, while raising adds extra chips on top, forcing your opponent to call, reraise, or fold.",
        "CHECK (0 to match) vs CALL (match bet); CALL (match & move on) vs RAISE (match + add more).",
    ),
    # Scene 7: Full Round — HIT or STAY
    (
        "7a",
        "With first bets settled, players take turns choosing Hit or Stay.",
        "HIT or STAY: draw open cards or lock in your hand.",
    ),
    (
        "7b",
        "Alice hits and draws a three. Bob hits and draws a one.",
        "Alice HITs 3 (Deck 28). Bob HITs 1 (Deck 27).",
    ),
    (
        "7c",
        "Alice hits again and draws a minus one, pulling her visible total down to five while adding another card to her hand. Bob likes his hidden total and chooses Stay.",
        "Alice HITs -1 (Deck 26, open sum 5). Bob chooses STAY.",
    ),
    (
        "7d",
        "Even after Bob stays, Alice can keep hitting until she stays or the deck runs out. She hits a four, putting an exact nine on the table in plain sight, and stays.",
        "Alice keeps hitting after Bob stays: HITs 4 (Deck 25, open sum 9), then STAY.",
    ),
    # Scene 8: Full Round — Second Bets
    (
        "8a",
        "Now comes Second Bets. Looking across the table, Bob sees nine in Alice's open cards, so any positive hidden cards would mean she busted.",
        "Second Bets: Alice shows 9 in open cards — Bob suspects she busted.",
    ),
    (
        "8b",
        "Alice raises by two chips. Confident he has her beat, Bob reraises by eight, putting ten chips into the pot to match her two and add eight more.",
        "Alice: RAISE +2 (Pot: 8). Bob: RAISE +8 (-10 chips, Pot: 18).",
    ),
    (
        "8c",
        "Alice reraises five more, sliding thirteen chips in to hit the eighteen-chip cap per person. Bob calls with his last five chips, going all-in for a thirty-six-chip pot.",
        "Alice: RAISE +5 (-13, cap: 18 per person, Pot: 31). Bob: CALL (-5, all-in, Pot: 36).",
    ),
    # Scene 9: Full Round — Showdown, Elimination & Bookend Zoom-Out
    (
        "9a",
        "At Showdown, all hidden cards flip open. Closest total at or below nine wins, and if everyone busts, the pot splits evenly.",
        "Showdown: reveal all cards. Closest sum ≤ 9 wins; all-bust splits pot.",
    ),
    (
        "9b",
        "Bob reveals a five and a one: an exact nine with four cards.",
        "Bob reveals 5, 1 → Sum 9 · 4 cards.",
    ),
    (
        "9c",
        "Alice reveals a one and a minus one. They cancel to zero, leaving her at nine too, but with six cards.",
        "Alice reveals 1, -1 (cancel to 0) → Sum 9 · 6 cards.",
    ),
    (
        "9d",
        "Ties go to the player holding more cards. Alice's six-card nine beats Bob's four-card nine, sweeping all thirty-six chips.",
        "More cards wins ties: Alice (6 cards) beats Bob (4 cards) for +36 chips!",
    ),
    (
        "9e",
        "Any player who hits zero chips is eliminated. Bob is out, making Alice the last player standing.",
        "0 chips = eliminated. Bob is OUT; Alice is the last player standing!",
    ),
    (
        "9f",
        "Ante and limit, deal and reveal, two rounds of betting around Hit or Stay, and a tie-breaking showdown. That's Hit, Stay.",
        "Ante & Limit → Deal & Reveal → First Bets → HIT or STAY → Second Bets → Showdown. That's HIT, STAY.",
    ),
]


def synthesize_sfx():
    rng = np.random.default_rng(42)

    # 1. Card deal flick (~85ms)
    n_card = int(SR * 0.085)
    t = np.linspace(0, 0.085, n_card, endpoint=False)
    noise = rng.standard_normal(n_card)
    # Simple moving-average high-pass for crisp papery snap
    smooth = np.convolve(noise, np.ones(7) / 7.0, mode="same")
    hp = noise - smooth
    env = np.exp(-t / 0.018) * (1.0 - np.exp(-t / 0.002))
    thump = 0.25 * np.sin(2 * np.pi * 170 * t) * np.exp(-t / 0.012)
    card = hp * env * 0.55 + thump
    card /= max(np.max(np.abs(card)), 1e-6)
    sf.write(SFX_DIR / "card_deal.wav", (card * 0.75).astype(np.float32), SR)

    # 2. Coin / ceramic chip clink (~160ms)
    n_coin = int(SR * 0.16)
    t = np.linspace(0, 0.16, n_coin, endpoint=False)
    click = rng.standard_normal(n_coin) * np.exp(-t / 0.0025) * 0.35
    p1 = np.sin(2 * np.pi * 3150 * t) * np.exp(-t / 0.042)
    p2 = 0.75 * np.sin(2 * np.pi * 4820 * t + 0.5) * np.exp(-t / 0.032)
    p3 = 0.35 * np.sin(2 * np.pi * 6950 * t + 1.1) * np.exp(-t / 0.020)
    coin = click + (p1 + p2 + p3) * (1.0 - np.exp(-t / 0.0012))
    coin /= max(np.max(np.abs(coin)), 1e-6)
    sf.write(SFX_DIR / "coin_clink.wav", (coin * 0.7).astype(np.float32), SR)

    # 3. Soft poof (~220ms)
    n_poof = int(SR * 0.22)
    t = np.linspace(0, 0.22, n_poof, endpoint=False)
    noise = rng.standard_normal(n_poof)
    # Low-pass via moving average for airy puff
    lp = np.convolve(noise, np.ones(19) / 19.0, mode="same")
    env = np.sin(np.pi * (t / 0.22)) ** 1.4 * np.exp(-t / 0.09)
    pop = 0.4 * np.sin(2 * np.pi * (240 - 120 * (t / 0.22)) * t) * np.exp(-t / 0.045)
    poof = lp * env * 1.8 + pop
    poof /= max(np.max(np.abs(poof)), 1e-6)
    sf.write(SFX_DIR / "poof.wav", (poof * 0.7).astype(np.float32), SR)


def generate_beats():
    pipeline = KPipeline(lang_code="b")
    timings = {}
    pad = np.zeros(int(SR * 0.28), dtype=np.float32)

    for beat_id, spoken, caption in BEATS:
        chunks = []
        for _, _, audio in pipeline(spoken, voice=VOICE, speed=1.0):
            chunks.append(np.asarray(audio, dtype=np.float32))
        wav = np.concatenate(chunks) if chunks else np.zeros(SR, dtype=np.float32)
        # Trim tiny leading/trailing digital silence, then add uniform 0.28s pad
        nz = np.where(np.abs(wav) > 0.004)[0]
        if len(nz) > 0:
            start = max(0, nz[0] - int(SR * 0.03))
            end = min(len(wav), nz[-1] + int(SR * 0.05))
            wav = wav[start:end]
        wav = np.concatenate([wav, pad])
        out_path = BEATS_DIR / f"{beat_id}.wav"
        sf.write(out_path, wav, SR)
        dur = float(len(wav)) / SR
        timings[beat_id] = {
            "duration": round(dur, 4),
            "wav": str(out_path),
            "caption": caption,
        }
        print(f"  {beat_id}: {dur:.2f}s")

    with open(BASE / "audio" / "timings.json", "w") as f:
        json.dump(timings, f, indent=2)
    total = sum(v["duration"] for v in timings.values())
    print(f"Total narration duration: {total:.1f}s ({total/60:.2f} min)")


if __name__ == "__main__":
    print("Synthesizing SFX...")
    synthesize_sfx()
    print("Generating Kokoro TTS beats...")
    generate_beats()
