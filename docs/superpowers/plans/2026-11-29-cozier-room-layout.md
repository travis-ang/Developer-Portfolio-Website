# Cozier Room Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Shrink the room from 5×5 to 4×4, turn the bed to run along the left wall, and move the TV against a wall with the gaming corner in front of it.

**Architecture:** The room is data: walls come from `buildWalls()` in `room/data/scene.ts`, furniture from the `SCENE` table, zone carpets and lights from `ZONES` in `room/data/zones.ts`, and four hand-built props (`Chin`, `Guitar`, `WallCross`, plus the fixed lights in `Room.tsx`) carry their own coordinates. First make the walls size-independent, then drop `ROOM.size` to 4 and repack every coordinate, then verify by screenshot.

**Tech Stack:** Next.js 16, React Three Fiber, three.js, Vitest, puppeteer-core (screenshots only).

**Spec:** `docs/superpowers/specs/2026-11-29-cozier-room-layout-design.md`

## Global Constraints

- No new models: use only names already in `room/data/models.ts`.
- No lighting or colour changes beyond moving fixed lights to follow the furniture they belong to.
- Exactly six clickable objects, with the same `binding` and `anchorFor` values as now (`navigation.test.ts` and `bindings.test.ts` must pass unchanged).
- The window stays over the desk and the doorway stays in the back wall.
- Match the surrounding code: comments explain *why* in full sentences, in the file's existing voice. Update comments whose numbers or claims the change makes false (for example the bed comment at `scene.ts:213-215`, the door hinge maths at `scene.ts:265-287`, the "five-tile room" remarks).

## Review Focus

1. **Phone portrait (390×844).** All six signs on screen and the room filling the width. Checked by screenshot in Task 3.
2. **Opening each section.** The camera flies to each of the six objects and to each `anchorFor` prop with nothing in front of it. Checked by screenshot in Task 3.
3. **Two props in the same spot.** There is no general floor-overlap test. Task 2 adds "every floor prop is inside the room" and Task 3 checks overlaps by eye.
4. **Wall art against the new wall face.** `wallArt.test.ts` already checks overlap and wall-face distance. It must pass with `WALL_FACE` derived, not hard-coded.
5. **The door at the new doorway.** The hinge maths has to be redone for the new jamb, or the leaf floats in the wall. Checked by screenshot in Task 3.

---

### Task 1: Walls that work at any size

Pick the window and doorway bays by index instead of by hard-coded offsets, and derive `WALL_FACE` from `ROOM.half`. Nothing visible changes at size 5.

**Files:**
- Modify: `room/data/scene.ts:56-63` (`WALL_FACE`), `room/data/scene.ts:107-145` (`buildWalls`)
- Test: `room/data/scene.test.ts`

**Interfaces:**
- Produces: `WALL_FACE = -ROOM.half + 0.14` (still exported). Window bay = back-wall bay index 1. Doorway bay = back-wall bay index `ROOM.size - 1`.

- [ ] **Step 1: Write the failing tests** in `scene.test.ts`, in a new `describe("the walls", ...)`:

```ts
const back = ARCHITECTURE.filter((p) => p.id.startsWith("wall:back-"));
test("the back wall has exactly one window, second bay from the left", () => {
  const windows = back.filter((p) => p.model === "wall_tile_window");
  expect(windows).toHaveLength(1);
  expect(windows[0].position.x).toBeCloseTo(-ROOM.half + 1.5);
});
test("the back wall has exactly one doorway, in the bay nearest the open side", () => {
  const doors = back.filter((p) => p.model === "doorframe_house");
  expect(doors).toHaveLength(1);
  expect(doors[0].position.x).toBeCloseTo(ROOM.half - 0.5);
});
test("the wall face sits a measured 0.14 in from the wall line", () => {
  expect(WALL_FACE).toBeCloseTo(-ROOM.half + 0.14);
});
```

- [ ] **Step 2: Run `npx vitest run room/data/scene.test.ts`.** At size 5 the first two pass and the third passes too. That's expected, because this task changes how the walls are computed, not what they compute. Then temporarily set `ROOM.size` to 4 and rerun. The window and doorway tests must FAIL (no bay matches). Set it back to 5.

- [ ] **Step 3: Implement.** In `buildWalls`, `isWindow = i === 1` and `isDoorway = i === ROOM.size - 1`. Set `WALL_FACE = -ROOM.half + 0.14` and keep its comment's reasoning (a quarter-tile wall centred on the wall line). Keep the left/back zone assignment, but express its thresholds relative to `ROOM.half` too.

- [ ] **Step 4: Run `npx vitest run`.** Expected: everything passes at size 5. Repeat the temporary size-4 check: the three wall tests pass.

- [ ] **Step 5: Commit** — `git commit -m "Pick the window and doorway bays by position, not by size"`

---

### Task 2: Shrink to 4×4 and repack the room

**Files:**
- Modify: `room/data/scene.ts` (`ROOM`, `SCENE`, comments), `room/data/zones.ts` (`ZONES` origins and sizes), `room/engine/Room.tsx:124-145` (desk lamp, monitor glow, door spotlight), `room/ui/Chin.tsx:50` (`AT`), `room/ui/Guitar.tsx:45` (`AT`), `room/ui/WallCross.tsx:37` (`AT`)
- Test: `room/data/scene.test.ts`, `room/ui/Guitar.test.ts`, `room/ui/WallCross.test.ts`, `room/ui/Chin.test.ts`

**Interfaces:**
- Consumes: Task 1's index-based bays and derived `WALL_FACE` (-1.86 at size 4).

**Target floor plan.** At size 4 the floor runs from -2 to 2 on both axes. The left wall is -x and the back wall is -z. The back wall's bays are centred at x = -1.5, **-0.5 (window)**, 0.5 and **1.5 (doorway)**. Most of the layout is the old layout moved +0.5 on both axes, which keeps the back-left corner and the window over the desk exactly as they were. Only the bed, the hackathons corner and the door are rearranged.

| Group | Placement (x, z; starting points, tune by screenshot) |
|---|---|
| Certifications | Old positions +0.5 on x and z (shelf ≈ -1.7, -1.45; plant ≈ -1.7, -1.8; frames keep `x: WALL_FACE`, z +0.5). |
| Projects | All `projects:*` and desk clutter +0.5 on x and z. The desk lands under the window bay at x -0.5. Move the briefcase into the projects zone or beside the desk, not into the TV's corner. |
| Experience | Cabinet ≈ (-1.65, -0.85). Remove `experience:drawer` from `SCENE`. The left wall is too short for it once the bed runs along it. Leave the model vendored. |
| Left wall, front half (back to front) | `about:bookcase` (tall, keeps `anchorFor: "toolkit"`) ≈ z -0.3. `about:nightstand` + mug + green book ≈ z 0.2. **`about:bed` at rotationY 90 or 270, x ≈ -1.55, z ≈ 1.0, head end toward -z, next to the nightstand.** Guitar leaning on the wall in the front-left corner ≈ z 1.75. Cross above the bed's head end. Squirtle poster over the bed with the cross clear of it. |
| Hackathons | TV and table back onto the back wall at x ≈ 0.5, z ≈ -1.55, screen facing +z (rotationY 180 per the comment at `scene.ts:228-230`). Footrest + NES ≈ (0.9, 0.4). Controller and five cartridges scattered on the rug between them, roughly x 0.3–1.4, z -0.2–1.1. Plant2 by the door ≈ (1.75, -0.5). |
| Back wall above TV | Move `clutter:bookshelf`, its mug and the pokeball poster clear of the TV's height (TV top ≈ 1.4). |
| Contact | Hinge on the doorway's right jamb, now x = 1.8, z = WALL_FACE. Same 145° swing, so centre = (1.8 - 0.40·sin145°, WALL_FACE + 0.40·|cos145°|) ≈ (1.571, -1.532). Redo the comment's worked numbers. |
| Zones (`zones.ts`) | Keep them disjoint. Starting boxes (origin; w×d): certifications (-1.5, -1.55; 0.7×0.8), experience (-1.5, -0.85; 0.7×0.5), about (-1.43, 0.7; 0.86×2.5), projects (-0.3, -1.2; 1.4×1.4), hackathons (0.8, 0.5; 1.4×1.4), contact (1.5, -1.4; 0.9×0.9). |
| Fixed lights (`Room.tsx`) | Desk lamp and monitor glow follow their props (+0.5, +0.5). Door spotlight aims down the new doorway bay (x 1.5, behind z -2). |
| Dog (`Chin.tsx`) | Stays on the projects rug's front-right corner, roughly old position +0.5. |

- [ ] **Step 1: Write the failing tests** in `scene.test.ts`:

```ts
test("every floor prop stands inside the room", () => {
  const outside = SCENE.filter((p) => !p.mount && (
    Math.abs(p.position.x) > ROOM.half || Math.abs(p.position.z) > ROOM.half,
  )).map((p) => p.id);
  expect(outside).toEqual([]);
});
test("the bed runs along the left wall, not out from it", () => {
  const bed = SCENE.find((p) => p.id === "about:bed")!;
  expect([90, 270, -90]).toContain(bed.rotationY);
  // Turned, its 0.575 depth is what runs across x.
  expect(bed.position.x - 0.2875).toBeGreaterThanOrEqual(WALL_FACE);
  expect(bed.position.x - 0.2875).toBeLessThan(WALL_FACE + 0.1);
});
```

Then change `ROOM.size` to 4 (and its comment: five was still a box with nothing in the middle).

- [ ] **Step 2: Run `npx vitest run`.** Expected FAIL: the two new tests, plus Guitar, WallCross and Chin placement tests, and probably `wallArt.test.ts`.

- [ ] **Step 3: Repack** using the table above. Update the existing placement tests for what is now true. Don't loosen what they guard:
  - `Guitar.test.ts` "sits in the gap between the file cabinet and the bed": the guitar now sits past the bed's foot. Rewrite it to assert `guitar.z0 > bed footprint z1` and that the guitar is inside the room. Use the turned bed's footprint: at rotationY 90/270, w and d swap, and the test's `footprint` helper already handles yaw.
  - `WallCross.test.ts` "is beside the bed rather than on top of it": keep its intent against the turned bed (the cross is clear of the bed's head end, and clear of the poster).
  - `Chin.test.ts`: the same five guards against the moved rug, chair and briefcase.

- [ ] **Step 4: Run `npx vitest run`.** Expected: all pass, and `npx tsc --noEmit` is clean.

- [ ] **Step 5: Commit** — `git commit -m "Shrink the room to four tiles and turn the bed along the wall"`

---

### Task 3: Check it by eye and tune

Tests can't tell whether the room looks right. Use screenshots for that.

**Files:**
- Modify: only position values from Task 2, and the tests that pin them.
- Tool: `C:\Users\travi\AppData\Local\Temp\claude\4832bc33ae6720f5\e894394f-478e-4196-8ef5-df4fdd8afaa9\scratchpad\shot.cjs`. Run it with `node <script> <out.png>` while `npm run dev` is up on :3000. It enters the room and screenshots at 1440×900. Copy it and change `setViewport` for 390×844.

- [ ] **Step 1: Desktop screenshot.** Check that nothing intersects (especially bed/nightstand/bookcase/guitar and TV/bookshelf), that the bed's head end is against the nightstand, that the TV screen faces the viewer, that the door sits in its frame, and that no bare floor band is left in the foreground.
- [ ] **Step 2: Phone screenshot (390×844).** Check that all six signs are on screen and the room fills most of the width.
- [ ] **Step 3: Open each section.** In the script, before the screenshot, click each sign (`.room-sign` elements). Check that the camera frames that object with nothing in front of it. Do the same with one certificate and one hackathon anchor through the panel list.
- [ ] **Step 4: Tune and repeat.** For each problem, adjust the value, rerun `npx vitest run`, and screenshot again until Steps 1–3 hold.
- [ ] **Step 5: Commit** — `git commit -m "Tune the four-tile layout by eye"`. Save the final desktop and phone screenshots to the scratchpad and report their paths.
