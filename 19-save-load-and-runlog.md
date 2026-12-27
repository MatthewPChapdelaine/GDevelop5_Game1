# 19 — Save/Load State & `RunLog` Telemetry Pipeline

**Purpose:** Enable seamless mid-run Save/Continue checkpoints and structured post-run debriefs in `SummaryScene`.

---

## 1. Global Persistence Variables
Defined in **Project Manager → Game Settings**:
- **`GameConfig`** *(Structure)*: `difficulty`, `startingBeats` (`20`), `activePathCount`, `venueLayoutName`, `inputMode` (`"gamepad"` / `"kbm"`).
- **`HeroStats`** *(Structure)*: `credibility`, `composure`, `trust`.
- **`DialogueSaveBlob`** *(String)*: Serialized Yarn Spinner variable snapshot populated via `DialogueTree::SaveState`.
- **`GlobalFlags`** *(Structure)*: `runActive`, `continueAvailable`, `tutorialSeen`.
- **`RunLog`** *(Array of Structures)*: `{ eventType, pathId, beat, deltaCred, note }`.

---

## 2. Save / Resume Flow
1. **Checkpoint Trigger:** Save automatically after `<<endConversation>>` or manually from `PauseModal` (`Start` / `P`).
2. **Write:** Call `DialogueTree::SaveState` → store string in `DialogueSaveBlob`; persist `HeroStats`, `MatchState`, `Paths`, `Cast`, `Clues`, `DirectorQueue`, and `RunLog` using GDevelop's built-in **Save States** / Storage actions; set `GlobalFlags.continueAvailable = true`.
3. **Resume (`BootScene` → `VenueScene`):** Restore variables, call `DialogueTree::LoadState(DialogueSaveBlob)`, and jump directly into `VenueScene` at the saved `MatchState.beatsLeft`.

---

## 3. `RunLog` Event Types
Standardize `RunLog[].eventType` values for clean `SummaryScene` filtering:
- `"clean_bust"`
- `"triggered_pivot"`
- `"unbacked_accusation"`
- `"path_detonated"`
- `"instability_hit"`
- `"synergy_triggered"`
