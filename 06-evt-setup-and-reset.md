# 06 — `EVT_SetupAndReset` Event Sheet Specification

**Scene:** `BootScene` & `VenueScene`  
**Purpose:** Initialize global/scene state, load `data/paths_data.json` into `Paths`, spawn the active venue External Layout, and bind `NPCActor` instances to `Cast` without hitting GDevelop's External Layout picking trap.

---

## 1. Startup & JSON Parsing (`BootScene` / `VenueScene`)
1. **Check Continuation Flag:** Inspect `GlobalFlags.continueAvailable`.
   - If `false` (New Evening): Reset `HeroStats` (`credibility = 100`, `composure = 100`, `trust = 70`), `MatchState.beatsLeft = GameConfig.startingBeats` (`20`), `MatchState.phase = "arrival"`, `MatchState.dialogueMode = "whisper"`, `MatchState.overlayOpen = "none"`, and clear `Clues`, `DirectorQueue`, and `RunLog`.
   - If `true` (Continue Run): Restore `DialogueSaveBlob` via `DialogueTree::LoadState` and skip randomization.
2. **Load Narrative Paths:** Add the community **JSON Resource Loading** extension and create a scene structure variable named `PathRoot`. Use its **Load a JSON resource in a variable** action to load `data/paths_data.json` into `PathRoot`. Then copy only the `paths` property into the `Paths` scene variable in a JavaScript event:
   ```js
   const root = runtimeScene.getVariables().get("PathRoot").toJSObject();
   if (!root || !Array.isArray(root.paths)) {
     throw new Error("paths_data.json must contain a paths array.");
   }
   runtimeScene.getVariables().get("Paths").fromJSObject(root.paths);
   ```
   Do not load the full JSON root into `Paths`; path access uses `pathId`. The extension is community-contributed and lightly reviewed, so verify it against the project’s GDevelop version before relying on it in a release build.
3. **Load Dialogue Resource:** Call `DialogueTree::LoadDialogueFromJsonFile` once at scene start (or `DialogueTree::LoadDialogueFromSceneVariable` for dynamic seeds).

---

## 2. Randomized Role & Gap Assignment (`Array tools`)
To keep 20–30 minute runs replayable without duplicating event sheets:
- Use the **Array tools** extension to shuffle the candidate NPC pool before assigning `Decoy` (`n4`, `n8`, `n10`) and `Accomplice` slots.
- Pick random indices from `unscriptedGaps` when seeding Accomplice tells so players cannot memorize fixed gap answers across runs.
- Filter `Paths` by `active == true` (Vertical Slice: `phantom_spouse`, `poisoned_credit`, `instability_frame`).

---

## 3. External Layout Spawning & Sub-Event Picking Rule
> **Critical GDevelop Gotcha:** Objects created via `Create objects from an external layout` (`Layout_GalaHall`, `Layout_RoyalCourt`, `Layout_CorporateSummit`, `Layout_SharedHUD`) **cannot be targeted in the exact same event**.

**Required Event Structure:**
- **Parent Event:** `At the beginning of the scene` → `Create objects from external layout GameConfig.venueLayoutName` + `Create objects from external layout "Layout_SharedHUD"`.
- **Child Sub-Event (directly beneath Parent):** Iterate `AllNPCs` → bind each `NPCActor` instance's Object Variables (`npcId`, `role`, `zoneId`, `dialogueBranch`, `flipped = false`, `rumorLevel = 0`, `hasUnscriptedTell`, `isTalking = false`) to the matching `Cast.<npcId>` Structure entry and apply the corresponding `NPCActor` Variant (`Villain`, `Decoy`, `Accomplice`, `Ally`, `Arbiter`, `Neutral`).

---

## 4. Pre-Dialogue Variable Sync
Before any conversation starts, push `HeroStats.composure`, `MatchState.dialogueMode`, and `NPCActor.flipped` into Yarn via `DialogueTree::SetNumberVariable`, `SetStringVariable`, and `SetBooleanVariable`.
