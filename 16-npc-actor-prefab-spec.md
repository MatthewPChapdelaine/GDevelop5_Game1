# 16 — `NPCActor` Custom Object (Prefab) Blueprint

**Type:** GDevelop 5.7 Custom Object (2D-only child roster)  
**Object Group:** `AllNPCs`

---

## 1. Child Object Roster
> **Rule:** Never mix 2D and 3D child objects inside a single Custom Object.

| Child Object | Purpose |
| :--- | :--- |
| `BodySprite` | Character silhouette/portrait tinted or swapped per Variant. |
| `FloorShadow` | Grounding shadow for top-down/isometric depth. |
| `RumorRing` | Colored floor ring driven by the matching Path's `state` (`seed`, `corroborate`, `bait`, `detonate`), resolved by `pathId`. |
| `AlertBadge` | Status icon (`?`, `!`, watch clock, or amber queued icon). |
| `SpeechIndicator` | Active dialogue bubble shown when `isTalking == true`. |

---

## 2. Variants
Create 6 Variants sharing the exact same child roster and variable contract, with distinct silhouettes/tints/portraits:
- `Villain` (`v1`, `v2`, `v3`)
- `Decoy` (`n4`, `n8`, `n10`)
- `Accomplice` (`n2`, `n3`, `n6`, `n7`)
- `Ally` (`a1`, `a2`)
- `Arbiter` (`j1`, `j2`)
- `Neutral`

---

## 3. Object Variables & `doStepPostEvents`
- **Variables:** `npcId`, `role`, `zoneId`, `dialogueBranch`, `flipped` (Bool), `rumorLevel` (Num), `hasUnscriptedTell` (Bool), `isTalking` (Bool).
- **Lifecycle (`doStepPostEvents`):** Update Y-sorting depth on `ActorsAndProps`, animate `RumorRing` pulse/orbit speed based on `rumorLevel`, and show/hide `SpeechIndicator`.
- **Exposed Custom Actions:**
  - `SetRumorState(stateName)` — maps `"seed"`, `"corroborate"`, `"bait"`, `"detonate"` to ring color and `AlertBadge`.
  - `PulseAlert(color)` — brief scale/glow tween on state escalation.
  - `MarkFlipped(bool)` — updates `flipped` visual indicator.
