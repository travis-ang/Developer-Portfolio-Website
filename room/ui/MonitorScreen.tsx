"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { cardImageOf } from "@/constants/pages/types";
import { resolveBinding } from "../data/bindings";
import { SCENE } from "../data/scene";
import { useRoom } from "../engine/roomState";

/*
  The desk monitor shows whatever is currently open.

  It is a small thing doing a large amount of work: while you read the panel,
  the room visibly answers you. Without it the camera move is the only feedback
  that the room noticed, and the illusion thins.

  The loaded texture is kept alongside the source it came from, and the screen
  is derived from whether those still agree. Clearing it in the effect instead
  would be a synchronous setState in an effect body, and would also flash the
  idle colour for a frame every time you moved between two projects.
*/
const IDLE_COLOUR = "#12305a";

/*
  Where the screen sits, worked from the monitor rather than written down.

  It used to be a fixed point, [1.2, 1.14, -4.06], which was behind the back
  wall and nowhere near the monitor - invisible only because the wall was big
  enough to hide it. Shrinking the room uncovered it as a blue slab floating
  outside beside the door. Measuring from the monitor's own entry in SCENE
  means moving the desk moves the screen with it.

  computer_screen is 0.475 tall and 0.10 thick along its own x, with its panel
  facing its own +x. Turned by rotationY, that face points along
  (cos r, -sin r) - three's yaw - so the plane sits just proud of it along
  that line, and turns a quarter further than the monitor because a plane
  faces its own +z, not +x.
*/
const MONITOR = SCENE.find((p) => p.id === "projects:monitor")!;
const YAW = MONITOR.rotationY * (Math.PI / 180);
const AT = {
  x: MONITOR.position.x + 0.056 * Math.cos(YAW),
  y: MONITOR.position.y + 0.29,
  z: MONITOR.position.z - 0.056 * Math.sin(YAW),
};
const SIZE = { w: 0.5, h: 0.28 };

/** Read by MonitorScreen.test.ts, which checks the screen is on the monitor. */
export const SCREEN_PLACEMENT = { at: AT, size: SIZE } as const;

interface Loaded {
  src: string;
  texture: THREE.Texture;
}

export function MonitorScreen() {
  const { state } = useRoom();
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const content = state.item ? resolveBinding(state.item) : undefined;
  const src = content?.kind === "project" ? cardImageOf(content.data) : undefined;

  useEffect(() => {
    if (!src) return;

    let live = true;
    new THREE.TextureLoader().loadAsync(src).then((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      if (live) setLoaded({ src, texture });
      else texture.dispose();
    });

    return () => {
      live = false;
    };
  }, [src]);

  const texture = loaded && loaded.src === src ? loaded.texture : null;

  return (
    <mesh position={[AT.x, AT.y, AT.z]} rotation={[0, YAW + Math.PI / 2, 0]}>
      <planeGeometry args={[SIZE.w, SIZE.h]} />
      {/* Unlit, so the screen reads as emitting rather than being lit. */}
      <meshBasicMaterial
        map={texture ?? undefined}
        color={texture ? "#ffffff" : IDLE_COLOUR}
        toneMapped={false}
      />
    </mesh>
  );
}
