# 18 — GDevelop 5.7 Game Logic & Performance Optimization Guide

**Purpose:** Keep *Counterplot* fast, deterministic, and easy to iterate across Desktop and HTML5 without heavy physics or spaghetti event sheets.

---

## 1. Extension & Data-Structure Optimization
- **Array tools (Official Reviewed):** Use for shuffling the Accomplice/Decoy pool at run start, picking random `unscriptedGaps` indices, checking membership, and draining/pushing `DirectorQueue` with slice/splice operations.
- **Advanced structure tools (Experimental Community):** Optional helper for deep-copying base `Paths` templates on reset and filtering/sorting `Clues` by `pathId` when rendering `ThreadWebOverlay`.
- **Zero Heavy Physics:** Rely on lightweight **Top-down movement**, **Pathfinding** (for NPC zone transitions around `OcclusionWalls`), and GDevelop 5.7's faster collision checks—no Box2D physics overhead.

---

## 2. Event Sheet Guardrails
- **`Else` Event Logic:** Always chain `seed` → `corroborate` → `bait` → `detonate` checks with GDevelop 5's `Else` events inside `For each child variable` so a Path never skips multiple states in one Beat.
- **Structure & Array Discipline:**
  - Never use dots, commas, or spaces in variable names.
  - Keep Arrays 0-indexed and single-type (use **Arrays of Structures** for `Paths`, `Clues`, and `RunLog`).
- **Modular Links:** Keep `VenueScene`'s main event sheet as a clean link hub pointing to the 6 External Event sheets (`EVT_SetupAndReset`, `EVT_InputAndGamepad`, `EVT_DialogueBridge`, `EVT_DirectorAI`, `EVT_ThreadWebUI`, `EVT_AudioAndLights`).

---

## 3. Rendering & Lighting
- **Y-Sorting:** Restrict Y-sorting to `ActorsAndProps` only.
- **2D Lighting:** Take advantage of GDevelop 5.7's 14x faster 2D lighting on `Lighting2D` rather than faking spotlights with heavy full-screen alpha sprites.
