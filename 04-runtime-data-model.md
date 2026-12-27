# Counterplot — Runtime Data Model & Dialogue Bridge

Follow GDevelop's **Structure and Array Variable** rules strictly:
* Variable names must never contain dots, commas, or spaces.
* Arrays are **0-indexed** and should hold a single data type; use **Arrays of Structures** whenever mixing strings, numbers, and booleans.
* Resolve Narrative Paths by `pathId` (for example, find the entry whose `pathId` is `"phantom_spouse"`); array position is not a path identifier.
* Iterate dynamically using **`For each child variable`**.

---

## 1. Global Variables (Project Manager → Game Settings)
| Variable | Type | Contents |
| :--- | :--- | :--- |
| `GameConfig` | Structure | `difficulty`, `startingBeats`, `activePathCount`, `venueLayoutName`, `inputMode` (`"gamepad"` or `"kbm"`) |
| `HeroStats` | Structure | `credibility` (Number), `composure` (Number), `trust` (Number) |
| `DialogueSaveBlob` | String | Serialized Yarn Spinner variable snapshot populated via `DialogueTree::SaveState` |
| `RunLog` | Array of Structures | Post-run summary entries: `{ eventType, pathId, beat, deltaCred, note }` |
| `GlobalFlags` | Structure | `runActive` (Boolean), `continueAvailable` (Boolean), `tutorialSeen` (Boolean) |

---

## 2. Scene Variables (`VenueScene`)
| Variable | Type | Contents |
| :--- | :--- | :--- |
| `MatchState` | Structure | `phase` (`"arrival"` / `"mingling"` / `"intermission"` / `"toast"`), `beatsLeft`, `currentZone`, `dialogueMode` (`"whisper"` / `"public"`), `overlayOpen` (`"none"` / `"threadweb"` / `"pause"`) |
| `Paths` | Array of Structures | Runtime state of every active Narrative Path (loaded from `data/paths_data.json`) |
| `Cast` | Structure (Map) | Keyed by `npcId` (e.g., `Cast.n4`): `{ role, displayName, zoneId, trust, flipped, questionedCount }` |
| `Clues` | Array of Structures | `{ clueId, pathId, sourceNpc, claimKey, text, isContradiction, isPivotBlock }` |
| `DirectorQueue` | Array of Strings | Queue of `pathId` values deferred when Conflict Budget caps `bait`/`detonate` in one Beat |

---

## 3. Object Variables (Per `NPCActor` Instance)
`npcId` (String), `role` (String), `zoneId` (String), `dialogueBranch` (String — Yarn node root), `flipped` (Boolean), `rumorLevel` (Number), `hasUnscriptedTell` (Boolean), `isTalking` (Boolean).

---

## 4. Loading `data/paths_data.json`

At `BootScene` or `VenueScene` startup, load the JSON string from `data/paths_data.json` into a temporary root structure using `gdjs.evtTools.network.jsonToVariableStructure(jsonStr, variable)` (or GDevelop's JSON resource loader). Copy the JSON root's `root.paths` array into the Scene variable `Paths`. Resolve entries by `pathId`, never by their array position. Use the **Array tools** extension (and optionally **Advanced structure tools** for deep copies and sorting structures by field).

Each path defines `contradictionRules` with a `claimKey`, `type` (`mismatch` or `proof`), and permitted `sources` NPC IDs. A mismatch requires different values for the same key from two listed NPCs; a proof requires one clue from a listed NPC. Each path's `penalty` stores resource losses, with optional `trigger` and `skipWhenPivotBlocked` fields for conditional effects.

---

## 5. Yarn Spinner / Dialogue Tree Mapping (`EVT_DialogueBridge`)
Load dialogue data once at scene start using `DialogueTree::LoadDialogueFromJsonFile` (or `DialogueTree::LoadDialogueFromSceneVariable`).

| GDevelop Feature / Expression | Role in Counterplot |
| :--- | :--- |
| `DialogueTree::IsDialogueRunning` | Locks player roaming movement while dialogue box is active; dims ambient crowd chatter. |
| `DialogueTree::CommandParameter(0)` / `(1)` | Parses custom Yarn commands: `<<setSpeaker>>`, `<<recordClue>>`, `<<advanceBeat>>`, `<<applyInstability>>`, `<<exposePath>>`. |
| `DialogueTree::VerticalOptionsList("> ")` | Renders player choices inside `ChoiceDialogPanel` with a controller-movable cursor. |
| `DialogueTree::CompleteClippedTextScrolling` | Pressing `A / Confirm` mid-line finishes typewriter text immediately instead of skipping dialogue. |
| `Select next option` / `Select previous option` / `Confirm selected option` | Bound to D-Pad Up/Down, Left Stick, and `A` button (plus mouse/keyboard). |
| `DialogueTree::SetNumberVariable` / `SetBooleanVariable` / `SetStringVariable` | Pushes `HeroStats.composure`, `MatchState.dialogueMode`, and `flipped` flags *into* Yarn before every conversation starts. |
| `DialogueTree::SaveState` / `DialogueTree::LoadState` | Persists all Yarn `$variables` inside Global string `DialogueSaveBlob` for mid-run save/resume. |
| `DialogueTree::CurrentBranchContainsTag` | Highlights matching Path color on the 2D spotlight / speaker banner (`path_phantomspouse`, etc.). |
