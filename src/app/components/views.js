export const FULL_FULL_WIDTH = "full-width";
export const FULL_GRID = "grid";
export const FULL_NO_IMAGE = "no-image";
export const FULL_NO_TEXT = "no-text";
export const FULL_YOUTUBE = "full-youtube";
export const HALF_YOUTUBE = "half-youtube";

const views = [
  FULL_FULL_WIDTH,
  FULL_GRID,
  FULL_NO_IMAGE,
  FULL_NO_TEXT,
  FULL_YOUTUBE,
  HALF_YOUTUBE,
];

export default views;
export const viewLabels = {
  [FULL_FULL_WIDTH]: "Large pictures",
  [FULL_GRID]: "Grid",
  [FULL_NO_IMAGE]: "Names only",
  [FULL_NO_TEXT]: "Pictures only",
  [FULL_YOUTUBE]: "Large videos",
  [HALF_YOUTUBE]: "Small videos",
};
