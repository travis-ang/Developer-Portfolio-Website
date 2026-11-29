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

/*
  Collisions the render would show but nothing else would catch. Sizes are
  measured from the vendored FBX files and divided by MODEL_SCALE, the same way
  wallArt.test.ts does it; a quarter turn swaps a model's x and z.
*/
describe("nothing is buried in anything else", () => {
  test("no two rugs overlap, measured at their real size rather than the zone box", () => {
    // Rugs render at native size, all at the same height, so any overlap is a
    // coplanar seam that flickers as the camera moves.
    const RUG: Record<string, { w: number; d: number }> = {
      carpet_blue: { w: 1.55, d: 2.1 },
      carpetred: { w: 0.775, d: 1.125 },
      carpetcolored: { w: 1.9, d: 1.375 },
      carpetgreen: { w: 0.425, d: 0.65 },
    };
    const boxes = ZONE_ORDER.map((id) => {
      const z = ZONES[id];
      const { w, d } = RUG[z.carpet];
      return { id, x0: z.origin.x - w / 2, x1: z.origin.x + w / 2, z0: z.origin.z - d / 2, z1: z.origin.z + d / 2 };
    });
    const clashes: string[] = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1) clashes.push(`${a.id} rug overlaps ${b.id} rug`);
      }
    }
    expect(clashes).toEqual([]);
  });

  /*
    The camera looks in over the open corner at 30 degrees, so from any point
    the line back to it climbs tan(30) * sqrt(2) = 0.816 for every step of one
    along both x and z. A cartridge whose line passes through the stool below
    its top is hidden behind it - which is what choosing that hackathon in the
    panel would fly the camera to.
  */
  test("no cartridge is hidden behind the console's stool", () => {
    const stool = SCENE.find((p) => p.id === "hackathons:footrest")!;
    // footrest is 0.525 x 0.425 x 0.550, and the console adds about 0.1 on top.
    const box = {
      x0: stool.position.x - 0.2625, x1: stool.position.x + 0.2625,
      z0: stool.position.z - 0.275, z1: stool.position.z + 0.275, top: 0.525,
    };
    const hidden = SCENE.filter((p) => p.id.startsWith("hackathons:cart-")).filter((cart) => {
      for (let t = 0; t <= 3; t += 0.01) {
        const x = cart.position.x + t;
        const z = cart.position.z + t;
        const y = 0.02 + 0.816 * t;
        if (y > box.top) return false;
        if (x > box.x0 && x < box.x1 && z > box.z0 && z < box.z1) return true;
      }
      return false;
    }).map((p) => p.id);
    expect(hidden).toEqual([]);
  });
});

/*
  The desk's things, on the desk. The lamp, a speaker and a cup used to hover
  beside it against the wall, because they were placed by eye against a desk
  whose real footprint nobody had measured: desk is 0.675 x 0.75 x 1.275, and
  turned along the wall its 1.275 runs across x.
*/
describe("the desk", () => {
  const desk = SCENE.find((p) => p.id === "projects:desk")!;
  const turned = desk.rotationY % 180 !== 0;
  const halfX = (turned ? 1.275 : 0.675) / 2;
  const halfZ = (turned ? 0.675 : 1.275) / 2;
  const onTop = ["projects:monitor", "projects:keyboard", "projects:mouse", "projects:lamp", "projects:cup", "clutter:book-blue"];

  /*
    The chair model's seat faces its own -x, which is easy to get wrong: it is
    nearly square, and it took three tries - side-on at 180 and 0, back to the
    desk at 90 - to see which way it sits. Turned by three's yaw, that facing
    is (-cos r, sin r), and it should point at the desk.
  */
  test("has its chair facing it", () => {
    const chair = SCENE.find((p) => p.id === "projects:chair")!;
    const r = (chair.rotationY * Math.PI) / 180;
    const toDesk = { x: desk.position.x - chair.position.x, z: desk.position.z - chair.position.z };
    expect(-Math.cos(r) * toDesk.x + Math.sin(r) * toDesk.z).toBeGreaterThan(0.5);
  });

  test("runs along the back wall under the window", () => {
    expect(turned).toBe(true);
    expect(desk.position.x).toBeCloseTo(-ROOM.half + 1.5);
  });

  test("everything meant to be on it is on its top, inside its edges", () => {
    const off = onTop
      .map((id) => SCENE.find((p) => p.id === id)!)
      .filter(
        (p) =>
          Math.abs(p.position.y - 0.75) > 0.01 ||
          Math.abs(p.position.x - desk.position.x) > halfX ||
          Math.abs(p.position.z - desk.position.z) > halfZ,
      )
      .map((p) => p.id);
    expect(off).toEqual([]);
  });
});
