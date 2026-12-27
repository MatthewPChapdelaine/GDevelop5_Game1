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
1. **Initialize Beat Counters:** Set local variables `baitTriggeredThisBeat = 0` and `detonateTriggeredThisBeat = 0`.
2. **Drain `DirectorQueue` First:** At Beat start, process the oldest `pathId` in `DirectorQueue` before advancing newly timer-expired items.
3. **Decrement Timers:** Decrement `path.beatTimer` by `1` (skip if `path.busted == true` or `path.detonated == true`).
4. **Evaluate Transitions (`path.beatTimer <= 0`):**
   * **If `path.state == "seed"`:** Set `"corroborate"`, reset `beatTimer = 3`, trigger accomplice whisper ring visuals.
   * **Else if `path.state == "corroborate"`:**
     * If `baitTriggeredThisBeat < 1`: set `"bait"`, set `baitTriggeredThisBeat = 1`, trigger controller rumble pulse + watch-check icon.
     * **Else:** Push `path.pathId` onto `DirectorQueue` (displays an amber queued warning icon in `DiegeticSignals`, giving the player 1 Beat of triage room).
   * **Else if `path.state == "bait"`:**
     * If `detonateTriggeredThisBeat < 1`: set `"detonate"`, set `detonateTriggeredThisBeat = 1`, apply Detonation Penalty to `HeroStats`, log entry in `RunLog`.
     * **Else:** Defer to `DirectorQueue`.
5. **Update Phase:** Map `MatchState.beatsLeft` to `MatchState.phase`:
   * `20–16` → `"arrival"`
   * `15–9` → `"mingling"`
   * `8–3` → `"intermission"`
   * `2–0` → `"toast"`

---

## 3. Simultaneous Narrative Paths & Two-Key Matrix
| Path ID | Setup & Room Read | Crack (Key 1: Proof) | Pivot Block (Key 2: Cover) | Detonation Penalty |
| :--- | :--- | :--- | :--- | :--- |
| **`phantom_spouse`** *(Social Proof & Honor Trap)* | Villain stages fake marriage with Decoy Partner; 3 Accomplices corroborate it. | Ask 2 separate Accomplices unscripted gaps (`pet_name`, `honeymoon_city`, `who_toasted`) to hit `contradictionsFound >= 2`, OR flip Decoy `n4` privately. | Secure a Neutral Arbiter before exposing, confront Villain in **Whisper (Private)** mode, or obtain Decoy's written payout note (`pivotBlocked = true`). | Credibility `-25`, Composure `-15`; Villain claims exclusive VIP access. |
| **`poisoned_credit`** *(Revisionist History)* | Villain circulates a warped version of a past Hero win to VIP Arbiters. | Intercept target Arbiter prior to Consensus with `dispatch_timestamp` mismatch or anchor witness testimony. | Present physical/timestamp record publicly *while* Arbiter holds neutral log, blocking the "worried about you" deflection. | Credibility `-30` (hardest hit to standing with Arbiters). |
| **`borrowed_proxy`** *(Loyalty Wedge)* | Operative feeds cropped half-truths privately between Hero and Ally. | Drop a harmless **canary phrase** in private dialogue and trace who repeats it, OR pull both parties into the same zone. | Reveal the cropped transcript privately to Ally before accusing operative in public. | Trust `-35` (Ally exits or refuses to vouch during Toast). |
| **`instability_frame`** *(Coordinated Gaslighting)* | Always active softly in background. Failed Public checks trigger nearby plants to murmur rehearsed concern. | Keep clashes in **Whisper** mode; track two contradicting gossip lines from plants. | Anchor a Neutral Arbiter to record objective facts (`arbiter_log` sets `pivotBlocked = true`) or execute a **Strategic Concession** (small Credibility loss, clears heat). | Ongoing passive amplifier; hits Composure `-20` at Toast if unblocked. |
| **`phantom_deadline`** *(False Urgency Bait)* | Panicked courier lures Hero out toward `Corridor` with a fabricated crisis. | Verify courier's claim against room timelines, or **Delegate an Ally** (costs Trust, preserves Hero presence & Beats). | Trace payment back to `v2` before calling the courier out. | Wastes `3 Beats` if Hero leaves main hall directly; lets Paths A/B advance unchecked. |

---

## 4. Cross-Path Synergy Triggers (End-of-Beat Checks)
Evaluate these pairings at the end of every Beat inside `EVT_DirectorAI`:

| Active Pair | Event Sheet Condition | Combined Escalation Effect |
| :--- | :--- | :--- |
| **Phantom Spouse + Instability Frame** | `Paths[0].active == true` AND `Paths[3].active == true` AND player triggers failed **Public** check on `phantom_spouse` | Doubles `HeroStats.composure` drain (`x2`), spawns `Obsessed` tag on Thread Web. |
| **Phantom Deadline + Poisoned Credit** | `MatchState.currentZone == "Corridor"` AND `Paths[1].busted == false` | Decrements `Paths[1].beatTimer` by `2` instead of `1` (advances twice while Hero is gone). |
| **Borrowed Proxy + Phantom Spouse** | `HeroStats.trust < 30` AND `Paths[0].state == "bait"` | Ally accidentally corroborates Villain `v1`'s claim about Hero acting erratic around Decoy `n4`. |
| **Poisoned Credit + Instability Frame** | Player executes `poisoned_credit` expose with `pivotBlocked == false` | Villain's humble Pivot line automatically raises `instability_frame` rumor counter by `+2`. |

---

## 5. Two-Key Reveal Resolution & Win/Loss Rules
| Condition at Expose Action | Outcome | Variable Updates & Feedback |
| :--- | :--- | :--- |
| `contradictionsFound >= contradictionsNeeded` **AND** `pivotBlocked == true` (or **Whisper** mode with Arbiter present) | **Clean Bust** | `path.busted = true`, convert Path's Accomplices to silent/neutral, `HeroStats.composure += 15`, `HeroStats.credibility += 10`, chime audio cue. |
| `contradictionsFound >= contradictionsNeeded` **AND** `pivotBlocked == false` | **Triggered Pivot** | Villain delivers `pivotLine`; lie is logged, yet Hero takes `credibility -= 10`, `composure -= 15` (feeds *Instability Frame* if active). |
| `contradictionsFound < contradictionsNeeded` | **Unbacked Accusation** | Instant fail in **Public** mode: `credibility -= 20`, `composure -= 10`, nearby plants echo concern. Smaller penalty (`composure -= 5`) in **Whisper** mode. |

### Win / Loss Evaluation
* **Immediate Loss:** `HeroStats.credibility <= 0` (Expelled) OR `HeroStats.composure <= 0` (Public Meltdown).
* **Toast Climax Resolution (`beatsLeft == 0`):** Count `detonatedCount` across `Paths`:
  * **Clean Victory:** Lead Villain (`v1`) `busted == true` before or during Toast, OR `detonatedCount < 2` with `credibility > 0`.
  * **Pyrrhic / Partial Survive:** `detonatedCount == 2` and `credibility > 0`.
  * **Total Narrative Collapse (Loss):** `detonatedCount >= 3`.
