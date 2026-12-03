/**
 * Illustration palette, style "C" (flat, no outline, soft shading).
 * Every illustration uses ONLY these colours. Each material has a base and ONE darker
 * shade (light comes from the top-left, so shades sit bottom-right).
 * Brand colours match the design tokens in globals.css; food colours are illustration-only.
 */
export const IL = {
  // Brand (from tokens)
  teal: "#00d2b4", // brand teal (logo): small accents only
  tealDeep: "#002e27",
  ink: "#2a211b", // faces only (empty/error states)

  // Surfaces and ground
  ground: "#f3e2cc", // soft ground shadow under objects

  // White ware (plates, bowls, cups, takeaway pack)
  ware: "#ffffff",
  wareShade: "#ece3d6",
  wareRim: "#fbf3ea",

  // Food
  rice: "#e8742a",
  riceShade: "#c2410c",
  riceGrain: "#f6a35c",
  swallow: "#f1e3bf",
  swallowShade: "#dcc79a",
  soup: "#d9822b",
  soupShade: "#b0611a",
  fried: "#d98a2b", // puff-puff, akara
  friedShade: "#b0661a",
  friedSpeck: "#f2c46d",
  pap: "#f2e3a8",
  chicken: "#8b3a1a",
  chickenShade: "#5e2410",
  plantain: "#f4b42a",
  leaf: "#4c9a2a",
  leafShade: "#3a7a1f",
  clay: "#b65a2c",
  clayShade: "#8c3f1c",
  zobo: "#8e1b3a",
  zoboShade: "#5d0f25",
  label: "#fff6ec",
  cap: "#ff7a1a",
  utensil: "#c8b8a4",
  utensilShade: "#a8957e",
} as const;
