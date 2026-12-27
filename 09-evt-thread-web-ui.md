# 09 — `EVT_ThreadWebUI` Event Sheet Specification

**Layer:** `ThreadWebOverlay` (above `DialogueOverlay`, below `PauseModal`)  
**Purpose:** Render the player's live conspiracy map of NPCs, Claims, Contradictions, and Pivot Locks so they can verify `pivotBlocked == true` before risking a Public Expose.

---

## 1. Activation & State Isolation
- **Toggle:** `LB` / `RB` (Gamepad) or `Tab` (Keyboard) switches `MatchState.overlayOpen` between `"none"` and `"threadweb"`.
- **Close:** `B` / `Circle` or `Esc` closes the topmost open overlay without consuming a Beat. If `Esc` is pressed with no overlay open, it opens `PauseModal`.
- **World Pause:** While `MatchState.overlayOpen == "threadweb"`, pause NPC zone-to-zone roaming (`Pathfinding` / movement) so the room does not shift while the player inspects evidence.

---

## 2. Dynamic Graph Rendering (`Clues` + `Paths`)
Iterate over `Paths` (where `active == true`) and `Clues` using `For each child variable`:
1. **Nodes:** Place `NPCActor` portrait nodes grouped by Path or zone, highlighting the Villain (`villainId`), Decoy (`decoyId`), and questioned Accomplices (`Cast.<id>.questionedCount > 0`).
2. **Edges (Shape Painter):** Draw straight connectors between `sourceNpc` nodes and Path hubs:
   - **Solid Gray Line:** Unverified claim (`isContradiction == false`).
   - **Dashed Red Line:** Confirmed contradiction (`isContradiction == true`), incrementing visible progress toward `contradictionsFound / contradictionsNeeded`.
3. **Pivot Lock Indicator:**
   - If `path.pivotBlocked == false`: Display an **unlocked warning badge** next to the Path title (the primary cue for the Vertical Slice playtest metric—warning players that a Public Expose will trigger `pivotLine`).
   - If `path.pivotBlocked == true`: Display a **shield icon** (`isPivotBlock == true` clue secured, Arbiter anchored, or Whisper cover).
4. **Synergy Tags:** If `phantom_spouse` + `instability_frame` synergy has fired, render an **`Obsessed`** warning tag on the `phantom_spouse` node.

---

## 3. Gamepad & Keyboard Navigation
- Left Stick / D-Pad / `WASD` moves focus between nodes and Paths.
- Selecting a node displays its recorded `Clues[].text` summary and `Cast.<npcId>.flipped` status in a side inspector card.
