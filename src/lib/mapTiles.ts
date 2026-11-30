import type { TileLayerOptions } from "leaflet";

// Map tiles. Defaults to the standard OpenStreetMap tiles (no key needed; fair
// use only). For real traffic set VITE_MAP_TILE_URL to a hosted provider
// (e.g. MapTiler, Stadia, Thunderforest) and VITE_MAP_TILE_ATTRIBUTION to its credit.
// The light, muted look comes from CSS (.leaflet-tile-pane in index.css).
export const LIGHT_TILE_URL: string =
  import.meta.env.VITE_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export const LIGHT_TILE_OPTIONS: TileLayerOptions = {
  maxZoom: 19,
  attribution:
    import.meta.env.VITE_MAP_TILE_ATTRIBUTION ||
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};
