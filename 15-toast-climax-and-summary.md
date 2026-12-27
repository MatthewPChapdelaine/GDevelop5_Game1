# 15 — `ToastClimaxScene` & `SummaryScene` Logic Spec

**Purpose:** Handle immediate mid-run loss states, Phase 4 Toast arbitration when `MatchState.beatsLeft == 0`, and post-run debrief generation from `RunLog`.

---

## 1. Immediate Loss Checks (`VenueScene`)
Check at the end of every Beat and after every `<<applyInstability>>` or `<<exposePath>>` command:
- **`HeroStats.credibility <= 0`:** Security/hosts politely expel the Hero (**Instant Loss** → transition to `SummaryScene`).
- **`HeroStats.composure <= 0`:** Public meltdown (**Instant Loss** → transition to `SummaryScene`).

---

## 2. Phase 4 Toast Climax (`ToastClimaxScene`)
When `MatchState.beatsLeft <= 0`, resolve in this order:
1. **Immediate Loss:** If Credibility or Composure is `0`, end in loss without evaluating victory.
2. **Auto-Detonation:** Every remaining active, unbusted Path detonates at most once. A Pivot block alone spares only `instability_frame`; other blocked paths still detonate if they were not busted. Apply each penalty once.
3. **Recheck Loss:** If a Toast penalty reduces Credibility or Composure to `0`, loss takes precedence over every victory result.
4. **Arbitration Evaluation:**
   - **Total Narrative Collapse (Loss):** `detonatedCount >= 3`.
   - **Clean Victory:** `phantom_spouse.busted == true`, **OR** `detonatedCount < 2`.
   - **Pyrrhic / Partial Survive:** Otherwise, when `detonatedCount == 2`.
5. **Presentation:** Apply dramatic `Lighting2D` preset, spotlight tween, and final Yarn climax node.

---

## 3. Post-Run Debrief (`SummaryScene`)
- Read Global `RunLog` (Array of Structures: `{ eventType, pathId, beat, deltaCred, note }`).
- Render dynamic summary rows for **Clean Busts**, **Triggered Pivots**, **Detonated Paths**, and **Missed Clues**.
- Clear `GlobalFlags.runActive = false` and `GlobalFlags.continueAvailable = false`; offer **Replay with New Seed** (re-shuffles `Decoy`/`Accomplice` slots in `EVT_SetupAndReset`).
