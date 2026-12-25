import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import {
  Region,
  Province,
  Prefecture,
  Masjid,
  MasjidImage,
  MasjidWithHierarchy,
  SearchResult,
  GalleryImageItem,
  AdminStats,
} from '../types/db';

let db: Database.Database | null = null;

export function getDatabaseFilePath(): string {
  const envPath = process.env.DATABASE_PATH;
  if (envPath) {
    if (path.isAbsolute(envPath)) {
      return envPath;
    }
    return path.resolve(process.cwd(), envPath);
  }
  const dataDb = path.resolve(process.cwd(), 'data', 'massajid.db');
  if (fs.existsSync(dataDb)) {
    return dataDb;
  }
  return path.resolve(process.cwd(), 'massajid.db');
}

/**
 * Gets or initializes the better-sqlite3 singleton instance
 */
export function getDb(): Database.Database {
  if (!db) {
    const dbPath = getDatabaseFilePath();
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      try {
        fs.mkdirSync(dir, { recursive: true });
      } catch {}
    }

    if (!fs.existsSync(dbPath)) {
      const rootDb = path.resolve(process.cwd(), 'massajid.db');
      if (fs.existsSync(rootDb) && dbPath !== rootDb) {
        try {
          fs.copyFileSync(rootDb, dbPath);
        } catch {}
      }
    }

    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

/**
 * Flushes WAL changes into the main .db file before reading/deploying it
 */
export function checkpointDb(): void {
  const database = getDb();
  database.pragma('wal_checkpoint(TRUNCATE)');
}

// ==========================================
// STATS
// ==========================================
export function getAdminStats(): AdminStats {
  const database = getDb();
  const row = database
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM massajid_app_regions) AS regions,
        (SELECT COUNT(*) FROM massajid_app_provinces) AS provinces,
        (SELECT COUNT(*) FROM massajid_app_prefectures) AS prefectures,
        (SELECT COUNT(*) FROM massajid_app_masjid) AS masjids,
        (SELECT COUNT(*) FROM massajid_app_images) AS images`
    )
    .get() as AdminStats;
  return row;
}

// ==========================================
// REGIONS
// ==========================================
export function getAllRegions(): Region[] {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT r.*,
      (SELECT COUNT(*) FROM massajid_app_provinces p WHERE p.region_id = r.id) as provinces_count
    FROM massajid_app_regions r
    ORDER BY r.nomFr ASC
  `);
  return stmt.all() as Region[];
}

export function getRegionById(id: number): Region | null {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT r.*,
      (SELECT COUNT(*) FROM massajid_app_provinces p WHERE p.region_id = r.id) as provinces_count
    FROM massajid_app_regions r
    WHERE r.id = ?
  `);
  return (stmt.get(id) as Region) || null;
}

export function countProvincesByRegion(regionId: number): number {
  const database = getDb();
  const row = database
    .prepare(`SELECT COUNT(*) as cnt FROM massajid_app_provinces WHERE region_id = ?`)
    .get(regionId) as { cnt: number };
  return row.cnt;
}

// ==========================================
// PROVINCES
// ==========================================
export function getProvincesByRegion(regionId: number): Province[] {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT p.*,
      r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_prefectures pr WHERE pr.province_id = p.id) as prefectures_count
    FROM massajid_app_provinces p
    JOIN massajid_app_regions r ON p.region_id = r.id
    WHERE p.region_id = ?
    ORDER BY p.nomFr ASC
  `);
  return stmt.all(regionId) as Province[];
}

export function getAllProvinces(): Province[] {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT p.*,
      r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_prefectures pr WHERE pr.province_id = p.id) as prefectures_count
    FROM massajid_app_provinces p
    JOIN massajid_app_regions r ON p.region_id = r.id
    ORDER BY r.nomFr ASC, p.nomFr ASC
  `);
  return stmt.all() as Province[];
}

export function getProvinceById(id: number): Province | null {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT p.*,
      r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_prefectures pr WHERE pr.province_id = p.id) as prefectures_count
    FROM massajid_app_provinces p
    JOIN massajid_app_regions r ON p.region_id = r.id
    WHERE p.id = ?
  `);
  return (stmt.get(id) as Province) || null;
}

export function countPrefecturesByProvince(provinceId: number): number {
  const database = getDb();
  const row = database
    .prepare(`SELECT COUNT(*) as cnt FROM massajid_app_prefectures WHERE province_id = ?`)
    .get(provinceId) as { cnt: number };
  return row.cnt;
}

// ==========================================
// PREFECTURES
// ==========================================
export function getPrefecturesByProvince(provinceId: number): Prefecture[] {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT pr.*,
      p.nomFr as province_nomFr, p.nomAr as province_nomAr,
      p.region_id,
      r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_masjid m WHERE m.prefecture_id = pr.id) as masjid_count
    FROM massajid_app_prefectures pr
    JOIN massajid_app_provinces p ON pr.province_id = p.id
    JOIN massajid_app_regions r ON p.region_id = r.id
    WHERE pr.province_id = ?
    ORDER BY pr.nomFr ASC
  `);
  return stmt.all(provinceId) as Prefecture[];
}

export function getAllPrefectures(): Prefecture[] {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT pr.*,
      p.nomFr as province_nomFr, p.nomAr as province_nomAr,
      p.region_id,
      r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_masjid m WHERE m.prefecture_id = pr.id) as masjid_count
    FROM massajid_app_prefectures pr
    JOIN massajid_app_provinces p ON pr.province_id = p.id
    JOIN massajid_app_regions r ON p.region_id = r.id
    ORDER BY p.nomFr ASC, pr.nomFr ASC
  `);
  return stmt.all() as Prefecture[];
}

export function getPrefectureById(id: number): Prefecture | null {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT pr.*,
      p.nomFr as province_nomFr, p.nomAr as province_nomAr,
      p.region_id,
      r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_masjid m WHERE m.prefecture_id = pr.id) as masjid_count
    FROM massajid_app_prefectures pr
    JOIN massajid_app_provinces p ON pr.province_id = p.id
    JOIN massajid_app_regions r ON p.region_id = r.id
    WHERE pr.id = ?
  `);
  return (stmt.get(id) as Prefecture) || null;
}

export function countMasjidsByPrefecture(prefectureId: number): number {
  const database = getDb();
  const row = database
    .prepare(`SELECT COUNT(*) as cnt FROM massajid_app_masjid WHERE prefecture_id = ?`)
    .get(prefectureId) as { cnt: number };
  return row.cnt;
}

// ==========================================
// MASJIDS
// ==========================================
export function getMasjidsByPrefecture(prefectureId: number): Masjid[] {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT m.*,
      pr.nomFr as prefecture_nomFr, pr.nomAr as prefecture_nomAr,
      p.id as province_id, p.nomFr as province_nomFr, p.nomAr as province_nomAr,
      r.id as region_id, r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_images img WHERE img.masjid_id = m.id) as images_count
    FROM massajid_app_masjid m
    JOIN massajid_app_prefectures pr ON m.prefecture_id = pr.id
    JOIN massajid_app_provinces p ON pr.province_id = p.id
    JOIN massajid_app_regions r ON p.region_id = r.id
    WHERE m.prefecture_id = ?
    ORDER BY m.nomFr ASC
  `);
  return stmt.all(prefectureId) as Masjid[];
}

export function getAllMasjids(limit = 500, offset = 0): Masjid[] {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT m.*,
      pr.nomFr as prefecture_nomFr, pr.nomAr as prefecture_nomAr,
      p.id as province_id, p.nomFr as province_nomFr, p.nomAr as province_nomAr,
      r.id as region_id, r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_images img WHERE img.masjid_id = m.id) as images_count
    FROM massajid_app_masjid m
    JOIN massajid_app_prefectures pr ON m.prefecture_id = pr.id
    JOIN massajid_app_provinces p ON pr.province_id = p.id
    JOIN massajid_app_regions r ON p.region_id = r.id
    ORDER BY m.nomFr ASC
    LIMIT ? OFFSET ?
  `);
  return stmt.all(limit, offset) as Masjid[];
}

export function getMasjidsPaginated(options: {
  limit?: number;
  offset?: number;
  query?: string;
  regionId?: number;
  provinceId?: number;
  prefectureId?: number;
}): { items: Masjid[]; total: number } {
  const database = getDb();
  const limit = options.limit ?? 24;
  const offset = options.offset ?? 0;

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options.prefectureId) {
    conditions.push('m.prefecture_id = ?');
    params.push(options.prefectureId);
  }
  if (options.provinceId) {
    conditions.push('p.id = ?');
    params.push(options.provinceId);
  }
  if (options.regionId) {
    conditions.push('r.id = ?');
    params.push(options.regionId);
  }
  if (options.query && options.query.trim()) {
    const q = `%${options.query.trim()}%`;
    conditions.push('(m.nomFr LIKE ? OR m.nomAr LIKE ? OR m.quartier LIKE ? OR m.adresse LIKE ?)');
    params.push(q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRow = database
    .prepare(
      `SELECT COUNT(*) as total
       FROM massajid_app_masjid m
       JOIN massajid_app_prefectures pr ON m.prefecture_id = pr.id
       JOIN massajid_app_provinces p ON pr.province_id = p.id
       JOIN massajid_app_regions r ON p.region_id = r.id
       ${whereClause}`
    )
    .get(...params) as { total: number };

  const items = database
    .prepare(
      `SELECT m.*,
        pr.nomFr as prefecture_nomFr, pr.nomAr as prefecture_nomAr,
        p.id as province_id, p.nomFr as province_nomFr, p.nomAr as province_nomAr,
        r.id as region_id, r.nomFr as region_nomFr, r.nomAr as region_nomAr,
        (SELECT COUNT(*) FROM massajid_app_images img WHERE img.masjid_id = m.id) as images_count
       FROM massajid_app_masjid m
       JOIN massajid_app_prefectures pr ON m.prefecture_id = pr.id
       JOIN massajid_app_provinces p ON pr.province_id = p.id
       JOIN massajid_app_regions r ON p.region_id = r.id
       ${whereClause}
       ORDER BY m.nomFr ASC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as Masjid[];

  return { items, total: countRow.total };
}

export function getMasjidById(id: number): MasjidWithHierarchy | null {
  const database = getDb();
  const stmt = database.prepare(`
    SELECT m.*,
      pr.nomFr as prefecture_nomFr, pr.nomAr as prefecture_nomAr,
      p.id as province_id, p.nomFr as province_nomFr, p.nomAr as province_nomAr,
      r.id as region_id, r.nomFr as region_nomFr, r.nomAr as region_nomAr,
      (SELECT COUNT(*) FROM massajid_app_images img WHERE img.masjid_id = m.id) as images_count
    FROM massajid_app_masjid m
    JOIN massajid_app_prefectures pr ON m.prefecture_id = pr.id
    JOIN massajid_app_provinces p ON pr.province_id = p.id
    JOIN massajid_app_regions r ON p.region_id = r.id
    WHERE m.id = ?
  `);
  const masjid = stmt.get(id) as Masjid | undefined;
  if (!masjid) return null;

  const imgStmt = database.prepare(`
    SELECT * FROM massajid_app_images WHERE masjid_id = ? ORDER BY id ASC
  `);
  const images = imgStmt.all(id) as MasjidImage[];

  return {
    ...masjid,
    images,
  };
}

export function countImagesByMasjid(masjidId: number): number {
  const database = getDb();
  const row = database
    .prepare(`SELECT COUNT(*) as cnt FROM massajid_app_images WHERE masjid_id = ?`)
    .get(masjidId) as { cnt: number };
  return row.cnt;
}

export function searchMasjids(query: string): SearchResult[] {
  const database = getDb();
  const q = `%${query.trim()}%`;
  const stmt = database.prepare(`
    SELECT m.id, m.nomFr, m.nomAr, m.quartier, m.adresse, m.image_dir, m.prefecture_id,
      pr.nomFr as prefecture_nomFr, pr.nomAr as prefecture_nomAr,
      p.nomFr as province_nomFr, p.nomAr as province_nomAr,
      r.nomFr as region_nomFr, r.nomAr as region_nomAr
    FROM massajid_app_masjid m
    JOIN massajid_app_prefectures pr ON m.prefecture_id = pr.id
    JOIN massajid_app_provinces p ON pr.province_id = p.id
    JOIN massajid_app_regions r ON p.region_id = r.id
    WHERE m.nomFr LIKE ? OR m.nomAr LIKE ? OR m.quartier LIKE ? OR m.adresse LIKE ?
    ORDER BY m.nomFr ASC
    LIMIT 50
  `);
  return stmt.all(q, q, q, q) as SearchResult[];
}

// ==========================================
// GALLERY IMAGES FEED
// ==========================================
export function getGalleryImagesFeed(options: {
  limit?: number;
  offset?: number;
  masjidId?: number;
  query?: string;
}): { items: GalleryImageItem[]; total: number } {
  const database = getDb();
  const limit = options.limit ?? 36;
  const offset = options.offset ?? 0;

  const conditions: string[] = ["LOWER(img.njpg) NOT LIKE '%.txt'"];
  const params: (string | number)[] = [];

  if (options.masjidId) {
    conditions.push('img.masjid_id = ?');
    params.push(options.masjidId);
  }
  if (options.query && options.query.trim()) {
    const q = `%${options.query.trim()}%`;
    conditions.push('(m.nomFr LIKE ? OR m.nomAr LIKE ? OR m.quartier LIKE ? OR img.njpg LIKE ?)');
    params.push(q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRow = database
    .prepare(
      `SELECT COUNT(*) as total
       FROM massajid_app_images img
       JOIN massajid_app_masjid m ON img.masjid_id = m.id
       ${whereClause}`
    )
    .get(...params) as { total: number };

  const items = database
    .prepare(
      `SELECT img.id, img.masjid_id, img.njpg,
        m.nomFr as masjid_nomFr, m.nomAr as masjid_nomAr, m.image_dir, m.quartier,
        pr.nomFr as prefecture_nomFr, pr.nomAr as prefecture_nomAr,
        r.nomFr as region_nomFr, r.nomAr as region_nomAr
       FROM massajid_app_images img
       JOIN massajid_app_masjid m ON img.masjid_id = m.id
       JOIN massajid_app_prefectures pr ON m.prefecture_id = pr.id
       JOIN massajid_app_provinces p ON pr.province_id = p.id
       JOIN massajid_app_regions r ON p.region_id = r.id
       ${whereClause}
       ORDER BY img.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as GalleryImageItem[];

  return { items, total: countRow.total };
}

export function getMasjidImagesByMasjidId(masjidId: number): MasjidImage[] {
  const database = getDb();
  return database
    .prepare(`SELECT * FROM massajid_app_images WHERE masjid_id = ? ORDER BY id ASC`)
    .all(masjidId) as MasjidImage[];
}

export function getMasjidImageById(id: number): MasjidImage | null {
  const database = getDb();
  return (
    (database.prepare(`SELECT * FROM massajid_app_images WHERE id = ?`).get(id) as MasjidImage) ||
    null
  );
}

// ==========================================
// ADMIN MUTATIONS (CRUD) - PRAGMA foreign_keys = ON
// ==========================================

// Regions CRUD
export function insertRegion(data: {
  nomFr: string;
  nomAr?: string;
  com?: string;
  image?: string;
  wikipedia_url?: string;
}) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(
    `INSERT INTO massajid_app_regions (nomFr, nomAr, com, image, wikipedia_url) VALUES (?, ?, ?, ?, ?)`
  );
  const info = stmt.run(
    data.nomFr,
    data.nomAr || '',
    data.com || '',
    data.image || '',
    data.wikipedia_url || ''
  );
  return Number(info.lastInsertRowid);
}

export function updateRegion(
  id: number,
  data: { nomFr: string; nomAr?: string; com?: string; image?: string; wikipedia_url?: string }
) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(
    `UPDATE massajid_app_regions SET nomFr = ?, nomAr = ?, com = ?, image = ?, wikipedia_url = ? WHERE id = ?`
  );
  return stmt.run(
    data.nomFr,
    data.nomAr || '',
    data.com || '',
    data.image || '',
    data.wikipedia_url || '',
    id
  );
}

export function deleteRegion(id: number) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`DELETE FROM massajid_app_regions WHERE id = ?`);
  return stmt.run(id);
}

// Provinces CRUD
export function insertProvince(data: {
  region_id: number;
  jihat: string;
  nomFr: string;
  nomAr?: string;
  image?: string;
  wikipedia_url?: string;
}) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(
    `INSERT INTO massajid_app_provinces (region_id, jihat, nomFr, nomAr, image, wikipedia_url) VALUES (?, ?, ?, ?, ?, ?)`
  );
  const info = stmt.run(
    data.region_id,
    data.jihat,
    data.nomFr,
    data.nomAr || '',
    data.image || '',
    data.wikipedia_url || ''
  );
  return Number(info.lastInsertRowid);
}

export function updateProvince(
  id: number,
  data: {
    region_id: number;
    jihat: string;
    nomFr: string;
    nomAr?: string;
    image?: string;
    wikipedia_url?: string;
  }
) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(
    `UPDATE massajid_app_provinces SET region_id = ?, jihat = ?, nomFr = ?, nomAr = ?, image = ?, wikipedia_url = ? WHERE id = ?`
  );
  return stmt.run(
    data.region_id,
    data.jihat,
    data.nomFr,
    data.nomAr || '',
    data.image || '',
    data.wikipedia_url || '',
    id
  );
}

export function deleteProvince(id: number) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`DELETE FROM massajid_app_provinces WHERE id = ?`);
  return stmt.run(id);
}

// Prefectures CRUD
export function insertPrefecture(data: {
  province_id: number;
  nomFr: string;
  nomAr?: string;
  image?: string;
  wikipedia_url?: string;
}) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(
    `INSERT INTO massajid_app_prefectures (province_id, nomFr, nomAr, image, wikipedia_url) VALUES (?, ?, ?, ?, ?)`
  );
  const info = stmt.run(
    data.province_id,
    data.nomFr,
    data.nomAr || '',
    data.image || '',
    data.wikipedia_url || ''
  );
  return Number(info.lastInsertRowid);
}

export function updatePrefecture(
  id: number,
  data: {
    province_id: number;
    nomFr: string;
    nomAr?: string;
    image?: string;
    wikipedia_url?: string;
  }
) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(
    `UPDATE massajid_app_prefectures SET province_id = ?, nomFr = ?, nomAr = ?, image = ?, wikipedia_url = ? WHERE id = ?`
  );
  return stmt.run(
    data.province_id,
    data.nomFr,
    data.nomAr || '',
    data.image || '',
    data.wikipedia_url || '',
    id
  );
}

export function deletePrefecture(id: number) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`DELETE FROM massajid_app_prefectures WHERE id = ?`);
  return stmt.run(id);
}

// Masjids CRUD
export function insertMasjid(data: {
  prefecture_id: number;
  nomFr: string;
  nomAr?: string;
  quartier?: string;
  adresse?: string;
  commentaire?: string;
  facebook_url?: string;
  position?: string;
  iframe?: string;
  image_dir?: string;
}) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`
    INSERT INTO massajid_app_masjid (prefecture_id, nomFr, nomAr, quartier, adresse, commentaire, facebook_url, position, iframe, image_dir)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    data.prefecture_id,
    data.nomFr,
    data.nomAr || '',
    data.quartier || '',
    data.adresse || '',
    data.commentaire || '',
    data.facebook_url || '',
    data.position || '',
    data.iframe || '',
    data.image_dir || ''
  );
  return Number(info.lastInsertRowid);
}

export function updateMasjid(
  id: number,
  data: {
    prefecture_id: number;
    nomFr: string;
    nomAr?: string;
    quartier?: string;
    adresse?: string;
    commentaire?: string;
    facebook_url?: string;
    position?: string;
    iframe?: string;
    image_dir?: string;
  }
) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`
    UPDATE massajid_app_masjid
    SET prefecture_id = ?, nomFr = ?, nomAr = ?, quartier = ?, adresse = ?, commentaire = ?, facebook_url = ?, position = ?, iframe = ?, image_dir = ?
    WHERE id = ?
  `);
  return stmt.run(
    data.prefecture_id,
    data.nomFr,
    data.nomAr || '',
    data.quartier || '',
    data.adresse || '',
    data.commentaire || '',
    data.facebook_url || '',
    data.position || '',
    data.iframe || '',
    data.image_dir || '',
    id
  );
}

export function deleteMasjid(id: number) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`DELETE FROM massajid_app_masjid WHERE id = ?`);
  return stmt.run(id);
}

// Images CRUD (`massajid_app_images`)
export function insertMasjidImage(data: { masjid_id: number; njpg: string }) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`INSERT INTO massajid_app_images (masjid_id, njpg) VALUES (?, ?)`);
  const info = stmt.run(data.masjid_id, data.njpg.trim());
  return Number(info.lastInsertRowid);
}

export function deleteMasjidImage(id: number) {
  const database = getDb();
  database.pragma('foreign_keys = ON');
  const stmt = database.prepare(`DELETE FROM massajid_app_images WHERE id = ?`);
  return stmt.run(id);
}
