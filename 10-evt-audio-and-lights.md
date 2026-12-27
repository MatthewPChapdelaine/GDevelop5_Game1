# 10 — `EVT_AudioAndLights` Event Sheet Specification

**Layer:** `Lighting2D` & `DiegeticSignals`  
**Purpose:** Leverage GDevelop 5.7's **14x faster 2D lighting** and layered audio stems to communicate room heat diegetically—minimizing reading fatigue.

---

## 1. 2D Lighting Mood Shifts (`Lighting2D`)
- **Base Venue Presets:** Place dynamic 2D lights on chandeliers, Balcony moonlight, and Refreshments Bar fixtures.
- **Phase Progression:** Smoothly shift ambient room warmth cooler and sharper as `MatchState.phase` advances (`arrival` → `mingling` → `intermission` → `toast`) and as active `Paths` reach `"bait"`.
- **Dialogue Spotlight:** When `DialogueTree::IsDialogueRunning` is `true`, tween a soft spotlight onto the speaking `NPCActor` and Hero, tinted via `DialogueTree::CurrentBranchContainsTag` (`path_phantomspouse`, etc.).

---

## 2. Diegetic Floor Signals (`DiegeticSignals`)
Drive `NPCActor` floor rings from the `state` of the matching Path, resolved by `pathId`, without requiring text popups:
- **`seed`:** Slow-pulsing subtle ring.
- **`corroborate`:** Orbiting accomplice whisper ring.
- **`bait`:** Sharp amber glow + watch-check icon over the Villain/target NPC.
- **`DirectorQueue` (Deferred):** Amber queued warning icon indicating a 1-Beat Conflict Budget grace window.
- **`detonate`:** Red flare at detonation.

---

## 3. Adaptive Audio & Haptics
- **Ambient Chatter Swell:** Scale crowd murmur volume with `MatchState.phase` and active `bait` count; duck chatter volume whenever `DialogueTree::IsDialogueRunning` is `true`.
- **String Tension Stems:** Fade in string tension layers as any active Path enters `"bait"` or `MatchState.beatsLeft <= 5`.
- **Feedback Cues:**
  - **Clean Bust:** Crisp chime audio cue.
  - **Triggered Pivot / Detonation:** Low dissonance sting + controller rumble pulse.
  - **Whisper vs. Public Toggle:** Subtle cloth/breath cue (`whisper`) vs. glass-clink cue (`public`).
