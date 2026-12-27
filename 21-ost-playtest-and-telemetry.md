# 21 — Opportunity Solution Tree (OST) & Playtest Telemetry Spec

**Purpose:** Connect *Counterplot*'s game logic directly to Continuous Discovery and Dual-Track Agile playtesting so every UI/signal tweak is validated by player behavior.

---

## 1. Vertical Slice Desired Outcome (OST Root)
- **Target Playtest Metric:** Players visibly hesitate before pressing **Speak Up (Public)** on a confirmed contradiction because their `ThreadWebOverlay` still shows `pivotBlocked: false`.
- **Why It Matters:** If players blindly spam Public Expose, the Two-Key Reveal pillar fails; if they hesitate and pivot to **Whisper** mode or an Arbiter anchor, the core social-intrigue loop works.

---

## 2. Opportunity Space & Prioritization
Score observed playtest friction using **Dan Olsen's Opportunity Score**:
$$\text{Opportunity Score} = \text{Importance} \times (1 - \text{Satisfaction})$$

Track three primary player opportunities during Sprint 2–3 playtests:
1. **Reading Fatigue:** Players miss room-heat shifts because they are reading long dialogue boxes.
   - *Competing Solutions:* `DiegeticSignals` floor rings, `<<setSpeaker>>` role colors, string tension audio stems.
2. **Pivot Blindness:** Players trigger `Triggered Pivot` without realizing why their Expose backfired.
   - *Competing Solutions:* Unlocked warning badge on `ThreadWebOverlay`, explicit Arbiter anchor prompt, `RunLog` post-run breakdown.
3. **Simultaneous Detonation Overwhelm:** Multiple Paths advance faster than the player can triage.
   - *Competing Solutions:* `DirectorQueue` 1-per-Beat cap, amber queued warning icon, `Ally` delegation shortcut (`Y`/`F`).

---

## 3. Assumption Tests (Fast Micro-Experiments)
Run low-cost assumption tests in **Live Preview** before committing heavy art or Yarn rewrites:
- **Test A (Signal Readability):** Mute text alerts for 1 playtest beat and verify if players correctly identify `"bait"` state from the sharp amber floor ring + watch-check icon alone.
- **Test B (Hesitation Rate):** Log `unbacked_accusation` vs. `triggered_pivot` vs. `clean_bust` ratios in `RunLog` across 5 playtesters; if `triggered_pivot` exceeds `clean_bust` due to unclear UI rather than greed, strengthen the `pivotBlocked: false` warning in `EVT_ThreadWebUI`.
