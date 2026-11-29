import { describe, expect, test } from "vitest";
import { BEANBAG_PLACEMENT } from "./Beanbag";
import { ROOM, SCENE } from "../data/scene";

/*
  The beanbag at the front of the gaming corner, with the guitar lying back on
  it. Placed by hand, so the relationships that keep it in the room, out of
  the furniture, and the guitar on it rather than through it are stated here.
*/
const SIZE: Record<string, { w: number; d: number }> = {
  footrest: { w: 0.525, d: 0.55 },
  nes_controller: { w: 0.125, d: 0.225 },
};

interface Box {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

function propBox(id: string): Box {
  const prop = SCENE.find((p) => p.id === id)!;
  const { w, d } = SIZE[prop.model];
  // Generous: the larger half-extent both ways, so any yaw is covered.
  const r = Math.max(w, d) / 2;
  return { x0: prop.position.x - r, x1: prop.position.x + r, z0: prop.position.z - r, z1: prop.position.z + r };
}

/** The circle the beanbag and the guitar on it fit in, as a box. */
function beanbagBox(): Box {
  const { at, radius } = BEANBAG_PLACEMENT;
  return { x0: at.x - radius, x1: at.x + radius, z0: at.z - radius, z1: at.z + radius };
}

const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;

describe("the beanbag in the gaming corner", () => {
  test("sits on the floor", () => {
    expect(BEANBAG_PLACEMENT.at.y).toBe(0);
  });

  test("is inside the room, guitar and all", () => {
    const box = beanbagBox();
    expect(box.x0).toBeGreaterThan(-ROOM.half);
    expect(box.x1).toBeLessThan(ROOM.half);
    expect(box.z0).toBeGreaterThan(-ROOM.half);
    expect(box.z1).toBeLessThan(ROOM.half);
  });

  test("is not inside the console's stool or on the controller", () => {
    expect(overlaps(beanbagBox(), propBox("hackathons:footrest"))).toBe(false);
    expect(overlaps(beanbagBox(), propBox("hackathons:controller"))).toBe(false);
  });

  test("faces the camera's quadrant, so the guitar's face shows", () => {
    expect(BEANBAG_PLACEMENT.facing).toBeGreaterThan(0);
    expect(BEANBAG_PLACEMENT.facing).toBeLessThan(90);
  });

  /*
    Resting on the seat and lying back into the bag: its foot on the cushion,
    not the floor and not past the bag's edge, and tipped back far enough to be
    lying on it but not so far it is flat or standing upright.
  */
  test("holds the guitar on its seat, lying back against it", () => {
    const { guitar, seat, halfWidth } = BEANBAG_PLACEMENT;
    expect(guitar.foot[1]).toBeGreaterThanOrEqual(seat - 0.03);
    expect(Math.abs(guitar.foot[0])).toBeLessThan(halfWidth);
    expect(Math.abs(guitar.foot[2])).toBeLessThan(halfWidth);
    expect(guitar.lean).toBeGreaterThan(20);
    expect(guitar.lean).toBeLessThan(55);
  });
});
