/**
 * ============================================================================
 * SpazaSafe Sync Manager
 * ============================================================================
 * 
 * Handles synchronization between local SQLite database and cloud (Supabase).
 * 
 * Responsibilities:
 * - Sync products from server to local cache
 * - Upload pending verifications and reviews when online
 * - Track sync status and last sync time
 * 
 * ============================================================================
 */

import { BASE_URL } from './spazaBrain';
import * as offlineStore from './offlineStore';
import { getNetworkState } from './networkMonitor';

// ============================================================================
// TYPES
// ============================================================================

interface SyncManifest {
    version: string;
    product_count: number;
    last_updated: string;
    cache_validity_days: number;
}

interface ProductSyncItem {
    barcode: string;
    product_name: string;
    image_hash?: string;
    thumbnail_b64?: string;
}

interface SyncResult {
    success: boolean;
    productsDownloaded?: number;
    verificationsUploaded?: number;
    reviewsUploaded?: number;
    errors?: string[];
}

// ============================================================================
// SYNC FUNCTIONS
// ============================================================================

/**
 * Check if sync is needed based on manifest
 */
export async function checkSyncNeeded(): Promise<boolean> {
    try {
        const lastSync = await offlineStore.getSyncMeta('last_product_sync');
        if (!lastSync) return true;

        const lastSyncTime = parseInt(lastSync, 10);
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;

        return Date.now() - lastSyncTime > thirtyDays;
    } catch {
        return true;
    }
}

/**
 * Fetch sync manifest from server
 */
export async function fetchManifest(): Promise<SyncManifest | null> {
    try {
        const response = await fetch(`${BASE_URL}/sync/manifest`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('[SyncManager] Failed to fetch manifest:', error);
        return null;
    }
}

/**
 * Download products for offline cache
 * Returns 0 gracefully if server unavailable (bundle provides offline data)
 */
export async function downloadProducts(limit: number = 500): Promise<number> {
    try {
        const response = await fetch(`${BASE_URL}/sync/products?limit=${limit}`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            // Don't throw - just log and return 0 (bundle provides offline data)
            console.warn(`[SyncManager] Server returned ${response.status}, using bundled data`);
            return 0;
        }

        const data = await response.json();
        const products: ProductSyncItem[] = data.products || [];

        // Convert to local format and cache
        const localProducts = products.map(p => ({
            barcode: p.barcode,
            product_name: p.product_name,
            image_hash: p.image_hash,
            source: 'sync' as const
        }));

        await offlineStore.bulkCacheProducts(localProducts);
        await offlineStore.setSyncMeta('last_product_sync', String(Date.now()));

        console.log(`[SyncManager] Downloaded ${products.length} products`);
        return products.length;
    } catch (error) {
        // Network error - graceful fallback (bundle provides offline data)
        console.warn('[SyncManager] Server unavailable, using bundled data');
        return 0;
    }
}

/**
 * Upload pending verifications and reviews to cloud
 */
export async function uploadPendingData(accessToken: string): Promise<{
    verifications: number;
    reviews: number;
    errors: string[]
}> {
    const errors: string[] = [];
    let verifications = 0;
    let reviews = 0;

    try {
        // Get pending data
        const pendingVerifications = await offlineStore.getPendingVerifications();
        const pendingReviews = await offlineStore.getPendingReviews();

        if (pendingVerifications.length === 0 && pendingReviews.length === 0) {
            return { verifications: 0, reviews: 0, errors: [] };
        }

        // Prepare payload
        const payload = {
            verifications: pendingVerifications.map(v => ({
                id: v.id,
                barcode: v.barcode,
                product_name: v.product_name,
                confidence: v.confidence,
                verdict: v.verdict,
                shop_name: v.shop_name,
                location_lat: v.location_lat,
                location_lon: v.location_lon,
                scanned_at: new Date(v.scanned_at).toISOString()
            })),
            reviews: pendingReviews.map(r => ({
                id: r.id,
                verification_id: r.verification_id,
                shop_name: r.shop_name,
                shop_address: r.shop_address,
                severity: r.severity,
                notes: r.notes,
                location_lat: r.location_lat,
                location_lon: r.location_lon,
                created_at: new Date(r.created_at).toISOString()
            }))
        };

        // Upload to server
        const response = await fetch(`${BASE_URL}/sync/upload`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`,
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            // Graceful fallback for offline/server down
            console.warn(`[SyncManager] Server returned ${response.status} during upload, will retry later`);
            return { verifications: 0, reviews: 0, errors: [] };
        }

        const result = await response.json();
        verifications = result.verifications_synced || 0;
        reviews = result.reviews_synced || 0;

        if (result.errors && result.errors.length > 0) {
            errors.push(...result.errors);
        }

        // Mark as synced
        if (verifications > 0) {
            await offlineStore.markVerificationsSynced(pendingVerifications.map(v => v.id));
        }
        if (reviews > 0) {
            await offlineStore.markReviewsSynced(pendingReviews.map(r => r.id));
        }

        await offlineStore.setSyncMeta('last_upload_sync', String(Date.now()));

        console.log(`[SyncManager] Uploaded ${verifications} verifications, ${reviews} reviews`);

    } catch (error: any) {
        // Network error - graceful fallback
        console.warn('[SyncManager] Upload skipped (server unavailable):', error.message);
        return { verifications: 0, reviews: 0, errors: [] };
    }

    return { verifications, reviews, errors };
}

/**
 * Perform full sync (download + upload)
 */
export async function performFullSync(accessToken?: string): Promise<SyncResult> {
    const networkState = getNetworkState();

    if (!networkState.isConnected) {
        return {
            success: false,
            errors: ['No network connection']
        };
    }

    const result: SyncResult = {
        success: true,
        errors: []
    };

    try {
        // Download products if needed
        const syncNeeded = await checkSyncNeeded();
        if (syncNeeded) {
            result.productsDownloaded = await downloadProducts(2000);
        }

        // Upload pending data if we have a token
        if (accessToken) {
            const uploadResult = await uploadPendingData(accessToken);
            result.verificationsUploaded = uploadResult.verifications;
            result.reviewsUploaded = uploadResult.reviews;
            if (uploadResult.errors.length > 0) {
                result.errors!.push(...uploadResult.errors);
            }
        }

        await offlineStore.setSyncMeta('last_sync', String(Date.now()));

    } catch (error: any) {
        result.success = false;
        result.errors!.push(error.message || 'Sync failed');
    }

    return result;
}

/**
 * Get sync status for UI display
 */
export async function getSyncStatus(): Promise<{
    lastSync: Date | null;
    pendingItems: number;
    cachedProducts: number;
    needsSync: boolean;
}> {
    const stats = await offlineStore.getOfflineStats();
    const lastSync = stats.lastSync ? new Date(parseInt(stats.lastSync, 10)) : null;

    return {
        lastSync,
        pendingItems: stats.pendingVerifications + stats.pendingReviews,
        cachedProducts: stats.cachedProducts,
        needsSync: await checkSyncNeeded()
    };
}
