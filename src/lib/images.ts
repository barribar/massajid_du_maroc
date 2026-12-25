/**
 * Helper to resolve GitHub images according to strict specifications:
 * Base URL: https://raw.githubusercontent.com/barribar/massajid_images/main
 */

export const GITHUB_IMAGES_BASE_URL =
  process.env.NEXT_PUBLIC_GITHUB_IMAGES_BASE_URL ||
  process.env.GITHUB_IMAGES_BASE_URL ||
  'https://raw.githubusercontent.com/barribar/massajid_images/main';

/**
 * Normalizes Windows backslashes and strips leading/trailing slashes
 */
export function normalizeImageDir(imageDir: string | null | undefined): string {
  if (!imageDir) return '';
  return imageDir
    .replace(/\\+/g, '/')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .trim();
}

/**
 * Encodes URL path parts while preserving slashes
 */
function safeEncodePath(path: string): string {
  return path
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

/**
 * 1. Regions / Provinces / Prefectures:
 * The `image` column contains relative path with extension (e.g. "images/casablanca.jpg")
 * URL: ${GITHUB_IMAGES_BASE_URL}/${image.replace(/^\/+/, '')}
 */
export function getEntityImageUrl(image: string | null | undefined): string {
  if (!image || !image.trim()) {
    return FALLBACK_IMAGE_DATA_URI;
  }
  const cleanPath = image.trim().replace(/^\/+/, '');
  return `${GITHUB_IMAGES_BASE_URL}/${safeEncodePath(cleanPath)}`;
}

/**
 * 2. Main photo of a masjid:
 * Each masjid has a primary image `01.jpg` in its `image_dir` folder.
 * URL: ${GITHUB_IMAGES_BASE_URL}/images/${normalizedImageDir}/01.jpg
 */
export function getMasjidMainImageUrl(imageDir: string | null | undefined): string {
  const normalized = normalizeImageDir(imageDir);
  if (!normalized) {
    return FALLBACK_IMAGE_DATA_URI;
  }
  return `${GITHUB_IMAGES_BASE_URL}/images/${safeEncodePath(normalized)}/01.jpg`;
}

/**
 * Checks if an entry in massajid_app_images represents a valid image file
 * (excludes e.g. accidental .txt notes like "Msjd Lhouda Bouareg.txt")
 */
export function isValidImageEntry(njpg: string | null | undefined): boolean {
  if (!njpg || !njpg.trim()) return false;
  const trimmed = njpg.trim().toLowerCase();
  if (trimmed.endsWith('.txt') || trimmed.endsWith('.pdf') || trimmed.endsWith('.doc')) {
    return false;
  }
  return true;
}

/**
 * 3. Gallery image of a masjid (`massajid_app_images`):
 * `njpg` holds file name usually without `.jpg` extension (e.g. "22072011074").
 * Automatically adds `.jpg` if not already present.
 * URL: ${GITHUB_IMAGES_BASE_URL}/images/${normalizedImageDir}/${njpgWithExt}
 */
export function getMasjidGalleryImageUrl(
  imageDir: string | null | undefined,
  njpg: string | null | undefined
): string {
  const normalized = normalizeImageDir(imageDir);
  if (!normalized || !isValidImageEntry(njpg)) {
    return FALLBACK_IMAGE_DATA_URI;
  }

  let trimmedNjpg = njpg!.trim();
  const hasExt = /\.(jpe?g|png|webp|avif)$/i.test(trimmedNjpg);
  if (!hasExt) {
    trimmedNjpg = `${trimmedNjpg}.jpg`;
  }

  return `${GITHUB_IMAGES_BASE_URL}/images/${safeEncodePath(normalized)}/${safeEncodePath(trimmedNjpg)}`;
}

/**
 * 4. Elegant Moroccan-Andalusian architectural SVG placeholder fallback
 */
export const FALLBACK_IMAGE_DATA_URI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f3d2e"/>
      <stop offset="100%" stop-color="#072017"/>
    </linearGradient>
    <pattern id="zellige" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M20 0 L40 20 L20 40 L0 20 Z" fill="none" stroke="#1f5742" stroke-width="0.75" opacity="0.4"/>
      <circle cx="20" cy="20" r="3" fill="#c49b45" opacity="0.3"/>
    </pattern>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <rect width="800" height="600" fill="url(#zellige)"/>
  <g transform="translate(400, 310)" text-anchor="middle">
    <!-- Moorish Arch Outline -->
    <path d="M-90,110 L-90,-10 C-90,-80 -45,-125 0,-150 C45,-125 90,-80 90,-10 L90,110 Z" fill="none" stroke="#c49b45" stroke-width="2.5" opacity="0.6"/>
    <path d="M-75,110 L-75,-5 C-75,-65 -35,-105 0,-125 C35,-105 75,-65 75,-5 L75,110 Z" fill="none" stroke="#2a6d54" stroke-width="1.5" opacity="0.5"/>
    <!-- Minaret & Crescent Icon -->
    <path d="M-8,-150 L0,-175 L8,-150 Z" fill="#c49b45" opacity="0.8"/>
    <circle cx="0" cy="-185" r="5" fill="#c49b45" opacity="0.8"/>
    <path d="M-2,-193 A 5 5 0 1 1 5 -183 A 6 6 0 1 0 -2 -193 Z" fill="#d8b25e"/>
    <!-- Central decorative dome -->
    <circle cx="0" cy="10" r="28" fill="#144634" stroke="#c49b45" stroke-width="1.5"/>
    <path d="M0,-8 L0,28 M-18,10 L18,10" stroke="#c49b45" stroke-width="1" opacity="0.6"/>
    <text y="70" font-family="system-ui, sans-serif" font-size="16" fill="#fdfbf7" opacity="0.85" letter-spacing="1">
      MASJID IMAGE
    </text>
    <text y="92" font-family="system-ui, sans-serif" font-size="12" fill="#c49b45" opacity="0.75">
      صورة غير متوفرة
    </text>
  </g>
</svg>
`.trim());
