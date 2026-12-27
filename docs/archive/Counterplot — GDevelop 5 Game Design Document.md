> Archived for historical reference. The numbered specifications at the repository root supersede this document and are the source of truth.

# **Counterplot — GDevelop 5 Game Design Document**

**Subtitle:** Social-Tactical Narrative RPG — Asymmetric Intrigue Engine Blueprint

**Status:** Vertical Slice / Production Spec (Engine Redesign)  
**Target Engine:** [GDevelop 5.7](https://gdevelop.io/blog/gdevelop-2027-5-7-update) (Real-Time 2D Editor, WebGL hardware-accelerated)  
**Perspective:** Top-down or isometric 2D single-venue arena (scalable to GDevelop 3D hub later via shared 2D/3D editor)  
**Target Session Length:** 20–30 minutes per run (high replayability via randomized Villain pairings, Decoys, and Accomplice layouts)  
**Target Platforms:** Desktop (Linux AppImage, Windows, macOS) & Web (HTML5 / gd.games / itch.io); optional Steamworks integration  
Primary Input: Gamepad-first ([Gamepads extension](https://wiki.gdevelop.io/gdevelop5/extensions/gamepads/) for Xbox, PlayStation, Steam, and generic controllers) with seamless Keyboard/Mouse parity  
**Setting:** Modular — reskin via External Layouts & Sprite/Variant swaps (grounded gala thriller, superhero banquet, noble science-fantasy court, or corporate summit)

# **1\. High Concept & Design Pillars**

In *Counterplot*, physical combat is replaced by an **active information war**. The Player (Hero) works a single high-stakes social venue while 3 to 5 Villains run overlapping, scripted **Narrative Paths** at the same time inside the same room. Nobody attacks your health bar. They weaponize Accomplices, fabricated Consensus, timed bait, and etiquette itself to isolate you, drain your standing, and turn neutral guests into a hostile jury before the closing Toast.

* **Honor as a Hazard:** Strict politeness lets lies harden into Consensus. Blunt confrontation makes you look unhinged. Survival comes from choosing which perception cost to eat and when.  
* **Plate-Spinning Under Clock Pressure:** You cannot chase every rumor at once. Pinning down one Villain's Decoy leaves another Villain free to lock in a rival story across the room.  
* **NPCs as Unreliable Infrastructure:** Every guest fills one tactical role: **Accomplices** (scripted backups), **Decoys** (paid or leveraged), **Allies** (delegable field agents), and **Neutrals/Arbiters** (the jury that decides what counts as truth).  
* **Pivot-Proof Reveals:** Exposing a lie is only half the fight. Strike a Villain before cutting off their fallback excuse and their **Pivot Script** flips the room against you anyway.  
* **Data-Driven & Controller-Native:** The entire game runs on lightweight Structures, Arrays, embedded Yarn Spinner scripts, and GDevelop 5.7 Custom Objects—zero heavy physics, instant iteration in the real-time 2D editor, and native gamepad feel from day one.

# **2\. Core Gameplay Loop, Phases & Resource Model**

Each evening progresses through 4 timed **Phases**: **Arrival → Mingling → Intermission → The Toast (Climax)**. Phases advance through turn-based **Beats** (moving between zones, eavesdropping, delegating an Ally, or finishing a deep dialogue check ticks the Beat clock).

**Loop:** Observe Room Heat → Cross-Check Witnesses or Delegate Ally → Spot Contradiction & Block Pivot → Execute Counter (Expose, Flip, Deflect, or Strategic Concession) → Director AI Advances Unchecked Paths

| Hero Resource | GDevelop Variable Path | Function | Drain / Failure Trigger | Low-State Penalty |
| :---- | :---- | :---- | :---- | :---- |
| **Credibility** (Room Standing) | Global `HeroStats.credibility` (start: 100\) | Determines whether Neutral Arbiters and hosts side with you on public reveals. | Public blunders, unbacked accusations, or unchecked Villain Consensus. | At `0`: security/hosts politely expel you (Instant Loss). |
| **Composure** (Nerve) | Global `HeroStats.composure` (start: 100\) | Unlocks calm, surgical dialogue lines and keeps your tone unreadable. | Being gaslit, ambushed by Accomplices, or hitting a Pivot Script. | Below `30`: locks out subtle Yarn options, forcing blunt replies that feed *Instability Frame*. At `0`: public meltdown (Loss). |
| **Trust** (Ally Bonds) | Global `HeroStats.trust` (start: 70\) | Funds Ally delegations (side-room checks, courier verification, witness anchoring). | Ignoring an Ally under attack or dragging them into a failed public gamble. | Below `25`: Allies refuse to vouch during public exposes or exit the venue. |
| **Time** (Beats Left) | Scene `MatchState.beatsLeft` (start: 20\) | Hard countdown forcing triage before The Toast. | Chasing Phantom Deadlines, leaving the main floor, repeating failed checks. | At `0`: all remaining uncountered Paths auto-detonate simultaneously. |

# **3\. GDevelop 5.7 Project Architecture**

GDevelop 5.7 introduces the **real-time 2D editor** (rendering your scene via the actual game engine during layout), **2D lighting up to 14x faster**, faster collision checks, and a unified 2D/3D editor. Organize *Counterplot* so logic lives in reusable modules rather than duplicated scene event sheets.

## **3.1 Scene Roster**

| Scene Name | Purpose | Key Assets & Loaded External Layouts |
| :---- | :---- | :---- |
| `BootScene` | Loads JSON path definitions, verifies gamepad presence, restores saved states if continuing. | Hidden loader logic; initializes Global Variables & Dialogue Tree seed data. |
| `TitleScene` | Clean controller-navigable menu (New Evening, Continue Run, Case Difficulty, Controls). | Theme backdrop, animated 2D lights, `MenuPanel` custom object. |
| `VenueScene` | Core playable arena containing all zones, NPCs, Director AI, Yarn dialogue, and Thread Web. | Dynamically spawns room layout via `External Layout` (e.g., `Layout_GalaHall`). |
| `ToastClimaxScene` | Final Phase 4 arbitration sequence, evaluating surviving Paths and Arbiters. | Dramatic lighting preset, spotlight tween, final Yarn climax node. |
| `SummaryScene` | Post-run debrief: clean busts, triggered pivots, missed clues, replay with new seed. | Summary table built dynamically from `GameState.runLog` array. |

## **3.2 Layer Stack (`VenueScene`)**

| Layer (Bottom → Top) | Contents | Notes |
| :---- | :---- | :---- |
| `FloorAndWalls` | Tilemap/Sprite venue floor, zone boundary decals, collision walls. | Build maps in LDtk or Tiled via GDevelop Tilemap support for fast reskins. |
| `ActorsAndProps` | Player avatar, `NPCActor` instances, tables, doors, pillars. | Y-sorted each frame for crisp top-down depth. |
| `Lighting2D` | Dynamic 2D lights around chandeliers, Balcony moonlight, and spotlight focus on active dialogue. | Benefits directly from GDevelop 5.7's 2D lighting speedup. |
| `DiegeticSignals` | Rumor drift rings, NPC glance cones, watch-check icons, zone heat halos. | Driven directly by each Path's state (`seed`/`corroborate`/`bait`/`detonate`). |
| `HUDLayer` | Credibility/Composure/Trust bars, Beat clock, Phase banner, Whisper/Public toggle badge. | Fixed camera; responds cleanly across aspect ratios. |
| `DialogueOverlay` | `ChoiceDialogPanel` custom object (speaker portrait, Rich/Bitmap Text, choice cursor). | Uses built-in **Interface element** behavior to swallow input below it. |
| `ThreadWebOverlay` | Toggleable node-and-edge conspiracy map connecting NPCs, Claims, Contradictions, and Pivot warnings. | Toggled with `LB`/`RB` (or `Tab`); pauses NPC roaming while active. |
| `PauseModal` | Resume, Controls Reference, Save Run State, Quit to Title. | Uses **Interface element** behavior. |

## **3.3 External Layouts & External Events**

Use [External Layouts](https://wiki.gdevelop.io/gdevelop5/interface/scene-editor/external-layouts/) to decouple venue art and props from game logic, and [External Events](https://wiki.gdevelop.io/gdevelop5/interface/events-editor/external-events/) (included via Link events) to keep the main event sheet modular:

* **External Layouts:** `Layout_GalaHall` (Vertical Slice: Main Floor, Balcony, Refreshments Bar, Side Corridor), `Layout_RoyalCourt` (science-fantasy reskin), `Layout_CorporateSummit` (modern reskin), and `Layout_SharedHUD`.  
* **External Layout Picking Gotcha:** When loading objects via `Create objects from an external layout`, newly created instances **cannot be targeted inside the exact same event**. Always place initial variable assignments, role linking, and spawn animations inside a **sub-event** directly beneath the creation event.  
* **External Event Sheets:**  
  1. `EVT_SetupAndReset` — Parses JSON definitions, assigns randomized Decoy/Accomplice slots, binds NPC instances to `Cast` entries.  
  2. `EVT_InputAndGamepad` — Controller stick/D-pad mapping, context switching, Whisper vs. Public toggle, quick-wheel actions.  
  3. `EVT_DialogueBridge` — Embedded Yarn Spinner lifecycle, custom `<<command>>` router, dialogue-to-variable synchronization.  
  4. `EVT_DirectorAI` — 4-state Narrative Path machine, Conflict Budget queue, Beat ticks, Synergy triggers.  
  5. `EVT_ThreadWebUI` — Renders discovered Claims, dashed Contradiction links, and Pivot lock icons when overlay opens.  
  6. `EVT_AudioAndLights` — Ambient chatter swell, string tension stems as Paths approach `bait`, 2D spotlight transitions, controller vibration pulses.

## **3.4 Custom Objects (Prefabs) & Variants**

Leverage GDevelop's [Custom Objects ("prefabs")](https://wiki.gdevelop.io/gdevelop5/objects/custom-objects-prefab-template/) with **Variants** and `doStepPostEvents` logic to avoid cluttering scene events (remember: 2D and 3D child objects cannot be mixed inside a single custom object):

* **`NPCActor` (Custom Object):**  
  * Child objects: Body sprite, floor shadow, colored rumor ring, status alert badge (`?`, `!`, clock), speech indicator.  
  * Variants: `Villain`, `Decoy`, `Accomplice`, `Ally`, `Arbiter`, `Neutral` (same child roster, distinct silhouettes/tints/portraits).  
  * Exposed custom actions/conditions: `SetRumorState(stateName)`, `PulseAlert(color)`, `MarkFlipped(bool)`.  
* **`ChoiceDialogPanel` (Custom Object):**  
  * Child objects: Frame panel, portrait sprite, speaker nameplate, Rich/Bitmap Text line box, option list cursor.  
  * Attach the **Interface element** behavior to the panel root/background so clicks, touches, keyboard, and gamepad input only hit the topmost open overlay and never leak into roaming movement underneath.  
* **`ResourceMeter` (Custom Object):**  
  * Reusable meter with Variants: `Credibility`, `Composure`, `Trust`. Smoothly animates value changes via built-in Tween behavior.

**Object Groups:** `AllNPCs` (for unified proximity/interaction checks), `ZoneTriggers` (`MainFloor`, `Balcony`, `Bar`, `Corridor`), `OcclusionWalls` (navigation obstacles and line-of-sight).

# **4\. Data Schema & GDevelop Variable Architecture**

Follow GDevelop's [Structure and Array Variable](https://wiki.gdevelop.io/gdevelop5/all-features/variables/structures-and-arrays/) rules strictly:

* Variable names must never contain dots, commas, or spaces.  
* Arrays are **0-indexed** and should hold a single data type; use **Arrays of Structures** whenever mixing strings, numbers, and booleans.  
* Access children using dot or bracket syntax (e.g., `Paths[0].state` or `Paths[CurrentPathIndex]["contradictionsFound"]`).  
* Iterate dynamically using **`For each child variable`**.

## **4.1 Global Variables (Project Manager → Game Settings)**

| Variable | Type | Contents |
| :---- | :---- | :---- |
| `GameConfig` | Structure | `difficulty`, `startingBeats`, `activePathCount`, `venueLayoutName`, `inputMode` (`"gamepad"` or `"kbm"`) |
| `HeroStats` | Structure | `credibility` (Number), `composure` (Number), `trust` (Number) |
| `DialogueSaveBlob` | String | Serialized Yarn Spinner variable snapshot populated via `Save state` action (`DialogueTree::SaveState`) |
| `RunLog` | Array of Structures | Post-run summary entries: `{ eventType, pathId, beat, deltaCred, note }` |
| `GlobalFlags` | Structure | `runActive` (Boolean), `continueAvailable` (Boolean), `tutorialSeen` (Boolean) |

## **4.2 Scene Variables (`VenueScene`)**

| Variable | Type | Contents |
| :---- | :---- | :---- |
| `MatchState` | Structure | `phase` (`"arrival"`/`"mingling"`/`"intermission"`/`"toast"`), `beatsLeft`, `currentZone`, `dialogueMode` (`"whisper"`/`"public"`), `overlayOpen` (`"none"`/`"threadweb"`/`"pause"`) |
| `Paths` | Array of Structures | Runtime state of every active Narrative Path (loaded from `data/paths_data.json` below) |
| `Cast` | Structure (Map) | Keyed by `npcId` (e.g., `Cast.n4`): `{ role, displayName, zoneId, trust, flipped, questionedCount }` |
| `Clues` | Array of Structures | `{ clueId, pathId, sourceNpc, claimKey, text, isContradiction, isPivotBlock }` |
| `DirectorQueue` | Array of Strings | Queue of `pathId` values deferred when Conflict Budget caps `bait`/`detonate` in one Beat |

## **4.3 Object Variables (Per `NPCActor` Instance)**

`npcId` (String), `role` (String), `zoneId` (String), `dialogueBranch` (String — Yarn node root), `flipped` (Boolean), `rumorLevel` (Number), hasUnscriptedTell (Boolean), isTalking (Boolean).

## **4.4 JSON Resource Schema (`data/paths_data.json`)**

Store all modular Narrative Paths in an external JSON file rather than hardcoding event conditions. At `BootScene` or `VenueScene` startup, load the JSON string into Scene variable `Paths` using a tiny JavaScript event calling [`gdjs.evtTools.network.jsonToVariableStructure(jsonStr, variable)`](https://docs.gdevelop.io/GDJS%20Runtime%20Documentation/functions/gdjs.evtTools.network.jsonToVariableStructure.html) (or GDevelop's JSON resource loader). Use the [Array tools](https://wiki.gdevelop.io/gdevelop5/extensions/array-tools/) extension to shuffle, splice, pick random indices, or verify membership, and optionally the experimental [Advanced structure tools](https://wiki.gdevelop.io/gdevelop5/extensions/advanced-structure-tools/) extension for deep copies and sorting structures by field.

```
{
  "paths": [
    {
      "pathId": "phantom_spouse",
      "title": "The Phantom Spouse",
      "active": true,
      "state": "seed",
      "beatTimer": 3,
      "villainId": "v1",
      "decoyId": "n4",
      "accomplices": ["n2", "n6", "n9"],
      "scriptedFacts": ["met_in_autumn", "ring_from_capital"],
      "unscriptedGaps": ["pet_name", "honeymoon_city", "who_toasted"],
      "contradictionsFound": 0,
      "contradictionsNeeded": 2,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "It is a protective cover story for a sensitive matter, and frankly it is alarming how hard you dug into our private life."
    },
    {
      "pathId": "poisoned_credit",
      "title": "The Poisoned Credit",
      "active": true,
      "state": "seed",
      "beatTimer": 4,
      "villainId": "v2",
      "decoyId": "",
      "accomplices": ["n3", "n7"],
      "scriptedFacts": ["joint_save_claim"],
      "unscriptedGaps": ["dispatch_timestamp", "backup_witness"],
      "contradictionsFound": 0,
      "contradictionsNeeded": 1,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "I never meant to undercut their achievement. I only worried how stretched thin they looked lately."
    },
    {
      "pathId": "borrowed_proxy",
      "title": "The Borrowed Proxy",
      "active": false,
      "state": "seed",
      "beatTimer": 3,
      "villainId": "v3",
      "decoyId": "n8",
      "accomplices": ["n5"],
      "scriptedFacts": ["private_side_deal_rumor"],
      "unscriptedGaps": ["canary_phrase"],
      "contradictionsFound": 0,
      "contradictionsNeeded": 1,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "I only passed that along so neither of you would get blindsided."
    },
    {
      "pathId": "instability_frame",
      "title": "The Instability Frame",
      "active": true,
      "state": "corroborate",
      "beatTimer": 99,
      "villainId": "v1",
      "decoyId": "",
      "accomplices": ["n2", "n3", "n6"],
      "scriptedFacts": ["rehearsed_concern"],
      "unscriptedGaps": ["arbiter_log"],
      "contradictionsFound": 0,
      "contradictionsNeeded": 2,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "Just gallows humor between worried colleagues."
    },
    {
      "pathId": "phantom_deadline",
      "title": "The Phantom Deadline",
      "active": false,
      "state": "seed",
      "beatTimer": 2,
      "villainId": "v2",
      "decoyId": "n10",
      "accomplices": [],
      "scriptedFacts": ["urgent_corridor_crisis"],
      "unscriptedGaps": ["courier_payer"],
      "contradictionsFound": 0,
      "contradictionsNeeded": 1,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "A harmless false alarm. Better safe than sorry."
    }
  ]
}
```

# **5\. Simultaneous Narrative Paths & Cross-Path Synergies**

## **5.1 Path Gameplay Matrix**

| Path ID | Setup & Room Read | Crack (Key 1: Proof) | Pivot Block (Key 2: Cover) | Detonation Penalty |
| :---- | :---- | :---- | :---- | :---- |
| **`phantom_spouse`** *(Social Proof & Honor Trap)* | Villain stages fake marriage with a Decoy Partner; 3 Accomplices stationed across zones corroborate it. | Ask 2 separate Accomplices unscripted gaps (`pet_name`, `honeymoon_city`, `who_toasted`) to hit `contradictionsFound >= 2`, OR flip Decoy `n4` privately. | Secure a Neutral Arbiter before exposing, confront Villain in **Whisper (Private)** mode, or obtain Decoy's written payout note (`pivotBlocked = true`). | Credibility `-25`, Composure `-15`; Villain claims exclusive VIP access. |
| **`poisoned_credit`** *(Revisionist History)* | Villain circulates a subtly warped version of a past Hero win to VIP Arbiters. | Intercept target Arbiter prior to Consensus with `dispatch_timestamp` mismatch or anchor witness testimony. | Present physical/timestamp record publicly *while* Arbiter holds neutral log, blocking the "worried about you" deflection. | Credibility `-30` (hardest hit to standing with Arbiters). |
| **`borrowed_proxy`** *(Loyalty Wedge)* | Operative feeds cropped half-truths privately between Hero and Ally. | Drop a harmless **canary phrase** in private dialogue and trace who repeats it, OR pull both parties into the same zone for in-person convergence. | Reveal the cropped transcript privately to Ally before accusing operative in public. | Trust `-35` (Ally exits or refuses to vouch during Toast). |
| **`instability_frame`** *(Coordinated Gaslighting)* | Always active softly in background. Whenever Hero fails a Public check or raises voice, nearby plants murmur rehearsed concern. | Keep clashes in **Whisper** mode; track two contradicting gossip lines from plants. | Anchor a Neutral Arbiter to record objective facts (`arbiter_log` sets `pivotBlocked = true`) or execute a cool **Strategic Concession** (small Credibility loss, clears heat). | Ongoing passive amplifier; hits Composure `-20` at Toast if unblocked. |
| **`phantom_deadline`** *(False Urgency Bait)* | Panicked courier lures Hero out of the main floor toward `Corridor` with a fabricated crisis. | Verify courier's claim against room timelines, or **Delegate an Ally** (costs Trust, preserves Hero presence & Beats). | Trace payment back to `v2` before calling the courier out. | Wastes `3 Beats` if Hero leaves main hall directly; lets Paths A/B advance unchecked. |

## **5.2 Cross-Path Synergy Triggers (Event Sheet Conditions)**

Check these pairings at the end of every Beat inside `EVT_DirectorAI`:

| Active Pair | Event Sheet Condition | Combined Escalation Effect |
| :---- | :---- | :---- |
| **Phantom Spouse \+ Instability Frame** | `Paths[0].active == true` AND `Paths[3].active == true` AND player triggers failed **Public** check on `phantom_spouse` | Doubles `HeroStats.composure` drain (`x2`), spawns `Obsessed` tag on Thread Web. |
| **Phantom Deadline \+ Poisoned Credit** | `MatchState.currentZone == "Corridor"` AND `Paths[1].busted == false` | Decrements `Paths[1].beatTimer` by `2` instead of `1` (advances twice while Hero is gone). |
| **Borrowed Proxy \+ Phantom Spouse** | `HeroStats.trust < 30` AND `Paths[0].state == "bait"` | Ally accidentally corroborates Villain `v1`'s claim about Hero acting erratic around Decoy `n4`. |
| **Poisoned Credit \+ Instability Frame** | Player executes `poisoned_credit` expose with `pivotBlocked == false` | Villain's humble Pivot line automatically raises `instability_frame` rumor counter by `+2`. |

# **6\. Director AI & Two-Key Reveal Resolution (`EVT_DirectorAI`)**

## **6.1 4-State Narrative Machine & Conflict Budget**

Each Beat tick, loop over `Paths` using **`For each child variable`**. Use GDevelop 5's **`Else` event logic** (introduced in 2025\) inside the transition block so a single Beat never skips a Path through multiple states by accident.

**States:** `seed` → `corroborate` → `bait` → `detonate`

**Conflict Budget Algorithm (Event Sheet Flow):**

1. Initialize local counters: `baitTriggeredThisBeat = 0`, `detonateTriggeredThisBeat = 0`.  
2. Decrement `path.beatTimer` by `1` (skip if `path.busted == true` or `path.detonated == true`).  
3. If `path.beatTimer <= 0`:  
   * If `path.state == "seed"`: set `"corroborate"`, reset `beatTimer = 3`, trigger accomplice whisper ring visuals.  
   * **Else** if `path.state == "corroborate"`:  
     * If `baitTriggeredThisBeat < 1`: set `"bait"`, set `baitTriggeredThisBeat = 1`, trigger controller rumble pulse \+ watch-check icon over Villain/target NPC.  
     * **Else**: push `path.pathId` onto `DirectorQueue` (visible amber queued warning icon in `DiegeticSignals`, giving the player 1 Beat of triage room).  
   * **Else** if `path.state == "bait"`:  
     * If `detonateTriggeredThisBeat < 1`: set `"detonate"`, set `detonateTriggeredThisBeat = 1`, apply Detonation Penalty to `HeroStats`, log entry in `RunLog`.  
     * **Else**: defer to `DirectorQueue`.  
4. At Beat start, drain the oldest item in `DirectorQueue` first before advancing timer-expired items.  
5. Update `MatchState.phase` from `MatchState.beatsLeft`: `20–16 = arrival`, `15–9 = mingling`, `8–3 = intermission`, `2–0 = toast`.

## **6.2 Two-Key Reveal Resolution Table**

| Condition at Expose Action | Outcome | Variable Updates & Feedback |
| :---- | :---- | :---- |
| `contradictionsFound >= contradictionsNeeded` **AND** `pivotBlocked == true` (or **Whisper** mode with Arbiter present) | **Clean Bust** | `path.busted = true`, convert Path's Accomplices to silent/neutral, `HeroStats.composure += 15`, `HeroStats.credibility += 10`, chime audio cue. |
| `contradictionsFound >= contradictionsNeeded` **AND** `pivotBlocked == false` | **Triggered Pivot** | Villain delivers `pivotLine`; lie is logged, yet Hero takes `credibility -= 10`, `composure -= 15` (feeds *Instability Frame* if active). |
| `contradictionsFound < contradictionsNeeded` | **Unbacked Accusation** | Instant fail in **Public** mode: `credibility -= 20`, `composure -= 10`, nearby plants echo concern. Smaller penalty (`composure -= 5`) in **Whisper** mode. |

## **6.3 Win / Loss Evaluation Rules**

* **Immediate Loss:** `HeroStats.credibility <= 0` (Expelled) OR `HeroStats.composure <= 0` (Public Meltdown).  
* **Toast Climax Resolution (`beatsLeft == 0`):** Count `detonatedCount` across `Paths`.  
  * **Clean Victory:** Lead Villain (`v1`) `busted == true` before or during Toast, OR `detonatedCount < 2` with `credibility > 0`.  
  * **Pyrrhic / Partial Survive:** `detonatedCount == 2` and `credibility > 0`.  
  * **Total Narrative Collapse (Loss):** `detonatedCount >= 3`.

# **7\. Yarn Spinner / Dialogue Tree Integration (`EVT_DialogueBridge`)**

GDevelop embeds the [Yarn Spinner Dialogue Tree editor](https://wiki.gdevelop.io/gdevelop5/all-features/dialogue-tree/) natively. Store dialogue data in a project JSON resource loaded once at scene start using `DialogueTree::LoadDialogueFromJsonFile` (or dynamically from a variable via `DialogueTree::LoadDialogueFromSceneVariable`).

**Strict Yarn Naming Rule:** Yarn node titles may contain **only letters `a-Z` and numbers `0-9`** — no spaces, dashes, or underscores. Never link to an empty or nonexistent node title (can crash the extension). Example: use `PhantomSpouseAccA1`, never `phantom_spouse-acc_a1`.

## **7.1 Sample Yarn Script (`CounterplotDialogue.json`)**

```
title: PhantomSpouseAccA1
tags: path_phantomspouse
---
<<setSpeaker "n2" "Accomplice — Waitlist Attendant">>
<<if $n2Questioned is true>>
    They really make a charming pair, don't they? Best not to pry too hard.
    [[Leave gracefully|EndNode]]
<<else>>
    Oh, the happy couple? Been together ages. Met in autumn, ring straight from the capital!
    <<if $dialogueMode is "whisper">>
        [[Ask privately: What is their dog's name?|PSAccA1PetName]]
    <<else>>
        [[Ask loudly: Funny, what is their pet's name?|PSAccA1PublicTrap]]
    <<endif>>
    [[Drop it and step back|EndNode]]
<<endif>>
===

title: PSAccA1PetName
---
<<set $n2Questioned to true>>
<<set $psPetAnswer to "biscuit">>
Uh—Biscuit! A little hound. Wait, why ask?
<<recordClue "phantom_spouse" "n2" "pet_name" "Biscuit the hound">>
<<advanceBeat 1>>
[[Thank them warmly|EndNode]]
===

title: PSAccA1PublicTrap
---
<<set $n2Questioned to true>>
<<if $composure < 30>>
    Why are you quizzing me about their private life in front of the whole room?
    <<applyInstability 15>>
<<else>>
    A terrier named Biscuit, I think—though you look awfully tense tonight.
    <<recordClue "phantom_spouse" "n2" "pet_name" "Biscuit the terrier">>
    <<applyInstability 5>>
<<endif>>
<<advanceBeat 1>>
[[Step away calmly|EndNode]]
===

title: EndNode
---
<<endConversation>>
===
```

## **7.2 Dialogue Tree Extension Command & Expression Mapping**

Check the [Dialogue Tree Reference](https://wiki.gdevelop.io/gdevelop5/all-features/dialogue-tree/reference/) expressions below when building `EVT_DialogueBridge`:

| GDevelop Feature / Expression | Role in Counterplot |
| :---- | :---- |
| `DialogueTree::IsDialogueRunning` | Locks player roaming movement while dialogue box is active; dims ambient crowd chatter. |
| `DialogueTree::CommandParameter(0)` / `(1)` | Parses custom Yarn commands: `<<setSpeaker>>`, `<<recordClue>>`, `<<advanceBeat>>`, `<<applyInstability>>`, `<<exposePath>>`. |
| `DialogueTree::VerticalOptionsList("> ")` | Renders player choices cleanly inside `ChoiceDialogPanel` with a controller-movable cursor. |
| `DialogueTree::CompleteClippedTextScrolling` | Pressing `A / Confirm` mid-line finishes typewriter text immediately instead of skipping dialogue. |
| `Select next option` / `Select previous option` / `Confirm selected option` | Bound cleanly to D-Pad Up/Down, Left Stick, and `A` button (plus mouse/keyboard). |
| `DialogueTree::SetNumberVariable` / `SetBooleanVariable` / `SetStringVariable` | Pushes `HeroStats.composure`, `MatchState.dialogueMode`, and `flipped` flags *into* Yarn before every conversation starts. |
| `DialogueTree::SaveState` / `DialogueTree::LoadState` | Persists all Yarn `$variables` inside Global string `DialogueSaveBlob` for mid-run save/resume. |
| `DialogueTree::CurrentBranchContainsTag` | Highlights matching Path color on the 2D spotlight / speaker banner automatically (`path_phantomspouse`, etc.). |

# **8\. Gamepad-First Controls & UI/UX Design (`EVT_InputAndGamepad`)**

Install the official [Gamepads (controllers) extension](https://wiki.gdevelop.io/gdevelop5/extensions/gamepads/) (supporting Xbox, PlayStation, Steam, and generic HID controllers). Attach the extension's 2D Mapper behavior alongside GDevelop's built-in **Top-down movement behavior** on the Player avatar so Left Stick and D-Pad navigation work automatically with zero event boilerplate.

## **8.1 Controller & Parity Mapping Table**

| Action | Gamepad Input | Keyboard / Mouse | Context Behavior |
| :---- | :---- | :---- | :---- |
| Move / Navigate Choices | Left Stick / D-Pad | `WASD` / Arrow Keys | Roaming: moves avatar. Dialogue: cycles Yarn options. Thread Web: moves node focus. |
| Interact / Confirm / Fast-Forward | `A` / Cross | `E` / `Enter` / Left Click | Starts NPC talk, finishes text scroll (`CompleteClippedTextScrolling`), confirms option. |
| Cancel / Back / Close Overlay | `B` / Circle | `Esc` / Right Click | Closes Thread Web or Pause modal without consuming a Beat. |
| Toggle Whisper vs. Public Mode | `X` / Square | `Q` | Switches `MatchState.dialogueMode` (`whisper` amber badge vs. `public` crimson badge). |
| Quick-Action (Delegate / Expose) | `Y` / Triangle | `F` | Opens quick radial wheel when standing near an Ally or Villain (costs Trust or triggers Two-Key check). |
| Open Thread Web Overlay | `LB` / `RB` (Bumpers) | `Tab` | Toggles full-screen node map showing Clues, red Contradiction links, and Pivot lock icons. |
| Pause / Save State | `Start` / Options | `P` / `Esc` | Opens `PauseModal` with Save/Load checkpoint and Controls legend. |

Use **`Gamepad type`** detection to swap button glyphs dynamically (Xbox vs. PlayStation vs. keyboard icons), and trigger subtle controller vibration when a Path flips to bait, a Contradiction snaps into place, or a Pivot Script detonates.

## **8.2 Diegetic Room Signals & Thread Web Readability**

* **Minimal Reading Fatigue:** Guests glance subtly when gossip shifts; colored floor rings pulse slowly (`seed`), orbit (`corroborate`), glow sharp amber with a watch icon (`bait`), or flare red (`detonate`).  
* **Dynamic Text Coloring:** Inside `ChoiceDialogPanel`, change Yarn text color per speaker role (`White` narration, `Teal` Allies, `Gold` Arbiters, `Coral` Villains/Accomplices) via `<<setSpeaker>>` command tags.  
* **Thread Web Overlay (`EVT_ThreadWebUI`):** Draw straight Shape Painter connectors between `NPCActor` portrait nodes using the `Clues` array—solid gray for unverified claims, dashed red for confirmed contradictions (`isContradiction == true`), shield icon when `pivotBlocked == true`.

# **9\. Extensions, Engine Workflow & Performance**

## **9.1 Recommended GDevelop 5.7 Extensions & Built-Ins**

| Extension / Built-In | Status | Usage in Counterplot |
| :---- | :---- | :---- |
| **Dialogue Tree (Yarn Spinner)** | Official Built-In | Branching dialogues, conditional options, state persistence, custom command hooks. |
| **Gamepads (controllers)** | Official Reviewed | Xbox/PS/Steam/generic input, 2D Mapper, stick angles (`Gamepads::StickAngle`), vibration. |
| **Array tools** | Official Reviewed | Shuffle accomplice pool, random gap selection, index lookup, slice/splice queue logic. |
| **Advanced structure tools** | Experimental Community | Optional: deep copy of `Paths` templates at run start, filtering/sorting `Clues` by `pathId`. |
| **Top-down movement / Pathfinding** | Built-In Behaviors | Smooth player movement and NPC zone-to-zone transitions around tables/walls. |
| **Tween** | Built-In Behavior | Smooth drawer slides, resource bar interpolation, spotlight fades. |
| **2D Lighting & Shaders** | Built-In (14x faster in 5.7) | Ambient room warmth shifting cooler/sharper as Paths near `bait` / Toast. |
| **Save States & Debugger/Profiler** | Built-In Tools | Live inspection of `Paths`, `Clues`, and `HeroStats` during playtests; quick save slots. |

*Development Tip:* Use GDevelop 5.7's **Live Preview (hot-reloading)** when tweaking Yarn nodes, rumor colors, or beat timings, and optionally leverage its built-in AI agent / MCP connector for automated input/state verification tests (e.g., verifying Credibility hits `0` properly on repeated unbacked accusations).

# **10\. Vertical Slice Scope, Roadmap & Export Pipeline**

## **10.1 Vertical Slice (First Playable Build)**

* **Venue:** 1 External Layout (`Layout_GalaHall`) with 4 zones — Main Floor, Balcony, Refreshments Bar, Side Corridor.  
* **Cast:** 16 `NPCActor` instances — 3 Villains (`v1`, `v2`, `v3`), 3 Decoys (`n4`, `n8`, `n10`), 6 Accomplices (`n2`, `n3`, `n5`, `n6`, `n7`, `n9`), 2 Allies, 2 Neutral Arbiters.
* **Active Paths:** Launch with **`phantom_spouse`**, **`poisoned_credit`**, and passive **`instability_frame`** to prove Cross-Path Synergies and Two-Key Reveals before enabling `borrowed_proxy` and `phantom_deadline`.  
* **Target Playtest Metric:** Players visibly hesitate before pressing **Speak Up (Public)** on a confirmed contradiction because their Thread Web still shows `pivotBlocked: false`.

## **10.2 Production Milestones**

| Sprint | Focus | Exit Criteria |
| :---- | :---- | :---- |
| **Sprint 1 — Core Arena** | `VenueScene`, `Layout_GalaHall`, `NPCActor` prefab, `Gamepads` 2D Mapper, Beat clock. | Player moves across 4 zones on controller; `beatsLeft` ticks and updates Phase banner. |
| **Sprint 2 — Yarn & Data Spine** | `data/paths_data.json` loader, `EVT_DialogueBridge`, `ChoiceDialogPanel` (**Interface element**), `Clues` array. | Question 2 Accomplices on unscripted gaps; contradiction snaps live onto Thread Web. |
| **Sprint 3 — Director & Two-Key Loop** | `EVT_DirectorAI`, Conflict Budget queue, `Else` transitions, synergies, Toast climax scene. | Both Clean Bust and Triggered Pivot execute distinctly; loss conditions fire cleanly. |
| **Sprint 4 — Juice & Full Roster** | 2D lighting cues, audio swells, rumble pulses, add `borrowed_proxy` and `phantom_deadline`, reskin test. | Complete 20–30 minute run playable start-to-finish on Desktop & HTML5 with save/continue. |

## **10.3 Build, Packaging & Distribution**

* **Desktop Packaging ([Windows, macOS & Linux](https://wiki.gdevelop.io/gdevelop5/publishing/windows-macos-linux/)):** Configure **Project Manager → Game Properties** with a valid reverse-DNS package name (e.g., `com.yourstudio.counterplot`, letters/numbers/single dots only), version (`1.0.0`), and app icons. Navigate to **File → Export → Publish your game → Desktop**, sign in to a GDevelop account for cloud packaging, and export **Linux (AppImage)**, **Windows** (`.exe`/`.zip`), and **macOS**.  
* **Web / HTML5 Export ([Manual Local Folder](https://wiki.gdevelop.io/gdevelop5/publishing/html5_game_in_a_local_folder/)):** Navigate to **File → Export → Publish on Stores → Web → Export as HTML5 Game** to generate a standalone folder anchored by `index.html` (ready for itch.io, GitHub Pages, or private hosting), or use one-click **gd.games** hosting for quick playtest share links.  
* **Steam (Optional):** GDevelop includes [Steamworks integration](https://gdevelop.io/features) for achievements and cloud saves once the Vertical Slice expands to a full release.

