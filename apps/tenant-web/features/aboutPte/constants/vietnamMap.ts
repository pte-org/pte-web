import type { LonLat } from "@pte/ui";

/** The outline, projection and islands are shared with the admin dashboard map through `@pte/ui`. */
export {
  HOANG_SA,
  MAINLAND,
  MAP_BOUNDS,
  MAP_HEIGHT,
  MAP_SCALE,
  MAP_WIDTH,
  PHU_QUOC,
  project,
  toPath,
  TRUONG_SA,
} from "@pte/ui";
export type { LonLat } from "@pte/ui";

/** Test-centre cities, in the order of the copy's city list. */
export const CITY_COORDS: readonly LonLat[] = [
  [106.7, 10.78], // Ho Chi Minh City
  [105.85, 21.03], // Hanoi
  [108.2, 16.05], // Da Nang
  [105.78, 10.03], // Can Tho
];
