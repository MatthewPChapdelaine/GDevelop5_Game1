# GDevelop build guide: minimal Poisoned Credit slice

Build one scene that exercises only `poisoned_credit`: one player, NPCs `v2`, `n3`, and `j2`, one clue, one pivot block, one Expose choice, and an in-scene ending display. The tested gameplay rules stay in `src/core.js`; GDevelop events only adapt scene input and variables to that core.

This is a build checklist, not a saved GDevelop project. The project has not been opened, previewed, or tested in the GDevelop editor. Save the finished project under `game/` and commit it from the editor when ready.

## Documentation checked

The links below are current official GDevelop documentation:

- [Getting started](https://wiki.gdevelop.io/gdevelop5/getting_started/) describes creating a project and launching a preview.
- [Scene Editor](https://wiki.gdevelop.io/gdevelop5/interface/scene-editor/) documents the Objects Panel and its add-new-objects control.
- [JavaScript Code events](https://wiki.gdevelop.io/gdevelop5/events/js-code/): add JavaScript from the Events Sheet; `runtimeScene` is available, and code runs each time the event is reached.
- [JavaScript in extensions](https://wiki.gdevelop.io/gdevelop5/events/js-code/javascript-in-extensions/): JavaScript source files can be added to an extension, but this feature is explicitly experimental. Files are not transpiled, are imported only when the extension is used, and file order is not guaranteed.
- [Runtime variables](https://docs.gdevelop.io/GDJS%20Runtime%20Documentation/classes/gdjs.Variable.html): `toJSObject()` and `fromJSObject(obj)` convert between GDevelop variables and plain JavaScript objects.
- [JavaScript event runtime access](https://wiki.gdevelop.io/gdevelop5/events/js-code/): JavaScript Code events can retrieve scene objects with `runtimeScene.getObjects(...)`; [TextRuntimeObject](https://docs.gdevelop.io/GDJS%20Runtime%20Documentation/classes/gdjs.TextRuntimeObject.html) documents `setString(...)`.
- [Structure and array variables](https://wiki.gdevelop.io/gdevelop5/all-features/variables/structures-and-arrays/) describes the variable types used by this slice.
- [Top-Down Movement](https://wiki.gdevelop.io/gdevelop5/behaviors/topdown/): the behavior supports four- or eight-direction movement and uses arrow keys by default.
- [Keyboard conditions](https://wiki.gdevelop.io/gdevelop5/all-features/keyboard/): "Key just pressed" is appropriate for one action per key press.

The source-file extension setup and snippets below are documented patterns, but they have not been validated in the editor for this project. If your GDevelop version does not expose the experimental source-file option, stop and verify the equivalent workflow in that version rather than assuming the files were loaded.

## 1. Create the scene

1. Open GDevelop and choose the option to create an empty project.
2. Save the project under `game/` (for example, `game/CounterplotSlice`).
3. In the Project Manager, open the default scene or create one scene named `CounterplotSlice`; set it as the start scene if it is not already.
4. Use one scene only; the ending is displayed in this scene.

## 2. Add the player, cast, and text

In the `CounterplotSlice` Scene Editor:

1. Open the **Objects Panel**. If it is closed, reopen it from the Scene Editor toolbar.
2. Click **Add new objects** at the bottom of the Objects Panel. Create one Sprite object named `Player`; add any temporary image in its object editor.
3. Use **Add new objects** to create the seven Text objects in the table below, naming each object as shown.
4. Select `Player` in the Objects Panel, open its object editor, add the **Top-Down Movement** behavior, and leave default controls on.
5. Drag `Player`, `V2`, `N3`, and `J2` from the Objects Panel onto the scene canvas. Place the remaining text objects where they can be read.

Create these text objects:

| Object | Type | Setup |
| --- | --- | --- |
| `Player` | Sprite | Use any temporary image. Add the **Top-Down Movement** behavior and leave default controls on. |
| `V2` | Text | Show "Director Vance". |
| `N3` | Text | Show "Junior Clerk". |
| `J2` | Text | Show "Hostess Celeste". |
| `ClueReadout` | Text | Start with "C - Ask N3 about the dispatch timestamp". |
| `PivotReadout` | Text | Start with "B - Block the pivot". |
| `ExposeReadout` | Text | Start with "E - Expose Poisoned Credit (after C and B)". |
| `EndText` | Text | Start empty; this becomes the end-screen message. |

The NPC labels are placeholders for this mechanics slice; proximity, dialogue trees, and art are intentionally out of scope.

Open the scene's Variables editor, add the following scene variables, and set their initial values:

| Variable | Type | Initial value |
| --- | --- | --- |
| `SliceState` | Structure | Empty |
| `ClueFound` | Boolean | `false` |
| `PivotBlocked` | Boolean | `false` |
| `ClueText` | String | Empty |
| `OutcomeText` | String | Empty |

## 3. Add the shared JavaScript files

1. In the Project Manager, open **Extensions**, select **+**, and create a project extension. Name it `CounterplotBridge`.
2. Open its properties and add the JavaScript source files `src/core.js` and `src/data.js`. `src/data.js` is generated from the JSON in `data/`; if that data changes, run `node tools/generate-browser-data.js` before refreshing the source file in the extension.
3. In the extension, create a custom action named `RequireCounterplotSources` whose JavaScript implementation contains:

   ```js
   if (!globalThis.CounterplotCore || !globalThis.CounterplotData) {
     throw new Error("Counterplot JavaScript source files did not load.");
   }
   ```

   Add this action to the scene-start event below. This makes the extension an explicit dependency, which matters because its source files are only imported when the extension is used.

## 4. Initialize just the one path

In the `CounterplotSlice` Events Sheet, create an **At the beginning of the scene** parent event and add the `RequireCounterplotSources` action from `CounterplotBridge`. Add a JavaScript Code event as a child sub-event beneath it:

```js
const data = globalThis.CounterplotData;
const path = data.paths.find(candidate => candidate.pathId === "poisoned_credit");
if (!path) throw new Error("Missing poisoned_credit path data.");

const cast = {
  v2: data.roster.cast.v2,
  n3: data.roster.cast.n3,
  j2: data.roster.cast.j2,
};
const state = globalThis.CounterplotCore.createGameState({
  paths: [path],
  cast,
  clueText: data.lookups.clues,
});

const variables = runtimeScene.getVariables();
variables.get("SliceState").fromJSObject(state);
variables.get("ClueFound").setBoolean(false);
variables.get("PivotBlocked").setBoolean(false);
variables.get("ClueText").setString("");
variables.get("OutcomeText").setString("");
```

This selects the path by `pathId` and passes only the three cast entries required by the slice. Do not select paths by array position or load the other active paths into this state.

## 5. Add the three one-press choices

Use the **Key just pressed** condition for each input so holding a key cannot repeat the action. Each event should also include the listed scene-variable guard.

For each choice, create a parent event with the listed key and variable conditions, then put its JavaScript Code event directly beneath it as a child sub-event. Do not leave a JavaScript Code event unguarded at the scene root: GDevelop runs it each time that event is reached.

### C - record the one clue

Condition: **Key just pressed** `c`; `ClueFound` is false. Add a JavaScript Code event:

```js
const variables = runtimeScene.getVariables();
const stateVariable = variables.get("SliceState");
const state = stateVariable.toJSObject();
const next = globalThis.CounterplotCore.recordClue(
  state,
  "poisoned_credit",
  "n3",
  "dispatch_timestamp",
  "pcDispatchTimestamp"
);
stateVariable.fromJSObject(next);
variables.get("ClueFound").setBoolean(true);
const clue = next.clues.find(entry =>
  entry.pathId === "poisoned_credit" && entry.claimKey === "dispatch_timestamp"
);
if (!clue) throw new Error("The dispatch-timestamp clue was not recorded.");
variables.get("ClueText").setString(clue.text);
const clueReadouts = runtimeScene.getObjects("ClueReadout");
if (clueReadouts.length === 0) throw new Error("Missing ClueReadout object.");
clueReadouts[0].setString(clue.text);
```

The clue text comes from the `pcDispatchTimestamp` lookup; it should say that the dispatch log is timestamped after the joint-save report.

### B - block the pivot

Condition: **Key just pressed** `b`; `PivotBlocked` is false. Add a JavaScript Code event:

```js
const variables = runtimeScene.getVariables();
const stateVariable = variables.get("SliceState");
const next = globalThis.CounterplotCore.blockPivot(
  stateVariable.toJSObject(),
  "poisoned_credit"
);
stateVariable.fromJSObject(next);
variables.get("PivotBlocked").setBoolean(true);
```

### E - expose the path

Conditions: **Key just pressed** `e`; `ClueFound` is true; `PivotBlocked` is true. Add a JavaScript Code event:

```js
const variables = runtimeScene.getVariables();
const stateVariable = variables.get("SliceState");
const state = stateVariable.toJSObject();
const exposed = globalThis.CounterplotCore.exposePath(state, "poisoned_credit");
if (exposed.result !== "clean_bust") {
  throw new Error(`Expected a clean bust, got ${exposed.result}.`);
}

const finished = globalThis.CounterplotCore.advanceBeat(
  exposed.state,
  exposed.state.beatsLeft
);
stateVariable.fromJSObject(finished);
const ending = finished.outcome === "win" ? "CLEAN VICTORY" : `LOSS: ${finished.ending}`;
variables.get("OutcomeText").setString(ending);

const endTextObjects = runtimeScene.getObjects("EndText");
if (endTextObjects.length === 0) throw new Error("Missing EndText object.");
endTextObjects[0].setString(ending);
```

The pivot block guarantees the clean expose in this slice. Advancing the remaining beats lets the shared core resolve the end state; with only `poisoned_credit` active and busted, this resolves to `clean_victory`.

## 6. Preview checklist

- The scene starts without a missing-source error, and the player moves with the arrow keys.
- Pressing `C` once records one clue and shows the dispatch-timestamp clue text. Holding `C` does not add repeats.
- Pressing `B` once blocks the pivot.
- Pressing `E` before both `C` and `B` does nothing; after both, it displays **CLEAN VICTORY** in `EndText`.
- The runtime console shows no JavaScript errors.

If initialization fails, check the extension source-file list and confirm that `RequireCounterplotSources` is present in the scene-start event. Do not mask a missing source with an empty state.

## 7. Save the project

Save the completed GDevelop project under `game/` and commit the project files. The project/editor portion remains unverified until this preview checklist has been completed in GDevelop.
