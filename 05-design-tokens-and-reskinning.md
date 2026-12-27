# Counterplot — Design Tokens & Modular Reskinning

*Counterplot* is built to be modularly reskinned—swapping between a **grounded gala thriller** (`Layout_GalaHall`), a **noble science-fantasy court** (`Layout_RoyalCourt`), or a **modern corporate summit** (`Layout_CorporateSummit`) via External Layouts and `NPCActor` Variants.

Applying **W3C Design Tokens Community Group (DTCG Format Module 2025.10)** principles ensures visual readability and gameplay cues stay consistent across every venue theme.

---

## 1. Three-Tier Token Hierarchy
Organize visual tokens in platform-neutral JSON structures using three distinct tiers:

1. **Primitive Tier (Reference Tokens):** Raw aesthetic palette values (colors, typography stacks, spacing scales) with no functional meaning attached. Never referenced directly in game UI or event sheets.
2. **Semantic Tier (System Tokens):** Aliases primitive values to express **functional role, interactive intent, and gameplay state**. All venue reskins and theme swaps are managed exclusively at this tier.
3. **Component Tier:** Binds semantic tokens to specific GDevelop UI and diegetic elements (`ChoiceDialogPanel`, `ResourceMeter`, `DiegeticSignals`, `ThreadWebOverlay`).

---

## 2. Counterplot Role-Based Semantic Mapping
Never hardcode raw color values into `ChoiceDialogPanel` or `DiegeticSignals`. Reference semantic roles so reskins preserve instant gameplay readability:

| Domain | Semantic Role | Gameplay Meaning in *Counterplot* |
| :--- | :--- | :--- |
| **Dialogue Mode** | `dialogue.mode.whisper` | Amber badge/framing for **Whisper (Private)** mode (`X` / `Q`). |
| **Dialogue Mode** | `dialogue.mode.public` | Crimson badge/framing for **Public** mode (`X` / `Q`). |
| **Speaker Role** | `speaker.narration` | **White** text inside `ChoiceDialogPanel` for neutral narration. |
| **Speaker Role** | `speaker.ally` | **Teal** text for Allies (delegable field agents). |
| **Speaker Role** | `speaker.arbiter` | **Gold** text for Neutral Arbiters (the jury). |
| **Speaker Role** | `speaker.villain` | **Coral** text for Villains and Accomplices. |
| **Director AI State** | `signal.state.bait` | Sharp amber glow + watch-check icon in `DiegeticSignals`. |
| **Director AI State** | `signal.state.detonate` | Red flare in `DiegeticSignals`. |
| **Thread Web** | `threadweb.link.claim` | Solid gray Shape Painter connector for unverified claims. |
| **Thread Web** | `threadweb.link.contradiction` | Dashed red Shape Painter connector (`isContradiction == true`). |

---

## 3. W3C DTCG Format & Governance
* **DTCG Schema:** Store tokens in version-controlled `.tokens.json` files in `data/` alongside `data/paths_data.json` using standard `$value` fields and group inheritance (`$extends`) or alias references (`{primitive.color...}`) so venue themes inherit shared structural rules while overriding palette primitives. Literal colors use DTCG 2025.10 objects with `colorSpace: "srgb"`, normalized 0–1 RGB `components`, and the matching `hex`; aliases remain alias strings.
* **Automated Linting & Governance:** If using AI-assisted layout or asset generation tools, validate outputs against the DTCG token schema and WCAG contrast/readability standards before merging into `Layout_SharedHUD` or venue External Layouts.
