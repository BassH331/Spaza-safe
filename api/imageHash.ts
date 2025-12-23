/**
 * ============================================================================
 * SpazaSafe Image Hash Utilities
 * ============================================================================
 * 
 * Simple perceptual hashing for offline image comparison.
 * Uses Average Hash (aHash) algorithm - simple and works in pure JavaScript.
 * 
 * How it works:
 * 1. Resize image to 8x8 grayscale
 * 2. Calculate average brightness
 * 3. Create 64-bit hash based on above/below average pixels
 * 4. Compare hashes using Hamming distance
 * 
 * Note: Hash computation happens on the backend. This file provides
 * utilities for comparing pre-computed hashes on the device.
 * ============================================================================
 */

/**
 * Simple hash structure
 */
export interface ImageHash {
    hash: string;         // 64-character binary string
    algorithm: 'aHash';   // Algorithm used
    size: number;         // Grid size (8 = 8x8 = 64 bits)
}

/**
 * Calculate Hamming distance between two binary hash strings
 * Returns number of different bits (0 = identical, 64 = completely different)
 */
export function hammingDistance(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) {
        return 64; // Max distance if different lengths
    }

    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
        if (hash1[i] !== hash2[i]) {
            distance++;
        }
    }
    return distance;
}

/**
 * Convert Hamming distance to similarity score (0.0 to 1.0)
 */
export function hashSimilarity(hash1: string, hash2: string): number {
    const distance = hammingDistance(hash1, hash2);
    const maxBits = Math.max(hash1.length, hash2.length);
    return 1 - (distance / maxBits);
}

/**
 * Compare two image hashes and return a verification score
 * 
 * Thresholds:
 * - < 10 bits different: Very similar (likely same product)
 * - 10-20 bits: Somewhat similar (needs review)
 * - > 20 bits: Different (suspicious)
 */
export function compareImageHashes(
    userHash: string,
    masterHash: string
): { similarity: number; assessment: 'strong' | 'moderate' | 'weak'; distance: number } {
    const distance = hammingDistance(userHash, masterHash);
    const similarity = hashSimilarity(userHash, masterHash);

    let assessment: 'strong' | 'moderate' | 'weak';
    if (distance < 10) {
        assessment = 'strong';
    } else if (distance < 20) {
        assessment = 'moderate';
    } else {
        assessment = 'weak';
    }

    return { similarity, assessment, distance };
}

/**
 * Simple Average Hash (aHash) implementation
 * 
 * This is a simplified version that works without native image processing.
 * It relies on the backend to pre-compute hashes for master images.
 * 
 * For the user's captured image, we send it to the server if online,
 * or use a simple color sampling approach offline.
 */

// Note: Full on-device hash computation would require native modules.
// For now, we pre-compute hashes on the backend and store them with products.
// Offline, we can still compare by using cached score from previous online verification.

/**
 * Calculate geometry score from hash comparison
 * Used in offline verification
 */
export function calculateOfflineGeometryScore(
    cachedHash: string | null,
    productName: string
): { score: number; message: string } {
    if (!cachedHash) {
        return {
            score: 0,
            message: 'No image hash available for offline comparison'
        };
    }

    // In offline mode without user image hash, we can only confirm
    // the product exists in our database
    return {
        score: 0.5,  // Neutral score - we have the hash but can't compare
        message: `Product "${productName}" verified by barcode. Image comparison requires online connection.`
    };
}

/**
 * Validate hash format
 */
export function isValidHash(hash: string | null | undefined): boolean {
    if (!hash) return false;
    // Hash should be 64-character hex or binary string
    return /^[0-9a-fA-F]{16}$/.test(hash) || /^[01]{64}$/.test(hash);
}

/**
 * Convert hex hash to binary for comparison
 */
export function hexToBinary(hexHash: string): string {
    return hexHash
        .split('')
        .map(char => parseInt(char, 16).toString(2).padStart(4, '0'))
        .join('');
}

/**
 * Convert binary hash to hex for storage
 */
export function binaryToHex(binaryHash: string): string {
    let hex = '';
    for (let i = 0; i < binaryHash.length; i += 4) {
        hex += parseInt(binaryHash.substr(i, 4), 2).toString(16);
    }
    return hex;
}
