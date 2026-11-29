import { describe, expect, test } from "vitest";
import { SCREEN_PLACEMENT } from "./MonitorScreen";
import { ROOM, SCENE } from "../data/scene";

/*
  The screen is a separate plane laid over the monitor model, so nothing ties
  the two together except these numbers. It sat at a fixed point behind the
  back wall for months, hidden only because the wall was big enough to cover
  it - shrinking the room left it floating in the sky beside the door.
*/
describe("the monitor's screen", () => {
  const monitor = SCENE.find((p) => p.id === "projects:monitor")!;

  test("sits on the monitor, not somewhere else in the room", () => {
    const { at } = SCREEN_PLACEMENT;
    expect(Math.abs(at.x - monitor.position.x)).toBeLessThan(0.1);
    expect(Math.abs(at.z - monitor.position.z)).toBeLessThan(0.1);
    expect(at.y).toBeGreaterThan(monitor.position.y);
    // computer_screen stands 0.475 tall.
    expect(at.y).toBeLessThan(monitor.position.y + 0.475);
  });

  test("is inside the room", () => {
    const { at } = SCREEN_PLACEMENT;
    expect(Math.abs(at.x)).toBeLessThan(ROOM.half);
    expect(Math.abs(at.z)).toBeLessThan(ROOM.half);
  });
});
