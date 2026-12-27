# 07 — `EVT_InputAndGamepad` Event Sheet Specification

**Scene:** `TitleScene`, `VenueScene`, `ToastClimaxScene`, `SummaryScene`  
**Purpose:** Deliver native gamepad-first responsiveness with full keyboard/mouse parity and zero input leakage across overlays.

---

## 1. Movement & `2D Mapper` Setup
- Install the official **Gamepads (controllers)** extension (supports Xbox, PlayStation, Steam, and generic HID controllers).
- Attach **2D Mapper** alongside GDevelop's built-in **Top-down movement** behavior on the Player avatar so Left Stick and D-Pad movement work without manual axis-to-angle boilerplate.
- **Roaming Gate:** Disable Top-down movement whenever `DialogueTree::IsDialogueRunning` is `true` OR `MatchState.overlayOpen != "none"`.

---

## 2. Input Isolation (`Interface element` Behavior)
Attach GDevelop's built-in **Interface element** behavior to the root panels of `ChoiceDialogPanel` (`DialogueOverlay` layer) and `PauseModal` (`PauseModal` layer).
- **Effect:** Clicks, touches, keyboard presses, and gamepad inputs are swallowed by the topmost open overlay and never leak into avatar roaming or background NPC triggers underneath.

---

## 3. Unified Input Parity Table

| Action | Gamepad | Keyboard / Mouse | Event Sheet Action |
| :--- | :--- | :--- | :--- |
| **Move / Navigate** | Left Stick / D-Pad | `WASD` / Arrows | Roaming: move avatar. Dialogue: `Select next/previous option`. Thread Web: cycle node focus. |
| **Interact / Confirm** | `A` / Cross | `E` / `Enter` / Left Click | Near NPC: start Yarn node. Mid-scroll: `DialogueTree::CompleteClippedTextScrolling`. At options: `Confirm selected option`. |
| **Cancel / Back** | `B` / Circle | `Esc` / Right Click | `Esc` closes the topmost open overlay; with none open, it opens `PauseModal`. Does not consume a Beat. |
| **Whisper / Public** | `X` / Square | `Q` | Toggle `MatchState.dialogueMode` (`"whisper"` amber badge vs. `"public"` crimson badge). |
| **Quick-Action** | `Y` / Triangle | `F` | Near Ally: open Delegate radial (spends `Trust`). Near Villain: trigger Two-Key Expose check. |
| **Thread Web** | `LB` / `RB` | `Tab` | Toggle `MatchState.overlayOpen` between `"none"` and `"threadweb"`; pauses NPC roaming while open. |
| **Pause / Save** | `Start` / Options | `P` | Opens `PauseModal` (`"pause"`). |

---

## 4. Dynamic Glyph Swapping & Rumble
- **Glyph Swapping:** Query **Gamepad type** on connection/input to swap HUD prompts dynamically between Xbox, PlayStation, and Keyboard/Mouse icons.
- **Haptic Feedback:** Trigger short controller vibration pulses via the Gamepads extension on three events:
  1. A Path enters `"bait"` state.
  2. A new Contradiction snaps into place on the Thread Web.
  3. A Pivot Script detonates.
