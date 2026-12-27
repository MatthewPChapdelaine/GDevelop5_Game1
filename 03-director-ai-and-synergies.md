# Counterplot — Director AI, Two-Key Reveals & Synergies (`EVT_DirectorAI`)

The **Director AI** runs once per **Beat** inside the `EVT_DirectorAI` external event sheet in `VenueScene`. It advances unchecked Narrative Paths, enforces a Conflict Budget so players are not ambushed simultaneously, and evaluates Cross-Path Synergies.

---

## 1. 4-State Narrative Machine & `Else` Guardrail
Each Beat tick, `EVT_DirectorAI` loops over the `Paths` Scene variable (Array of Structures) using **`For each child variable`**.

* **States:** `seed` → `corroborate` → `bait` → `detonate`
* **Guardrail:** Use GDevelop 5's **`Else` event logic** inside the transition block so a single Beat never skips a Path through multiple states in one turn.

### Diegetic Room Signals (`DiegeticSignals` Layer)
Each state drives visual feedback around NPCs to minimize reading fatigue:
* `seed`: Slow-pulsing floor ring.
* `corroborate`: Orbiting floor ring.
* `bait`: Sharp amber glow + watch-check icon over the Villain/target NPC + controller rumble pulse.
* `detonate`: Red flare.

---

## 2. Conflict Budget Algorithm (Step-by-Step Beat Flow)
1. **Initialize Beat State:** Set `baitUsed = false`, `detonateUsed = false`, and an empty `processed` set.
2. **Drain `DirectorQueue` First:** Take the oldest queued `pathId`, advance it exactly one state, set its new timer, mark the relevant budget as used, and add it to `processed`.
3. **Decrement Timers:** For every other active Path not busted, detonated, or processed, decrement its timer by `1` (skip busted or detonated paths).
4. **Evaluate Transitions (`path.beatTimer <= 0`):**
   * **If `path.state == "seed"`:** Set `"corroborate"`, reset `beatTimer = 3`, trigger accomplice whisper ring visuals.
   * **Else if `path.state == "corroborate"`:**
     * If `baitUsed == false`: set `"bait"`, reset `beatTimer = 2`, set `baitUsed = true`, trigger controller rumble pulse + watch-check icon.
     * **Else:** Queue `path.pathId` once (displays an amber queued warning icon in `DiegeticSignals`, giving the player 1 Beat of triage room).
   * **Else if `path.state == "bait"`:**
     * If `detonateUsed == false`: set `"detonate"`, set `detonateUsed = true`, apply that Path's Detonation Penalty once, and log to `RunLog`.
     * **Else:** Queue `path.pathId` once.
   * A Path advances at most once per Beat; a queued Path is not timer-decremented again during that Beat.
5. **Update Phase:** Map `MatchState.beatsLeft` to `MatchState.phase`:
   * `20–16` → `"arrival"`
   * `15–9` → `"mingling"`
   * `8–3` → `"intermission"`
   * `2–0` → `"toast"`

---

## 3. Simultaneous Narrative Paths & Two-Key Matrix
| Path ID | Setup & Room Read | Crack (Key 1: Proof) | Pivot Block (Key 2: Cover) | Detonation Penalty |
| :--- | :--- | :--- | :--- | :--- |
| **`phantom_spouse`** *(Social Proof & Honor Trap)* | Villain stages fake marriage with Decoy Partner; 3 Accomplices corroborate it. | Record the configured mismatches (`pet_name`, `honeymoon_city`) to reach `contradictionsNeeded`, OR flip Decoy `n4` privately. | Block the Pivot or expose in **Whisper** mode with an Arbiter in the Villain's zone. | Credibility `-25`, Composure `-15`; Villain claims exclusive VIP access. |
| **`poisoned_credit`** *(Revisionist History)* | Villain circulates a warped version of a past Hero win to VIP Arbiters. | Prove the `dispatch_timestamp` claim using the configured witness. | Block the Pivot or expose in **Whisper** mode with an Arbiter in the Villain's zone. | Credibility `-30` (hardest hit to standing with Arbiters). |
| **`borrowed_proxy`** *(Loyalty Wedge)* | Operative feeds cropped half-truths privately between Hero and Ally. | Drop a harmless **canary phrase** in private dialogue and trace who repeats it, OR pull both parties into the same zone. | Reveal the cropped transcript privately to Ally before accusing operative in public. | Trust `-35` (Ally exits or refuses to vouch during Toast). |
| **`instability_frame`** *(Coordinated Gaslighting)* | Always active softly in background. Failed Public checks trigger nearby plants to murmur rehearsed concern. | Track the two mismatches configured in `contradictionRules`. | Anchor a Neutral Arbiter to block the Pivot; `arbiter_log` is a Pivot block, not a contradiction. | Ongoing passive amplifier; hits Composure `-20` at Toast if unblocked. |
| **`phantom_deadline`** *(False Urgency Bait)* | Panicked courier lures Hero out toward `Corridor` with a fabricated crisis. | Verify courier's claim against room timelines, or **Delegate an Ally** (costs Trust, preserves Hero presence & Beats). | Trace payment back to `v2` before calling the courier out. | Wastes `3 Beats` if Hero leaves main hall directly; lets Paths A/B advance unchecked. |

---

## 4. Cross-Path Synergy Triggers (End-of-Beat Checks)
Evaluate these pairings at the end of every Beat inside `EVT_DirectorAI`:

| Active Pair | Event Sheet Condition | Combined Escalation Effect |
| :--- | :--- | :--- |
| **Phantom Spouse + Instability Frame** | Both paths are active and the player makes an unbacked **Public** `phantom_spouse` accusation | Doubles `HeroStats.composure` drain (`x2`), spawns `Obsessed` tag on Thread Web. |
| **Phantom Deadline + Poisoned Credit** | Both paths are active, `MatchState.currentZone == "Corridor"`, and `poisoned_credit.busted == false` | Decrements the `poisoned_credit` timer by `2` instead of `1`. |
| **Borrowed Proxy + Phantom Spouse** | `HeroStats.trust < 30` AND `phantom_spouse.state == "bait"` | Ally accidentally corroborates Villain `v1`'s claim about Hero acting erratic around Decoy `n4`. |
| **Poisoned Credit + Instability Frame** | Player executes `poisoned_credit` expose with `pivotBlocked == false` | Villain's humble Pivot line automatically raises `instability_frame` rumor counter by `+2`. |

---

## 5. Two-Key Reveal Resolution & Win/Loss Rules
| Condition at Expose Action | Outcome | Variable Updates & Feedback |
| :--- | :--- | :--- |
| `contradictionsFound >= contradictionsNeeded` **AND** (`pivotBlocked == true` OR **Whisper** mode with an Arbiter in the Villain's zone) | **Clean Bust** | `path.busted = true`, convert Path's Accomplices to silent/neutral, `HeroStats.composure += 15`, `HeroStats.credibility += 10`, chime audio cue. |
| `contradictionsFound >= contradictionsNeeded` **AND** `pivotBlocked == false` | **Triggered Pivot** | Villain delivers `pivotLine`; lie is logged, yet Hero takes `credibility -= 10`, `composure -= 15` (feeds *Instability Frame* if active). |
| `contradictionsFound < contradictionsNeeded` | **Unbacked Accusation** | Instant fail in **Public** mode: `credibility -= 20`, `composure -= 10`, nearby plants echo concern. Smaller penalty (`composure -= 5`) in **Whisper** mode. |

### Win / Loss Evaluation
* **Resolution Order:** Check zero Credibility or Composure first. At Toast, detonate each remaining active, unbusted Path at most once; a Pivot block alone spares only `instability_frame`. Recheck immediate loss after penalties.
* **Total Narrative Collapse (Loss):** `detonatedCount >= 3`.
* **Clean Victory:** `phantom_spouse.busted == true`, OR `detonatedCount < 2`.
* **Pyrrhic / Partial Survive:** Otherwise, when `detonatedCount == 2`.
