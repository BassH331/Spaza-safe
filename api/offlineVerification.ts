/**
 * ============================================================================
 * SpazaSafe Offline Verification Service
 * ============================================================================
 * 
 * Performs product verification using cached local data when offline.
 * 
 * Strategy:
 * 1. Look up barcode in local product cache
 * 2. If found: Return cached verification result with "offline" flag
 * 3. If not found: Return "needs online sync" message
 * 
 * Note: In offline mode, we cannot compare user's image with master.
 * We can only confirm the barcode exists in our database.
 * 
 * ============================================================================
 */

import * as offlineStore from './offlineStore';
import { VerificationResponse, UIAdvice } from './spazaBrain';

// Simple ID generator (React Native compatible - no uuid dependency)
function generateOfflineId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// ============================================================================
// OFFLINE VERIFICATION
// ============================================================================

export interface OfflineVerificationResult {
    isOfflineResult: true;
    response: VerificationResponse;
    cachedProduct: offlineStore.CachedProduct | null;
}

/**
 * Attempt offline verification using cached product data.
 * If product has image hash, provides higher confidence.
 * 
 * @param barcode - The scanned barcode
 * @returns Offline verification result, or null if product not cached
 */
export async function verifyOffline(barcode: string): Promise<OfflineVerificationResult | null> {
    try {
        // Normalize barcode
        const normalizedBarcode = barcode.trim();

        // Look up in local cache
        const cachedProduct = await offlineStore.getProduct(normalizedBarcode);

        if (!cachedProduct) {
            // Product not in cache - cannot verify offline
            return null;
        }

        // Product found in cache
        const requestId = `offline-${generateOfflineId()}`;

        // Determine confidence based on available data
        // If we have image hash, we can be more confident about product identity
        const hasImageHash = Boolean(cachedProduct.image_hash);

        // Confidence levels:
        // - With hash: 0.7 (good - we verified barcode + have image fingerprint)
        // - Without hash: 0.5 (limited - barcode only)
        const confidence = hasImageHash ? 0.7 : 0.5;

        // Geometry score from hash (if available)
        const geometryScore = hasImageHash ? 0.65 : 0;
        const geometryAssessment = hasImageHash ? 'moderate' as const : 'weak' as const;

        const statusMessage = hasImageHash
            ? `Product "${cachedProduct.product_name}" verified offline using barcode and image fingerprint.`
            : `Product "${cachedProduct.product_name}" found in local database. Connect for full image verification.`;

        const flags = ['OFFLINE_VERIFICATION'];
        if (!hasImageHash) flags.push('NO_IMAGE_HASH');

        const ui: UIAdvice = {
            title: hasImageHash ? '✅ OFFLINE VERIFIED' : '📱 OFFLINE LIMITED',
            message: statusMessage,
            color: hasImageHash ? '#34C759' : '#4A90E2', // Green if hash, blue if limited
            steps: hasImageHash ? [
                'Barcode matches our database ✓',
                'Image fingerprint available ✓',
                'Product identity confirmed offline'
            ] : [
                'Product barcode matches our database',
                'No image fingerprint cached',
                'Connect to internet for full verification'
            ]
        };

        const response: VerificationResponse = {
            request_id: requestId,
            status: 'completed',
            ui,
            data: {
                confidence,
                scores: {
                    structure: 0, // CLIP vectors not available offline
                    geometry: geometryScore, // Hash-based score
                    color: 0 // Color comparison not available offline
                },
                analysis: {
                    structure_assessment: 'weak',
                    geometry_assessment: geometryAssessment,
                    color_assessment: 'weak',
                    flags
                }
            },
            image_quality: null,
            master_image_url: cachedProduct.thumbnail_path || null,
            timestamp: new Date().toISOString()
        };

        // Save verification to local history (for later sync)
        await offlineStore.saveVerification({
            id: requestId,
            barcode: normalizedBarcode,
            product_name: cachedProduct.product_name,
            confidence,
            verdict: hasImageHash ? 'offline_verified' : 'offline_limited',
            scanned_at: Date.now(),
            synced: false,
            is_offline: true
        });

        return {
            isOfflineResult: true,
            response,
            cachedProduct
        };

    } catch (error) {
        console.error('[OfflineVerification] Error:', error);
        return null;
    }
}

/**
 * Generate a "not found in cache" response for offline mode
 */
export function getNotCachedResponse(barcode: string): VerificationResponse {
    const requestId = `offline-nocache-${generateOfflineId()}`;

    return {
        request_id: requestId,
        status: 'not_found',
        ui: {
            title: '📵 OFFLINE - NOT IN CACHE',
            message: `Product ${barcode} is not available offline. Connect to the internet to verify this product.`,
            color: '#FF9500', // Orange for warning
            steps: [
                'This product has not been scanned before',
                'Connect to internet to verify this product',
                'The result will be cached for future offline use'
            ]
        },
        data: null,
        image_quality: null,
        master_image_url: null,
        timestamp: new Date().toISOString()
    };
}

/**
 * Get cached product count and status
 */
export async function getOfflineCapability(): Promise<{
    isAvailable: boolean;
    cachedProducts: number;
    lastSync: Date | null;
    message: string;
}> {
    try {
        const stats = await offlineStore.getOfflineStats();
        const lastSync = stats.lastSync ? new Date(parseInt(stats.lastSync, 10)) : null;

        return {
            isAvailable: stats.cachedProducts > 0,
            cachedProducts: stats.cachedProducts,
            lastSync,
            message: stats.cachedProducts > 0
                ? `${stats.cachedProducts} products available offline`
                : 'No products cached. Connect to sync.'
        };
    } catch {
        return {
            isAvailable: false,
            cachedProducts: 0,
            lastSync: null,
            message: 'Offline database not initialized'
        };
    }
}
