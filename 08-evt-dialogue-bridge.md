# 08 — `EVT_DialogueBridge` Event Sheet Specification

**Scene:** `VenueScene`, `ToastClimaxScene`  
**Purpose:** Connect GDevelop's embedded Yarn Spinner (**Dialogue Tree**) extension to `HeroStats`, `MatchState`, `Clues`, `Paths`, and `EVT_DirectorAI`.

---

## 1. Strict Yarn Naming & Safety Rules
- **Node Titles:** Must contain **only `a-Z` and `0-9`** — never spaces, dashes, or underscores (e.g., `PhantomSpouseAccA1`, never `phantom_spouse-acc_a1`).
- **No Dangling Links:** Every `[[Choice|TargetNode]]` must point to an existing node title (or `EndNode`) to prevent Dialogue Tree extension crashes.

---

## 2. Pre-Conversation Sync (GDevelop → Yarn)
Before calling `DialogueTree::StartDialogue(NPCActor.dialogueBranch)`:
1. `DialogueTree::SetNumberVariable("composure", HeroStats.composure)`
2. `DialogueTree::SetStringVariable("dialogueMode", MatchState.dialogueMode)`
3. `DialogueTree::SetBooleanVariable("n2Questioned", Cast.n2.questionedCount > 0)` (and equivalent per-NPC flags).
4. Set `NPCActor.isTalking = true`, dim ambient crowd audio, and focus `Lighting2D` spotlight.

At the start of a new run, initialize each question-specific Yarn flag to `false`; restore those flags from `DialogueSaveBlob` when continuing. Each fact has its own guard so a witness with multiple facts can be questioned once about each fact.

---

## 3. Custom Command Router (Yarn → GDevelop)
Poll `DialogueTree::IsCommandCalled` inside `EVT_DialogueBridge` using `DialogueTree::CommandParameter(0)`, `(1)`, `(2)`, `(3)`:

| Yarn Command | Parameters | GDevelop Runtime Effect |
| :--- | :--- | :--- |
| `<<setSpeaker>>` | `(npcId)` | Looks up the display name and role in `data/11-cast-and-zones-roster.json`, then updates the portrait, nameplate, and role color. |
| `<<markQuestioned>>` | `(npcId)` | Increments that NPC's `questionedCount` and updates its Yarn `Questioned` flag for the current conversation. |
| `<<recordClue>>` | `(pathId, sourceNpc, claimKey, clueTextId)` | Resolves display text from `data/14-dialogue-lookups.json` and appends `{ clueId, pathId, sourceNpc, claimKey, text, isContradiction, isPivotBlock }` to `Clues`. |
| `<<blockPivot>>` | `(pathId)` | Blocks the path's pivot; when its decoy is the speaker, also marks that decoy as flipped. |
| `<<advanceBeat>>` | `(count)` | Decrements `MatchState.beatsLeft` by `count` and triggers `EVT_DirectorAI` Beat tick. |
| `<<applyInstability>>` | `(amount)` | Subtracts `amount` from `HeroStats.composure` (doubled `x2` if `phantom_spouse` + `instability_frame` synergy triggers) and logs to `RunLog`. |
| `<<exposePath>>` | `(pathId)` | Invokes the Two-Key Reveal check (`Clean Bust` vs. `Triggered Pivot` vs. `Unbacked Accusation`) against `Paths`. |
| `<<endConversation>>` | `—` | Clears `NPCActor.isTalking`, restores ambient audio/lights, and calls `DialogueTree::SaveState` into `DialogueSaveBlob`. |

---

## 4. Branch Tag Styling
Use `DialogueTree::CurrentBranchContainsTag` (e.g., `path_phantomspouse`, `path_poisonedcredit`) to automatically tint the `ChoiceDialogPanel` accent border and `Lighting2D` spotlight to match the active Path's token.
