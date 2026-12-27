# Counterplot — Discovery, Framing & Production Roadmap

## 1. High Concept & Design Pillars
*Counterplot* is a **Social-Tactical Narrative RPG** where physical combat is replaced by an **active information war**. The Player (Hero) works a single high-stakes social venue (20–30 minutes per run) while 3 to 5 Villains run overlapping, scripted **Narrative Paths** simultaneously inside the same room.

* **Honor as a Hazard:** Strict politeness lets lies harden into Consensus; blunt confrontation makes the Hero look unhinged. Survival comes from choosing which perception cost to eat and when.
* **Plate-Spinning Under Clock Pressure:** Pinning down one Villain's Decoy leaves another Villain free to lock in a rival story across the room.
* **NPCs as Unreliable Infrastructure:** Guests fill tactical roles: **Accomplices** (scripted backups), **Decoys** (paid or leveraged), **Allies** (delegable field agents), and **Neutrals/Arbiters** (the jury that decides what counts as truth).
* **Pivot-Proof Reveals:** Exposing a lie is only half the fight. Strike a Villain before cutting off their fallback excuse and their **Pivot Script** flips the room against you.
* **Data-Driven & Controller-Native:** Built on lightweight Structures, Arrays, embedded Yarn Spinner scripts, and GDevelop 5.7 Custom Objects with native gamepad feel from day one.

---

## 2. Discovery & Design Framing
To avoid building unvalidated narrative or UI systems at high velocity, *Counterplot* pairs **Dual-Track Agile** with **Double Diamond** gatekeeping and an **Opportunity Solution Tree (OST)**.

### Dual-Track Agile & Double Diamond Gatekeeping
* **Unified Cross-Functional Cadence:** Run a **Discovery track** 1–2 sprints ahead of **Delivery** so the engineering backlog contains only mechanics backed by empirical playtest evidence. Keep design, narrative, and engineering unified rather than creating separate siloed handoffs.
* **Double Diamond Gate:** Only promote a mechanic from **Develop** to **Deliver** once playtests confirm the concept works as intended.

### Opportunity Solution Tree (OST) Anchoring
* **Desired Outcome (Root Metric):** Players visibly hesitate before pressing **Speak Up (Public)** on a confirmed contradiction because their Thread Web still shows `pivotBlocked: false`.
* **Opportunity Space:** Map player friction from playtests (e.g., reading fatigue during multi-NPC dialogue, missing why a Pivot Script triggered, or losing track of Beat urgency).
* **Solution Space & Assumption Tests:** Generate at least three competing solutions per prioritized opportunity (e.g., diegetic floor rings vs. text alerts vs. watch-check icons) and validate desirability, usability, and feasibility via fast micro-tests before committing to full scene wiring.

---

## 3. Vertical Slice Scope (First Playable Build)
Constrain the Vertical Slice to prove **Cross-Path Synergies** and **Two-Key Reveals** before expanding content:
* **Venue:** 1 External Layout (`Layout_GalaHall`) with 4 zones — `MainFloor`, `Balcony`, `Bar` (Refreshments Bar), and `Corridor` (Side Corridor).
* **Cast:** 16 `NPCActor` instances — 3 Villains (`v1`, `v2`, `v3`), 3 Decoys (`n4`, `n8`, `n10`), 6 Accomplices (`n2`, `n3`, `n5`, `n6`, `n7`, `n9`), 2 Allies, and 2 Neutral Arbiters.
* **Active Narrative Paths:** Launch with **`phantom_spouse`**, **`poisoned_credit`**, and passive **`instability_frame`** (`active: true` in `data/paths_data.json`), keeping `borrowed_proxy` and `phantom_deadline` disabled (`active: false`) until Sprint 4.

---

## 4. 4-Sprint Production Roadmap & Continuous Delivery
Maintain the mainline project in a **green, perpetually releasable state** across Desktop (Linux AppImage, Windows, macOS) and Web (HTML5 / `gd.games` / itch.io):

| Sprint | Focus | Exit Criteria |
| :--- | :--- | :--- |
| **Sprint 1 — Core Arena** | `VenueScene`, `Layout_GalaHall`, `NPCActor` prefab, `Gamepads` 2D Mapper, Beat clock. | Player moves across 4 zones on controller; `beatsLeft` ticks and updates Phase banner. |
| **Sprint 2 — Yarn & Data Spine** | `data/paths_data.json` loader, `EVT_DialogueBridge`, `ChoiceDialogPanel` (`Interface element`), `Clues` array. | Question 2 Accomplices on unscripted gaps; contradiction snaps live onto Thread Web. |
| **Sprint 3 — Director & Two-Key Loop** | `EVT_DirectorAI`, `DirectorQueue` Conflict Budget, `Else` transitions, synergies, `ToastClimaxScene`. | Both Clean Bust and Triggered Pivot execute distinctly; loss conditions fire cleanly. |
| **Sprint 4 — Juice & Full Roster** | 2D lighting cues, audio swells, rumble pulses, enable `borrowed_proxy` and `phantom_deadline`, reskin test. | Complete 20–30 minute run playable start-to-finish on Desktop & HTML5 with save/continue. |

---

## 5. Multi-Layer Debt & AI Governance Guardrails
* **Technical Debt:** Keep logic inside the 6 External Event sheets and `data/paths_data.json` instead of hardcoding path conditions in scene sheets. Use GDevelop 5.7's **Live Preview** and **Debugger/Profiler** to verify variable state continuously.
* **Cognitive & Intent Debt:** When using GDevelop's built-in AI agent / MCP connector to draft Yarn nodes or run automated input/state verification tests (e.g., confirming Credibility hits `0` on repeated unbacked accusations), enforce mandatory human-in-the-loop review. Guard against **Cognitive Surrender**—never ship AI-generated scripts or branches that the team has not deliberately verified against the GDD.
