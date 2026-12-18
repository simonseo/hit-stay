import { NF, nfAfter } from './ui-utils.js';

export function renderHostRulesDialog() {
  return `
        <dialog id="rules-dialog" class="rules-dialog">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
            <h2>How to play HIT, STAY</h2>
            <button id="close-rules-btn" class="btn-surface" type="button">Close</button>
          </div>
          <div class="rules-layout">
            <div class="rules-col-head">
              <span>Phase</span>
              <div class="sample-row" style="padding: 0 12px;">
                <span class="sample-alice">Alice</span>
                <span class="sample-center">Table</span>
                <span class="sample-bob">Bob</span>
              </div>
            </div>

            <div class="rule-pair">
              <div class="rule-pair-text">
                <strong>Min Bet &amp; Limit Die:</strong> Active players pay the minimum bet (ante)${nfAfter(NF.ante)}. The dealer rolls the limit die${nfAfter(NF.limit)} (die values are between 5–12) to set the round's ceiling.
              </div>
              <div class="sample-stack tabular">
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag grey">ANTE</span></span>
                    <span class="sample-sum-note">-1 chip</span>
                  </div>
                  <div class="sample-center">
                    <span class="pill-tag orange">Pot: 2 chips</span>
                  </div>
                  <div class="sample-bob">
                    <span class="sample-sum-note">-1 chip</span>
                    <span class="sample-act-slot"><span class="pill-tag grey">ANTE</span></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice"></div>
                  <div class="sample-center">
                    <span class="pill-tag mint">Limit 9</span>
                    <span class="pill-tag grey">Deck 35</span>
                  </div>
                  <div class="sample-bob"></div>
                </div>
              </div>
            </div>

            <div class="rule-pair">
              <div class="rule-pair-text">
                <strong>Deal &amp; Reveal:</strong> Each player gets 3 face-down cards from the 35-card deck${nfAfter(NF.deck)} (7×1, 6×2, 5×3, 4×4, 3×5, 2×6, 1×7, -1×7) and chooses one card to reveal publicly${nfAfter(NF.eye)}.
              </div>
              <div class="sample-stack tabular">
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                  </div>
                  <div class="sample-center">
                    <span class="pill-tag grey">Deck 29</span>
                  </div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag grey">REVEAL 1</span></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open is-new">3</span></span>
                  </div>
                  <div class="sample-center"></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open is-new">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"><span class="pill-tag grey">REVEAL 1</span></span>
                  </div>
                </div>
              </div>
            </div>

            <div class="rule-pair">
              <div class="rule-pair-text">
                <strong>First Bets:</strong> Players Fold, Check/Call, or Raise. Round bets${nfAfter(NF.bet)} are capped at the chip count of the poorest player${nfAfter(NF.chips)} at round start.
              </div>
              <div class="sample-stack tabular">
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag grey">CHECK</span></span>
                    <span class="sample-sum-note">-0 chips</span>
                  </div>
                  <div class="sample-center"><span class="pill-tag orange">Pot: 2 chips</span></div>
                  <div class="sample-bob"></div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice"></div>
                  <div class="sample-center"><span class="pill-tag orange">Pot: 4 chips</span></div>
                  <div class="sample-bob">
                    <span class="sample-sum-note">-2 chips</span>
                    <span class="sample-act-slot"><span class="pill-tag">RAISE +2</span></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag grey">CALL</span></span>
                    <span class="sample-sum-note">-2 chips</span>
                  </div>
                  <div class="sample-center"><span class="pill-tag orange">Pot: 6 chips</span></div>
                  <div class="sample-bob"></div>
                </div>
              </div>
            </div>

            <div class="rule-pair">
              <div class="rule-pair-text">
                <strong>HIT or STAY:</strong> Take turns choosing HIT (draw 1 open card${nfAfter(NF.cards)}) or STAY. Non-stayed players keep going around until everyone chooses to STAY or the deck${nfAfter(NF.deck)} empties.
              </div>
              <div class="sample-stack tabular">
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag mint">HIT</span></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open is-new">3</span></span>
                  </div>
                  <div class="sample-center"><span class="pill-tag grey">Deck 28</span></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open">3</span></span>
                  </div>
                  <div class="sample-center"><span class="pill-tag grey">Deck 27</span></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open is-new">1</span><span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"><span class="pill-tag mint">HIT</span></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag mint">HIT</span></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open">3</span><span class="mini-card open is-new">2</span></span>
                  </div>
                  <div class="sample-center"><span class="pill-tag grey">Deck 26</span></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open">1</span><span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open">3</span><span class="mini-card open">2</span></span>
                  </div>
                  <div class="sample-center"></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open">1</span><span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"><span class="pill-tag">STAY</span></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag mint">HIT</span></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open">3</span><span class="mini-card open">2</span><span class="mini-card open is-new">1</span></span>
                  </div>
                  <div class="sample-center"><span class="pill-tag grey">Deck 25</span></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open">1</span><span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag">STAY</span></span>
                    <span class="sample-hand"><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open">3</span><span class="mini-card open">2</span><span class="mini-card open">1</span></span>
                  </div>
                  <div class="sample-center"></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open">1</span><span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
                    <span class="sample-act-slot"></span>
                  </div>
                </div>
              </div>
            </div>

            <div class="rule-pair">
              <div class="rule-pair-text">
                <strong>Second Bets:</strong> One more betting round${nfAfter(NF.bet)} with the same Fold, Check/Call, or Raise rules up to the round cap.
              </div>
              <div class="sample-stack tabular">
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag">RAISE +2</span></span>
                    <span class="sample-sum-note">-2 chips</span>
                  </div>
                  <div class="sample-center"><span class="pill-tag orange">Pot: 8 chips</span></div>
                  <div class="sample-bob"></div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice"></div>
                  <div class="sample-center"><span class="pill-tag orange">Pot: 18 chips</span></div>
                  <div class="sample-bob">
                    <span class="sample-sum-note">-10 chips</span>
                    <span class="sample-act-slot"><span class="pill-tag">RAISE +8</span></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag">RAISE +5</span></span>
                    <span class="sample-sum-note">-13 chips</span>
                  </div>
                  <div class="sample-center"><span class="pill-tag orange">Pot: 31 chips</span></div>
                  <div class="sample-bob"></div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice"></div>
                  <div class="sample-center"><span class="pill-tag orange">Pot: 36 chips</span></div>
                  <div class="sample-bob">
                    <span class="sample-sum-note">-5 chips</span>
                    <span class="sample-act-slot"><span class="pill-tag grey">CALL</span></span>
                  </div>
                </div>
              </div>
            </div>

            <div class="rule-pair">
              <div class="rule-pair-text">
                <strong>Showdown:</strong> Reveal all cards. Closest sum${nfAfter(NF.sigma)} ≤ limit wins; ties favor more cards${nfAfter(NF.cards)}, then split. If everyone goes over the limit, the pot${nfAfter(NF.pot)} is split evenly.
              </div>
              <div class="sample-stack tabular">
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag grey">REVEAL</span></span>
                    <span class="sample-hand"><span class="mini-card open is-new">1</span><span class="mini-card neg is-new">-1</span><span class="mini-card open">3</span><span class="mini-card open">3</span><span class="mini-card open">2</span><span class="mini-card open">1</span></span>
                  </div>
                  <div class="sample-center"></div>
                  <div class="sample-bob">
                    <span class="sample-hand"><span class="mini-card open">1</span><span class="mini-card open">2</span><span class="mini-card open is-new">5</span><span class="mini-card open is-new">1</span></span>
                    <span class="sample-act-slot"><span class="pill-tag grey">REVEAL</span></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"></span>
                    <span class="sample-sum-note">sums up to 9 with six cards</span>
                  </div>
                  <div class="sample-center"></div>
                  <div class="sample-bob">
                    <span class="sample-sum-note">sums up to 9 with four cards</span>
                    <span class="sample-act-slot"></span>
                  </div>
                </div>
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag mint">WIN</span></span>
                    <span class="sample-sum-note">+36 chips</span>
                  </div>
                  <div class="sample-center">
                    <span class="pill-tag orange">Pot: 0 chips</span>
                  </div>
                  <div class="sample-bob">
                    <span class="sample-act-slot"><span class="pill-tag grey">LOSE</span></span>
                  </div>
                </div>
              </div>
            </div>

            <div class="rule-pair">
              <div class="rule-pair-text">
                <strong>Elimination:</strong> Players with 0 chips${nfAfter(NF.chips)} are out. Last player standing wins${nfAfter(NF.trophy)}.
              </div>
              <div class="sample-stack tabular">
                <div class="sample-row">
                  <div class="sample-alice">
                    <span class="sample-act-slot"><span class="pill-tag mint">WIN</span></span>
                    <span class="sample-sum-note">Last standing</span>
                  </div>
                  <div class="sample-center"><span class="pill-tag grey">Game over</span></div>
                  <div class="sample-bob">
                    <span class="sample-sum-note">0 chips</span>
                    <span class="sample-act-slot"><span class="pill-tag">OUT</span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </dialog>`;
}
