#!/usr/bin/env python3
"""Generate OmniVoice (--simon2) beat audio keeping the model loaded in memory,
and write retimed audio/timings.json (with sub-clause timestamps for slow-paced beats)."""

import json
import os
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

import numpy as np
import soundfile as sf
import torch
from omnivoice import OmniVoice, VoiceClonePrompt

SR = 24000
BASE = Path(__file__).resolve().parent
BEATS_DIR = BASE / "audio" / "beats"
BEATS_DIR.mkdir(parents=True, exist_ok=True)

OMNI_WEIGHTS = os.path.expanduser("~/.cache/kvoicewalk-src/omnivoice-weights")
SIMON2_PROMPT = "/Users/simon.seo/Documents/non-sequitor/voice-clone/omni_simon_s08s05.pt"

# Each entry: (beat_id, segments, caption)
# segments is a list of (spoken_text, trailing_pause_sec) so multi-step beats get natural breathing room.
BEATS = [
    # Scene 1: Game of Chicken
    (
        "1a",
        [("At its heart, Hit, Stay is a game of chicken. Two players take turns drawing cards from a shared deck, trying to land as close to a target limit as possible without crossing it.", 0.35)],
        "At its heart, HIT, STAY is a game of chicken. Draw cards to get as close to the limit as possible without crossing it.",
    ),
    (
        "1b",
        [("Let's start with three cards each, all face up. Alice and Bob each have a chicken on the track showing their hand's sum, and chicks trailing behind showing how many cards they hold.", 0.35)],
        "Start with 3 face-up cards each. Each chicken marks the sum; trailing chicks show the card count.",
    ),
    (
        "1c",
        [
            ("On your turn, you choose Hit to draw a card, or Stay to lock in.", 0.45),
            ("Alice hits a three, marching right up to eight with four chicks.", 0.55),
            ("Bob hits a four, and tumbles straight off the cliff. He busts.", 0.40),
        ],
        "Choose HIT to draw or STAY to lock in. Alice hits 3 (sum 8). Bob hits 4 (sum 10) and busts!",
    ),
    (
        "1d",
        [("Stop too early and an opponent can pass you. Push too far and you bust. Even better, the thirty-five-card deck includes seven minus-one cards that step your chicken backward, giving you a rescue, or extra chicks to win ties.", 0.35)],
        "The 35-card deck has seven -1 cards that step your chicken back — rescuing busts or adding chicks for ties.",
    ),
    # Scene 2: Hidden Cards
    (
        "2a",
        [("When every card is face up, everyone can see your exact total. So Hit, Stay hides two of your three starting cards.", 0.35)],
        "When every card is face up, everyone can see your exact total. So HIT, STAY hides 2 of your 3 starting cards.",
    ),
    (
        "2b",
        [("Each player picks one card to reveal. Instantly, neither player knows where the other's chicken really stands. They could be at the revealed card, two steps behind it, or way ahead near the cliff.", 0.35)],
        "Reveal 1 card each. Neither player knows where the other's chicken really stands.",
    ),
    (
        "2c",
        [("Now watch a fast round with hidden cards. Players hit and stay in turn, shifting those outlines without ever confirming the true total, until Showdown flips every card open and reveals where the chickens actually landed.", 0.35)],
        "Players hit and stay in turn until Showdown flips every card and reveals the true positions.",
    ),
    # Scene 3: Why We Bet
    (
        "3a",
        [("Hidden information is what makes betting work. Before anyone draws, you only see your opponent's single open card, a chicken outline with a question mark parked at that visible value.", 0.35)],
        "Before drawing, you only see one open card — a ?-chicken at that visible value.",
    ),
    (
        "3b",
        [("In First Bets, you put money behind your read. Maybe Alice says, I bet ten dollars that I beat you, and Bob accepts.", 0.35)],
        "First Bets: put money behind your read.",
    ),
    (
        "3c",
        [("Then players hit and stay, nudging those question-mark outlines down the track. When hands lock, Second Bets let you press a strong hand, or bluff when your opponent looks busted.", 0.35)],
        "HIT or STAY advances the ?-outlines. Second Bets let you press or bluff.",
    ),
    (
        "3d",
        [("Only after both betting rounds do the hidden cards flip open and the real chickens appear at Showdown. Now let's play one complete round with real chips and exact betting rules.", 0.40)],
        "At Showdown, hidden cards flip open and the real chickens appear. Now let's play a full round with chips.",
    ),
    # Scene 4: Full Round — Ante & Limit
    (
        "4a",
        [("In a real game, everyone plays with chips, and the last player with chips wins. Alice starts this round with twenty-two chips; Bob has eighteen.", 0.35)],
        "Last player with chips wins. Alice starts with 22 chips; Bob has 18.",
    ),
    (
        "4b",
        [("First, both players pay a forced starting bet called the ante: one chip each into the center pot.", 0.35)],
        "Both players pay the ante: 1 chip each into the pot.",
    ),
    (
        "4c",
        [("Next, the dealer rolls an eight-sided die numbered five through twelve to set the round's limit. It lands on nine.", 0.35)],
        "Roll an 8-sided die (5–12) to set the limit: Limit 9.",
    ),
    # Scene 5: Full Round — Deal & Reveal
    (
        "5a",
        [("The dealer deals three face-down cards to each player from the thirty-five-card deck.", 0.35)],
        "Deal 3 face-down cards each from the 35-card deck.",
    ),
    (
        "5b",
        [("Each player picks one card to reveal. Alice shows a three; Bob shows a two, keeping their other two cards secret.", 0.35)],
        "Reveal 1 card each: Alice shows 3; Bob shows 2.",
    ),
    # Scene 6: Full Round — First Bets (no bet cap, no "cauldron", spacious Check/Call/Raise)
    (
        "6a",
        [("Now First Bets begin. On your turn, you have three choices: fold, check or call, or raise.", 0.45)],
        "First Bets: FOLD, CHECK / CALL, or RAISE.",
    ),
    (
        "6b",
        [
            ("First, folding. If your hand feels too weak, or you think you've busted, you can fold.", 0.55),
            ("You leave any chips you already put into the pot, step out of the round, and protect the rest of your stack.", 0.65),
            ("If everyone else folds, the last player left wins the pot right away without ever showing their hidden cards.", 0.45),
        ],
        "FOLD: leave pot chips, exit the round, and protect your stack.",
    ),
    # 6c intentionally omitted (bet cap removed per user feedback)
    (
        "6d",
        [
            ("Since nobody has bet yet, Alice checks, passing the turn for zero chips.", 0.65),
            ("Bob raises by two chips, sliding two into the pot.", 0.70),
            ("To stay in the hand, Alice calls by matching those two chips, bringing the pot to six.", 0.55),
        ],
        "Alice CHECKs. Bob RAISEs +2. Alice CALLs (Pot: 6).",
    ),
    (
        "6e",
        [
            ("Notice the difference between those three words.", 0.65),
            ("Check and call both keep you in without raising the stakes.", 0.70),
            ("You check when there is no bet to match.", 0.95),
            ("And you call when you must match an opponent's raise.", 1.15),
            ("Calling closes the bet so the round moves on.", 0.95),
            ("While raising adds extra chips on top, forcing your opponent to call, reraise, or fold.", 0.85),
        ],
        "CHECK (0 to match) vs CALL (match bet); CALL (move on) vs RAISE (add more).",
    ),
    # Scene 7: Full Round — HIT or STAY
    (
        "7a",
        [("With first bets settled, players take turns choosing Hit or Stay.", 0.35)],
        "HIT or STAY: draw open cards or lock in.",
    ),
    (
        "7b",
        [("Alice hits and draws a three. Bob hits and draws a one.", 0.45)],
        "Alice HITs 3. Bob HITs 1.",
    ),
    (
        "7c",
        [
            ("Alice hits again and draws a minus one, pulling her visible total down to five while adding another card to her hand.", 0.55),
            ("Bob likes his hidden total and chooses Stay.", 0.45),
        ],
        "Alice HITs -1 (open sum 5). Bob chooses STAY.",
    ),
    (
        "7d",
        [
            ("Even after Bob stays, Alice can keep hitting until she stays or the deck runs out.", 0.45),
            ("She hits a four, putting an exact nine on the table in plain sight, and stays.", 0.45),
        ],
        "Alice HITs 4 (open sum 9), then STAYs.",
    ),
    # Scene 8: Full Round — Second Bets (spacious breathing pauses between every bet, no bet cap)
    (
        "8a",
        [("Now comes Second Bets. Looking across the table, Bob sees nine in Alice's open cards, so any positive hidden cards would mean she busted.", 0.55)],
        "Second Bets: Alice shows 9 in open cards — Bob suspects she busted.",
    ),
    (
        "8b",
        [
            ("Alice raises by two chips.", 1.20),
            ("Confident he has her beat, Bob reraises by eight, putting ten chips into the pot to match her two and add eight more.", 1.25),
        ],
        "Alice RAISEs +2. Bob RAISEs +8 (-10 chips, Pot: 18).",
    ),
    (
        "8c",
        [
            ("Alice reraises five more, sliding thirteen chips into the pot.", 1.30),
            ("Bob calls with his last five chips, going all-in for a thirty-six-chip pot.", 1.05),
        ],
        "Alice RAISEs +5 (-13 chips). Bob CALLs all-in (-5 chips, Pot: 36).",
    ),
    # Scene 9: Full Round — Showdown, Elimination & Bookend Zoom-Out
    (
        "9a",
        [("At Showdown, all hidden cards flip open. Closest total at or below nine wins, and if everyone busts, the pot splits evenly.", 0.40)],
        "Showdown: reveal all cards. Closest sum ≤ 9 wins; all-bust splits pot.",
    ),
    (
        "9b",
        [("Bob reveals a five and a one: an exact nine with four cards.", 0.40)],
        "Bob reveals 5, 1 → Sum 9 · 4 cards.",
    ),
    (
        "9c",
        [("Alice reveals a one and a minus one. They cancel to zero, leaving her at nine too, but with six cards.", 0.45)],
        "Alice reveals 1, -1 → Sum 9 · 6 cards.",
    ),
    (
        "9d",
        [("If players tie, whoever has more cards wins. Alice has six cards and Bob has four, so Alice wins all thirty-six chips.", 0.45)],
        "If players tie, whoever has more cards wins. Alice has 6 cards and Bob has 4, so Alice wins all 36 chips.",
    ),
    (
        "9e",
        [("Any player who hits zero chips is eliminated. Bob is out, making Alice the last player standing.", 0.45)],
        "0 chips = out. Alice is the last player standing!",
    ),
    (
        "9f",
        [("Two rounds of betting around Hit or Stay, and a showdown at the end. That was the game of Hit, Stay.", 0.40)],
        "2 rounds of betting around HIT or STAY, and a showdown at the end. That was the game of HIT, STAY.",
    ),
]


def trim_audio(wav: np.ndarray) -> np.ndarray:
    nz = np.where(np.abs(wav) > 0.004)[0]
    if len(nz) > 0:
        start = max(0, nz[0] - int(SR * 0.03))
        end = min(len(wav), nz[-1] + int(SR * 0.05))
        return wav[start:end]
    return wav


def main():
    torch.set_num_threads(os.cpu_count() or 8)
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    print(f"Loading OmniVoice model once into memory on {device}...", flush=True)
    model = OmniVoice.from_pretrained(OMNI_WEIGHTS, device_map=device, dtype=torch.float32)
    prompt = VoiceClonePrompt.load(SIMON2_PROMPT)
    print("Model + --simon2 prompt loaded.", flush=True)

    timings = {}
    for beat_id, segments, caption in BEATS:
        parts = []
        seg_starts = []
        cursor = 0.0
        for spoken, pause_sec in segments:
            seg_starts.append(round(cursor, 4))
            raw = model.generate(text=spoken, voice_clone_prompt=prompt)[0]
            wav = trim_audio(np.asarray(raw, dtype=np.float32))
            pad = np.zeros(int(SR * pause_sec), dtype=np.float32)
            parts.append(wav)
            parts.append(pad)
            cursor += (len(wav) + len(pad)) / SR

        full_wav = np.concatenate(parts)
        out_path = BEATS_DIR / f"{beat_id}.wav"
        sf.write(out_path, full_wav, SR)
        dur = float(len(full_wav)) / SR
        timings[beat_id] = {
            "duration": round(dur, 4),
            "wav": str(out_path),
            "caption": caption,
            "seg_fracs": [round(t / dur, 4) for t in seg_starts] if dur > 0 else [0.0],
        }
        print(f"  {beat_id}: {dur:.2f}s (segs={len(segments)})", flush=True)

    with open(BASE / "audio" / "timings.json", "w") as f:
        json.dump(timings, f, indent=2)
    total = sum(v["duration"] for v in timings.values())
    print(f"Done! Total OmniVoice duration: {total:.1f}s ({total/60:.2f} min)", flush=True)


if __name__ == "__main__":
    main()
