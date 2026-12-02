/**
 * Offline sub-county lookup - no maps API, paid or free.
 *
 * Two signals, used by the New Incident form when the watcher types a place
 * or drops a pin:
 *  - subCountyFromText: an official sub-county name, or a town / ward / estate
 *                       listed in PLACES, in the text -> that sub-county.
 *  - nearestSubCounty:  a pin -> the sub-county with the closest centre in
 *                       CENTRES (a coarse fallback when no name matched).
 *
 * The service area is all of Kenya, so PLACES and CENTRES start empty and the
 * admin-maintained official sub-county list does the matching on its own. To
 * sharpen detection for a region you serve, add its places and centres below.
 * Results are always mapped onto the official list, so a sub-county the admin
 * has removed or renamed is never returned.
 */

/** Towns, wards and well-known places per sub-county, lower-case. e.g. 'Mavoko': ['athi river', 'syokimau'] */
const PLACES: Record<string, string[]> = {};

/** Approximate centre [lat, lng] of each sub-county in PLACES. */
const CENTRES: Record<string, [number, number]> = {};

/** Pins further than this from every centre (in degrees, ~25 km) get no sub-county. */
const MAX_CENTRE_DISTANCE_DEG = 0.25;

const norm = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const hasPhrase = (haystack: string, needle: string) => (` ${haystack} `).includes(` ${needle} `);

/** The official list's spelling of a sub-county, or '' if it isn't (any longer) official. */
function official(name: string, officialList: string[]): string {
  const n = norm(name);
  return officialList.find((o) => norm(o) === n) ?? '';
}

/**
 * Sub-county named or implied by free text. Official names win over places;
 * longer place names win over shorter ones.
 */
export function subCountyFromText(text: string, officialList: string[]): string {
  const t = norm(text);
  if (t.length < 3) return '';

  for (const o of officialList) {
    if (hasPhrase(t, norm(o))) return o;
  }

  let best: { sub: string; len: number } | null = null;
  for (const [sub, places] of Object.entries(PLACES)) {
    for (const p of places) {
      if (hasPhrase(t, p) && (!best || p.length > best.len)) best = { sub, len: p.length };
    }
  }
  return best ? official(best.sub, officialList) : '';
}

/** Sub-county whose centre is closest to the pin, or '' when no centre is near enough. */
export function nearestSubCounty(lat: number, lng: number, officialList: string[]): string {
  let best: { sub: string; d: number } | null = null;
  for (const [sub, [clat, clng]] of Object.entries(CENTRES)) {
    // Equirectangular distance is plenty at county scale.
    const dx = (lng - clng) * Math.cos((lat * Math.PI) / 180);
    const dy = lat - clat;
    const d = dx * dx + dy * dy;
    if (!best || d < best.d) best = { sub, d };
  }
  if (!best || best.d > MAX_CENTRE_DISTANCE_DEG ** 2) return '';
  return official(best.sub, officialList);
}
