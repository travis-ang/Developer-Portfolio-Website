"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GuitarShape } from "./Guitar";
import { usePrefersReducedMotion } from "./Typewriter";

/*
  Travis, slouched back in a beanbag at the front of the gaming corner,
  playing the guitar, with notes drifting up out of it.

  Built from boxes for the same reason the dog and the cross are: the pack has
  no people in it, and flat Lambert blocks keep him in the room's voxel
  language. Drawn from the About Me portrait, and the first version - a head,
  a shirt and two eyes - looked like nobody, so this one is built at a finer
  grain, around 2-3cm a block, where the things that make it him can land:

  - black hair with volume on top and a fringe swept forward over the
    forehead in uneven strands, cut short over the ears
  - a face that narrows to the jaw, with brows, a nose and a wide smile
  - a loose cream T-shirt with a small print on the chest
  - wide black trousers and white trainers

  He is scenery, like the dog: no binding, no sign. scene.ts keeps exactly six
  things clickable.

  Modelled facing +z, then turned toward the camera by the outer group.
*/

const SHIRT = "#ece5d5";
const SHIRT_SHADE = "#d6cdba";
const PRINT = "#6d6658";
const TROUSERS = "#1c1c21";
const TROUSERS_SHADE = "#141418";
const SKIN = "#e8b68c";
const SKIN_SHADE = "#d49f76";
const HAIR = "#17120f";
const HAIR_LIGHT = "#2a221d";
const BROW = "#1f1814";
const EYE = "#4a3128";
const MOUTH = "#8c4436";
const TEETH = "#f4efe6";
const SHOES = "#eeebe4";
const SOLE = "#b9b4aa";
const BEANBAG = "#4f5f8f";
const BEANBAG_SHADE = "#3f4d77";
const NOTE = "#ffd98a";

/*
  Where he sits and which way he looks. Everything - beanbag, legs stretched
  out in front, the guitar neck reaching past his left side - fits within
  RADIUS of the centre, which is what Travis.test.ts keeps clear of the stool,
  the controller and the edge of the floor.
*/
const AT = { x: 0.4, y: 0, z: 1.4 };
const FACING = 45;
const RADIUS = 0.42;

/*
  The lean. The torso, head, arms and guitar hang off one pivot at the hips
  and tip back together into the beanbag; the legs stay on the floor. Pitched
  about x, so a negative angle takes his shoulders toward -z, into the back of
  the bag.
*/
const HIPS: [number, number, number] = [0, 0.32, -0.06];
const LEAN = -22;

/** Hips to crown along the leaning spine, and the crown's height that gives. */
const SPINE_TO_CROWN = 0.77;
const HEAD_TOP = HIPS[1] + SPINE_TO_CROWN * Math.cos((LEAN * Math.PI) / 180);

const DEG = Math.PI / 180;

/** A box, so the figure below reads as a list of parts and not of meshes. */
function Block({
  at,
  size,
  color,
  turn,
}: {
  at: [number, number, number];
  size: [number, number, number];
  color: string;
  /** Pitch and yaw in degrees, for the few parts that are not square on. */
  turn?: [number, number];
}) {
  return (
    <mesh position={at} rotation={turn ? [turn[0] * DEG, turn[1] * DEG, 0] : undefined}>
      <boxGeometry args={size} />
      <meshLambertMaterial color={color} />
    </mesh>
  );
}

function Beanbag() {
  return (
    <group>
      {/* A squat, wide base, a seat dished in by sitting, and bulging sides. */}
      <Block at={[0, 0.08, 0]} size={[0.62, 0.16, 0.62]} color={BEANBAG} />
      <Block at={[0, 0.185, 0.07]} size={[0.48, 0.05, 0.4]} color={BEANBAG_SHADE} />
      {[-1, 1].map((side) => (
        <Block key={`side-${side}`} at={[side * 0.27, 0.22, 0.02]} size={[0.09, 0.14, 0.5]} color={BEANBAG} />
      ))}
      {/* The back, slumped the way he is, and rolled over at the top. */}
      <Block at={[0, 0.36, -0.25]} size={[0.58, 0.4, 0.2]} color={BEANBAG} turn={[-18, 0]} />
      <Block at={[0, 0.56, -0.33]} size={[0.5, 0.08, 0.16]} color={BEANBAG_SHADE} turn={[-18, 0]} />
    </group>
  );
}

function Legs() {
  return (
    <group>
      <Block at={[0, 0.27, -0.03]} size={[0.34, 0.13, 0.25]} color={TROUSERS} />
      {/*
        Legs out in front, one knee drawn up a little more than the other -
        symmetrical legs on a seated figure read as a mannequin.
      */}
      {[
        { side: 1, knee: 14, reach: 0 },
        { side: -1, knee: 6, reach: 0.04 },
      ].map(({ side, knee, reach }) => (
        <group key={`leg-${side}`}>
          <Block at={[side * 0.09, 0.3, 0.17]} size={[0.145, 0.13, 0.36]} color={TROUSERS} turn={[-knee, 0]} />
          {/* Wide-legged: the shin widens toward the hem. */}
          <Block at={[side * 0.09, 0.18, 0.41 + reach]} size={[0.13, 0.26, 0.13]} color={TROUSERS} turn={[-12, 0]} />
          <Block at={[side * 0.09, 0.07, 0.46 + reach]} size={[0.15, 0.06, 0.15]} color={TROUSERS_SHADE} />
          {/* White trainers with a grey sole. */}
          <Block at={[side * 0.09, 0.04, 0.53 + reach]} size={[0.12, 0.055, 0.21]} color={SHOES} />
          <Block at={[side * 0.09, 0.008, 0.53 + reach]} size={[0.125, 0.016, 0.215]} color={SOLE} />
        </group>
      ))}
    </group>
  );
}

function Head() {
  return (
    <group position={[0, 0.48, 0.01]} rotation={[8 * DEG, 0, 0]}>
      {/* Skull, and a jaw that narrows to the chin. */}
      <Block at={[0, 0.15, 0]} size={[0.22, 0.16, 0.22]} color={SKIN} />
      <Block at={[0, 0.045, 0.005]} size={[0.18, 0.07, 0.2]} color={SKIN} />
      <Block at={[0, 0.005, 0.02]} size={[0.11, 0.025, 0.15]} color={SKIN_SHADE} />
      {[-1, 1].map((side) => (
        <group key={`face-${side}`}>
          <Block at={[side * 0.116, 0.11, -0.005]} size={[0.025, 0.06, 0.045]} color={SKIN_SHADE} />
          {/*
            Eyes closed and smiling, an upturned arc of three pixels each, the
            way someone looks lost in a song. Solid dark squares stared out of
            the face and read as creepy; at this size a pupil cannot be drawn
            any smaller than a black hole, so the arc says more with less.
          */}
          <Block at={[side * 0.05, 0.13, 0.111]} size={[0.018, 0.01, 0.01]} color={EYE} />
          <Block at={[side * 0.05 - 0.017, 0.122, 0.111]} size={[0.012, 0.01, 0.01]} color={EYE} />
          <Block at={[side * 0.05 + 0.017, 0.122, 0.111]} size={[0.012, 0.01, 0.01]} color={EYE} />
          <Block at={[side * 0.052, 0.158, 0.111]} size={[0.05, 0.013, 0.012]} color={BROW} />
          {/* The corners of the smile, turned up. */}
          <Block at={[side * 0.042, 0.06, 0.107]} size={[0.014, 0.014, 0.01]} color={MOUTH} />
          {/* A touch of shade at the cheekbones gives the face a plane. */}
          <Block at={[side * 0.08, 0.085, 0.108]} size={[0.035, 0.03, 0.006]} color={SKIN_SHADE} />
        </group>
      ))}
      <Block at={[0, 0.09, 0.118]} size={[0.028, 0.04, 0.016]} color={SKIN_SHADE} />
      {/* A wide smile, teeth showing, as in the photo. */}
      <Block at={[0, 0.05, 0.106]} size={[0.07, 0.022, 0.01]} color={MOUTH} />
      <Block at={[0, 0.055, 0.109]} size={[0.056, 0.01, 0.008]} color={TEETH} />

      {/*
        Hair. Volume on top, built up in uneven tufts so the crown is not a
        flat lid; a fringe swept forward in strands of different lengths,
        stopping just above the brows; short over the ears; full at the back.
        The uneven edges are the whole likeness - a clean block reads as a hat.
      */}
      <Block at={[0, 0.245, -0.01]} size={[0.24, 0.05, 0.24]} color={HAIR} />
      {(
        [
          [-0.07, 0.275, 0.04, 0.07],
          [0.03, 0.28, 0.06, 0.08],
          [0.08, 0.27, -0.03, 0.06],
          [-0.03, 0.272, -0.07, 0.07],
        ] as const
      ).map(([x, y, z, s], i) => (
        <Block key={`tuft-${i}`} at={[x, y, z]} size={[s, 0.03, s]} color={i % 2 ? HAIR_LIGHT : HAIR} />
      ))}
      <Block at={[0, 0.205, 0.105]} size={[0.23, 0.05, 0.04]} color={HAIR} />
      {(
        [
          [-0.075, 0.175, 0.05],
          [-0.02, 0.17, 0.055],
          [0.035, 0.178, 0.045],
          [0.085, 0.183, 0.04],
        ] as const
      ).map(([x, y, w], i) => (
        <Block key={`fringe-${i}`} at={[x, y, 0.118]} size={[w, 0.035, 0.025]} color={i === 1 ? HAIR_LIGHT : HAIR} />
      ))}
      {[-1, 1].map((side) => (
        <Block key={`temple-${side}`} at={[side * 0.118, 0.18, -0.01]} size={[0.03, 0.09, 0.2]} color={HAIR} />
      ))}
      <Block at={[0, 0.16, -0.115]} size={[0.23, 0.17, 0.04]} color={HAIR} />
    </group>
  );
}

/*
  The guitar across his middle, in the leaning frame so it tips back with him.
  GuitarShape stands on its foot with its face toward +x; a quarter turn about
  y faces it at the camera and 70 degrees about z lays the neck out to his
  left and a little up. The offset puts the lower bout over his right hip.
*/
const GUITAR_AT: [number, number, number] = [0.38, 0.02, 0.2];
const GUITAR_TILT = 70;

function UpperBody() {
  return (
    <group position={HIPS} rotation={[LEAN * DEG, 0, 0]}>
      {/* A loose T-shirt: waist, chest, shoulders, with shade down the sides. */}
      <Block at={[0, 0.06, 0]} size={[0.32, 0.12, 0.19]} color={SHIRT} />
      <Block at={[0, 0.25, 0]} size={[0.36, 0.26, 0.2]} color={SHIRT} />
      <Block at={[0, 0.39, 0]} size={[0.4, 0.05, 0.2]} color={SHIRT} />
      {[-1, 1].map((side) => (
        <Block key={`flank-${side}`} at={[side * 0.181, 0.2, 0]} size={[0.004, 0.24, 0.2]} color={SHIRT_SHADE} />
      ))}
      {/* The small two-line print on the chest. */}
      <Block at={[0.01, 0.31, 0.101]} size={[0.07, 0.012, 0.004]} color={PRINT} />
      <Block at={[0.01, 0.292, 0.101]} size={[0.055, 0.01, 0.004]} color={PRINT} />
      <Block at={[0, 0.425, 0.0]} size={[0.13, 0.025, 0.12]} color={SHIRT_SHADE} />
      <Block at={[0, 0.455, 0]} size={[0.095, 0.05, 0.09]} color={SKIN} />

      <Head />

      {/* Right arm: short sleeve, upper arm down, forearm across to strum. */}
      <Block at={[0.215, 0.34, 0]} size={[0.11, 0.1, 0.13]} color={SHIRT} />
      <Block at={[0.235, 0.22, 0.02]} size={[0.08, 0.15, 0.085]} color={SKIN} />
      <Block at={[0.17, 0.15, 0.15]} size={[0.075, 0.075, 0.2]} color={SKIN} turn={[0, -35]} />
      <Block at={[0.085, 0.135, 0.265]} size={[0.07, 0.07, 0.07]} color={SKIN_SHADE} />

      {/* Left arm: down and forward, hand closed round the neck. */}
      <Block at={[-0.215, 0.34, 0]} size={[0.11, 0.1, 0.13]} color={SHIRT} />
      <Block at={[-0.24, 0.23, 0.03]} size={[0.08, 0.14, 0.085]} color={SKIN} />
      <Block at={[-0.29, 0.2, 0.15]} size={[0.075, 0.075, 0.19]} color={SKIN} turn={[0, 25]} />
      <Block at={[-0.32, 0.26, 0.245]} size={[0.07, 0.08, 0.07]} color={SKIN_SHADE} />

      <group position={GUITAR_AT} rotation={[0, 0, GUITAR_TILT * DEG]}>
        <group rotation={[0, -Math.PI / 2, 0]}>
          <GuitarShape />
        </group>
      </group>
    </group>
  );
}

/*
  Notes drifting up from the soundhole, so the room shows he is playing rather
  than holding a guitar. Four of them on a loop, each a quarter of a cycle
  behind the last: they rise, sway, grow a little and fade out. Two are single
  eighth notes and two are a beamed pair, so the stream does not read as one
  shape repeated.

  Unlit, like the monitor's screen, so they glow against the room. With
  reduced motion they hold still at staggered heights rather than vanish - the
  notes are the point, the drift is the decoration.
*/
// Out past his right shoulder, so the stream rises beside his face, not over it.
const NOTE_FROM: [number, number, number] = [0.34, 0.6, 0.28];
const NOTE_RISE = 0.85;
const NOTE_CYCLE = 4.2;
const NOTES = 4;

function NoteShape({ beamed }: { beamed: boolean }) {
  const parts: { at: [number, number, number]; size: [number, number, number] }[] = beamed
    ? [
        { at: [0, 0, 0], size: [0.05, 0.038, 0.016] },
        { at: [0.09, 0.02, 0], size: [0.05, 0.038, 0.016] },
        { at: [0.02, 0.06, 0], size: [0.011, 0.11, 0.016] },
        { at: [0.11, 0.08, 0], size: [0.011, 0.11, 0.016] },
        { at: [0.065, 0.125, 0], size: [0.1, 0.022, 0.016] },
      ]
    : [
        { at: [0, 0, 0], size: [0.05, 0.038, 0.016] },
        { at: [0.02, 0.06, 0], size: [0.011, 0.11, 0.016] },
        { at: [0.038, 0.1, 0], size: [0.03, 0.018, 0.016] },
        { at: [0.045, 0.08, 0], size: [0.014, 0.02, 0.016] },
      ];
  return (
    <>
      {parts.map((p, i) => (
        <mesh key={i} position={p.at}>
          <boxGeometry args={p.size} />
          <meshBasicMaterial color={NOTE} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

function MusicNotes() {
  const reduced = usePrefersReducedMotion();
  const groups = useRef<(THREE.Group | null)[]>([]);
  const place = (i: number, t: number) => {
    const g = groups.current[i];
    if (!g) return;
    const sway = Math.sin(t * Math.PI * 2 + i * 1.7) * 0.07;
    g.position.set(
      NOTE_FROM[0] + sway + t * 0.18 + (i % 2 ? 0.04 : -0.02),
      NOTE_FROM[1] + t * NOTE_RISE,
      NOTE_FROM[2] + t * 0.08,
    );
    g.rotation.z = Math.sin(t * Math.PI * 2 + i) * 0.25;
    g.scale.setScalar(0.7 + t * 0.4);
    // In over the first 15% of the rise, out over the last 35%.
    const opacity = Math.min(1, t / 0.15, (1 - t) / 0.35);
    g.traverse((o) => {
      if (o instanceof THREE.Mesh) (o.material as THREE.MeshBasicMaterial).opacity = opacity;
    });
  };

  useFrame(({ clock }) => {
    for (let i = 0; i < NOTES; i++) {
      const t = reduced ? 0.15 + i * 0.18 : (clock.elapsedTime / NOTE_CYCLE + i / NOTES) % 1;
      place(i, t);
    }
  });

  return (
    <group>
      {Array.from({ length: NOTES }, (_, i) => (
        <group key={i} ref={(g) => void (groups.current[i] = g)}>
          <NoteShape beamed={i % 2 === 1} />
        </group>
      ))}
    </group>
  );
}

export function Travis() {
  return (
    <group position={[AT.x, AT.y, AT.z]} rotation={[0, FACING * DEG, 0]} name="travis">
      <Beanbag />
      <Legs />
      <UpperBody />
      <MusicNotes />
    </group>
  );
}

/** Read by Travis.test.ts, which keeps him in the room and out of the furniture. */
export const TRAVIS_PLACEMENT = { at: AT, facing: FACING, radius: RADIUS, headTop: HEAD_TOP } as const;
