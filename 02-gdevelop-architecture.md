# Counterplot — GDevelop 5.7 Project Architecture

**Target Engine:** GDevelop 5.7 (Real-Time 2D Editor, WebGL hardware-accelerated, 14x faster 2D lighting)  
**Target Platforms:** Desktop (Linux AppImage, Windows, macOS) & Web (HTML5 / `gd.games` / itch.io); optional Steamworks integration  
**Primary Input:** Gamepad-first (`Gamepads` extension) with seamless Keyboard/Mouse parity

---

## 1. Core Gameplay Loop, Phases & Resource Model
Each evening progresses through 4 timed **Phases**: **Arrival → Mingling → Intermission → The Toast (Climax)**. Phases advance through turn-based **Beats** (moving between zones, eavesdropping, delegating an Ally, or finishing a deep dialogue check ticks the Beat clock).

**Loop:** Observe Room Heat → Cross-Check Witnesses or Delegate Ally → Spot Contradiction & Block Pivot → Execute Counter (Expose, Flip, Deflect, or Strategic Concession) → Director AI Advances Unchecked Paths

| Hero Resource | GDevelop Variable Path | Start | Drain / Failure Trigger | Low-State Penalty |
| :--- | :--- | :--- | :--- | :--- |
| **Credibility** (Room Standing) | Global `HeroStats.credibility` | `100` | Public blunders, unbacked accusations, or unchecked Villain Consensus. | At `0`: security/hosts expel Hero (**Instant Loss**). |
| **Composure** (Nerve) | Global `HeroStats.composure` | `100` | Being gaslit, ambushed by Accomplices, or hitting a Pivot Script. | Below `30`: locks out subtle Yarn options, forcing blunt replies that feed *Instability Frame*. At `0`: public meltdown (**Instant Loss**). |
| **Trust** (Ally Bonds) | Global `HeroStats.trust` | `70` | Ignoring an Ally under attack or dragging them into a failed public gamble. | Below `25`: Allies refuse to vouch during public exposes or exit the venue. |
| **Time** (Beats Left) | Scene `MatchState.beatsLeft` | `20` | Chasing Phantom Deadlines, leaving the main floor, repeating failed checks. | At `0`: all remaining uncountered Paths auto-detonate simultaneously. |

---

## 2. Scene Roster
| Scene Name | Purpose | Key Assets & External Layouts |
| :--- | :--- | :--- |
| `BootScene` | Loads JSON path definitions, verifies gamepad presence, restores saved states if continuing. | Hidden loader logic; initializes Global Variables & Dialogue Tree seed data. |
| `TitleScene` | Controller-navigable menu (New Evening, Continue Run, Case Difficulty, Controls). | Theme backdrop, animated 2D lights, `MenuPanel` custom object. |
| `VenueScene` | Core playable arena containing all zones, NPCs, Director AI, Yarn dialogue, and Thread Web. | Dynamically spawns room layout via `External Layout` (e.g., `Layout_GalaHall`). |
| `ToastClimaxScene` | Final Phase 4 arbitration sequence, evaluating surviving Paths and Arbiters. | Dramatic lighting preset, spotlight tween, final Yarn climax node. |
| `SummaryScene` | Post-run debrief: clean busts, triggered pivots, missed clues, replay with new seed. | Summary table built dynamically from `RunLog` array. |

---

## 3. Layer Stack (`VenueScene`)
| Layer (Bottom → Top) | Contents | Notes |
| :--- | :--- | :--- |
| `FloorAndWalls` | Tilemap/Sprite venue floor, zone boundary decals, collision walls. | Build maps in LDtk or Tiled via GDevelop Tilemap support for fast reskins. |
| `ActorsAndProps` | Player avatar, `NPCActor` instances, tables, doors, pillars. | Y-sorted each frame for crisp top-down depth. |
| `Lighting2D` | Dynamic 2D lights around chandeliers, Balcony moonlight, active dialogue spotlight. | Leverages GDevelop 5.7's 2D lighting speedup. |
| `DiegeticSignals` | Rumor drift rings, NPC glance cones, watch-check icons, zone heat halos. | Driven directly by each Path's state (`seed`/`corroborate`/`bait`/`detonate`). |
| `HUDLayer` | Credibility/Composure/Trust bars, Beat clock, Phase banner, Whisper/Public toggle badge. | Fixed camera; responsive across aspect ratios. |
| `DialogueOverlay` | `ChoiceDialogPanel` custom object (speaker portrait, Rich/Bitmap Text, choice cursor). | Uses built-in **Interface element** behavior to swallow input below it. |
| `ThreadWebOverlay` | Toggleable node-and-edge conspiracy map connecting NPCs, Claims, Contradictions, and Pivot warnings. | Toggled with `LB`/`RB` (or `Tab`); pauses NPC roaming while active. |
| `PauseModal` | Resume, Controls Reference, Save Run State, Quit to Title. | Uses **Interface element** behavior. |

---

## 4. External Layouts & External Events
Decouple venue art/props from game logic using **External Layouts**, and keep scene event sheets modular with **External Events** (included via Link events):

* **External Layouts:** `Layout_GalaHall` (Vertical Slice), `Layout_RoyalCourt` (science-fantasy reskin), `Layout_CorporateSummit` (modern reskin), and `Layout_SharedHUD`.
* **External Layout Picking Gotcha:** When loading objects via `Create objects from an external layout`, newly created instances **cannot be targeted inside the exact same event**. Always place initial variable assignments, role linking, and spawn animations inside a **sub-event** directly beneath the creation event.
* **6 External Event Sheets:**
  1. `EVT_SetupAndReset` — Parses JSON definitions, assigns randomized Decoy/Accomplice slots, binds NPC instances to `Cast` entries.
  2. `EVT_InputAndGamepad` — Controller stick/D-pad mapping, context switching, Whisper vs. Public toggle, quick-wheel actions.
  3. `EVT_DialogueBridge` — Embedded Yarn Spinner lifecycle, custom `<<command>>` router, dialogue-to-variable synchronization.
  4. `EVT_DirectorAI` — 4-state Narrative Path machine, Conflict Budget queue, Beat ticks, Synergy triggers.
  5. `EVT_ThreadWebUI` — Renders discovered Claims, dashed Contradiction links, and Pivot lock icons when overlay opens.
  6. `EVT_AudioAndLights` — Ambient chatter swell, string tension stems as Paths approach `bait`, 2D spotlight transitions, controller vibration pulses.

---

## 5. Custom Objects (Prefabs), Groups & Input Isolation
Remember that 2D and 3D child objects cannot be mixed inside a single Custom Object:

* **`NPCActor` (Custom Object):** Body sprite, floor shadow, colored rumor ring, status alert badge (`?`, `!`, clock), speech indicator. **Variants:** `Villain`, `Decoy`, `Accomplice`, `Ally`, `Arbiter`, `Neutral`. **Custom actions/conditions:** `SetRumorState(stateName)`, `PulseAlert(color)`, `MarkFlipped(bool)`.
* **`ChoiceDialogPanel` (Custom Object):** Frame panel, portrait sprite, speaker nameplate, Rich/Bitmap Text line box, option list cursor. Attach the **Interface element** behavior to the panel root so input never leaks into roaming movement underneath.
* **`ResourceMeter` (Custom Object):** Variants `Credibility`, `Composure`, `Trust` animated with built-in **Tween** behavior.
* **Object Groups:** `AllNPCs` (unified proximity/interaction checks), `ZoneTriggers` (`MainFloor`, `Balcony`, `Bar`, `Corridor`), `OcclusionWalls` (navigation obstacles and line-of-sight).

---

## 6. Gamepad-First Controls & Parity Mapping (`EVT_InputAndGamepad`)
Attach the **Gamepads (controllers)** extension's `2D Mapper` behavior alongside built-in **Top-down movement** on the Player avatar. Use `Gamepad type` detection to swap button glyphs dynamically (Xbox, PlayStation, keyboard).

| Action | Gamepad Input | Keyboard / Mouse | Context Behavior |
| :--- | :--- | :--- | :--- |
| Move / Navigate Choices | Left Stick / D-Pad | `WASD` / Arrow Keys | Roaming: moves avatar. Dialogue: cycles Yarn options. Thread Web: moves node focus. |
| Interact / Confirm / Fast-Forward | `A` / Cross | `E` / `Enter` / Left Click | Starts NPC talk, finishes text scroll (`CompleteClippedTextScrolling`), confirms option. |
| Cancel / Back / Close Overlay | `B` / Circle | `Esc` / Right Click | `Esc` closes the topmost open overlay; with none open, it opens `PauseModal`. Does not consume a Beat. |
| Toggle Whisper vs. Public Mode | `X` / Square | `Q` | Switches `MatchState.dialogueMode` (`whisper` amber badge vs. `public` crimson badge). |
| Quick-Action (Delegate / Expose) | `Y` / Triangle | `F` | Opens quick radial wheel near Ally or Villain (costs Trust or triggers Two-Key check). |
| Open Thread Web Overlay | `LB` / `RB` (Bumpers) | `Tab` | Toggles node map showing Clues, red Contradiction links, and Pivot lock icons. |
| Pause / Save State | `Start` / Options | `P` | Opens `PauseModal` with Save/Load checkpoint and Controls legend. |

---

## 7. Yarn Spinner Naming & Export Checklist
* **Yarn Node Naming Rule:** Node titles may contain **only letters `a-Z` and numbers `0-9`** — no spaces, dashes, or underscores (e.g., `PhantomSpouseAccA1`, never `phantom_spouse-acc_a1`). Never link to an empty or nonexistent node title.
* **Extensions:** Dialogue Tree (Yarn Spinner), Gamepads (controllers), Array tools, Advanced structure tools (optional), Top-down movement / Pathfinding, Tween, 2D Lighting & Shaders, Save States & Debugger/Profiler.
* **Export:** Configure reverse-DNS package name (e.g., `com.yourstudio.counterplot`) in Project Properties; export Desktop (Linux AppImage, Windows, macOS) and Web/HTML5 (`index.html` local folder or `gd.games`).
