/**
 * ============================================================================
 * SpazaSafe Product Bundle Loader
 * ============================================================================
 * 
 * Loads the pre-bundled product database on first app launch.
 * This enables offline-first verification with ZERO data download.
 * 
 * The bundle is shipped with the app in /assets/products_bundle.json
 * ============================================================================
 */

import * as offlineStore from './offlineStore';

// Import the bundled products (this will be loaded at build time)
// @ts-ignore - Asset imported as JSON
import productBundle from '../assets/products_bundle.json';

export interface BundledProduct {
    barcode: string;
    name: string;
    hash: string | null;
}

export interface ProductBundle {
    version: string;
    generated_at: string;
    product_count: number;
    products_with_hash: number;
    products: BundledProduct[];
}

/**
 * Check if bundle has been loaded into local database
 */
export async function isBundleLoaded(): Promise<boolean> {
    try {
        const bundleVersion = await offlineStore.getSyncMeta('bundle_version');
        return bundleVersion !== null;
    } catch {
        return false;
    }
}

/**
 * Load bundled products into local SQLite database.
 * Only runs once on first app launch.
 */
export async function loadProductBundle(): Promise<{
    loaded: boolean;
    count: number;
    message: string;
}> {
    try {
        // Check if already loaded
        const isLoaded = await isBundleLoaded();
        if (isLoaded) {
            console.log('[Bundle] Already loaded, skipping');
            return {
                loaded: false,
                count: 0,
                message: 'Bundle already loaded'
            };
        }

        console.log('[Bundle] Loading bundled products...');

        // Type the bundle
        const bundle = productBundle as ProductBundle;

        if (!bundle.products || bundle.products.length === 0) {
            console.warn('[Bundle] No products in bundle');
            return {
                loaded: false,
                count: 0,
                message: 'Bundle is empty'
            };
        }

        // Prepare products for bulk insert
        const products = bundle.products.map(p => ({
            barcode: p.barcode,
            product_name: p.name,
            image_hash: p.hash || undefined,
            source: 'bundle' as const
        }));

        // Bulk insert into SQLite
        await offlineStore.bulkCacheProducts(products);

        // Mark bundle as loaded
        await offlineStore.setSyncMeta('bundle_version', bundle.version);
        await offlineStore.setSyncMeta('bundle_loaded_at', String(Date.now()));

        console.log(`[Bundle] ✅ Loaded ${products.length} products`);

        return {
            loaded: true,
            count: products.length,
            message: `Loaded ${products.length} products for offline verification`
        };

    } catch (error) {
        console.error('[Bundle] Failed to load:', error);
        return {
            loaded: false,
            count: 0,
            message: `Failed to load bundle: ${error}`
        };
    }
}

/**
 * Get bundle info
 */
export function getBundleInfo(): {
    version: string;
    productCount: number;
    productsWithHash: number;
} {
    const bundle = productBundle as ProductBundle;
    return {
        version: bundle.version,
        productCount: bundle.product_count,
        productsWithHash: bundle.products_with_hash
    };
}
