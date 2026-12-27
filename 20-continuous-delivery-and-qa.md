# 20 — Continuous Delivery, Live Preview & AI-Assisted QA Governance

**Purpose:** Keep *Counterplot*'s mainline build perpetually releasable across Desktop and HTML5 while preventing Technical, Cognitive, and Intent Debt.

---

## 1. Continuous Delivery & Build Pipeline
- **Mainline Discipline:** Every sprint exit criteria must leave `VenueScene` playable end-to-end on Desktop (Linux AppImage, Windows, macOS) and HTML5 (`index.html` / `gd.games`).
- **Package Config:** Set reverse-DNS package name (e.g., `com.yourstudio.counterplot`, letters/numbers/single dots only), version (`1.0.0`), and icons in **Project Manager → Game Properties**.
- **Fast Iteration:** Use GDevelop 5.7's **Live Preview (hot-reloading)** when tuning Yarn nodes, `data/paths_data.json` timers, or `DiegeticSignals` token colors.

---

## 2. Automated Verification & Debugger Checks
- **Built-In Debugger/Profiler:** Inspect `Paths`, `Clues`, `DirectorQueue`, and `HeroStats` live during playtests to verify `beatTimer` and `Else` transitions.
- **AI Agent / MCP Connector:** Use GDevelop 5.7's built-in AI agent / MCP connector for automated input/state regression tests—e.g.:
  1. Repeated unbacked Public accusations drive `HeroStats.credibility` to `0` and trigger Expulsion.
  2. `DirectorQueue` caps `bait` and `detonate` at `1` per Beat.
  3. `DialogueSaveBlob` round-trips cleanly across `PauseModal` save/continue.

---

## 3. Multi-Layer Debt Governance (Human-in-the-Loop Gates)
- **Technical Debt:** Never hardcode Narrative Path conditions in scene sheets; keep all path logic data-driven in `data/paths_data.json` and the 6 External Event sheets.
- **Cognitive & Intent Debt:** Treat AI-generated Yarn nodes or test scripts as drafts requiring deliberate human review ("System 2" scrutiny) before merging. Never ship unreviewed AI branches that drift from the GDD's Two-Key Reveal rules or confuse the team's mental model.
