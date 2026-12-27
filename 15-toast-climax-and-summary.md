# 15 — `ToastClimaxScene` & `SummaryScene` Logic Spec

**Purpose:** Handle immediate mid-run loss states, Phase 4 Toast arbitration when `MatchState.beatsLeft == 0`, and post-run debrief generation from `RunLog`.

---

## 1. Immediate Loss Checks (`VenueScene`)
Check at the end of every Beat and after every `<<applyInstability>>` or `<<exposePath>>` command:
- **`HeroStats.credibility <= 0`:** Security/hosts politely expel the Hero (**Instant Loss** → transition to `SummaryScene`).
- **`HeroStats.composure <= 0`:** Public meltdown (**Instant Loss** → transition to `SummaryScene`).

---

## 2. Phase 4 Toast Climax (`ToastClimaxScene`)
Triggered when `MatchState.beatsLeft` reaches `0`:
1. **Auto-Detonation:** All remaining uncountered Paths (`busted == false` and `detonated == false`) auto-detonate simultaneously, applying their Detonation Penalties and incrementing `detonatedCount`.
2. **Arbitration Evaluation:**
   - **Clean Victory:** Lead Villain (`v1`) has `busted == true` before or during Toast, **OR** `detonatedCount < 2` with `HeroStats.credibility > 0`.
   - **Pyrrhic / Partial Survive:** `detonatedCount == 2` with `HeroStats.credibility > 0`.
   - **Total Narrative Collapse (Loss):** `detonatedCount >= 3`.
3. **Presentation:** Apply dramatic `Lighting2D` preset, spotlight tween, and final Yarn climax node.

---

## 3. Post-Run Debrief (`SummaryScene`)
- Read Global `RunLog` (Array of Structures: `{ eventType, pathId, beat, deltaCred, note }`).
- Render dynamic summary rows for **Clean Busts**, **Triggered Pivots**, **Detonated Paths**, and **Missed Clues**.
- Clear `GlobalFlags.runActive = false` and `GlobalFlags.continueAvailable = false`; offer **Replay with New Seed** (re-shuffles `Decoy`/`Accomplice` slots in `EVT_SetupAndReset`).
