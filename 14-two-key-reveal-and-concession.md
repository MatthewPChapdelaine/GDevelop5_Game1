# 14 — Two-Key Reveal, Ally Delegation & Strategic Concession Spec

**Purpose:** Define the exact variable mutations for *Counterplot*'s four counter-actions (**Expose**, **Flip**, **Deflect**, **Strategic Concession**) so `EVT_DialogueBridge` and `EVT_DirectorAI` stay mathematically consistent.

Clamp `HeroStats.credibility`, `HeroStats.composure`, and `HeroStats.trust` to `0–100` after every mutation.

---

## 1. Two-Key Reveal Resolution (`<<exposePath>>`)
Evaluated when the Hero triggers **Expose** via `ChoiceDialogPanel` or Quick-Action (`Y`/`F`) near a Villain:

| Condition | Outcome | State & Resource Mutations |
| :--- | :--- | :--- |
| `contradictionsFound >= contradictionsNeeded` **AND** (`pivotBlocked == true` OR (`dialogueMode == "whisper"` with an Arbiter in the Villain's zone)) | **Clean Bust** | `path.busted = true`; convert Path's Accomplices to silent/neutral; `HeroStats.composure += 15`; `HeroStats.credibility += 10`; play chime cue; log to `RunLog`. |
| `contradictionsFound >= contradictionsNeeded` **AND** `pivotBlocked == false` | **Triggered Pivot** | Villain delivers `path.pivotLine`; lie is logged, but `HeroStats.credibility -= 10`, `HeroStats.composure -= 15` (and `+2` to `instability_frame` rumor counter if `poisoned_credit` + `instability_frame` synergy applies). |
| `contradictionsFound < contradictionsNeeded` (in **Public**) | **Unbacked Accusation** | Instant fail: `HeroStats.credibility -= 20`, `HeroStats.composure -= 10` (`x2` if `phantom_spouse` + `instability_frame` synergy active); nearby plants murmur concern. |
| `contradictionsFound < contradictionsNeeded` (in **Whisper**) | **Private Misstep** | Reduced penalty: `HeroStats.composure -= 5`; no room-wide credibility collapse. |

---

## 2. Flip, Delegate & Strategic Concession
- **Flip Decoy (`n4`, `n8`, `n10`):** Conducted privately in **Whisper** mode. Sets `Cast.<decoyId>.flipped = true` and `path.pivotBlocked = true` (e.g., obtaining Decoy `n4`'s written payout note).
- **Delegate Ally (`Y` / `F` near Ally):** Costs `HeroStats.trust` (e.g., side-room verification on `phantom_deadline`) to preserve Hero presence on the main floor and avoid spending `3 Beats` in `Corridor`. Requires `HeroStats.trust >= 25`; below `25`, Allies refuse to vouch or exit.
- **Strategic Concession:** Available against `instability_frame`—accepts a small `HeroStats.credibility` cost to clear accumulated heat and block the passive escalation.
