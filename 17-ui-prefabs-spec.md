# 17 — UI Prefabs Specification (`ChoiceDialogPanel` & `ResourceMeter`)

**Layers:** `DialogueOverlay`, `HUDLayer`  
**Purpose:** Encapsulate dialogue presentation and resource meters as reusable Custom Objects with built-in input isolation and Tween interpolation.

---

## 1. `ChoiceDialogPanel` (Custom Object)
- **Child Objects:** `FramePanel`, `PortraitSprite`, `SpeakerNameplate`, `DialogueTextBox` (Rich/Bitmap Text), `OptionListBox`, `OptionCursor`.
- **Input Isolation:** Attach GDevelop's **Interface element** behavior to `FramePanel` (root) so controller, keyboard, mouse, and touch events never leak to `VenueScene` roaming underneath.
- **Dialogue Tree Bindings:**
  - Render choices via `DialogueTree::VerticalOptionsList("> ")`.
  - Bind `A` / `E` / `Enter` / Left Click to `DialogueTree::CompleteClippedTextScrolling` while text is typing, and `Confirm selected option` once complete.
  - Bind D-Pad / Stick / `WASD` / Arrows to `Select next option` and `Select previous option`.
  - Apply speaker role colors (`White`, `Teal`, `Gold`, `Coral`) from `data/13-design-tokens.tokens.json` via `<<setSpeaker>>`.

---

## 2. `ResourceMeter` (Custom Object)
- **Variants:** `Credibility` (start: `100`), `Composure` (start: `100`, danger threshold `< 30`), `Trust` (start: `70`, danger threshold `< 25`).
- **Behavior:** Attach GDevelop's built-in **Tween** behavior to the fill bar so `HeroStats` deltas animate smoothly without per-frame event boilerplate.
- **Threshold Alerts:** Trigger subtle color pulse when `Composure < 30` (subtle Yarn lines locked) or `Trust < 25` (Ally vouching disabled).
