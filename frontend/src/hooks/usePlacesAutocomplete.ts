import { useState, useEffect, useRef, useCallback } from 'react';
import { loadMapsLibrary, mapsReady } from '@/lib/mapsLoader';

export interface PlaceSuggestion {
  placeId: string;
  description: string;
}

export interface PlaceDetails {
  lat: number;
  lng: number;
  name: string;
  // Address-component names useful for detecting the sub-county / constituency.
  subCountyCandidates: string[];
}

// Google address-component types that can carry a sub-county / constituency.
const SUBCOUNTY_TYPES = new Set([
  'administrative_area_level_2',
  'administrative_area_level_3',
  'administrative_area_level_4',
  'sublocality',
  'sublocality_level_1',
  'sublocality_level_2',
  'locality',
  'neighborhood',
]);

/**
 * Google address autocomplete on the Places API (New): AutocompleteSuggestion for the
 * suggestions, Place.fetchFields for the picked place. The legacy AutocompleteService /
 * PlacesService cannot be enabled on Google Cloud projects created since March 2025.
 *
 * `available` turns false if Google refuses a request (API not enabled, billing off, key
 * restricted), so callers fall back to OpenStreetMap instead of showing nothing.
 */
export function usePlacesAutocomplete(countryCode = 'ke') {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [available, setAvailable] = useState(mapsReady);
  const libRef = useRef<google.maps.PlacesLibrary | null>(null);
  // One session token per search -> pick, so Google bills the pair as a single session.
  const tokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  // Predictions of the latest search, so a pick resolves through its own session.
  const predictionsRef = useRef(new Map<string, google.maps.places.PlacePrediction>());
  // Only the newest request may update the list (typing fires one per keystroke).
  const requestRef = useRef(0);

  useEffect(() => {
    if (!mapsReady) return;
    loadMapsLibrary('places')
      .then((lib) => { libRef.current = lib as google.maps.PlacesLibrary; })
      .catch(() => setAvailable(false));
  }, []);

  const search = useCallback(
    async (input: string) => {
      const lib = libRef.current;
      if (!input || input.length < 3 || !lib) {
        setSuggestions([]);
        return;
      }
      const req = ++requestRef.current;
      tokenRef.current ??= new lib.AutocompleteSessionToken();
      setIsLoading(true);
      try {
        const { suggestions: found } = await lib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input,
          includedRegionCodes: [countryCode],
          sessionToken: tokenRef.current,
        });
        if (req !== requestRef.current) return;
        const preds = found.map((s) => s.placePrediction).filter((p): p is google.maps.places.PlacePrediction => !!p);
        predictionsRef.current = new Map(preds.map((p) => [p.placeId, p]));
        setSuggestions(preds.map((p) => ({ placeId: p.placeId, description: p.text.toString() })));
      } catch (err) {
        if (req !== requestRef.current) return;
        setSuggestions([]);
        console.warn('Google Places autocomplete unavailable, falling back to OpenStreetMap:', err);
        setAvailable(false);
      } finally {
        if (req === requestRef.current) setIsLoading(false);
      }
    },
    [countryCode],
  );

  const getDetails = useCallback(async (placeId: string): Promise<PlaceDetails> => {
    // Place details, not a Geocoding lookup of the placeId: geocoding often resolves an
    // establishment to the nearest street address (e.g. "Kayole 2 Sub County Hospital" ->
    // "Masimba Road"); Places returns the exact place the user picked.
    const lib = libRef.current;
    if (!lib) throw new Error('Places library not ready');
    const prediction = predictionsRef.current.get(placeId);
    const place = prediction ? prediction.toPlace() : new lib.Place({ id: placeId });
    tokenRef.current = null; // the pick ends this session
    await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'location', 'addressComponents'] });
    if (!place.location) throw new Error('Place details lookup failed');
    const subCountyCandidates = (place.addressComponents ?? [])
      .filter((c) => c.types.some((t) => SUBCOUNTY_TYPES.has(t)))
      .map((c) => c.longText ?? '')
      .filter(Boolean);
    return {
      lat: place.location.lat(),
      lng: place.location.lng(),
      // Prefer the place's own name (what the watcher actually clicked); fall back to
      // the formatted address only if Places has no name.
      name: place.displayName || (place.formattedAddress ?? '').split(',').slice(0, 2).join(',').trim(),
      subCountyCandidates,
    };
  }, []);

  const clear = useCallback(() => setSuggestions([]), []);

  return { suggestions, isLoading, search, getDetails, clear, available };
}
