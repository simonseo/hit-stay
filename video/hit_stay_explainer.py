"""HIT, STAY — Progressive Instructional Explainer (Manim CE).

Art Direction: "Loud and Flat" (loud-flat-poster) — matched to hit-stay/public/shared.css.
  - Crisp #FFFFFF poster ground with #F4F4F2 architectural player panels & #000000 rules
  - Flat saturated color blocks (#A7FF9C acid mint, #FF6831 vermilion, #E63946 crimson, #000000 ink)
  - Clean, restrained camera framing with silky motion physics (3D card flips, curved chip tosses,
    parabolic chicken hops, cauldron impact pulse, active-turn panel accent)
"""

from __future__ import annotations

import numpy as np
from manim import *

from props import (
    ALICE_COLOR,
    ALICE_X,
    BG_COLOR,
    BOB_COLOR,
    BOB_X,
    BORDER,
    BUBBLE_Y,
    CORAL,
    DECK_POS,
    FONT_MAIN,
    GOLD,
    HAND_Y,
    INK,
    INK_DIM,
    INK_INV,
    INK_MUTED,
    LIMIT_POS,
    MINT,
    NAME_Y,
    ORANGE,
    POT_POS,
    SFX_CARD,
    SFX_COIN,
    SFX_POOF,
    SURFACE,
    SURFACE_ALT,
    TRACK_Y,
    Beat,
    ChipStack,
    cauldron_chip_slot,
    ease_out_back,
    layout_hand_positions,
    load_timings,
    make_action_card,
    make_card,
    make_cauldron_pot,
    make_chick,
    make_chicken,
    make_chicken_track,
    make_chicken_with_chicks,
    make_crown,
    make_d8_die,
    make_deck_histogram,
    make_deck_prop,
    make_nameplate,
    make_phase_rail,
    make_pill,
    make_speech_bubble,
    make_table_backdrop,
    make_title_lockup,
    make_turn_spotlight,
    track_x,
)

CARD_SCALE = 0.84
CARD_SPACING = 0.66
ALICE_LANE_Y = TRACK_Y + 0.76
BOB_LANE_Y = TRACK_Y - 0.88


class HitStayExplainer(MovingCameraScene):
    def construct(self):
        self.camera.background_color = BG_COLOR
        self._base_cam_w = float(self.camera.frame.width)
        self.timings = load_timings()

        # Shared state across the continuous video
        self.backdrop: VGroup | None = None
        self.spotlight: VGroup | None = None
        self.spotlight_who: str | None = None
        self.rail: VGroup | None = None
        self.deck_grp: VGroup | None = None
        self.deck_count = 35
        self.limit_pill: VGroup | None = None
        self.alice_name: VGroup | None = None
        self.bob_name: VGroup | None = None
        self.alice_hand: list[VGroup] = []
        self.bob_hand: list[VGroup] = []
        self.track: VGroup | None = None
        self.cauldron: VGroup | None = None
        self.pot_chips: list[VGroup] = []
        self.pot_count = 0
        self.cap_badge: VGroup | None = None
        self.alice_stack: ChipStack | None = None
        self.bob_stack: ChipStack | None = None
        self.alice_bubble: VGroup | None = None
        self.bob_bubble: VGroup | None = None

        self._scene_game_of_chicken()
        self._scene_hidden_cards()
        self._scene_why_we_bet()
        self._scene_ante_and_limit()
        self._scene_deal_and_reveal()
        self._scene_first_bets()
        self._scene_hit_or_stay()
        self._scene_second_bets()
        self._scene_showdown_and_outro()

    # ------------------------------------------------------------------
    # Active-Turn Highlight & Safe Opacity Helpers
    # ------------------------------------------------------------------
    def _set_turn_focus(self, who: str | None, rt: float = 0.22):
        """Shift crisp flat active-turn panel accent to Alice, Bob, or neutral."""
        if who == self.spotlight_who:
            return
        if who is None:
            if self.spotlight is not None:
                self.play(FadeOut(self.spotlight), run_time=rt)
                self.spotlight = None
            self.spotlight_who = None
            return
        new_sp = make_turn_spotlight(who)
        if self.spotlight is None:
            self.spotlight = new_sp
            self.play(FadeIn(self.spotlight), run_time=rt)
        else:
            self.play(ReplacementTransform(self.spotlight, new_sp), run_time=rt)
            self.spotlight = new_sp
        self.spotlight_who = who

    @staticmethod
    def _dim_anims(mobjects: list[Mobject], factor: float) -> tuple[list[Animation], dict[int, tuple[Mobject, float, float]]]:
        """Scale each leaf submobject's (fill_opacity, stroke_opacity) safely without corrupting transparent fills."""
        saved: dict[int, tuple[Mobject, float, float]] = {}
        anims: list[Animation] = []
        for root in mobjects:
            for sub in root.family_members_with_points():
                sid = id(sub)
                if sid in saved:
                    continue
                fo = float(sub.get_fill_opacity())
                so = float(sub.get_stroke_opacity())
                saved[sid] = (sub, fo, so)
                anims.append(sub.animate.set_fill(opacity=fo * factor).set_stroke(opacity=so * factor))
        return anims, saved

    @staticmethod
    def _restore_anims(saved: dict[int, tuple[Mobject, float, float]]) -> list[Animation]:
        """Restore each leaf submobject's exact saved (fill_opacity, stroke_opacity)."""
        return [
            sub.animate.set_fill(opacity=fo).set_stroke(opacity=so)
            for sub, fo, so in saved.values()
        ]

    # ------------------------------------------------------------------
    # Tabletop Action Helpers
    # ------------------------------------------------------------------
    def _set_rail(self, enabled: set[int], active: int | None, rt: float = 0.42, all_active: bool = False):
        new_rail = make_phase_rail(enabled, active, all_active=all_active)
        if self.rail is None:
            self.rail = new_rail
            self.play(FadeIn(self.rail, shift=DOWN * 0.14), run_time=rt)
        else:
            self.play(ReplacementTransform(self.rail, new_rail), run_time=rt)
            self.rail = new_rail

    def _update_deck_count(self, new_count: int, rt: float = 0.12):
        self.deck_count = new_count
        new_badge = make_pill(
            f"DECK {new_count}",
            fill=INK,
            stroke=INK,
            text_color=INK_INV,
            font_size=13,
            pad_x=0.16,
            pad_y=0.07,
        ).move_to(self.deck_grp[1].get_center())
        self.play(Transform(self.deck_grp[1], new_badge), run_time=rt)

    def _deal_card_to(self, who: str, label: str, face_up: bool = True, rt: float = 0.30):
        hand = self.alice_hand if who == "alice" else self.bob_hand
        cx = ALICE_X if who == "alice" else BOB_X
        card = make_card(label, face_up=face_up, scale=CARD_SCALE)
        start_pos = self.deck_grp[0][-1].get_center()
        tilt = -0.12 if who == "alice" else 0.12
        card.move_to(start_pos).scale(0.68).rotate(tilt)
        hand.append(card)
        positions = layout_hand_positions(len(hand), cx, HAND_Y, CARD_SPACING)

        self.deck_count -= 1
        new_badge = make_pill(
            f"DECK {self.deck_count}",
            fill=INK,
            stroke=INK,
            text_color=INK_INV,
            font_size=13,
            pad_x=0.16,
            pad_y=0.07,
        ).move_to(self.deck_grp[1].get_center())

        self.add_sound(SFX_CARD, gain=-5)
        self.add(card)
        arc_angle = 0.22 if who == "alice" else -0.22
        anims = [
            card.animate(path_arc=arc_angle, rate_func=smooth)
            .rotate(-tilt)
            .scale(1.0 / 0.68)
            .move_to(positions[-1]),
            Transform(self.deck_grp[1], new_badge),
        ]
        for c, pos in zip(hand[:-1], positions[:-1]):
            anims.append(c.animate(rate_func=smooth).move_to(pos))
        self.play(*anims, run_time=rt)

    def _clear_hands(self, rt: float = 0.30):
        all_c = [*self.alice_hand, *self.bob_hand]
        if all_c:
            self.play(*[FadeOut(c, scale=0.88, shift=DOWN * 0.08) for c in all_c], run_time=rt)
        self.alice_hand.clear()
        self.bob_hand.clear()

    def _show_bubble(
        self,
        who: str,
        text: str,
        fill: str = BG_COLOR,
        text_color: str = INK,
        font_size: int = 16,
        rt: float = 0.26,
        focus: bool = True,
    ):
        side = "left" if who == "alice" else "right"
        x = ALICE_X if who == "alice" else BOB_X
        b = make_speech_bubble(text, side=side, accent=INK, fill=fill, text_color=text_color, font_size=font_size)
        b.move_to([x, BUBBLE_Y, 0])
        old = self.alice_bubble if who == "alice" else self.bob_bubble
        anims = []
        if focus and who != self.spotlight_who:
            new_sp = make_turn_spotlight(who)
            if self.spotlight is None:
                self.spotlight = new_sp
                anims.append(FadeIn(self.spotlight))
            else:
                anims.append(ReplacementTransform(self.spotlight, new_sp))
                self.spotlight = new_sp
            self.spotlight_who = who

        if old is not None:
            anims.append(ReplacementTransform(old, b))
        else:
            anims.append(FadeIn(b, scale=0.86, shift=UP * 0.10, rate_func=ease_out_back))
        self.play(*anims, run_time=rt)
        if who == "alice":
            self.alice_bubble = b
        else:
            self.bob_bubble = b

    def _clear_bubbles(self, rt: float = 0.22):
        anims = []
        if self.alice_bubble is not None:
            anims.append(FadeOut(self.alice_bubble, scale=0.92))
            self.alice_bubble = None
        if self.bob_bubble is not None:
            anims.append(FadeOut(self.bob_bubble, scale=0.92))
            self.bob_bubble = None
        if self.spotlight is not None:
            anims.append(FadeOut(self.spotlight))
            self.spotlight = None
            self.spotlight_who = None
        if anims:
            self.play(*anims, run_time=rt)

    def _slide_chips_to_pot(self, who: str, n: int, total_rt: float = 0.9):
        stack = self.alice_stack if who == "alice" else self.bob_stack
        chips = stack.pop_top(n)
        if not chips:
            return
        per_chip_rt = min(0.28, max(0.08, total_rt / max(len(chips), 1)))
        arc_angle = -PI / 5.0 if who == "alice" else PI / 5.0
        for idx, ch in enumerate(chips):
            self.pot_count += 1
            dest = cauldron_chip_slot(self.cauldron, len(self.pot_chips))
            ch.set_z_index(5)  # sits genuinely inside cauldron (back=1, front glass=8)
            self.pot_chips.append(ch)
            new_pot_lbl = make_pill(
                f"{self.pot_count}",
                fill=ORANGE,
                stroke=INK,
                text_color=INK,
                font_size=18,
                pad_x=0.24,
                pad_y=0.08,
            ).move_to(self.cauldron[2].get_center())
            new_stack_lbl = stack.update_label_mobj()
            toss_path = ArcBetweenPoints(ch.get_center(), dest, angle=arc_angle)
            self.add_sound(SFX_COIN, gain=-7)
            step_anims = [
                MoveAlongPath(ch, toss_path, rate_func=smooth),
                Transform(self.cauldron[2], new_pot_lbl),
                Transform(stack.label, new_stack_lbl),
            ]
            if idx == len(chips) - 1:
                step_anims.append(self.cauldron[0].animate(rate_func=there_and_back).scale(1.04))
            self.play(*step_anims, run_time=per_chip_rt)

    def _flip_card(self, card: VGroup, new_label: str, face_up: bool = True, rt: float = 0.34) -> VGroup:
        """True 3D-illusion horizontal card flip: edge-on collapse -> swap -> expand."""
        pos = card.get_center()
        orig_w = card.width
        new_c = make_card(new_label, face_up=face_up, scale=CARD_SCALE).move_to(pos)
        target_w = new_c.width

        self.add_sound(SFX_CARD, gain=-8)
        self.play(
            card.animate(rate_func=rush_into).stretch_to_fit_width(orig_w * 0.03),
            run_time=rt * 0.46,
        )
        new_c.stretch_to_fit_width(target_w * 0.03)
        self.remove(card)
        self.add(new_c)
        self.play(
            new_c.animate(rate_func=rush_from).stretch_to_fit_width(target_w),
            run_time=rt * 0.54,
        )
        return new_c

    # ------------------------------------------------------------------
    # Scene 1: Game of Chicken (HIT or STAY only, 3 open cards each)
    # ------------------------------------------------------------------
    def _scene_game_of_chicken(self):
        # Beat 1a: Bold street-poster title -> crisp Swiss-grid tabletop & track
        b = Beat(self, "1a", self.timings)
        title_grp = make_title_lockup()
        self.play(
            FadeIn(title_grp[0], scale=0.90, rate_func=ease_out_back),
            GrowFromCenter(title_grp[1]),
            run_time=0.75,
        )
        b.wait_until(0.24)

        self.backdrop = make_table_backdrop()
        self.rail = make_phase_rail(enabled={3}, active=3)
        self.deck_grp = make_deck_prop(35)
        self.limit_pill = make_pill("LIMIT 9", fill=MINT, stroke=INK, text_color=INK, font_size=18)
        self.limit_pill.move_to(LIMIT_POS)
        self.track = make_chicken_track(limit=9)

        self.play(
            FadeOut(title_grp, shift=UP * 0.35),
            FadeIn(self.backdrop),
            FadeIn(self.rail, shift=DOWN * 0.14),
            run_time=0.65,
        )
        b.wait_until(0.50)
        self.play(
            FadeIn(self.deck_grp, scale=0.90, rate_func=ease_out_back),
            FadeIn(self.limit_pill, scale=0.90, rate_func=ease_out_back),
            run_time=0.55,
        )
        b.wait_until(0.72)
        self.play(Create(self.track), run_time=0.85)
        b.finish()

        # Beat 1b: 3 face-up cards each (Alice 1,2,2 = 5; Bob 1,2,3 = 6) + chickens & chicks
        b = Beat(self, "1b", self.timings)
        self.alice_name = make_nameplate("Alice", ALICE_COLOR, ALICE_X)
        self.bob_name = make_nameplate("Bob", BOB_COLOR, BOB_X)
        self.play(
            FadeIn(self.alice_name, shift=DOWN * 0.10),
            FadeIn(self.bob_name, shift=DOWN * 0.10),
            run_time=0.45,
        )

        for a_val, b_val in [("1", "1"), ("2", "2"), ("2", "3")]:
            self._deal_card_to("alice", a_val, face_up=True, rt=0.22)
            self._deal_card_to("bob", b_val, face_up=True, rt=0.22)

        b.wait_until(0.45)
        self.alice_chicken = make_chicken_with_chicks(ALICE_COLOR, 3, scale=0.80)
        self.alice_chicken.move_to([track_x(5) - 0.18, ALICE_LANE_Y, 0])
        self.bob_chicken = make_chicken_with_chicks(BOB_COLOR, 3, scale=0.80)
        self.bob_chicken.move_to([track_x(6) - 0.18, BOB_LANE_Y, 0])
        self.play(
            FadeIn(self.alice_chicken, shift=RIGHT * 0.22, scale=0.88, rate_func=ease_out_back),
            FadeIn(self.bob_chicken, shift=RIGHT * 0.22, scale=0.88, rate_func=ease_out_back),
            run_time=0.65,
        )
        b.finish()

        # Beat 1c: Alice hops 5 -> 8 (4 chicks); Bob hops 6 -> 10 (tumbles off cliff)
        b = Beat(self, "1c", self.timings)
        b.wait_seg(1)
        self._show_bubble("alice", "HIT", fill=MINT, text_color=INK)
        self._deal_card_to("alice", "3", face_up=True, rt=0.32)
        alice_c4 = make_chicken_with_chicks(ALICE_COLOR, 4, scale=0.80)
        alice_c4.move_to([track_x(8) - 0.22, ALICE_LANE_Y, 0])
        self.play(Transform(self.alice_chicken, alice_c4, path_arc=-0.42), run_time=0.75)

        b.wait_seg(2)
        self._show_bubble("bob", "HIT", fill=MINT, text_color=INK)
        self._deal_card_to("bob", "4", face_up=True, rt=0.32)
        bob_bust = make_chicken_with_chicks(BOB_COLOR, 4, scale=0.80)
        bob_bust.move_to([track_x(10.15) - 0.18, BOB_LANE_Y, 0])
        self.play(Transform(self.bob_chicken, bob_bust, path_arc=-0.38), run_time=0.65)
        self.play(self.bob_chicken.animate(rate_func=rush_into).rotate(-0.48).shift(DOWN * 0.24), run_time=0.42)
        self._show_bubble("bob", "BUST!", fill=CORAL, text_color=INK_INV)
        b.finish()

        # Beat 1d: -1 card rescue + 35-card deck histogram
        b = Beat(self, "1d", self.timings)
        self._clear_bubbles(rt=0.22)
        b.wait_until(0.42)
        hist = make_deck_histogram()
        self.play(FadeIn(hist, scale=0.92, rate_func=ease_out_back), run_time=0.55)
        b.wait_until(0.66)
        self._deal_card_to("bob", "-1", face_up=True, rt=0.34)
        bob_rescued = make_chicken_with_chicks(BOB_COLOR, 5, scale=0.80)
        bob_rescued.move_to([track_x(9) - 0.25, BOB_LANE_Y, 0])
        self.play(Transform(self.bob_chicken, bob_rescued, path_arc=0.45), run_time=0.72)
        b.wait_until(0.90)
        self.play(FadeOut(hist, scale=0.92), run_time=0.40)
        b.finish()

    # ------------------------------------------------------------------
    # Scene 2: Hidden Cards (Deal & Reveal + HIT or STAY + Showdown)
    # ------------------------------------------------------------------
    def _scene_hidden_cards(self):
        # Beat 2a: Clear hands AND disappear solid chickens so they reappear as outlines in 2b
        b = Beat(self, "2a", self.timings)
        self._set_rail(enabled={1, 3, 5}, active=1, rt=0.45)
        self._clear_hands(rt=0.28)
        self.play(
            FadeOut(self.alice_chicken, scale=0.82),
            FadeOut(self.bob_chicken, scale=0.82),
            run_time=0.35,
        )
        self._update_deck_count(35, rt=0.14)
        b.wait_until(0.32)

        for _ in range(3):
            self._deal_card_to("alice", "?", face_up=False, rt=0.20)
            self._deal_card_to("bob", "?", face_up=False, rt=0.20)
        b.finish()

        # Beat 2b: Reveal 1 card each -> reappear as 3 crisp dashed outlines each
        b = Beat(self, "2b", self.timings)
        self.alice_hand[2] = self._flip_card(self.alice_hand[2], "3", face_up=True, rt=0.36)
        self.bob_hand[0] = self._flip_card(self.bob_hand[0], "2", face_up=True, rt=0.36)
        b.wait_until(0.35)

        alice_outlines = VGroup(
            make_chicken(ALICE_COLOR, dashed=True, scale=0.74).move_to([track_x(1), ALICE_LANE_Y, 0]),
            make_chicken(ALICE_COLOR, dashed=True, scale=0.74).move_to([track_x(3), ALICE_LANE_Y, 0]),
            make_chicken(ALICE_COLOR, dashed=True, scale=0.74).move_to([track_x(10), ALICE_LANE_Y, 0]),
        )
        bob_outlines = VGroup(
            make_chicken(BOB_COLOR, dashed=True, scale=0.74).move_to([track_x(0), BOB_LANE_Y, 0]),
            make_chicken(BOB_COLOR, dashed=True, scale=0.74).move_to([track_x(2), BOB_LANE_Y, 0]),
            make_chicken(BOB_COLOR, dashed=True, scale=0.74).move_to([track_x(9), BOB_LANE_Y, 0]),
        )
        self.add_sound(SFX_POOF, gain=-6)
        self.play(
            FadeIn(alice_outlines, scale=0.82, rate_func=ease_out_back),
            FadeIn(bob_outlines, scale=0.82, rate_func=ease_out_back),
            run_time=0.68,
        )
        self.alice_outlines = alice_outlines
        self.bob_outlines = bob_outlines

        b.wait_until(0.65)
        self.play(Indicate(self.alice_outlines[1], color=INK), Indicate(self.bob_outlines[1], color=INK), run_time=0.5)
        b.wait_until(0.78)
        self.play(Indicate(self.alice_outlines[0], color=INK), Indicate(self.bob_outlines[0], color=INK), run_time=0.45)
        self.play(Indicate(self.alice_outlines[2], color=CORAL), Indicate(self.bob_outlines[2], color=CORAL), run_time=0.45)
        b.finish()

        # Beat 2c: Fast-forward HIT/STAY + Showdown reveal
        b = Beat(self, "2c", self.timings)
        self._set_rail(enabled={1, 3, 5}, active=3, rt=0.35)
        b.wait_until(0.22)
        self._deal_card_to("alice", "2", face_up=True, rt=0.26)
        self.play(self.alice_outlines.animate(path_arc=-0.28).shift(RIGHT * 0.65), run_time=0.32)
        self._deal_card_to("bob", "1", face_up=True, rt=0.26)
        self.play(self.bob_outlines.animate(path_arc=-0.28).shift(RIGHT * 0.45), run_time=0.32)
        self._deal_card_to("alice", "1", face_up=True, rt=0.26)
        self.play(self.alice_outlines.animate(path_arc=-0.28).shift(RIGHT * 0.45), run_time=0.32)

        b.wait_until(0.62)
        self._set_rail(enabled={1, 3, 5}, active=5, rt=0.35)
        self.alice_hand[0] = self._flip_card(self.alice_hand[0], "1", face_up=True, rt=0.25)
        self.alice_hand[1] = self._flip_card(self.alice_hand[1], "2", face_up=True, rt=0.25)
        self.bob_hand[1] = self._flip_card(self.bob_hand[1], "3", face_up=True, rt=0.25)
        self.bob_hand[2] = self._flip_card(self.bob_hand[2], "2", face_up=True, rt=0.25)

        alice_real = make_chicken_with_chicks(ALICE_COLOR, 5, scale=0.80).move_to([track_x(9) - 0.25, ALICE_LANE_Y, 0])
        bob_real = make_chicken_with_chicks(BOB_COLOR, 4, scale=0.80).move_to([track_x(8) - 0.22, BOB_LANE_Y, 0])
        self.play(
            ReplacementTransform(self.alice_outlines, alice_real),
            ReplacementTransform(self.bob_outlines, bob_real),
            run_time=0.72,
        )
        self.alice_chicken = alice_real
        self.bob_chicken = bob_real
        b.finish()

    # ------------------------------------------------------------------
    # Scene 3: Why We Bet (First Bets + Second Bets unlocked, ?-chickens)
    # ------------------------------------------------------------------
    def _scene_why_we_bet(self):
        # Beat 3a
        b = Beat(self, "3a", self.timings)
        self._set_rail(enabled={1, 2, 3, 4, 5}, active=1, rt=0.45)
        self._clear_hands(rt=0.28)
        self._update_deck_count(35, rt=0.14)
        for _ in range(3):
            self._deal_card_to("alice", "?", face_up=False, rt=0.16)
            self._deal_card_to("bob", "?", face_up=False, rt=0.16)
        self.alice_hand[2] = self._flip_card(self.alice_hand[2], "3", face_up=True, rt=0.28)
        self.bob_hand[0] = self._flip_card(self.bob_hand[0], "2", face_up=True, rt=0.28)

        b.wait_until(0.55)
        alice_q = make_chicken(ALICE_COLOR, dashed=True, with_qmark=True, scale=0.82).move_to([track_x(3), ALICE_LANE_Y, 0])
        bob_q = make_chicken(BOB_COLOR, dashed=True, with_qmark=True, scale=0.82).move_to([track_x(2), BOB_LANE_Y, 0])
        self.add_sound(SFX_POOF, gain=-7)
        self.play(
            ReplacementTransform(self.alice_chicken, alice_q),
            ReplacementTransform(self.bob_chicken, bob_q),
            run_time=0.62,
        )
        self.alice_q = alice_q
        self.bob_q = bob_q
        b.finish()

        # Beat 3b: Informal First Bets speech bubbles
        b = Beat(self, "3b", self.timings)
        self._set_rail(enabled={1, 2, 3, 4, 5}, active=2, rt=0.35)
        b.wait_until(0.32)
        self._show_bubble("alice", '"I bet $10 that I beat you."', fill=BG_COLOR, text_color=INK, font_size=15)
        b.wait_until(0.72)
        self._show_bubble("bob", '"You\'re on."', fill=BG_COLOR, text_color=INK, font_size=16)
        b.finish()

        # Beat 3c: Fast-forward hits & stays advancing ?-outlines -> informal Second Bets
        b = Beat(self, "3c", self.timings)
        self._clear_bubbles(rt=0.24)
        self._set_rail(enabled={1, 2, 3, 4, 5}, active=3, rt=0.3)
        self._deal_card_to("alice", "3", face_up=True, rt=0.24)
        self.play(self.alice_q.animate(path_arc=-0.35).move_to([track_x(6), ALICE_LANE_Y, 0]), run_time=0.3)
        self._deal_card_to("bob", "1", face_up=True, rt=0.24)
        self.play(self.bob_q.animate(path_arc=-0.35).move_to([track_x(3), BOB_LANE_Y, 0]), run_time=0.3)
        self._deal_card_to("alice", "3", face_up=True, rt=0.24)
        self.play(self.alice_q.animate(path_arc=-0.35).move_to([track_x(9), ALICE_LANE_Y, 0]), run_time=0.3)

        b.wait_until(0.55)
        self._set_rail(enabled={1, 2, 3, 4, 5}, active=4, rt=0.3)
        self._show_bubble("bob", '"You look busted — $20 more!"', fill=BG_COLOR, text_color=INK, font_size=15)
        b.wait_until(0.82)
        self._show_bubble("alice", '"Deal."', fill=BG_COLOR, text_color=INK, font_size=16)
        b.finish()

        # Beat 3d: Flip hidden cards open AND reveal real chickens, then clear track for full chip table
        b = Beat(self, "3d", self.timings)
        self._clear_bubbles(rt=0.24)
        self._set_rail(enabled={1, 2, 3, 4, 5}, active=5, rt=0.3)
        # Alice: hidden 1, -1 + open 3, 3, 3 = 9 (5 cards); Bob: open 2, 1 + hidden 3, 2 = 8 (4 cards)
        self.alice_hand[0] = self._flip_card(self.alice_hand[0], "1", face_up=True, rt=0.26)
        self.alice_hand[1] = self._flip_card(self.alice_hand[1], "-1", face_up=True, rt=0.26)
        self.bob_hand[1] = self._flip_card(self.bob_hand[1], "3", face_up=True, rt=0.26)
        self.bob_hand[2] = self._flip_card(self.bob_hand[2], "2", face_up=True, rt=0.26)

        alice_real = make_chicken_with_chicks(ALICE_COLOR, 5, scale=0.80).move_to([track_x(9) - 0.25, ALICE_LANE_Y, 0])
        bob_real = make_chicken_with_chicks(BOB_COLOR, 4, scale=0.80).move_to([track_x(8) - 0.22, BOB_LANE_Y, 0])
        self.play(
            ReplacementTransform(self.alice_q, alice_real),
            ReplacementTransform(self.bob_q, bob_real),
            run_time=0.62,
        )
        b.wait_until(0.68)
        self._clear_hands(rt=0.28)
        self.play(
            FadeOut(self.track, shift=DOWN * 0.4),
            FadeOut(alice_real, shift=DOWN * 0.4),
            FadeOut(bob_real, shift=DOWN * 0.4),
            FadeOut(self.limit_pill, scale=0.85),
            run_time=0.60,
        )
        self.limit_pill = None
        self._update_deck_count(35, rt=0.14)
        b.finish()

    # ------------------------------------------------------------------
    # Scene 4: Full Round — Ante & Limit (individual chips, cauldron, d8)
    # ------------------------------------------------------------------
    def _scene_ante_and_limit(self):
        # Beat 4a: All 6 rail phases active, Alice 22 chips & Bob 18 chips
        b = Beat(self, "4a", self.timings)
        self._set_rail(enabled={0, 1, 2, 3, 4, 5}, active=0, rt=0.45)
        b.wait_until(0.45)
        self.alice_stack = ChipStack(22, ALICE_COLOR, ALICE_X, base_y=-2.44)
        self.bob_stack = ChipStack(18, BOB_COLOR, BOB_X, base_y=-2.44)
        self.play(
            FadeIn(self.alice_stack, shift=UP * 0.25, rate_func=ease_out_back),
            FadeIn(self.bob_stack, shift=UP * 0.25, rate_func=ease_out_back),
            run_time=0.72,
        )
        b.finish()

        # Beat 4b: Cauldron + trophy pop in, 1 chip arcs from each stack with coin SFX & vessel pulse
        b = Beat(self, "4b", self.timings)
        self.cauldron = make_cauldron_pot(0)
        self.play(FadeIn(self.cauldron, scale=0.88, rate_func=ease_out_back), run_time=0.5)
        self._show_bubble("alice", "ANTE", fill=BG_COLOR, text_color=INK, font_size=15, focus=False)
        self._show_bubble("bob", "ANTE", fill=BG_COLOR, text_color=INK, font_size=15, focus=False)
        b.wait_until(0.45)
        self._slide_chips_to_pot("alice", 1, total_rt=0.45)
        self._slide_chips_to_pot("bob", 1, total_rt=0.45)
        b.finish()

        # Beat 4c: Roll 3-tone flat-poster 8-sided die (5..12) -> locks into LIMIT 9
        b = Beat(self, "4c", self.timings)
        self._clear_bubbles(rt=0.22)
        die = make_d8_die(5, MINT).move_to(LIMIT_POS)
        self.play(FadeIn(die, scale=0.70, rate_func=ease_out_back), run_time=0.38)
        for val in [11, 6, 12, 7, 10, 9]:
            nxt = make_d8_die(val, MINT).move_to(LIMIT_POS)
            self.play(Transform(die, nxt), run_time=0.17)
        b.wait_until(0.68)
        self.limit_pill = make_pill("LIMIT 9", fill=MINT, stroke=INK, text_color=INK, font_size=18).move_to(LIMIT_POS)
        self.play(ReplacementTransform(die, self.limit_pill), run_time=0.45)
        b.finish()

    # ------------------------------------------------------------------
    # Scene 5: Full Round — Deal & Reveal (35 -> 29 one by one + SFX)
    # ------------------------------------------------------------------
    def _scene_deal_and_reveal(self):
        # Beat 5a: Deal 3 face-down cards each, counting down 35 -> 29
        b = Beat(self, "5a", self.timings)
        self._set_rail(enabled={0, 1, 2, 3, 4, 5}, active=1, rt=0.4)
        for _ in range(3):
            self._deal_card_to("alice", "?", face_up=False, rt=0.30)
            self._deal_card_to("bob", "?", face_up=False, rt=0.30)
        b.finish()

        # Beat 5b: Reveal 1 card each (Alice 3, Bob 2)
        b = Beat(self, "5b", self.timings)
        b.wait_until(0.30)
        self._show_bubble("alice", "REVEAL", fill=BG_COLOR, text_color=INK, font_size=15)
        self.alice_hand[2] = self._flip_card(self.alice_hand[2], "3", face_up=True, rt=0.38)
        b.wait_until(0.56)
        self._show_bubble("bob", "REVEAL", fill=BG_COLOR, text_color=INK, font_size=15)
        self.bob_hand[0] = self._flip_card(self.bob_hand[0], "2", face_up=True, rt=0.38)
        b.finish()

    # ------------------------------------------------------------------
    # Scene 6: Full Round — First Bets (Bold Swiss-Poster Action Blocks)
    # ------------------------------------------------------------------
    def _scene_first_bets(self):
        # Beat 6a: Reveal 3 crisp Swiss-poster action blocks (FOLD, CHECK/CALL, RAISE)
        b = Beat(self, "6a", self.timings)
        self._clear_bubbles(rt=0.22)
        self._set_rail(enabled={0, 1, 2, 3, 4, 5}, active=2, rt=0.4)

        c_fold = make_action_card("FOLD", "forfeit pot", accent=CORAL, title_color=INK, icon="×")
        c_cc = make_action_card("CHECK / CALL", "stay in round", accent=MINT, title_color=INK, icon="=")
        c_raise = make_action_card("RAISE", "add more chips", accent=ORANGE, title_color=INK, icon="↑")
        row = VGroup(c_fold, c_cc, c_raise).arrange(RIGHT, buff=0.22).move_to([0, 1.66, 0])

        b.wait_until(0.44)
        self.play(FadeIn(c_fold, scale=0.88, shift=UP * 0.12, rate_func=ease_out_back), run_time=0.42)
        b.wait_until(0.63)
        self.play(FadeIn(c_cc, scale=0.88, shift=UP * 0.12, rate_func=ease_out_back), run_time=0.42)
        b.wait_until(0.81)
        self.play(FadeIn(c_raise, scale=0.88, shift=UP * 0.12, rate_func=ease_out_back), run_time=0.42)
        b.finish()

        # Beat 6b: Dedicated slow-paced FOLD explanation (no wordy STACK SAVED label)
        b = Beat(self, "6b", self.timings)
        self.play(
            FadeOut(c_cc, scale=0.92),
            FadeOut(c_raise, scale=0.92),
            c_fold.animate(rate_func=smooth).move_to([0, 1.66, 0]),
            run_time=0.45,
        )
        b.wait_seg(0, offset_sec=1.6)
        self._show_bubble("bob", "FOLD", fill=CORAL, text_color=INK_INV)
        dim_anims, saved_bob_ops = self._dim_anims(self.bob_hand, 0.28)
        self.play(*dim_anims, run_time=0.48)
        b.wait_seg(1, offset_sec=2.0)
        self.play(Indicate(self.bob_stack, color=MINT, scale_factor=1.06), run_time=0.55)
        b.wait_seg(2)
        # Cauldron + ALL pooled chips move together toward Alice!
        pot_and_chips = VGroup(self.cauldron, *self.pot_chips)
        self.play(
            pot_and_chips.animate(rate_func=smooth).shift(LEFT * 0.80),
            Indicate(VGroup(self.alice_hand[0], self.alice_hand[1]), color=MINT),
            run_time=0.62,
        )
        b.wait_until(0.88)
        # Reset smoothly — cauldron + chips return together, Bob's hidden cards restore exact opacities!
        restore_anims = self._restore_anims(saved_bob_ops)
        self.play(
            pot_and_chips.animate(rate_func=smooth).shift(RIGHT * 0.80),
            *restore_anims,
            FadeOut(c_fold, scale=0.92),
            run_time=0.55,
        )
        self._clear_bubbles(rt=0.2)
        b.finish()

        # Beat 6d: Alice CHECK, Bob RAISE +2, Alice CALL (bet cap omitted)
        b = Beat(self, "6d", self.timings)
        b.wait_seg(0, offset_sec=0.8)
        self._show_bubble("alice", "CHECK", fill=BG_COLOR, text_color=INK)
        b.wait_seg(1)
        self._show_bubble("bob", "RAISE +2", fill=ORANGE, text_color=INK)
        self._slide_chips_to_pot("bob", 2, total_rt=0.55)
        b.wait_seg(2)
        self._show_bubble("alice", "CALL", fill=MINT, text_color=INK)
        self._slide_chips_to_pot("alice", 2, total_rt=0.55)
        b.finish()

        # Beat 6e: Spacious, slow-paced CHECK vs CALL and CALL vs RAISE
        b = Beat(self, "6e", self.timings)
        self._clear_bubbles(rt=0.22)
        card1 = make_action_card("CHECK", "0 to match", accent=SURFACE_ALT, title_color=INK, icon="✓")
        card2 = make_action_card("CALL", "match bet", accent=MINT, title_color=INK, icon="=")
        pair1 = VGroup(card1, card2).arrange(RIGHT, buff=0.26).move_to([0, 1.66, 0])

        b.wait_seg(2)
        self.play(FadeIn(card1, scale=0.88, shift=UP * 0.12, rate_func=ease_out_back), run_time=0.45)
        b.wait_seg(3)
        self.play(FadeIn(card2, scale=0.88, shift=UP * 0.12, rate_func=ease_out_back), run_time=0.45)

        b.wait_seg(4)
        card3 = make_action_card("CALL", "move on", accent=MINT, title_color=INK, icon="=")
        card4 = make_action_card("RAISE", "add more", accent=ORANGE, title_color=INK, icon="↑")
        pair2 = VGroup(card3, card4).arrange(RIGHT, buff=0.26).move_to([0, 1.66, 0])
        self.play(ReplacementTransform(pair1, pair2), run_time=0.55)
        b.wait_seg(5)
        self.play(Indicate(card4, color=ORANGE, scale_factor=1.08), run_time=0.55)
        b.wait_until(0.95)
        self.play(FadeOut(pair2, scale=0.92), run_time=0.38)
        b.finish()

    # ------------------------------------------------------------------
    # Scene 7: Full Round — HIT or STAY (Alice: +3, -1, +4; Bob: +1, STAY)
    # ------------------------------------------------------------------
    def _scene_hit_or_stay(self):
        # Beat 7a
        b = Beat(self, "7a", self.timings)
        self._set_rail(enabled={0, 1, 2, 3, 4, 5}, active=3, rt=0.45)
        b.finish()

        # Beat 7b: Alice HIT 3 (Deck 28), Bob HIT 1 (Deck 27)
        b = Beat(self, "7b", self.timings)
        self._show_bubble("alice", "HIT", fill=MINT, text_color=INK)
        self._deal_card_to("alice", "3", face_up=True, rt=0.34)
        b.wait_until(0.50)
        self._show_bubble("bob", "HIT", fill=MINT, text_color=INK)
        self._deal_card_to("bob", "1", face_up=True, rt=0.34)
        b.finish()

        # Beat 7c: Alice HIT -1 (Deck 26), Bob STAY
        b = Beat(self, "7c", self.timings)
        self._show_bubble("alice", "HIT", fill=MINT, text_color=INK)
        self._deal_card_to("alice", "-1", face_up=True, rt=0.36)
        b.wait_seg(1)
        self._show_bubble("bob", "STAY", fill=INK, text_color=INK_INV)
        bob_lock = SurroundingRectangle(VGroup(*self.bob_hand), corner_radius=0.0, color=INK, stroke_width=2.0, buff=0.11)
        self.play(Create(bob_lock), run_time=0.38)
        self.bob_lock = bob_lock
        b.finish()

        # Beat 7d: Alice HIT 4 (Deck 25, open sum 9), then STAY
        b = Beat(self, "7d", self.timings)
        b.wait_seg(1)
        self._show_bubble("alice", "HIT", fill=MINT, text_color=INK)
        self._deal_card_to("alice", "4", face_up=True, rt=0.36)
        b.wait_until(0.84)
        self._show_bubble("alice", "STAY", fill=INK, text_color=INK_INV)
        alice_lock = SurroundingRectangle(VGroup(*self.alice_hand), corner_radius=0.0, color=INK, stroke_width=2.0, buff=0.11)
        self.play(Create(alice_lock), run_time=0.38)
        self.alice_lock = alice_lock
        b.finish()

    # ------------------------------------------------------------------
    # Scene 8: Full Round — Second Bets (speech bubbles + tossing chips)
    # ------------------------------------------------------------------
    def _scene_second_bets(self):
        # Beat 8a: Highlight Alice's open 3, 3, -1, 4 = 9
        b = Beat(self, "8a", self.timings)
        self._clear_bubbles(rt=0.22)
        self._set_rail(enabled={0, 1, 2, 3, 4, 5}, active=4, rt=0.4)
        b.wait_until(0.32)
        self._set_turn_focus("alice", rt=0.22)
        open_grp = VGroup(*self.alice_hand[2:])
        brace = Brace(open_grp, DOWN, color=INK, buff=0.08)
        brace_lbl = make_pill("OPEN = 9", fill=ORANGE, stroke=INK, text_color=INK, font_size=13, pad_x=0.14, pad_y=0.05).next_to(brace, DOWN, buff=0.06)
        self.play(FadeIn(brace), FadeIn(brace_lbl, shift=UP * 0.06), run_time=0.45)
        b.wait_until(0.86)
        self.play(FadeOut(brace), FadeOut(brace_lbl), run_time=0.35)
        b.finish()

        # Beat 8b: Alice RAISE +2 (-2 -> Pot 8), Bob RAISE +8 (-10 -> Pot 18) with spacious breathing room
        b = Beat(self, "8b", self.timings)
        self._show_bubble("alice", "RAISE +2", fill=ORANGE, text_color=INK)
        self._slide_chips_to_pot("alice", 2, total_rt=0.55)
        b.wait_seg(1)
        self._show_bubble("bob", "RAISE +8", fill=ORANGE, text_color=INK)
        self._slide_chips_to_pot("bob", 10, total_rt=1.35)
        b.finish()

        # Beat 8c: Alice RAISE +5 (-13 -> Pot 31), Bob CALL (-5 -> Pot 36, all-in)
        b = Beat(self, "8c", self.timings)
        self._show_bubble("alice", "RAISE +5", fill=ORANGE, text_color=INK)
        self._slide_chips_to_pot("alice", 13, total_rt=1.55)
        b.wait_seg(1)
        self._show_bubble("bob", "CALL", fill=MINT, text_color=INK)
        self._slide_chips_to_pot("bob", 5, total_rt=0.85)
        b.finish()

    # ------------------------------------------------------------------
    # Scene 9: Showdown, Winner's Crown, Elimination & Bookend Zoom-Out
    # ------------------------------------------------------------------
    def _scene_showdown_and_outro(self):
        # Beat 9a
        b = Beat(self, "9a", self.timings)
        self._clear_bubbles(rt=0.22)
        self.play(FadeOut(self.alice_lock), FadeOut(self.bob_lock), run_time=0.28)
        self._set_rail(enabled={0, 1, 2, 3, 4, 5}, active=5, rt=0.4)
        b.finish()

        # Beat 9b: Bob reveals 5, 1 -> Sum 9 · 4 cards
        b = Beat(self, "9b", self.timings)
        self._set_turn_focus("bob", rt=0.22)
        self.bob_hand[1] = self._flip_card(self.bob_hand[1], "5", face_up=True, rt=0.35)
        self.bob_hand[2] = self._flip_card(self.bob_hand[2], "1", face_up=True, rt=0.35)
        bob_sum = make_pill("SUM 9 · 4 CARDS", fill=BG_COLOR, stroke=INK, text_color=INK, font_size=14)
        bob_sum.move_to([BOB_X, -0.60, 0])
        self.play(FadeIn(bob_sum, scale=0.88, shift=UP * 0.10, rate_func=ease_out_back), run_time=0.4)
        b.finish()

        # Beat 9c: Alice reveals 1, -1 (cancel to 0) -> Sum 9 · 6 cards
        b = Beat(self, "9c", self.timings)
        self._set_turn_focus("alice", rt=0.22)
        self.alice_hand[0] = self._flip_card(self.alice_hand[0], "1", face_up=True, rt=0.35)
        self.alice_hand[1] = self._flip_card(self.alice_hand[1], "-1", face_up=True, rt=0.35)
        b.wait_until(0.38)
        cancel_arc = ArcBetweenPoints(
            self.alice_hand[0].get_top() + UP * 0.06,
            self.alice_hand[1].get_top() + UP * 0.06,
            angle=-PI / 2.2,
            color=INK,
            stroke_width=2.4,
        )
        zero_lbl = make_pill("= 0", fill=GOLD, stroke=INK, text_color=INK, font_size=13, pad_x=0.12, pad_y=0.04).next_to(cancel_arc, UP, buff=0.05)
        self.play(Create(cancel_arc), FadeIn(zero_lbl, scale=0.88, rate_func=ease_out_back), run_time=0.45)
        b.wait_until(0.68)
        alice_sum = make_pill("SUM 9 · 6 CARDS", fill=MINT, stroke=INK, text_color=INK, font_size=14)
        alice_sum.move_to([ALICE_X, -0.60, 0])
        self.play(
            FadeIn(alice_sum, scale=0.88, shift=UP * 0.10, rate_func=ease_out_back),
            FadeOut(cancel_arc),
            FadeOut(zero_lbl),
            run_time=0.45,
        )
        b.finish()

        # Beat 9d: Winner's crown drops on Alice + WIN/LOSE + 36 chips sweep to Alice
        b = Beat(self, "9d", self.timings)
        self.play(Indicate(alice_sum, color=INK, scale_factor=1.10), run_time=0.45)
        b.wait_until(0.34)
        crown = make_crown(scale=0.84).next_to(self.alice_name, UP, buff=0.06)
        self.play(FadeIn(crown, shift=DOWN * 0.22, scale=0.82, rate_func=ease_out_back), run_time=0.45)
        self._show_bubble("alice", "WIN  +36", fill=MINT, text_color=INK, font_size=17)
        self._show_bubble("bob", "LOSE", fill=SURFACE_ALT, text_color=INK_MUTED, font_size=15, focus=False)

        b.wait_until(0.55)
        sweep_anims = []
        for idx, ch in enumerate(self.pot_chips):
            dest = self.alice_stack.next_slot_pos(idx)
            arc = ArcBetweenPoints(ch.get_center(), dest, angle=PI / 6)
            sweep_anims.append(MoveAlongPath(ch, arc, rate_func=smooth))
        new_pot_0 = make_pill("0", fill=ORANGE, stroke=INK, text_color=INK, font_size=18, pad_x=0.24, pad_y=0.08).move_to(self.cauldron[2].get_center())
        new_alice_40 = Text("40 chips", font=FONT_MAIN, font_size=17, weight=BOLD, color=INK).move_to(self.alice_stack.label.get_center())
        for _ in range(4):
            self.add_sound(SFX_COIN, gain=-8)
        self.play(
            LaggedStart(*sweep_anims, lag_ratio=0.03),
            Transform(self.cauldron[2], new_pot_0),
            Transform(self.alice_stack.label, new_alice_40),
            run_time=1.35,
        )
        b.finish()

        # Beat 9e: Elimination — Bob OUT, Alice Last standing
        b = Beat(self, "9e", self.timings)
        out_pill = make_pill("OUT", fill=CORAL, stroke=INK, text_color=INK_INV, font_size=17).move_to([BOB_X, -1.85, 0])
        dim_bob_out, _ = self._dim_anims([*self.bob_hand, self.bob_name, bob_sum], 0.30)
        self.play(
            FadeIn(out_pill, scale=0.82, rate_func=ease_out_back),
            *dim_bob_out,
            run_time=0.58,
        )
        b.wait_until(0.55)
        self.play(Indicate(crown, color=GOLD, scale_factor=1.18), run_time=0.52)
        b.finish()

        # Beat 9f: Linger + Bookend Zoom-Out showing all 6 chevrons lit in green
        b = Beat(self, "9f", self.timings)
        all_lit = make_phase_rail(enabled={0, 1, 2, 3, 4, 5}, all_active=True)
        frame_box = Rectangle(
            width=13.8,
            height=7.5,
            fill_opacity=0.0,
            stroke_color=INK,
            stroke_width=2.4,
        )
        tagline = Text("HIT, STAY", font=FONT_MAIN, font_size=36, weight=BOLD, color=INK).next_to(frame_box, UP, buff=0.26)
        self.play(
            ReplacementTransform(self.rail, all_lit),
            self.camera.frame.animate(rate_func=smooth).set(width=self._base_cam_w * 1.16).move_to([0.0, 0.25, 0.0]),
            FadeIn(frame_box),
            FadeIn(tagline, shift=UP * 0.10),
            run_time=1.35,
        )
        self.rail = all_lit
        b.wait_until(0.82)
        self.play(*[FadeOut(m) for m in self.mobjects], run_time=0.8)
        b.finish()
