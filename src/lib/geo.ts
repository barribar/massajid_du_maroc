/**
 * Geographic utilities for extracting coordinates and handling map links
 */

export interface Coordinates {
  lat: number;
  lng: number;
}

// Default center coordinates (Morocco)
export const MOROCCO_CENTER: Coordinates = {
  lat: 31.7917,
  lng: -7.0926,
};

/**
 * Robust extraction of latitude and longitude from Google Maps iframe or URL
 * Primary pattern from Google Maps embed pb parameter:
 * !2d<lng>!3d<lat>
 */
export function extractCoordinates(iframeOrUrl: string | null | undefined): Coordinates | null {
  if (!iframeOrUrl) return null;

  // 1. Check for standard Google Maps embed parameters !2d<lng>!3d<lat>
  const lngMatch = iframeOrUrl.match(/!2d(-?\d+(?:\.\d+)?)/);
  const latMatch = iframeOrUrl.match(/!3d(-?\d+(?:\.\d+)?)/);

  if (latMatch && lngMatch) {
    const lat = parseFloat(latMatch[1]);
    const lng = parseFloat(lngMatch[1]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  // 2. Check for query parameters q=lat,lng or ll=lat,lng or @lat,lng
  const queryMatch = iframeOrUrl.match(/(?:q|ll|center|sll)=([+-]?\d+(?:\.\d+)?),([+-]?\d+(?:\.\d+)?)/);
  if (queryMatch) {
    const lat = parseFloat(queryMatch[1]);
    const lng = parseFloat(queryMatch[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  // 3. Check for @lat,lng,zoom
  const atMatch = iframeOrUrl.match(/@([+-]?\d+(?:\.\d+)?),([+-]?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }

  return null;
}

/**
 * Extracts clean src URL from an iframe string with strict trusted HTTPS Google Maps origin validation
 */
export function extractIframeSrc(iframeHtml: string | null | undefined): string | null {
  const input = iframeHtml?.trim();
  if (!input) return null;

  const match = input.match(/src\s*=\s*["'](https?:\/\/[^"']+)["']/i);
  const rawUrl = match?.[1] ?? (/^https?:\/\//i.test(input) ? input : null);
  if (!rawUrl) return null;

  try {
    const parsed = new URL(rawUrl);
    const hostname = parsed.hostname.toLowerCase();
    const isGoogleHost =
      hostname === 'google.com' ||
      hostname.endsWith('.google.com') ||
      hostname === 'google.co.uk' ||
      hostname.endsWith('.google.co.uk') ||
      hostname === 'google.fr' ||
      hostname.endsWith('.google.fr') ||
      hostname === 'google.ma' ||
      hostname.endsWith('.google.ma');
    const isGoogleMapsPath = /^\/maps(?:\/|$)/i.test(parsed.pathname);
    const isOpenStreetMapEmbed =
      (hostname === 'openstreetmap.org' || hostname === 'www.openstreetmap.org') &&
      parsed.pathname === '/export/embed.html';

    if (
      parsed.protocol === 'https:' &&
      !parsed.username &&
      !parsed.password &&
      !parsed.port &&
      ((isGoogleHost && isGoogleMapsPath) || isOpenStreetMapEmbed)
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Returns a valid Google Maps external URL:
 * Prefer existing `position` link, or construct one from coordinates
 */
export function getGoogleMapsUrl(
  position: string | null | undefined,
  coords: Coordinates | null
): string {
  if (position && position.trim().startsWith('http')) {
    return position.trim();
  }
  if (coords) {
    return `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
  }
  return 'https://maps.google.com';
}
