/**
 * ============================================================================
 * SpazaSafe Offline Database Service
 * ============================================================================
 * 
 * This module manages the local SQLite database for offline verification.
 * It handles:
 * - Database initialization and migrations
 * - Product caching for offline verification
 * - Pending verifications and reviews (to sync when online)
 * - User profile caching
 * 
 * Uses expo-sqlite for local storage.
 * ============================================================================
 */

import * as SQLite from 'expo-sqlite';

// Database instance
let db: SQLite.SQLiteDatabase | null = null;

// Database version for migrations
const DB_VERSION = 1;

/**
 * Initialize the database and run migrations if needed.
 * Call this once on app startup.
 */
export async function initDatabase(): Promise<void> {
    try {
        db = await SQLite.openDatabaseAsync('spazasafe.db');

        // Enable foreign keys
        await db.execAsync('PRAGMA foreign_keys = ON;');

        // Create tables
        await db.execAsync(`
            -- User profile (local login cache)
            CREATE TABLE IF NOT EXISTS user_profile (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                email TEXT,
                phone TEXT,
                cloud_id TEXT,
                trust_score REAL DEFAULT 0.5,
                access_token TEXT,
                created_at INTEGER,
                last_login_at INTEGER,
                sync_status TEXT DEFAULT 'pending'
            );

            -- Product cache (for offline verification)
            CREATE TABLE IF NOT EXISTS products (
                barcode TEXT PRIMARY KEY,
                product_name TEXT NOT NULL,
                master_vector BLOB,
                image_hash TEXT,
                thumbnail_path TEXT,
                source TEXT DEFAULT 'sync',
                cached_at INTEGER,
                expires_at INTEGER
            );

            -- Verification history
            CREATE TABLE IF NOT EXISTS verifications (
                id TEXT PRIMARY KEY,
                barcode TEXT NOT NULL,
                product_name TEXT,
                confidence REAL,
                verdict TEXT,
                shop_name TEXT,
                shop_address TEXT,
                location_lat REAL,
                location_lon REAL,
                scanned_at INTEGER,
                synced INTEGER DEFAULT 0,
                is_offline INTEGER DEFAULT 0
            );

            -- Reviews (draft until synced)
            CREATE TABLE IF NOT EXISTS reviews (
                id TEXT PRIMARY KEY,
                verification_id TEXT,
                shop_name TEXT NOT NULL,
                shop_address TEXT,
                severity TEXT NOT NULL,
                notes TEXT,
                photo_paths TEXT,
                location_lat REAL,
                location_lon REAL,
                created_at INTEGER,
                synced INTEGER DEFAULT 0
            );

            -- Sync metadata
            CREATE TABLE IF NOT EXISTS sync_meta (
                key TEXT PRIMARY KEY,
                value TEXT
            );

            -- Create indexes for faster queries
            CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
            CREATE INDEX IF NOT EXISTS idx_verifications_synced ON verifications(synced);
            CREATE INDEX IF NOT EXISTS idx_reviews_synced ON reviews(synced);
        `);

        // Set initial sync metadata
        await setSyncMeta('db_version', String(DB_VERSION));
        await setSyncMeta('initialized_at', String(Date.now()));

        console.log('[OfflineDB] Database initialized successfully');
    } catch (error) {
        console.error('[OfflineDB] Failed to initialize database:', error);
        throw error;
    }
}

/**
 * Get database instance (throws if not initialized)
 */
function getDb(): SQLite.SQLiteDatabase {
    if (!db) {
        throw new Error('Database not initialized. Call initDatabase() first.');
    }
    return db;
}

// ============================================================================
// SYNC METADATA
// ============================================================================

export async function getSyncMeta(key: string): Promise<string | null> {
    const db = getDb();
    const result = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM sync_meta WHERE key = ?',
        [key]
    );
    return result?.value ?? null;
}

export async function setSyncMeta(key: string, value: string): Promise<void> {
    const db = getDb();
    await db.runAsync(
        'INSERT OR REPLACE INTO sync_meta (key, value) VALUES (?, ?)',
        [key, value]
    );
}

// ============================================================================
// USER PROFILE
// ============================================================================

export interface LocalUser {
    id: string;
    username: string;
    email?: string;
    phone?: string;
    cloud_id?: string;
    trust_score: number;
    access_token?: string;
}

export async function saveUserProfile(user: LocalUser & { password_hash: string }): Promise<void> {
    const db = getDb();
    await db.runAsync(
        `INSERT OR REPLACE INTO user_profile 
         (id, username, password_hash, email, phone, cloud_id, trust_score, access_token, created_at, last_login_at, sync_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced')`,
        [
            user.id,
            user.username,
            user.password_hash,
            user.email ?? null,
            user.phone ?? null,
            user.cloud_id ?? null,
            user.trust_score,
            user.access_token ?? null,
            Date.now(),
            Date.now()
        ]
    );
}

export async function getLocalUser(): Promise<LocalUser | null> {
    const db = getDb();
    const result = await db.getFirstAsync<LocalUser>(
        'SELECT id, username, email, phone, cloud_id, trust_score, access_token FROM user_profile LIMIT 1'
    );
    return result ?? null;
}

export async function updateAccessToken(token: string): Promise<void> {
    const db = getDb();
    await db.runAsync(
        'UPDATE user_profile SET access_token = ?, last_login_at = ?',
        [token, Date.now()]
    );
}

export async function clearUserProfile(): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM user_profile');
}

// ============================================================================
// PRODUCT CACHE
// ============================================================================

export interface CachedProduct {
    barcode: string;
    product_name: string;
    master_vector?: Uint8Array;
    image_hash?: string;
    thumbnail_path?: string;
    source: 'bundle' | 'cache' | 'sync';
    cached_at: number;
    expires_at: number;
}

export async function cacheProduct(product: Omit<CachedProduct, 'cached_at' | 'expires_at'>): Promise<void> {
    const db = getDb();
    const now = Date.now();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;

    await db.runAsync(
        `INSERT OR REPLACE INTO products 
         (barcode, product_name, master_vector, image_hash, thumbnail_path, source, cached_at, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            product.barcode,
            product.product_name,
            product.master_vector ?? null,
            product.image_hash ?? null,
            product.thumbnail_path ?? null,
            product.source,
            now,
            now + thirtyDays
        ]
    );
}

export async function getProduct(barcode: string): Promise<CachedProduct | null> {
    const db = getDb();
    const result = await db.getFirstAsync<CachedProduct>(
        'SELECT * FROM products WHERE barcode = ? AND expires_at > ?',
        [barcode, Date.now()]
    );
    return result ?? null;
}

export async function getCachedProductCount(): Promise<number> {
    const db = getDb();
    const result = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM products WHERE expires_at > ?',
        [Date.now()]
    );
    return result?.count ?? 0;
}

export async function bulkCacheProducts(products: Omit<CachedProduct, 'cached_at' | 'expires_at'>[]): Promise<void> {
    const db = getDb();
    const now = Date.now();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;

    // Use transaction for bulk insert
    await db.withTransactionAsync(async () => {
        for (const product of products) {
            await db.runAsync(
                `INSERT OR REPLACE INTO products 
                 (barcode, product_name, master_vector, image_hash, thumbnail_path, source, cached_at, expires_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    product.barcode,
                    product.product_name,
                    product.master_vector ?? null,
                    product.image_hash ?? null,
                    product.thumbnail_path ?? null,
                    product.source,
                    now,
                    now + thirtyDays
                ]
            );
        }
    });

    console.log(`[OfflineDB] Cached ${products.length} products`);
}

export async function clearExpiredProducts(): Promise<number> {
    const db = getDb();
    const result = await db.runAsync(
        'DELETE FROM products WHERE expires_at <= ?',
        [Date.now()]
    );
    return result.changes;
}

// ============================================================================
// VERIFICATIONS
// ============================================================================

export interface LocalVerification {
    id: string;
    barcode: string;
    product_name?: string;
    confidence: number;
    verdict: string;
    shop_name?: string;
    shop_address?: string;
    location_lat?: number;
    location_lon?: number;
    scanned_at: number;
    synced: boolean;
    is_offline: boolean;
}

export async function saveVerification(verification: LocalVerification): Promise<void> {
    const db = getDb();
    await db.runAsync(
        `INSERT OR REPLACE INTO verifications 
         (id, barcode, product_name, confidence, verdict, shop_name, shop_address, location_lat, location_lon, scanned_at, synced, is_offline)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            verification.id,
            verification.barcode,
            verification.product_name ?? null,
            verification.confidence,
            verification.verdict,
            verification.shop_name ?? null,
            verification.shop_address ?? null,
            verification.location_lat ?? null,
            verification.location_lon ?? null,
            verification.scanned_at,
            verification.synced ? 1 : 0,
            verification.is_offline ? 1 : 0
        ]
    );
}

export async function getPendingVerifications(): Promise<LocalVerification[]> {
    const db = getDb();
    const results = await db.getAllAsync<LocalVerification>(
        'SELECT * FROM verifications WHERE synced = 0 ORDER BY scanned_at DESC'
    );
    return results.map(v => ({
        ...v,
        synced: Boolean(v.synced),
        is_offline: Boolean(v.is_offline)
    }));
}

export async function getAllVerifications(limit: number = 50): Promise<LocalVerification[]> {
    const db = getDb();
    const results = await db.getAllAsync<LocalVerification>(
        `SELECT * FROM verifications ORDER BY scanned_at DESC LIMIT ?`,
        [limit]
    );
    return results.map(v => ({
        ...v,
        synced: Boolean(v.synced),
        is_offline: Boolean(v.is_offline)
    }));
}

export async function markVerificationsSynced(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const db = getDb();
    const placeholders = ids.map(() => '?').join(',');
    await db.runAsync(
        `UPDATE verifications SET synced = 1 WHERE id IN (${placeholders})`,
        ids
    );
}

// ============================================================================
// REVIEWS
// ============================================================================

export interface LocalReview {
    id: string;
    verification_id?: string;
    shop_name: string;
    shop_address?: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    notes?: string;
    photo_paths?: string[];
    location_lat?: number;
    location_lon?: number;
    created_at: number;
    synced: boolean;
}

export async function saveReview(review: LocalReview): Promise<void> {
    const db = getDb();
    await db.runAsync(
        `INSERT OR REPLACE INTO reviews 
         (id, verification_id, shop_name, shop_address, severity, notes, photo_paths, location_lat, location_lon, created_at, synced)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            review.id,
            review.verification_id ?? null,
            review.shop_name,
            review.shop_address ?? null,
            review.severity,
            review.notes ?? null,
            review.photo_paths ? JSON.stringify(review.photo_paths) : null,
            review.location_lat ?? null,
            review.location_lon ?? null,
            review.created_at,
            review.synced ? 1 : 0
        ]
    );
}

export async function getPendingReviews(): Promise<LocalReview[]> {
    const db = getDb();
    const results = await db.getAllAsync<any>(
        'SELECT * FROM reviews WHERE synced = 0 ORDER BY created_at DESC'
    );
    return results.map(r => ({
        ...r,
        photo_paths: r.photo_paths ? JSON.parse(r.photo_paths) : undefined,
        synced: Boolean(r.synced)
    }));
}

export async function markReviewsSynced(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const db = getDb();
    const placeholders = ids.map(() => '?').join(',');
    await db.runAsync(
        `UPDATE reviews SET synced = 1 WHERE id IN (${placeholders})`,
        ids
    );
}

// ============================================================================
// STATS & INFO
// ============================================================================

export async function getOfflineStats(): Promise<{
    cachedProducts: number;
    pendingVerifications: number;
    pendingReviews: number;
    lastSync: string | null;
}> {
    const cachedProducts = await getCachedProductCount();
    const pendingVerifications = (await getPendingVerifications()).length;
    const pendingReviews = (await getPendingReviews()).length;
    const lastSync = await getSyncMeta('last_sync');

    return {
        cachedProducts,
        pendingVerifications,
        pendingReviews,
        lastSync
    };
}
