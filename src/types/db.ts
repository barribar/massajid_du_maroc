// Database TypeScript definitions matching schema.sql and massajid.db

export interface Region {
  id: number;
  com: string | null;
  image: string | null;
  nomFr: string;
  nomAr: string | null;
  wikipedia_url: string | null;
  provinces_count?: number;
}

export interface Province {
  id: number;
  jihat: string; // e.g. "عمالة" or "إقليم"
  region_id: number;
  nomFr: string;
  nomAr: string | null;
  image: string | null;
  wikipedia_url: string | null;
  region_nomFr?: string;
  region_nomAr?: string;
  prefectures_count?: number;
}

export interface Prefecture {
  id: number;
  nomFr: string;
  nomAr: string | null;
  province_id: number;
  image: string | null;
  wikipedia_url: string | null;
  province_nomFr?: string;
  province_nomAr?: string;
  region_id?: number;
  region_nomFr?: string;
  region_nomAr?: string;
  masjid_count?: number;
}

export interface Masjid {
  id: number;
  nomFr: string;
  nomAr: string | null;
  prefecture_id: number;
  quartier: string | null;
  adresse: string | null;
  commentaire: string | null;
  facebook_url: string | null;
  position: string | null;
  iframe: string | null;
  image_dir: string | null;
  prefecture_nomFr?: string;
  prefecture_nomAr?: string;
  province_id?: number;
  province_nomFr?: string;
  province_nomAr?: string;
  region_id?: number;
  region_nomFr?: string;
  region_nomAr?: string;
  images_count?: number;
}

export interface MasjidImage {
  id: number;
  masjid_id: number;
  njpg: string;
}

export interface GalleryImageItem {
  id: number;
  masjid_id: number;
  njpg: string;
  masjid_nomFr: string;
  masjid_nomAr: string | null;
  image_dir: string | null;
  quartier: string | null;
  prefecture_nomFr?: string;
  prefecture_nomAr?: string | null;
  region_nomFr?: string;
  region_nomAr?: string | null;
}

export interface MasjidWithHierarchy extends Masjid {
  images: MasjidImage[];
  extracted_lat?: number | null;
  extracted_lng?: number | null;
}

export interface HierarchyBreadcrumb {
  region?: { id: number; nomFr: string; nomAr: string | null };
  province?: { id: number; nomFr: string; nomAr: string | null };
  prefecture?: { id: number; nomFr: string; nomAr: string | null };
  masjid?: { id: number; nomFr: string; nomAr: string | null };
}

export interface SearchResult {
  id: number;
  nomFr: string;
  nomAr: string | null;
  quartier: string | null;
  adresse: string | null;
  image_dir: string | null;
  prefecture_id: number;
  prefecture_nomFr?: string;
  prefecture_nomAr?: string;
  province_nomFr?: string;
  province_nomAr?: string;
  region_nomFr?: string;
  region_nomAr?: string;
}

export interface AdminStats {
  regions: number;
  provinces: number;
  prefectures: number;
  masjids: number;
  images: number;
}
