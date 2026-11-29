import type { Vec3 } from "../engine/focus";
import type { MountKind } from "../engine/mount";
import type { ModelName } from "./models";
import type { ZoneId } from "./zones";

/*
  Every object in the room, as a table.

  `binding` is what makes a prop interactive. A prop without one is scenery: it
  never highlights, never takes a click, and never appears in the Tab order.
  That is the scenery rule, and keeping it a single optional field means it
  cannot be half-applied.
*/
export interface Prop {
  id: string;
  model: ModelName;
  zone: ZoneId;
  position: Vec3;
  /** Degrees. */
  rotationY: number;
  /**
    A single number scales the model evenly. A triple scales its own local x,
    y and z - applied before `rotationY`, so the axes are the model's, not the
    room's. That exists for one case: a pack model whose proportions are wrong
    rather than whose size is.
  */
  scale?: number | readonly [number, number, number];
  /**
    Set on wall-hung art only. The pack models paintings lying flat, so they
    need a tilt before a yaw means anything - see engine/mount.ts. Absent means
    the prop stands on the floor and `rotationY` alone places it.
  */
  mount?: MountKind;
  /** Multiplies the model's texture. Used to colour the pack's white walls. */
  tint?: string;
  /** Binding id resolved by room/data/bindings.ts. Absent means scenery. */
  binding?: string;
  /*
    This object is WHERE a piece of content lives, without being a way in to it.

    Exactly six objects are clickable - one per section - because twelve
    scattered entry points gave a visitor no sense of what belonged with what.
    The rest of the content is picked from a list inside the panel, and when it
    is, the camera flies to the object named here: choose a certificate and the
    room turns to that frame on the wall, choose a hackathon and it turns to
    that cartridge on the floor. So the room still holds every item, and
    browsing the panel is what moves you through it.
  */
  anchorFor?: string;
}

/*
  The room's footprint, in tiles, where one tile is one metre.

  Four. It was ten, which was a warehouse, then seven, which was still a room
  with a lot of nothing in the middle, then five - where everything still hugged
  the two back walls and left the front half as bare boards. The look this is
  chasing is a doll's house - furniture along every wall and barely enough floor
  left to stand on - and you cannot light or decorate your way to that from a
  big empty box. A small room is the thing that makes it read as lived in.
*/
export const ROOM = { size: 4, half: 2 } as const;

/*
  The inner face of a wall, measured rather than assumed: a wall tile centred on
  -HALF spans a quarter of a tile either side of it, so anything hung on that
  wall has to sit 0.12 in from the wall line or nearer the middle of the room.
  Two rounds of art vanishing into the plaster came from picking a number by
  eye instead. Measured from ROOM.half so it moves when the room does.
*/
export const WALL_FACE = -ROOM.half + 0.14;

/*
  The door leaf, flattened along its own thickness.

  house_door measures 0.300 x 1.875 x 0.800, and that 0.300 is not a handle
  inflating the bounding box - the vertices sit in two clusters 0.300 apart,
  so it really is a slab nearly half as thick as it is wide. Against the width
  of its own doorway that reads as a bank vault. A third of it lands at 0.100,
  about one to eight against the leaf's width, which is chunky enough to belong
  in a voxel room without looking armoured.

  Only the thickness changes. Squashing the height or the width would make it
  the wrong door for its frame.
*/
const DOOR_SQUASH = [1 / 3, 1, 1] as const;

/*
  The pack's walls are near-white, which under a bright cartoon wash blows out
  to a flat glare and swallows the art hung on it. Tinting them cool leaves the
  warm floor and the lamps somewhere to sit against.
*/
const WALL_TINT = "#aab4cd";

/*
  Walls, generated rather than hand-listed.

  A wall_tile measures one tile across, so a four-tile wall is four of them.
  That is a loop, not ten rows of coordinates nobody will read - and it means
  changing ROOM.size moves the walls with it instead of leaving them stranded
  mid-air.

  Unrotated, a wall tile is thin along x, so it runs along z. The left wall
  takes it as-is; the back wall turns it 90 degrees. One model serves both,
  because the grey variant stands 2.55 tall against wall_tile's 2.20 and mixing
  the two gave the room two different ceiling heights.
*/
function buildWalls(): Prop[] {
  const walls: Prop[] = [];

  for (let i = 0; i < ROOM.size; i++) {
    const offset = -ROOM.half + 0.5 + i;

    walls.push({
      id: `wall:left-${i}`,
      model: "wall_tile",
      zone: offset < -ROOM.half + 1.5 ? "certifications" : "about",
      position: { x: -ROOM.half, y: 0, z: offset },
      rotationY: 0,
      tint: WALL_TINT,
    });

    /*
      One bay of the back wall is the window, over the desk: the second from
      the left corner. Picked by bay rather than by offset, because offsets
      move with ROOM.size - the old window test only matched a five-tile wall,
      and at four tiles the window disappeared without a word.
    */
    const isWindow = i === 1;
    /*
      And one bay is the doorway.

      The door and its frame used to be props standing in FRONT of an unbroken
      wall, which is why the wall drew over them: a solid tile and a door
      occupying the same cubic metre, with the depth buffer deciding which won.
      doorframe_house has exactly the same footprint as wall_tile - 0.25 x 2.20
      x 1.00 - because it is meant to BE one of the bays, not to be parked
      against one.

      Untinted, unlike its neighbours: the tint is there to stop white plaster
      glaring, and cooling a wooden frame to match just makes it look grey.
    */
    const isDoorway = i === ROOM.size - 1;
    walls.push({
      id: `wall:back-${i}`,
      model: isDoorway ? "doorframe_house" : isWindow ? "wall_tile_window" : "wall_tile",
      zone: offset > ROOM.half - 2 ? "contact" : "projects",
      position: { x: offset, y: 0, z: -ROOM.half },
      rotationY: 90,
      tint: isDoorway ? undefined : WALL_TINT,
    });
  }

  /*
    No corner pillar. The pack's is 2.55 tall against wall_tile's 2.20, so it
    stood proud of both walls and read as a chimney growing out of the corner.
    Two tiles meeting at right angles close the corner on their own.
  */
  return walls;
}

/** Walls. The floor is laid tile by tile in engine/Floor.tsx, not here. */
export const ARCHITECTURE: readonly Prop[] = buildWalls();

/*
  The floor plan, looking in over the open corner: -x is the left wall, -z is
  the back wall, +x/+z is the open front.

  Everything hugs a wall except the gaming corner, which sits out on its rug in
  front of the TV the way a console actually gets played. In a four-tile room
  the left wall is spoken for end to end - shelf, cabinet, nightstand, bed,
  guitar, bookcase - which is how small rooms actually get arranged.
*/
export const SCENE: readonly Prop[] = [
  // ---------------------------------------------------------------- PROJECTS
  // The desk juts out from the back wall under the window, the second bay from
  // the left (see buildWalls). This is the heart of the room, so it gets
  // the lamp, the speakers and the mugs nobody has washed.
  { id: "projects:desk", model: "desk", zone: "projects", position: { x: -0.35, y: 0, z: -1.35 }, rotationY: 0 },
  { id: "projects:chair", model: "chair", zone: "projects", position: { x: -0.35, y: 0, z: -0.45 }, rotationY: 180 },
  { id: "projects:monitor", model: "computer_screen", zone: "projects", position: { x: -0.5, y: 0.75, z: -1.5 }, rotationY: 0, binding: "projects", anchorFor: "project:git-dummy" },
  { id: "projects:keyboard", model: "keyboard", zone: "projects", position: { x: -0.4, y: 0.75, z: -1.13 }, rotationY: 0 },
  { id: "projects:mouse", model: "mouse", zone: "projects", position: { x: 0.07, y: 0.75, z: -1.13 }, rotationY: 0 },
  { id: "projects:lamp", model: "lamp", zone: "projects", position: { x: -1.0, y: 0.75, z: -1.47 }, rotationY: 0 },
  { id: "projects:speaker-l", model: "speaker", zone: "projects", position: { x: -0.8, y: 0.75, z: -1.49 }, rotationY: 15 },
  { id: "projects:speaker-r", model: "speaker2", zone: "projects", position: { x: 0.18, y: 0.75, z: -1.49 }, rotationY: -15 },
  { id: "projects:cup", model: "cupblue", zone: "projects", position: { x: 0.35, y: 0.75, z: -1.28 }, rotationY: 0 },
  { id: "projects:briefcase", model: "briefcase_black", zone: "projects", position: { x: -0.95, y: 0, z: -0.7 }, rotationY: -25, anchorFor: "project:millitary-stores-telegram-bot" },
  { id: "projects:blinds", model: "blinds", zone: "projects", position: { x: -0.5, y: 1.78, z: WALL_FACE }, rotationY: 90 },

  // ---------------------------------------------------------- CERTIFICATIONS
  // Framed two-up on the back end of the left wall, above a low shelf.
  /*
    Four frames on the left wall, and their spacing is not decoration.

    Everything mounted on this wall sits at exactly WALL_FACE, so any two that
    overlap are perfectly coplanar - which is not "one in front of the other",
    it is z-fighting, and it showed up as the art flickering as the camera
    moved. The pack's paintings are not one size: halflife is 1.125 across
    against roughly 0.5 for the others, so laying them out on the assumption
    they match put it through its neighbour.

    A wall-left prop covers z +- w/2 across and y +- d/2 up, where w and d are
    the model's own width and depth. scene.test.ts recomputes those rectangles
    from measured sizes and fails if any two touch.
  */
  { id: "certifications:frame-1", model: "painting_lighthouse", zone: "certifications", position: { x: WALL_FACE, y: 1.72, z: -1.45 }, rotationY: 0, mount: "wall-left", binding: "certifications", anchorFor: "certificate:0" },
  { id: "certifications:frame-2", model: "painting_shaman", zone: "certifications", position: { x: WALL_FACE, y: 1.78, z: -0.65 }, rotationY: 0, mount: "wall-left", anchorFor: "certificate:1" },
  { id: "certifications:frame-3", model: "painting_hyperlightdrifter", zone: "certifications", position: { x: WALL_FACE, y: 1.02, z: -1.45 }, rotationY: 0, mount: "wall-left", anchorFor: "certificate:2" },
  { id: "certifications:frame-4", model: "painting_halflife", zone: "certifications", position: { x: WALL_FACE, y: 0.9, z: -0.6 }, rotationY: 0, mount: "wall-left", anchorFor: "certificate:3" },
  { id: "certifications:shelf", model: "bookcase_small", zone: "certifications", position: { x: -1.7, y: 0, z: -1.45 }, rotationY: 90 },
  { id: "certifications:plant", model: "plant3", zone: "certifications", position: { x: -1.72, y: 0, z: -1.72 }, rotationY: 0 },

  // -------------------------------------------------------------- EXPERIENCE
  { id: "experience:cabinet", model: "file_cabinet", zone: "experience", position: { x: -1.65, y: 0, z: -0.8 }, rotationY: 90, binding: "experience" },
  { id: "experience:cup", model: "cupred", zone: "experience", position: { x: -1.65, y: 0.62, z: -0.8 }, rotationY: 0 },

  // ---------------------------------------------------------------- ABOUT ME
  // The bed is what turns this from an office into someone's room, and it is
  // the honest object to hang "about me" on. It is 1.10 long along its own x,
  // so unturned it stuck straight out from the wall like a cot parked sideways;
  // a quarter turn lays it along the wall, head by the nightstand. The tall
  // bookcase stands past its foot, because its old place by the head would sit
  // in front of the big Half-Life frame.
  { id: "about:bed", model: "bedsingle", zone: "about", position: { x: -1.57, y: 0, z: 0.72 }, rotationY: 90, binding: "about" },
  { id: "about:nightstand", model: "nightstand", zone: "about", position: { x: -1.65, y: 0, z: -0.05 }, rotationY: 90 },
  { id: "about:mug", model: "mugred", zone: "about", position: { x: -1.7, y: 0.5, z: -0.1 }, rotationY: 0, anchorFor: "credits" },
  { id: "about:bookcase", model: "bookcasetall", zone: "about", position: { x: -1.6, y: 0, z: 1.85 }, rotationY: 90, anchorFor: "toolkit" },
  { id: "about:lamp-tall", model: "lamp_tall", zone: "about", position: { x: -1.25, y: 0, z: 0.05 }, rotationY: 0 },
  { id: "about:plant", model: "plant1", zone: "about", position: { x: 0.22, y: 0, z: -1.75 }, rotationY: 0 },
  // Clothes on the floor. Nobody's room is tidy at 2am.
  { id: "about:shirt", model: "shirt", zone: "about", position: { x: -1.0, y: 0.006, z: 1.0 }, rotationY: 35 },
  { id: "about:sock", model: "sock", zone: "about", position: { x: -0.8, y: 0.006, z: 1.4 }, rotationY: -20 },

  // -------------------------------------------------------------- HACKATHONS
  { id: "hackathons:table", model: "table_small", zone: "hackathons", position: { x: 0.75, y: 0, z: -1.48 }, rotationY: 0, scale: 1.7 },
  // television measures 0.175 x 0.6 x 0.8, so its thin axis - the way the
  // screen faces - is its own x, not z. At 180 it stood edge-on to the back
  // wall like a fin, facing the door; a quarter turn lays its 0.8 width along
  // the wall and turns the screen out into the room, toward the console.
  { id: "hackathons:tv", model: "television", zone: "hackathons", position: { x: 0.75, y: 0.82, z: -1.48 }, rotationY: 90 },
  { id: "hackathons:footrest", model: "footrest", zone: "hackathons", position: { x: 1.05, y: 0, z: 0.6 }, rotationY: 0 },
  /*
    The console stands on the stool, not on the floor.

    y is the stool's own measured height, not a guess: footrest is 0.525 x
    0.425 x 0.550 and every model is re-anchored base-at-zero, so 0.425 puts
    the console exactly on its top face. The console is 0.275 x 0.300, so it
    sits well inside that face.

    It is also the object that opens Hackathons, and it was easy to miss lying
    flat on the floorboards at 0.1 tall - waist height and on its own pedestal
    is a much better read for the one thing in this corner you can click.
  */
  { id: "hackathons:nes", model: "nes", zone: "hackathons", position: { x: 1.05, y: 0.425, z: 0.6 }, rotationY: 215, binding: "hackathons" },
  { id: "hackathons:controller", model: "nes_controller", zone: "hackathons", position: { x: 0.65, y: 0, z: 0.75 }, rotationY: 170 },
  /*
    Cartridges out of their boxes, scattered the way they actually end up.

    Not doors, but not dead either. They each opened one hackathon directly,
    which made the pile five clickable things saying almost the same thing and
    gave a visitor no sense that the four belonged together. The console opens
    the group; choosing an entry from that list turns the room to its cartridge.
  */
  { id: "hackathons:cart-1", model: "cartridge1", zone: "hackathons", position: { x: 0.3, y: 0, z: 0.5 }, rotationY: 12, anchorFor: "hackathon:0" },
  { id: "hackathons:cart-2", model: "cartridge2", zone: "hackathons", position: { x: 0.65, y: 0, z: 1.3 }, rotationY: -18, anchorFor: "hackathon:1" },
  { id: "hackathons:cart-3", model: "cartridge3", zone: "hackathons", position: { x: 0.3, y: 0, z: 0.95 }, rotationY: 30, anchorFor: "hackathon:2" },
  { id: "hackathons:cart-4", model: "cartridge4", zone: "hackathons", position: { x: 1.1, y: 0, z: 1.45 }, rotationY: -6, anchorFor: "hackathon:3" },
  // Five entries and four cartridge models, so the fifth reuses the first's -
  // from across the pile, where the repeat does not read as one.
  { id: "hackathons:cart-5", model: "cartridge1", zone: "hackathons", position: { x: 1.45, y: 0, z: 1.15 }, rotationY: 24, anchorFor: "hackathon:4" },
  { id: "hackathons:plant", model: "plant2", zone: "hackathons", position: { x: 1.75, y: 0, z: -0.5 }, rotationY: 0 },

  // ------------------------------------------------------------- CONTACT ME
  /*
    The door, standing open in the doorway bay of the back wall.

    Its frame is now part of the wall itself (see buildWalls), so this only has
    to be the leaf. Models are re-anchored to the centre of their own footprint,
    which means rotating one swings it about its middle rather than about a
    hinge - so the position is worked back from where the hinge should stay put.

    It hinges on the RIGHT jamb, at x 1.8, z WALL_FACE, and that is a rendering
    decision rather than a joinery one. The camera looks into the room along
    (1, 0, 1), so a door hung the other way turns its face away and presents
    only its 0.30 edge - a brown plank standing in the room, which is exactly
    what the first attempt looked like. Hung this side, the leaf faces the
    camera almost square on.

    Closed is rotationY 90, the leaf being 0.80 across its own z. Open 55
    degrees from there is 145, and holding the hinge still while the model
    rotates about its own centre puts that centre at 1.8 - 0.40 sin145,
    WALL_FACE - 0.40 cos145 - that is, 1.571 and -1.532.

    Squashing the leaf does not move any of that: the hinge sits at local
    z +0.40, where x is zero, so scaling x pivots nothing.
  */
  { id: "contact:door", model: "house_door", zone: "contact", position: { x: 1.571, y: 0, z: -1.532 }, rotationY: 145, scale: DOOR_SQUASH, binding: "contact" },

  // ------------------------------------------------ Personality, on the walls
  // Wall art is mounted, not rotated - see engine/mount.ts for why a yaw alone
  // leaves a painting lying flat in mid-air.
  // The game posters are scenery on purpose: they say who lives here without
  // pretending to be another portfolio item to click.
  { id: "poster:mario", model: "painting_mario", zone: "projects", position: { x: -1.45, y: 1.75, z: WALL_FACE }, rotationY: 0, mount: "wall-back" },
  { id: "poster:pokeball", model: "painting_pokeball", zone: "contact", position: { x: -1.45, y: 1.05, z: WALL_FACE }, rotationY: 0, mount: "wall-back" },
  { id: "poster:squirtle", model: "painting_squirtle", zone: "about", position: { x: WALL_FACE, y: 1.6, z: 0.9 }, rotationY: 0, mount: "wall-left" },

  /*
    A shelf and the things on it. `bookshelf` is a wall shelf in this pack - a
    board 1.02 wide and 0.28 tall - so it hangs rather than stands; on the floor
    it read as a plank someone had dropped.
  */
  { id: "clutter:bookshelf", model: "bookshelf", zone: "projects", position: { x: 0.5, y: 1.45, z: -1.7 }, rotationY: 90 },
  { id: "clutter:book-blue", model: "bookblue", zone: "projects", position: { x: -0.1, y: 0.75, z: -1.42 }, rotationY: 8 },
  { id: "clutter:book-red", model: "bookred", zone: "projects", position: { x: -0.1, y: 0.79, z: -1.43 }, rotationY: -6 },
  { id: "clutter:book-green", model: "bookgreen", zone: "about", position: { x: -1.6, y: 0.54, z: 0.02 }, rotationY: 14 },
  { id: "clutter:book-orange", model: "bookorange", zone: "certifications", position: { x: -1.7, y: 0.66, z: -1.45 }, rotationY: -10 },
  { id: "clutter:mug-2", model: "muglightred", zone: "projects", position: { x: 0.72, y: 1.73, z: -1.7 }, rotationY: 0 },

];

/** Every prop that responds to hover, click and Tab. */
export const INTERACTIVE: readonly Prop[] = SCENE.filter((p) => p.binding);
