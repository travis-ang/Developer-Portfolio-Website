import { describe, expect, test } from "vitest";
import { MODELS } from "./models";
import { ARCHITECTURE, INTERACTIVE, ROOM, SCENE, WALL_FACE } from "./scene";
import { ZONE_ORDER, ZONES } from "./zones";

const models = new Set<string>(MODELS);

describe("the scene manifest", () => {
  test("every prop uses a vendored model", () => {
    const strays = [...SCENE, ...ARCHITECTURE].filter((p) => !models.has(p.model));
    expect(strays.map((p) => `${p.id} -> ${p.model}`)).toEqual([]);
  });

  test("every prop id is unique", () => {
    const ids = [...SCENE, ...ARCHITECTURE].map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("every prop belongs to a real zone", () => {
    const strays = [...SCENE, ...ARCHITECTURE].filter((p) => !(p.zone in ZONES));
    expect(strays.map((p) => p.id)).toEqual([]);
  });

  test("every zone has at least one interactive prop, or it is invisible to a visitor", () => {
    for (const zone of ZONE_ORDER) {
      expect(
        INTERACTIVE.filter((p) => p.zone === zone).length,
        `zone "${zone}" has nothing to click`,
      ).toBeGreaterThan(0);
    }
  });

  test("architecture is never interactive", () => {
    expect(ARCHITECTURE.filter((p) => p.binding)).toEqual([]);
  });

  test("no two zone floors overlap", () => {
    // Overlapping carpets would make click-a-carpet-to-enter-a-zone ambiguous.
    const boxes = ZONE_ORDER.map((id) => {
      const z = ZONES[id];
      return {
        id,
        x0: z.origin.x - z.size.w / 2,
        x1: z.origin.x + z.size.w / 2,
        z0: z.origin.z - z.size.d / 2,
        z1: z.origin.z + z.size.d / 2,
      };
    });
    const clashes: string[] = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1) {
          clashes.push(`${a.id} overlaps ${b.id}`);
        }
      }
    }
    expect(clashes).toEqual([]);
  });
});

/*
  The window and the doorway are picked by bay, so they survive a change to
  ROOM.size. They used to be picked by hard-coded offsets that only matched a
  five-tile wall: at four tiles neither matched and both vanished silently.
*/
describe("the walls", () => {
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
});

describe("the floor plan", () => {
  // Wall art is placed on a wall face, not a floor position, so it is left to
  // wallArt.test.ts.
  test("every floor prop stands inside the room", () => {
    const outside = SCENE.filter(
      (p) => !p.mount && (Math.abs(p.position.x) > ROOM.half || Math.abs(p.position.z) > ROOM.half),
    ).map((p) => p.id);
    expect(outside).toEqual([]);
  });

  /*
    bedsingle is 1.10 long along its own x. Unturned, that length runs out from
    the left wall into the middle of the room, which is how the bed ended up
    looking like a cot parked sideways. Turned a quarter, its 0.575 depth is
    what runs across x, and its back edge should be against the wall.
  */
  test("the bed runs along the left wall, not out from it", () => {
    const bed = SCENE.find((p) => p.id === "about:bed")!;
    expect([90, 270, -90]).toContain(bed.rotationY);
    expect(bed.position.x - 0.2875).toBeGreaterThanOrEqual(WALL_FACE);
    expect(bed.position.x - 0.2875).toBeLessThan(WALL_FACE + 0.1);
  });
});
