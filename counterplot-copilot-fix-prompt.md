# Counterplot: Fix Prompt for GitHub Copilot in Codespaces

Target repo: `MatthewPChapdelaine/GDevelop5_Game1` (audited at commit `bdfd94b`)

## How to use this

1. Open the repo in a Codespace and save this file as `docs/copilot-fix-prompt.md`.
2. Open Copilot Chat in **Agent** mode.
3. Send: `Read docs/copilot-fix-prompt.md. Follow the Standing Rules and do Phase 1 only.`
4. Review the diff, run the tests, commit, then ask for the next phase.

The "Design decisions" section fills gaps the specs leave open. Change any you disagree with **before** you start.

---

## Role and context

You are a senior gameplay engineer working on *Counterplot*, a social-intrigue RPG planned for GDevelop 5. The repo holds Markdown specs, four JSON files and an HTML sprint tracker. It has no GDevelop project yet. As written, the game design cannot be won. Your job is to fix the data, logic, tracker and specs, and prove the fixes with tests.

## Standing Rules

- Read every file a task touches before editing it.
- Work on a branch named `fix/audit`. One commit per phase.
- Use plain JavaScript and the built-in `node:test` runner. Add no dependencies.
- Do not hand-write a GDevelop project file. The editor creates it (Phase 6).
- Look up paths by `pathId` and cast by `npcId`, never by array index.
- When you change a rule, update its spec in the same commit.
- If a spec conflicts with this document, this document wins. Report the conflict.
- Never weaken or delete a test to make it pass.
- End each phase with: files changed, test output, and anything still unresolved.

## Design decisions

### Dialogue commands

GDevelop's Dialogue Tree splits command text on spaces. No quotes, and no spaces inside a value.

```
<<setSpeaker n2>>
<<markQuestioned n2>>
<<recordClue phantom_spouse n2 pet_name psPetBiscuit>>
<<blockPivot poisoned_credit>>
<<exposePath poisoned_credit>>
<<applyInstability 10>>
<<advanceBeat 1>>
<<endConversation>>
```

Speaker names and clue display text come from lookup tables in JSON, keyed by ID. Node titles use letters and numbers only.

### Contradictions

Each path lists `contradictionRules`, each with a `claimKey` and a `type`:

- `mismatch`: two different NPCs give different values for the same key.
- `proof`: one clue with that key is enough.

Each key counts once. Repeated clues (same path, NPC and key) are ignored.

| Path | Rules | Needed | Sources |
| --- | --- | --- | --- |
| `phantom_spouse` | `pet_name` mismatch, `honeymoon_city` mismatch | 2 | `n2`/`n6`, `n6`/`n9` |
| `poisoned_credit` | `dispatch_timestamp` proof | 1 | `n3` |
| `instability_frame` | `concern_source` mismatch, `concern_timing` mismatch | 2 | `n2`/`n3`, `n3`/`n6` |
| `borrowed_proxy` | `canary_phrase` proof | 1 | `n5` |
| `phantom_deadline` | `courier_payer` proof | 1 | `n10` |

`arbiter_log` is a pivot block (`<<blockPivot instability_frame>>`), not a contradiction.

### Director, one beat

1. Set `baitUsed = false`, `detonateUsed = false` and an empty `processed` set.
2. Take the oldest queued path. Advance it one state, set its timer, mark the budget used and add it to `processed`.
3. For each other active path that is not busted, detonated or processed, subtract 1 from its timer. If the timer is 0 or less, advance at most one state.
4. A path blocked by the budget is queued once. It is never queued twice.
5. Timers: `seed` to `corroborate` sets 3. `corroborate` to `bait` sets 2.
6. On detonation set `detonated = true` and apply that path's `penalty` exactly once.
7. `advanceBeat N` runs this N times. Clamp `beatsLeft` at 0.

Keep the existing synergies, including the double drain on `poisoned_credit` while the Hero is in `Corridor`.

### Penalties (store in `paths_data.json`)

| Path | Penalty |
| --- | --- |
| `phantom_spouse` | credibility 25, composure 15 |
| `poisoned_credit` | credibility 30 |
| `borrowed_proxy` | trust 35 |
| `instability_frame` | composure 20, at the Toast only, skipped if `pivotBlocked` |
| `phantom_deadline` | 3 beats if the Hero leaves for the corridor |

Clamp all Hero stats to 0–100.

### Expose

- **Clean Bust:** enough contradictions, and either `pivotBlocked` or (whisper mode with an Arbiter in the villain's zone).
- **Triggered Pivot:** enough contradictions otherwise.
- **Unbacked:** not enough contradictions.

Keep the stat changes in `14-two-key-reveal-and-concession.md`.

### Ending, checked in this order

1. Credibility or composure is 0: instant loss.
2. When `beatsLeft <= 0`, detonate every remaining unblocked or unbusted path once. Only `instability_frame` is spared by a pivot block alone.
3. 3 or more detonated: Collapse.
4. `phantom_spouse` busted, or fewer than 2 detonated: Clean Victory.
5. Otherwise: Partial Survival.

---

## Phase 1: Data and validator

- Move `paths_data.json`, the roster, dialogue and tokens into `data/`. Update references.
- Add `contradictionRules` and `penalty` to each path. Remove `arbiter_log` from `unscriptedGaps`.
- Add `n5` and `n9` (Accomplices) and `n8` and `n10` (Decoys) to the cast, with zones.
- Update the cast counts in the specs (12 becomes 16).
- Write `tools/validate.js`. It fails on: unknown NPC or path IDs, missing dialogue roots, dangling links, bad node titles, quoted or wrong-arity commands, and any path whose contradictions cannot be reached from the dialogue.

**Done when:** the validator runs and reports only the dialogue errors that Phase 2 will fix.

## Phase 2: Dialogue

- Write all nine missing root nodes: `VillainV1Root`, `VillainV2Root`, `VillainV3Root`, `DecoyN4Root`, `PhantomSpouseAccA2`, `PoisonedCreditAccA2`, `AllyA1Root`, `AllyA2Root`, `ArbiterJ2Root`.
- Write roots for `n5`, `n8`, `n9`, `n10`.
- Each villain node offers an `exposePath` choice for each of that villain's active paths.
- `ArbiterJ2Root` can block the `poisoned_credit` pivot. `DecoyN4Root` can flip `n4` in whisper mode.
- Convert every command to the new syntax.
- Guard every clue-giving branch with a per-NPC `Questioned` variable set from `questionedCount`, and call `markQuestioned`. This includes the clerk (`n3`).
- A witness with two facts needs a separate guard for each question.

**Done when:** `node tools/validate.js` exits 0.

## Phase 3: Logic core and tests

Create `src/core.js`, pure functions with no DOM, usable by both Node and a browser `<script>` tag. It covers beats, the queue, clues, pivot blocks, expose, penalties, synergies and endings.

Tests in `test/` must show:

- A queued path never advances twice in one beat.
- No penalty is applied twice, including at the Toast.
- Asking the same question again adds no clue.
- A multi-beat cost cannot skip the Toast.
- Loss beats victory when both conditions hold.
- Every active path can be busted.
- A scripted run busts `phantom_spouse` and `poisoned_credit` and ends in Clean Victory.
- A run where the player does nothing ends in loss.

**Done when:** `node --test` passes.

## Phase 4: HTML tracker

- Make the simulator call `src/core.js` in place of its own rules, and load data that matches `data/`. It must still open from disk, so generate `src/data.js` with a small script instead of using `fetch`.
- Replace `window.notebookAppApi` downloads with a `Blob` and a temporary link.
- Replace its state save and load with `localStorage`, wrapped in `try/catch`.
- Show the win or loss result.

**Done when:** both exports download a file, ticked tasks survive a reload, and the simulator agrees with the tests.

## Phase 5: Specs and tokens

- Events read `root.paths` into `Paths`. Remove every `Paths[0]` and `Paths[3]`.
- `Esc` closes an open overlay; with none open, it pauses.
- Convert token colors to DTCG 2025.10 color objects: `colorSpace: "srgb"`, `components` (0–1) and `hex`. Keep aliases as they are.
- Make the numbered specs the source of truth. Move the long design document to `docs/archive/` with a note saying so.
- Rewrite `README.md`: pitch, status, folder map, how to validate and test.

**Done when:** a search finds no old command syntax or index-based path access outside `docs/archive/`.

## Phase 6: GDevelop build guide

Write `docs/gdevelop-build.md`, a click-by-click checklist for a person using the GDevelop editor. Build the smallest winnable slice:

- One scene, one player, `v2`, `n3` and `j2`.
- The `poisoned_credit` path only.
- One clue, one pivot block, one Expose choice and an end screen.

Say how `src/core.js` is brought into a GDevelop JavaScript event. Verify this against current GDevelop documentation and mark anything you cannot verify.

**Done when:** the checklist covers setup, variables, events and a playtest. The person then saves the project into `game/` and commits it.

---

## Final check

Run `node tools/validate.js && node --test`. Then list each decision above with the test or file that satisfies it, and state plainly what has not been tested inside GDevelop.
