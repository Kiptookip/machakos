/**
 * Product identity and service area, in one place so a rebrand or a new region is one edit.
 */
export const BRAND = {
  /** Wordmark text: "Flare" + small letterspaced "HEALTH" */
  name: 'Flare Health',
  /** Short product name for titles, notifications and report headers */
  product: 'Flare Health EOC',
  /** Long form for the wallboard and report covers */
  centre: 'Flare Health Emergency Operations Centre',
  /** Owner shown in the login footer */
  owner: 'FlareHub',
  /** Spark colour from the Flare brand sheet */
  color: '#FF6A3D',
} as const;

/** Four-point spark with concave sides (same path as the Flare CRM mark). viewBox 0 0 100 100. */
export const FLARE_MARK_PATH =
  'M93 5 C70.9 38.9 70.1 53.6 89 72 C58.9 66.4 42.1 71.6 13 96 C30.4 64.9 28.6 49.1 5 24 C39.8 36.3 59.2 32.2 93 5 Z';

/**
 * Service area: all of Kenya. Maps open on the whole country when there is nothing more
 * specific to show; address searches are limited to Kenya (Nominatim `countrycodes=ke`).
 */
export const SERVICE_AREA = {
  country: 'Kenya',
  countryCode: 'ke',
  center: [0.2, 37.9] as [number, number],
  zoom: 6,
  /** Rough bounding box of Kenya (lat/lng) - pins outside it are not auto-placed. */
  bounds: { north: 5.1, south: -4.8, west: 33.8, east: 42.0 },
} as const;

export function inServiceArea(lat: number, lng: number): boolean {
  const b = SERVICE_AREA.bounds;
  return lat >= b.south && lat <= b.north && lng >= b.west && lng <= b.east;
}
