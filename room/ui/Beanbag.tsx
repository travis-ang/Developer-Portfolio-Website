"use client";

import { GuitarShape } from "./Guitar";

/*
  A beanbag at the front of the gaming corner, with the guitar lying back on
  it where someone left it mid-song.

  This spot held a voxel figure of Travis playing the guitar for a while; at
  this scale the figure never looked like him, and an empty beanbag with the
  guitar on it says the same thing - someone sits here and plays - without
  asking a few dozen boxes to be a likeness.

  Boxes rather than a pack model, like the dog and the guitar itself: the pack
  has no soft furniture. It is scenery - no binding, no sign. scene.ts keeps
  exactly six things clickable.

  Modelled facing +z, then turned toward the camera by the outer group.
*/

const BEANBAG = "#4f5f8f";
const BEANBAG_SHADE = "#3f4d77";

/*
  Where it sits and which way it faces. The bag is 0.62 square, so its corners
  reach 0.44 from the centre; the guitar stays inside that. Beanbag.test.ts
  keeps the circle clear of the stool, the controller and the edge of the
  floor.
*/
const AT = { x: 0.4, y: 0, z: 1.4 };
const FACING = 45;
const HALF_WIDTH = 0.31;
const RADIUS = 0.44;

/** The top of the dished seat. */
const SEAT = 0.21;

/*
  The guitar, foot on the front of the seat, lying back into the bag.
  GuitarShape stands on its foot with its face toward +x: a quarter turn about
  y faces it at the camera, and pitching it back by LEAN lays it against the
  backrest. 38 degrees is where the back of the body meets the cushion rather
  than floating in front of it or sinking into it.
*/
const GUITAR_FOOT: [number, number, number] = [0, SEAT - 0.01, 0.18];
const GUITAR_LEAN = 38;

const DEG = Math.PI / 180;

/** A box, so the bag below reads as a list of parts and not of meshes. */
function Block({
  at,
  size,
  color,
  pitch,
}: {
  at: [number, number, number];
  size: [number, number, number];
  color: string;
  pitch?: number;
}) {
  return (
    <mesh position={at} rotation={pitch ? [pitch * DEG, 0, 0] : undefined}>
      <boxGeometry args={size} />
      <meshLambertMaterial color={color} />
    </mesh>
  );
}

export function Beanbag() {
  return (
    <group position={[AT.x, AT.y, AT.z]} rotation={[0, FACING * DEG, 0]} name="hackathons:beanbag">
      {/* A squat, wide base, a seat dished in by sitting, and bulging sides. */}
      <Block at={[0, 0.08, 0]} size={[HALF_WIDTH * 2, 0.16, HALF_WIDTH * 2]} color={BEANBAG} />
      <Block at={[0, 0.185, 0.07]} size={[0.48, 0.05, 0.4]} color={BEANBAG_SHADE} />
      {[-1, 1].map((side) => (
        <Block key={`side-${side}`} at={[side * 0.27, 0.22, 0.02]} size={[0.09, 0.14, 0.5]} color={BEANBAG} />
      ))}
      {/* The back, slumped, and rolled over at the top. */}
      <Block at={[0, 0.36, -0.25]} size={[0.58, 0.4, 0.2]} color={BEANBAG} pitch={-18} />
      <Block at={[0, 0.56, -0.33]} size={[0.5, 0.08, 0.16]} color={BEANBAG_SHADE} pitch={-18} />

      <group position={GUITAR_FOOT} rotation={[-GUITAR_LEAN * DEG, 0, 0]}>
        <group rotation={[0, -Math.PI / 2, 0]}>
          <GuitarShape />
        </group>
      </group>
    </group>
  );
}

/** Read by Beanbag.test.ts, which keeps it in the room and the guitar on it. */
export const BEANBAG_PLACEMENT = {
  at: AT,
  facing: FACING,
  radius: RADIUS,
  halfWidth: HALF_WIDTH,
  seat: SEAT,
  guitar: { foot: GUITAR_FOOT, lean: GUITAR_LEAN },
} as const;
