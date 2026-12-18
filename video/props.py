"""Reusable visual props, layout constants, and Beat timing helper for HIT, STAY explainer.

Art Direction: "Loud and Flat" (loud-flat-poster) — matched to hit-stay/public/shared.css
and .taste-skill/direction.json:
  - Crisp #FFFFFF poster ground with #F4F4F2 architectural player panels
  - Pure #000000 primary ink & rules, flat saturated color blocks (#A7FF9C mint, #FF6831 vermilion)
  - Zero glowing neon outlines, zero muddy dark-grey pills, zero fake drop-shadow clutter
  - Bold modern flat-vector illustrations (Kurzgesagt / Swiss poster / Playdate feel)
"""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
from manim import *

BASE_DIR = Path(__file__).resolve().parent
AUDIO_DIR = BASE_DIR / "audio"
SFX_CARD = str(AUDIO_DIR / "sfx" / "card_deal.wav")
SFX_COIN = str(AUDIO_DIR / "sfx" / "coin_clink.wav")
SFX_POOF = str(AUDIO_DIR / "sfx" / "poof.wav")

# "Loud and Flat" Brand Palette (from hit-stay/public/shared.css & direction.json)
BG_COLOR = "#FFFFFF"
SURFACE = "#F4F4F2"
SURFACE_ALT = "#EAEAE6"
SURFACE_DIM = "#F7F7F5"
FIELD_GREY = "#C5C5C5"
BORDER = "#000000"
BORDER_DIM = "#D4D4D0"

INK = "#000000"
INK_INV = "#FFFFFF"
INK_MUTED = "#555555"
INK_DIM = "#A3A39E"

MINT = "#A7FF9C"          # Acid mint: Alice / Limit / HIT / WIN
ORANGE = "#FF6831"        # Vermilion orange: Bob / Pot / RAISE / -1 cards
CORAL = "#E63946"         # Bold poster crimson: BUST / FOLD / OUT
GOLD = "#F5B700"          # Flat poster gold: Crown / Trophy / Cap / Chicks
TURN_BG = "#FFF3B0"       # Warm butter highlight (--turn-bg in shared.css)

ALICE_COLOR = MINT
BOB_COLOR = ORANGE

# Semantic solid flat fills (no dark-mode tints!)
TINT_MINT = MINT
TINT_ORANGE = ORANGE
TINT_CORAL = CORAL
TINT_GOLD = GOLD

FONT_MAIN = "Helvetica Neue"

PHASES = [
    "Ante & Limit",
    "Deal & Reveal",
    "First Bets",
    "HIT or STAY",
    "Second Bets",
    "Showdown",
]

# Fixed backbone coordinates (strict Swiss grid)
RAIL_Y = 3.46
ALICE_X = -4.35
BOB_X = 4.35
NAME_Y = 2.30
BUBBLE_Y = 1.48
HAND_Y = 0.18
STACK_Y = -1.78
DECK_POS = np.array([0.0, 0.48, 0.0])
LIMIT_POS = np.array([0.0, 2.36, 0.0])
POT_POS = np.array([0.0, -1.42, 0.0])
TRACK_Y = -2.02


def load_timings() -> dict:
    with open(AUDIO_DIR / "timings.json") as f:
        return json.load(f)


class Beat:
    """Clause-synced animation helper tied to a single narration WAV."""

    def __init__(self, scene: Scene, beat_id: str, timings: dict):
        self.scene = scene
        info = timings[beat_id]
        self.duration = float(info["duration"])
        self.seg_fracs = list(info.get("seg_fracs", [0.0]))
        self.start_t = float(scene.renderer.time)
        scene.add_sound(info["wav"])
        scene.add_subcaption(info["caption"], duration=max(0.2, self.duration - 0.15))

    @property
    def elapsed(self) -> float:
        return float(self.scene.renderer.time) - self.start_t

    def wait_until(self, frac: float):
        target = self.duration * frac
        rem = target - self.elapsed
        if rem > 0.03:
            self.scene.wait(rem)

    def wait_seg(self, seg_idx: int, offset_sec: float = 0.0):
        frac = self.seg_fracs[min(seg_idx, len(self.seg_fracs) - 1)]
        target = self.duration * frac + offset_sec
        rem = target - self.elapsed
        if rem > 0.03:
            self.scene.wait(rem)

    def finish(self):
        rem = self.duration - self.elapsed
        if rem > 0.03:
            self.scene.wait(rem)


def _darken_hex(hex_color: str, factor: float = 0.72) -> str:
    h = hex_color.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return f"#{int(r * factor):02x}{int(g * factor):02x}{int(b * factor):02x}"


def _lighten_hex(hex_color: str, factor: float = 0.30) -> str:
    h = hex_color.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    r = min(255, int(r + (255 - r) * factor))
    g = min(255, int(g + (255 - g) * factor))
    b = min(255, int(b + (255 - b) * factor))
    return f"#{r:02x}{g:02x}{b:02x}"


def ease_out_back(t: float) -> float:
    """Snappy modern overshoot easing for pop-ins."""
    c1 = 1.55
    c3 = c1 + 1.0
    return float(1.0 + c3 * ((t - 1.0) ** 3) + c1 * ((t - 1.0) ** 2))


def make_table_backdrop() -> VGroup:
    """Strict Swiss-grid poster backdrop: white ground, architectural header rule, flat player mats."""
    bg = VGroup()

    # Architectural horizontal divider under phase rail
    header_rule = Line([-6.6, 3.04, 0], [6.6, 3.04, 0], color=INK, stroke_width=2.0)
    bg.add(header_rule)

    # Flat light-grey player panels (square corners — loud-flat-poster)
    for px in (ALICE_X, BOB_X):
        mat = Rectangle(
            width=4.65,
            height=6.00,
            fill_color=SURFACE,
            fill_opacity=1.0,
            stroke_width=0,
        ).move_to([px, -0.12, 0.0])
        bg.add(mat)

    bg.set_z_index(-20)
    return bg


def make_turn_spotlight(who: str) -> VGroup:
    """Crisp flat active-turn panel accent bar + subtle --turn-bg butter tint."""
    x = ALICE_X if who == "alice" else BOB_X
    col = ALICE_COLOR if who == "alice" else BOB_COLOR
    tint = Rectangle(
        width=4.65,
        height=6.00,
        fill_color=TURN_BG,
        fill_opacity=0.32,
        stroke_width=0,
    ).move_to([x, -0.12, 0.0])
    top_bar = Rectangle(
        width=4.65,
        height=0.10,
        fill_color=col,
        fill_opacity=1.0,
        stroke_width=0,
    ).move_to([x, 2.83, 0.0])
    grp = VGroup(tint, top_bar)
    grp.set_z_index(-15)
    return grp


def make_title_lockup() -> VGroup:
    """Bold Loud-and-Flat street-poster opening title (minimal text, no subtitle)."""
    title = Text("HIT, STAY", font=FONT_MAIN, font_size=82, weight=BOLD, color=INK)
    mint_bar = Rectangle(width=4.6, height=0.18, fill_color=MINT, fill_opacity=1.0, stroke_width=0)
    mint_bar.next_to(title, DOWN, buff=0.18)
    return VGroup(title, mint_bar).move_to(ORIGIN)


def make_phase_rail(enabled: set[int], active: int | None = None, all_active: bool = False) -> VGroup:
    """Top interlocking chevron progress bar — borderless, showing only enabled phases stretched full width."""
    items = VGroup()
    visible = [i for i in range(len(PHASES)) if i in enabled]
    if not visible:
        return items

    n = len(visible)
    total_w = 13.0
    gap = 0.06
    tip = 0.24
    h = 0.48
    step = (total_w - gap * (n - 1)) / n
    x0 = -total_w / 2.0
    cy = RAIL_Y

    for pos, phase_idx in enumerate(visible):
        label = PHASES[phase_idx]
        is_active = all_active or (phase_idx == active)
        if is_active:
            fill, text_col = MINT, INK
        else:
            fill, text_col = "#EAEAE6", "#555555"

        left_x = x0 + pos * (step + gap)
        right_x = left_x + step
        is_first = pos == 0
        is_last = pos == n - 1

        pts = [[left_x, cy + h / 2, 0]]
        if is_last:
            pts.append([right_x, cy + h / 2, 0])
            pts.append([right_x, cy - h / 2, 0])
        else:
            pts.append([right_x - tip / 2, cy + h / 2, 0])
            pts.append([right_x + tip / 2, cy, 0])
            pts.append([right_x - tip / 2, cy - h / 2, 0])
        pts.append([left_x, cy - h / 2, 0])
        if not is_first:
            pts.append([left_x + tip, cy, 0])

        poly = Polygon(
            *pts,
            fill_color=fill,
            fill_opacity=1.0,
            stroke_width=0.0,
        )
        txt_x = (left_x + right_x) / 2.0 + (tip * 0.16 if not is_first else (-tip * 0.08 if not is_last else 0.0))
        txt = Text(
            label,
            font=FONT_MAIN,
            font_size=15 if n <= 3 else 14,
            weight=BOLD,
            color=text_col,
        ).move_to([txt_x, cy, 0])
        items.add(VGroup(poly, txt))
    return items


def make_nameplate(name: str, color: str, x: float, y: float = NAME_Y) -> VGroup:
    """Bold flat poster player nameplate with solid color square badge."""
    swatch = Square(side_length=0.22, fill_color=color, fill_opacity=1.0, stroke_color=INK, stroke_width=1.8)
    txt = Text(name.upper(), font=FONT_MAIN, font_size=24, weight=BOLD, color=INK)
    grp = VGroup(swatch, txt).arrange(RIGHT, buff=0.14)
    grp.move_to([x, y, 0])
    return grp


def make_pill(
    text: str,
    fill: str = INK,
    stroke: str = INK,
    text_color: str = INK_INV,
    font_size: int = 16,
    pad_x: float = 0.22,
    pad_y: float = 0.10,
) -> VGroup:
    """Crisp flat square-cornered poster tag (matches .pill-tag in shared.css)."""
    txt = Text(text, font=FONT_MAIN, font_size=font_size, weight=BOLD, color=text_color)
    box = Rectangle(
        width=txt.width + pad_x * 2,
        height=txt.height + pad_y * 2,
        fill_color=fill,
        fill_opacity=1.0,
        stroke_color=stroke,
        stroke_width=1.8 if stroke != fill else 0.0,
    )
    return VGroup(box, txt)


def make_speech_bubble(
    text: str,
    side: str = "left",
    accent: str = INK,
    fill: str = BG_COLOR,
    text_color: str = INK,
    font_size: int = 17,
) -> VGroup:
    """Crisp flat poster speech callout with sharp black border and clean geometric pointer."""
    txt = Text(text, font=FONT_MAIN, font_size=font_size, weight=BOLD, color=text_color)
    w = max(1.36, txt.width + 0.42)
    h = max(0.48, txt.height + 0.24)
    body = Rectangle(
        width=w,
        height=h,
        fill_color=fill,
        fill_opacity=1.0,
        stroke_color=INK,
        stroke_width=2.0,
    )
    tx = -w * 0.22 if side == "left" else w * 0.22
    tip_dx = -0.05 if side == "left" else 0.05
    tail = Polygon(
        [tx - 0.10, -h / 2 + 0.015, 0],
        [tx + 0.10, -h / 2 + 0.015, 0],
        [tx + tip_dx, -h / 2 - 0.15, 0],
        fill_color=fill,
        fill_opacity=1.0,
        stroke_color=INK,
        stroke_width=2.0,
    )
    mask = Line(
        [tx - 0.088, -h / 2 + 0.005, 0],
        [tx + 0.088, -h / 2 + 0.005, 0],
        color=fill,
        stroke_width=3.6,
    )
    return VGroup(tail, body, mask, txt)


def make_action_card(
    title: str,
    subtitle: str | None = None,
    accent: str = MINT,
    fill: str = BG_COLOR,
    title_color: str = INK,
    icon: str | None = None,
) -> VGroup:
    """Bold Swiss-poster action block with solid color icon tile and heavy typography."""
    t_mobj = Text(title, font=FONT_MAIN, font_size=15, weight=BOLD, color=title_color)
    if subtitle:
        s_mobj = Text(subtitle, font=FONT_MAIN, font_size=12, color=INK_MUTED)
        text_col = VGroup(t_mobj, s_mobj).arrange(DOWN, aligned_edge=LEFT, buff=0.05)
    else:
        text_col = VGroup(t_mobj)

    h = max(0.56, text_col.height + 0.26)
    icon_w = h if icon else 0.14
    w = max(1.65, text_col.width + icon_w + 0.36)

    box = Rectangle(
        width=w,
        height=h,
        fill_color=fill,
        fill_opacity=1.0,
        stroke_color=INK,
        stroke_width=2.0,
    )
    left_block = Rectangle(
        width=icon_w,
        height=h,
        fill_color=accent,
        fill_opacity=1.0,
        stroke_color=INK,
        stroke_width=2.0,
    ).align_to(box, LEFT)

    parts = [box, left_block]
    if icon:
        ic_col = INK_INV if accent in (INK, CORAL) else INK
        ic_txt = Text(icon, font=FONT_MAIN, font_size=17, weight=BOLD, color=ic_col).move_to(left_block.get_center())
        parts.append(ic_txt)

    text_col.next_to(left_block, RIGHT, buff=0.16)
    parts.append(text_col)
    return VGroup(*parts)


def make_card(label: str, face_up: bool = True, scale: float = 1.0) -> VGroup:
    """Flat-poster playing card matched to .card-tile in shared.css.

    - Face-down: solid #000000 with crisp geometric white ? mark (100% identical for Alice & Bob)
    - Open positive: crisp #FFFFFF with sharp #000000 border, corner index & heavy black numeral
    - Negative -1: solid #FF6831 vermilion with sharp #000000 border & heavy black -1
    """
    w, h = 0.70 * scale, 1.00 * scale

    if not face_up:
        rect = Rectangle(
            width=w,
            height=h,
            fill_color=INK,
            fill_opacity=1.0,
            stroke_color=INK,
            stroke_width=1.8,
        )
        inner = Rectangle(
            width=w - 0.12 * scale,
            height=h - 0.12 * scale,
            fill_color=INK,
            fill_opacity=0.0,
            stroke_color="#3A3A3A",
            stroke_width=1.1,
        )
        q = Text("?", font=FONT_MAIN, font_size=int(26 * scale), weight=BOLD, color=INK_INV)
        return VGroup(rect, inner, q)

    is_neg = str(label).startswith("-")
    fill = ORANGE if is_neg else BG_COLOR
    tcol = INK

    rect = Rectangle(
        width=w,
        height=h,
        fill_color=fill,
        fill_opacity=1.0,
        stroke_color=INK,
        stroke_width=2.2,
    )
    pip = Text(
        str(label),
        font=FONT_MAIN,
        font_size=max(9, int(11 * scale)),
        weight=BOLD,
        color=INK if is_neg else INK_MUTED,
    )
    pip.move_to([-w / 2 + 0.13 * scale, h / 2 - 0.13 * scale, 0])

    txt = Text(
        str(label),
        font=FONT_MAIN,
        font_size=int(28 * scale),
        weight=BOLD,
        color=tcol,
    )
    return VGroup(rect, pip, txt)


def layout_hand_positions(n: int, center_x: float, y: float = HAND_Y, spacing: float = 0.78) -> list[np.ndarray]:
    if n <= 0:
        return []
    xs = np.linspace(-(n - 1) * spacing / 2, (n - 1) * spacing / 2, n)
    return [np.array([center_x + dx, y, 0.0]) for dx in xs]


def make_deck_prop(count: int = 35) -> VGroup:
    """Crisp flat-vector 3D stacked card deck + bold black counter tag."""
    w, h = 0.70, 1.00
    stack = VGroup()

    # Crisp alternating white/black card edges underneath
    for i in range(5):
        off = np.array([-0.022 * (5 - i), -0.024 * (5 - i), 0.0])
        layer = Rectangle(
            width=w,
            height=h,
            fill_color=BG_COLOR if i % 2 == 0 else "#E2E2DE",
            fill_opacity=1.0,
            stroke_color=INK,
            stroke_width=1.4,
        ).shift(off)
        stack.add(layer)

    # Top card is solid black card back with crisp white diamond emblem
    top = Rectangle(width=w, height=h, fill_color=INK, fill_opacity=1.0, stroke_color=INK, stroke_width=1.8)
    inner = Rectangle(width=w - 0.12, height=h - 0.12, fill_opacity=0.0, stroke_color="#444444", stroke_width=1.1)
    diamond = Polygon(
        [0, 0.16, 0], [0.12, 0, 0], [0, -0.16, 0], [-0.12, 0, 0],
        fill_color=MINT, fill_opacity=1.0, stroke_width=0,
    )
    stack.add(VGroup(top, inner, diamond))

    badge = make_pill(
        f"DECK {count}",
        fill=INK,
        stroke=INK,
        text_color=INK_INV,
        font_size=13,
        pad_x=0.16,
        pad_y=0.07,
    )
    badge.next_to(stack, DOWN, buff=0.14)
    grp = VGroup(stack, badge)
    grp.move_to(DECK_POS)
    return grp


def make_d8_die(value: int = 9, color: str = MINT) -> VGroup:
    """Bold 3-tone flat-poster isometric 8-sided die (octahedron) with crisp black edges."""
    r = 0.50
    top = np.array([0.0, r, 0.0])
    bot = np.array([0.0, -r, 0.0])
    left = np.array([-r * 0.86, 0.04, 0.0])
    right = np.array([r * 0.86, 0.04, 0.0])
    f_top = np.array([0.0, r * 0.58, 0.0])
    f_left = np.array([-r * 0.56, -0.18, 0.0])
    f_right = np.array([r * 0.56, -0.18, 0.0])

    # Crisp flat two/three-tone mint facets
    upper_left = Polygon(top, left, f_left, f_top, fill_color="#C9FFC2", fill_opacity=1.0, stroke_color=INK, stroke_width=1.8)
    upper_right = Polygon(top, f_top, f_right, right, fill_color="#7FE673", fill_opacity=1.0, stroke_color=INK, stroke_width=1.8)
    lower_left = Polygon(left, bot, f_left, fill_color="#67D45B", fill_opacity=1.0, stroke_color=INK, stroke_width=1.8)
    lower_right = Polygon(right, f_right, bot, fill_color="#4BB840", fill_opacity=1.0, stroke_color=INK, stroke_width=1.8)
    lower_mid = Polygon(f_left, bot, f_right, fill_color="#5CC750", fill_opacity=1.0, stroke_color=INK, stroke_width=1.8)
    front_face = Polygon(f_top, f_left, f_right, fill_color=MINT, fill_opacity=1.0, stroke_color=INK, stroke_width=2.2)

    num = Text(str(value), font=FONT_MAIN, font_size=22, weight=BOLD, color=INK).move_to([0.0, 0.01, 0.0])
    return VGroup(upper_left, upper_right, lower_left, lower_right, lower_mid, front_face, num)


def make_trophy(scale: float = 1.0) -> VGroup:
    """Bold flat-poster golden trophy chalice with crisp black ink contours."""
    cup_pts = [
        [-0.22, 0.28, 0],
        [0.22, 0.28, 0],
        [0.20, 0.06, 0],
        [0.09, -0.08, 0],
        [-0.09, -0.08, 0],
        [-0.20, 0.06, 0],
        [-0.22, 0.28, 0],
    ]
    cup = VMobject(fill_color=GOLD, fill_opacity=1.0, stroke_color=INK, stroke_width=2.0)
    cup.set_points_smoothly([np.array(p) for p in cup_pts])

    # Flat light-gold highlight stripe on left of cup
    hl = CubicBezier(
        np.array([-0.13, 0.22, 0]),
        np.array([-0.14, 0.11, 0]),
        np.array([-0.10, 0.03, 0]),
        np.array([-0.06, -0.02, 0]),
        color=BG_COLOR,
        stroke_width=2.0,
        stroke_opacity=0.85,
    )
    handle_l = CubicBezier(
        np.array([-0.21, 0.23, 0]),
        np.array([-0.34, 0.22, 0]),
        np.array([-0.32, 0.04, 0]),
        np.array([-0.16, 0.02, 0]),
        color=INK,
        stroke_width=2.2,
    )
    handle_r = CubicBezier(
        np.array([0.21, 0.23, 0]),
        np.array([0.34, 0.22, 0]),
        np.array([0.32, 0.04, 0]),
        np.array([0.16, 0.02, 0]),
        color=INK,
        stroke_width=2.2,
    )
    stem = Polygon(
        [-0.045, -0.07, 0],
        [0.045, -0.07, 0],
        [0.07, -0.22, 0],
        [-0.07, -0.22, 0],
        fill_color=GOLD,
        fill_opacity=1.0,
        stroke_color=INK,
        stroke_width=1.8,
    )
    base_bot = Rectangle(width=0.34, height=0.08, fill_color=INK, fill_opacity=1.0, stroke_width=0).move_to([0, -0.26, 0])
    return VGroup(handle_l, handle_r, stem, base_bot, cup, hl).scale(scale)


def make_cauldron_pot(pot_count: int = 0) -> VGroup:
    """Crisp black-outlined translucent cauldron + flat gold trophy + solid orange Pot block.

    Layered z_index so bright #A7FF9C and #FF6831 chips (z_index=5) sit genuinely INSIDE:
      - back wall: z_index=1
      - pooled chips: z_index=5
      - front translucent wall, crisp rim & specular highlight: z_index=8
    """
    bowl_pts = [
        [-0.56, 0.40, 0],
        [-0.72, 0.16, 0],
        [-0.68, -0.22, 0],
        [-0.38, -0.46, 0],
        [0.00, -0.51, 0],
        [0.38, -0.46, 0],
        [0.68, -0.22, 0],
        [0.72, 0.16, 0],
        [0.56, 0.40, 0],
    ]
    # Back interior wall (subtle light tint so chips pop with high contrast on white!)
    back_body = VMobject(fill_color="#E8E8E4", fill_opacity=0.62, stroke_color=INK, stroke_width=2.0)
    back_body.set_points_smoothly([np.array(p) for p in bowl_pts])
    back_body.set_z_index(1)

    back_rim = Ellipse(width=1.14, height=0.20, fill_color="#DCDCD6", fill_opacity=0.80, stroke_color=INK, stroke_width=2.2).move_to([0, 0.40, 0])
    back_rim.set_z_index(1)

    # Symmetric handles attached flush to the outer bowl contour
    h_left = CubicBezier(
        np.array([-0.69, 0.14, 0]),
        np.array([-0.89, 0.14, 0]),
        np.array([-0.89, -0.10, 0]),
        np.array([-0.67, -0.10, 0]),
        color=INK,
        stroke_width=2.6,
    ).set_z_index(1)
    h_right = CubicBezier(
        np.array([0.69, 0.14, 0]),
        np.array([0.89, 0.14, 0]),
        np.array([0.89, -0.10, 0]),
        np.array([0.67, -0.10, 0]),
        color=INK,
        stroke_width=2.6,
    ).set_z_index(1)
    foot_l = Polygon([-0.34, -0.45, 0], [-0.23, -0.47, 0], [-0.32, -0.58, 0], [-0.41, -0.56, 0], fill_color=INK, fill_opacity=1.0, stroke_width=0).set_z_index(1)
    foot_r = Polygon([0.23, -0.47, 0], [0.34, -0.45, 0], [0.41, -0.56, 0], [0.32, -0.58, 0], fill_color=INK, fill_opacity=1.0, stroke_width=0).set_z_index(1)

    # Front translucent glass contour & crisp white highlight (sits IN FRONT of chips)
    front_body = VMobject(fill_color=INK, fill_opacity=0.04, stroke_color=INK, stroke_width=2.5)
    front_body.set_points_smoothly([np.array(p) for p in bowl_pts])
    front_body.set_z_index(8)

    front_lip = Arc(
        radius=0.57,
        start_angle=PI,
        angle=PI,
        color=INK,
        stroke_width=2.4,
    ).stretch(0.18, 1).move_to([0, 0.35, 0]).set_z_index(9)

    specular = CubicBezier(
        np.array([-0.54, 0.18, 0]),
        np.array([-0.59, -0.01, 0]),
        np.array([-0.53, -0.20, 0]),
        np.array([-0.38, -0.33, 0]),
        color=BG_COLOR,
        stroke_width=2.6,
        stroke_opacity=0.75,
    ).set_z_index(9)

    cauldron = VGroup(foot_l, foot_r, h_left, h_right, back_body, back_rim, front_body, front_lip, specular)

    # Trophy sized as big as the cauldron
    trophy = make_trophy(scale=1.55).next_to(cauldron, RIGHT, buff=0.22).align_to(cauldron, DOWN).shift(UP * 0.02)
    label = make_pill(
        f"{pot_count}",
        fill=ORANGE,
        stroke=INK,
        text_color=INK,
        font_size=18,
        pad_x=0.24,
        pad_y=0.08,
    )
    label.next_to(VGroup(cauldron, trophy), DOWN, buff=0.14)

    grp = VGroup(cauldron, trophy, label)
    grp.move_to(POT_POS)
    return grp


def cauldron_chip_slot(cauldron_grp: VGroup, idx: int) -> np.ndarray:
    """Position inside the cauldron for the idx-th pooled chip."""
    center = cauldron_grp[0][4].get_center()  # back_body center
    col = idx % 5
    row = idx // 5
    dx = (col - 2) * 0.185 + (0.045 if row % 2 else -0.045)
    dy = -0.28 + min(row, 7) * 0.078
    return center + np.array([dx, dy, 0.0])


def make_chip(color: str = ALICE_COLOR, radius: float = 0.155) -> VGroup:
    """Bold flat-vector 3D-thickness poker chip with sharp #000000 contours."""
    w = radius * 2.25
    h = radius * 0.78
    thick = radius * 0.28
    side_col = _darken_hex(color, 0.75)

    bot = Ellipse(width=w, height=h, fill_color=side_col, fill_opacity=1.0, stroke_color=INK, stroke_width=1.2)
    bot.shift(DOWN * thick)
    side_rect = Rectangle(width=w, height=thick, fill_color=side_col, fill_opacity=1.0, stroke_width=0)
    side_rect.shift(DOWN * (thick / 2))

    top = Ellipse(width=w, height=h, fill_color=color, fill_opacity=1.0, stroke_color=INK, stroke_width=1.3)
    inner_ring = Ellipse(
        width=w * 0.62,
        height=h * 0.56,
        fill_opacity=0.0,
        stroke_color=INK,
        stroke_opacity=0.45,
        stroke_width=1.0,
    )
    t1 = Line([-w * 0.30, -h * 0.42, 0], [-w * 0.30, -h * 0.42 - thick * 0.80, 0], color=INK, stroke_width=1.6)
    t2 = Line([w * 0.30, -h * 0.42, 0], [w * 0.30, -h * 0.42 - thick * 0.80, 0], color=INK, stroke_width=1.6)
    return VGroup(bot, side_rect, t1, t2, top, inner_ring)


class ChipStack(VGroup):
    """Renders every individual 3D chip in neat columns of 10 with bold count below."""

    def __init__(self, count: int, color: str, center_x: float, base_y: float = -2.44):
        super().__init__()
        self.chip_color = color
        self.center_x = center_x
        self.base_y = base_y
        self.chips: list[VGroup] = []
        self.chip_group = VGroup()
        self.label = self._make_label(count)
        self.add(self.chip_group, self.label)
        self._build_chips(count)

    def _make_label(self, count: int) -> Text:
        txt = Text(f"{count} chips", font=FONT_MAIN, font_size=17, weight=BOLD, color=INK)
        txt.move_to([self.center_x, self.base_y - 0.38, 0])
        return txt

    def _slot_pos(self, idx: int) -> np.ndarray:
        col = idx // 10
        row = idx % 10
        col_dx = (col - 1.0) * 0.48
        return np.array([self.center_x + col_dx, self.base_y + row * 0.098, 0.0])

    def _build_chips(self, count: int):
        for i in range(count):
            c = make_chip(self.chip_color)
            c.move_to(self._slot_pos(i))
            self.chips.append(c)
            self.chip_group.add(c)

    @property
    def count(self) -> int:
        return len(self.chips)

    def pop_top(self, k: int) -> list[VGroup]:
        popped = []
        for _ in range(min(k, len(self.chips))):
            c = self.chips.pop()
            self.chip_group.remove(c)
            popped.append(c)
        return popped

    def next_slot_pos(self, extra_idx: int = 0) -> np.ndarray:
        return self._slot_pos(len(self.chips) + extra_idx)

    def update_label_mobj(self) -> Text:
        return self._make_label(len(self.chips))


def make_crown(scale: float = 1.0) -> VGroup:
    """Bold flat-poster golden crown with crisp black ink outline."""
    pts = [
        [-0.28, -0.14, 0],
        [-0.33, 0.14, 0],
        [-0.13, -0.01, 0],
        [0.0, 0.24, 0],
        [0.13, -0.01, 0],
        [0.33, 0.14, 0],
        [0.28, -0.14, 0],
    ]
    body = Polygon(*pts, fill_color=GOLD, fill_opacity=1.0, stroke_color=INK, stroke_width=2.0)
    band = Rectangle(width=0.56, height=0.07, fill_color=INK, fill_opacity=1.0, stroke_width=0).move_to([0, -0.125, 0])
    p1 = Dot([-0.33, 0.16, 0], radius=0.032, color=INK)
    p2 = Dot([0.0, 0.26, 0], radius=0.036, color=INK)
    p3 = Dot([0.33, 0.16, 0], radius=0.032, color=INK)
    return VGroup(body, band, p1, p2, p3).scale(scale)


def _hen_silhouette_points() -> list[np.ndarray]:
    """Single continuous, iconic flat-vector board-game hen silhouette."""
    pts = [
        [-0.18, -0.22, 0],
        [0.14, -0.22, 0],
        [0.27, -0.12, 0],
        [0.31, 0.04, 0],
        [0.27, 0.16, 0],
        [0.38, 0.22, 0],   # crisp beak tip
        [0.29, 0.27, 0],
        [0.25, 0.35, 0],   # comb peak
        [0.17, 0.31, 0],
        [0.11, 0.22, 0],
        [0.05, 0.11, 0],
        [-0.14, 0.09, 0],
        [-0.31, 0.22, 0],  # upturned tail tip
        [-0.33, 0.05, 0],
        [-0.28, -0.12, 0],
        [-0.18, -0.22, 0],
    ]
    return [np.array(p) for p in pts]


def make_chicken(
    color: str = ALICE_COLOR,
    dashed: bool = False,
    with_qmark: bool = False,
    scale: float = 1.0,
) -> VGroup:
    """Modern flat-vector poster hen (bold silhouette, crisp black ink contour)."""
    silhouette = VMobject(color=INK, stroke_width=2.2)
    silhouette.set_points_smoothly(_hen_silhouette_points())

    if dashed:
        fill_ghost = silhouette.copy()
        fill_ghost.set_fill(color, opacity=0.35)
        fill_ghost.set_stroke(width=0, opacity=0.0)
        outline = DashedVMobject(
            silhouette.copy().set_fill(opacity=0.0).set_stroke(INK, width=2.0, opacity=0.90),
            num_dashes=22,
            dashed_ratio=0.58,
        )
        grp = VGroup(fill_ghost, outline)
        if with_qmark:
            q = Text("?", font=FONT_MAIN, font_size=21, weight=BOLD, color=INK)
            q.move_to([0.02, -0.02, 0])
            grp.add(q)
        return grp.scale(scale)

    body = silhouette.copy()
    body.set_fill(color, opacity=1.0)
    body.set_stroke(INK, width=2.2)

    wing = CubicBezier(
        np.array([-0.14, 0.01, 0]),
        np.array([-0.06, -0.10, 0]),
        np.array([0.09, -0.09, 0]),
        np.array([0.14, 0.01, 0]),
        color=INK,
        stroke_width=2.0,
    )
    eye = Dot([0.22, 0.23, 0], radius=0.028, color=INK)
    comb_dot = Dot([0.24, 0.33, 0], radius=0.030, color=CORAL if color == MINT else GOLD)
    return VGroup(body, wing, comb_dot, eye).scale(scale)


def make_chick(color: str = GOLD, scale: float = 1.0) -> VGroup:
    """Bold flat-vector chick trailing behind a mother hen (1 card)."""
    pts = [
        [-0.07, -0.08, 0],
        [0.06, -0.08, 0],
        [0.10, -0.02, 0],
        [0.13, 0.02, 0],
        [0.08, 0.06, 0],
        [0.02, 0.09, 0],
        [-0.06, 0.06, 0],
        [-0.10, 0.01, 0],
        [-0.07, -0.08, 0],
    ]
    body = VMobject(fill_color=color, fill_opacity=1.0, stroke_color=INK, stroke_width=1.6)
    body.set_points_smoothly([np.array(p) for p in pts])
    eye = Dot([0.055, 0.032, 0], radius=0.015, color=INK)
    return VGroup(body, eye).scale(scale)


def make_chicken_with_chicks(color: str, num_chicks: int, scale: float = 0.85) -> VGroup:
    hen = make_chicken(color=color, dashed=False, scale=scale)
    chicks = VGroup()
    for i in range(num_chicks):
        ch = make_chick(color=GOLD, scale=scale)
        ch.move_to(hen.get_left() + LEFT * (0.15 + i * 0.21) + DOWN * 0.13)
        chicks.add(ch)
    return VGroup(chicks, hen)


def track_x(val: float) -> float:
    """Map hand sum 0..10 onto x ∈ [-5.2, 4.8]."""
    clamped = max(-0.5, min(10.6, val))
    return -5.2 + clamped * 0.98


def make_chicken_track(limit: int = 9) -> VGroup:
    """Bold Swiss-poster step track (0..9) with solid Mint LIMIT gate and Crimson BUST cliff."""
    y = TRACK_Y
    base_line = Line([track_x(0), y, 0], [track_x(limit), y, 0], color=INK, stroke_width=3.2)
    cliff_edge = Line([track_x(limit), y, 0], [track_x(limit) + 0.36, y, 0], color=CORAL, stroke_width=3.4)
    cliff_drop = Line([track_x(limit) + 0.36, y, 0], [track_x(limit) + 0.36, y - 0.68, 0], color=CORAL, stroke_width=3.4)

    bust_tag = make_pill("BUST", fill=CORAL, stroke=INK, text_color=INK_INV, font_size=13, pad_x=0.14, pad_y=0.06)
    bust_tag.move_to([track_x(10.18), y - 0.34, 0])

    ticks = VGroup()
    for v in range(0, limit + 1):
        x = track_x(v)
        is_lim = v == limit
        if is_lim:
            node = Square(side_length=0.16, fill_color=MINT, fill_opacity=1.0, stroke_color=INK, stroke_width=2.0).move_to([x, y, 0])
            ticks.add(node)
        else:
            node = Dot([x, y, 0], radius=0.052, color=INK)
            ticks.add(node)

        lbl = Text(
            str(v),
            font=FONT_MAIN,
            font_size=15 if is_lim else 13,
            weight=BOLD,
            color=INK if is_lim else INK_MUTED,
        )
        lbl.move_to([x, y - 0.28, 0])
        ticks.add(lbl)

    lim_tag = make_pill("LIMIT", fill=MINT, stroke=INK, text_color=INK, font_size=11, pad_x=0.10, pad_y=0.04)
    lim_tag.move_to([track_x(limit), y + 0.29, 0])
    return VGroup(base_line, cliff_edge, cliff_drop, bust_tag, ticks, lim_tag)


def make_deck_histogram() -> VGroup:
    """Bold Swiss-poster breakdown of the 35-card deck (7×1..1×7 + 7×-1)."""
    spec = [
        ("1", 7, INK),
        ("2", 6, INK),
        ("3", 5, INK),
        ("4", 4, INK),
        ("5", 3, INK),
        ("6", 2, INK),
        ("7", 1, INK),
        ("-1", 7, ORANGE),
    ]
    bars = VGroup()
    for i, (lbl, cnt, col) in enumerate(spec):
        h = cnt * 0.115
        is_neg = col == ORANGE
        rect = Rectangle(
            width=0.34,
            height=h,
            fill_color=ORANGE if is_neg else INK,
            fill_opacity=1.0,
            stroke_color=INK,
            stroke_width=1.6,
        )
        rect.move_to([i * 0.45, h / 2, 0])
        t_lbl = Text(lbl, font=FONT_MAIN, font_size=13, weight=BOLD, color=INK).next_to(rect, DOWN, buff=0.07)
        t_cnt = Text(f"×{cnt}", font=FONT_MAIN, font_size=11, weight=BOLD, color=INK_MUTED).next_to(rect, UP, buff=0.05)
        bars.add(VGroup(rect, t_lbl, t_cnt))
    bars.move_to([0, -0.35, 0])

    bg = Rectangle(
        width=bars.width + 0.54,
        height=bars.height + 0.38,
        fill_color=BG_COLOR,
        fill_opacity=1.0,
        stroke_color=INK,
        stroke_width=2.2,
    ).move_to(bars.get_center())
    return VGroup(bg, bars)
