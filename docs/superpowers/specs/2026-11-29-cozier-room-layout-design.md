# A cozier room layout

## Why

The room reads as strange and too spacious rather than comfy. Two things
cause most of that:

- The bed (`about:bed`) sticks straight out from the left wall into the
  middle of the room, like a cot parked sideways. The comment above it in
  `room/data/scene.ts` says it runs along the wall; at `rotationY: 0` it does
  not, because `bedsingle` is 1.10 long along its own x.
- Everything hugs the two back walls, so the front half of the 5×5 floor is
  bare boards. The TV stands on a table in that empty floor facing away from
  the viewer, with the console and cartridges strewn around it, so the
  hackathons corner reads as a gap rather than a place to sit.

## Goals

- The bed runs lengthwise along the left wall, head in the corner by the tall
  bookcase, the way a single bed sits in a small bedroom.
- The TV backs onto a wall, with the console, cartridges, controller and a rug
  in front of it, so the gaming area reads as a spot you would sit in.
- The floor shrinks from 5×5 to about 4×4, so the empty foreground goes away
  and everything sits closer together.

## Non-goals

- No new models. The House & Office pack is no longer in Downloads, so this
  uses only what `room/data/models.ts` already vendors.
- No lighting or colour changes. Those can follow separately if the room
  still feels cold once it is rearranged.
- No change to what is clickable: still exactly six objects, one per section,
  with the same `binding` and `anchorFor` values.

## Anti-goals

- A tighter room where things overlap, clip through walls, or hide a sign or
  a clickable object behind another.
- Losing the window over the desk or the doorway in the back wall.

## Approach

The room stays a two-wall dollhouse with the open corner toward the camera.
The layout is redone in place: `ROOM.size` drops to 4 and every hand-placed
position is repacked to fit.

Other approaches considered:

- Keep 5×5 and fill the middle. Without the pack there is nothing to fill it
  with (no sofa, beanbag or extra rug), so the space would stay empty.
- Only turn the bed and move the TV. This fixes the two odd objects but
  leaves the room feeling as big as before, and size was half the complaint.

## Things the builder must handle

- `buildWalls()` picks the window and doorway bays by hard-coded offsets
  (`offset > -1.5 && offset < -0.5`, `offset > 1.5`). At size 4 the offsets
  are ±0.5 and ±1.5, so neither bay would match and both would silently
  disappear. They need choosing for the new size.
- `WALL_FACE` (-2.36) is measured from `ROOM.half`, so it moves to -1.86.
- Zone carpets and footprints in `room/data/zones.ts`, the dog (`Chin.tsx`),
  the guitar (`Guitar.tsx`), the wall cross (`WallCross.tsx`) and `Award.tsx`
  are placed outside `SCENE` and need repacking too. Their tests encode
  positions and must be updated rather than deleted.
- The camera's home framing derives from `ROOM.half`. Check that the room
  still fills the frame at desktop and phone sizes and that all six signs stay
  on screen.
- Verify by screenshot, not just by tests: every object visible, nothing
  intersecting, the bed's head end against the bookcase corner.

## Left to the builder

Exact positions and rotations, which wall the TV backs onto, and where each
zone's carpet lands, within the goals above.

## Revision: declutter (2026-11-29)

After seeing the 4×4 room, it felt squishy because it held too many things,
and the desk area looked bad. The room stays 4×4 and about fifteen props go:
both speakers, the red cup on the file cabinet, one desk book, the Mario and
Pokéball posters, the wall shelf over the TV and its mug, the floor lamp, the
sock, two of three plants, and the small certificate shelf with its book.

The desk now runs along the back wall under the window with the monitor
facing the chair, and holds only the monitor, keyboard, mouse, lamp, a cup
and a book, each tested to be on its top. The five cartridges are stacked
beside the console rather than strewn across the floor; they stay because
each is where the camera flies for its hackathon.

## Revision: Travis playing guitar (2026-11-29)

The gaming corner felt empty, so a voxel figure of Travis now leans back in a
beanbag at its front, playing the guitar, with music notes drifting up beside
him. He is built from boxes like the dog, at a finer grain, from the About Me
portrait: messy black hair with a swept fringe, closed smiling eyes (solid
dark eyes read as creepy), a cream T-shirt, black trousers, white trainers.
The guitar that leaned on the left wall moved into his hands. He is scenery,
not clickable, and the notes hold still under reduced motion.
