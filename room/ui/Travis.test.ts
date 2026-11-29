import { describe, expect, test } from "vitest";
import { TRAVIS_PLACEMENT } from "./Travis";
import { ROOM, SCENE } from "../data/scene";

/*
  Travis, on a beanbag in the gaming corner with the guitar in his lap.

  He is placed by hand, so the relationships that keep him in the room and out
  of the furniture are stated here: a figure the size of a person is the
  largest hand-built thing in the room, and it would happily stand inside the
  console's stool or hang over the edge of the floor without complaint.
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

/** The circle the beanbag and everything on it fits in, as a box. */
function travisBox(): Box {
  const { at, radius } = TRAVIS_PLACEMENT;
  return { x0: at.x - radius, x1: at.x + radius, z0: at.z - radius, z1: at.z + radius };
}

const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;

describe("Travis playing the guitar", () => {
  test("sits on the floor", () => {
    expect(TRAVIS_PLACEMENT.at.y).toBe(0);
  });

  test("is inside the room, beanbag and all", () => {
    const box = travisBox();
    expect(box.x0).toBeGreaterThan(-ROOM.half);
    expect(box.x1).toBeLessThan(ROOM.half);
    expect(box.z0).toBeGreaterThan(-ROOM.half);
    expect(box.z1).toBeLessThan(ROOM.half);
  });

  test("is not inside the console's stool or on the controller", () => {
    expect(overlaps(travisBox(), propBox("hackathons:footrest"))).toBe(false);
    expect(overlaps(travisBox(), propBox("hackathons:controller"))).toBe(false);
  });

  /*
    Facing into the open corner, which is where the camera is. Turned away he
    would be a black mop of hair and a guitar neck sticking out of it.
  */
  test("faces the camera's quadrant, so his face and the guitar show", () => {
    expect(TRAVIS_PLACEMENT.facing).toBeGreaterThan(0);
    expect(TRAVIS_PLACEMENT.facing).toBeLessThan(90);
  });

  /*
    A seated adult: head somewhere around a metre off the floor on a low
    beanbag. Much shorter is a child; much taller and he is standing up
    through the cushion.
  */
  test("is the height of someone sitting on a beanbag", () => {
    expect(TRAVIS_PLACEMENT.headTop).toBeGreaterThan(0.95);
    expect(TRAVIS_PLACEMENT.headTop).toBeLessThan(1.3);
  });
});
