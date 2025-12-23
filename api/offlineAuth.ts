/**
 * ============================================================================
 * SpazaSafe Offline Auth Service
 * ============================================================================
 * 
 * Local-first authentication - users can signup and login without internet.
 * Accounts sync to cloud when connection is available.
 * 
 * Flow:
 * 1. User signs up → Saved to local SQLite → Can use app immediately
 * 2. App comes online → Sync account to Supabase
 * 3. Future logins → Check local first, then cloud
 * ============================================================================
 */

import * as Crypto from 'expo-crypto';
import * as offlineStore from './offlineStore';
import { isOnline } from './networkMonitor';
import { BASE_URL } from './spazaBrain';

// ============================================================================
// UUID GENERATION (using expo-crypto instead of uuid library)
// ============================================================================

async function generateUUID(): Promise<string> {
    const randomBytes = await Crypto.getRandomBytesAsync(16);
    const hex = Array.from(randomBytes, byte => byte.toString(16).padStart(2, '0')).join('');
    // Format as UUID: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${((parseInt(hex.slice(16, 18), 16) & 0x3f) | 0x80).toString(16)}${hex.slice(18, 20)}-${hex.slice(20, 32)}`;
}

// ============================================================================
// PASSWORD HASHING (client-side for offline)
// ============================================================================

/**
 * Hash password using SHA-256 (good enough for local storage)
 * Note: Server uses bcrypt, but for offline we use SHA-256
 */
async function hashPassword(password: string): Promise<string> {
    const digest = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password + 'spazasafe_salt_2024'  // Simple salt
    );
    return digest;
}

/**
 * Verify password against hash
 */
async function verifyPassword(password: string, hash: string): Promise<boolean> {
    const computedHash = await hashPassword(password);
    return computedHash === hash;
}

// ============================================================================
// OFFLINE REGISTRATION
// ============================================================================

export interface OfflineSignupResult {
    success: boolean;
    userId: string | null;
    message: string;
    isOffline: boolean;
}

/**
 * Register user locally (works offline)
 * Account will sync to cloud when online
 */
export async function signupOffline(
    username: string,
    email: string,
    password: string,
    phone?: string
): Promise<OfflineSignupResult> {
    try {
        // Check if username already exists locally
        const existingUser = await offlineStore.getLocalUser();
        if (existingUser && existingUser.username === username.toLowerCase()) {
            return {
                success: false,
                userId: null,
                message: 'Username already exists',
                isOffline: true
            };
        }

        // Hash password for local storage
        const passwordHash = await hashPassword(password);
        const userId = await generateUUID();

        // Save to local database
        await offlineStore.saveUserProfile({
            id: userId,
            username: username.toLowerCase(),
            password_hash: passwordHash,
            email,
            phone,
            trust_score: 0.5,
        });

        // Mark as pending sync
        await offlineStore.setSyncMeta('user_sync_status', 'pending');
        await offlineStore.setSyncMeta('user_created_offline', 'true');

        console.log('[OfflineAuth] User registered locally:', username);

        return {
            success: true,
            userId,
            message: 'Account created! Will sync when online.',
            isOffline: true
        };

    } catch (error: any) {
        console.error('[OfflineAuth] Signup failed:', error);
        return {
            success: false,
            userId: null,
            message: error.message || 'Registration failed',
            isOffline: true
        };
    }
}

// ============================================================================
// OFFLINE LOGIN
// ============================================================================

export interface OfflineLoginResult {
    success: boolean;
    token: string | null;
    userId: string | null;
    username: string | null;
    message: string;
    isOffline: boolean;
}

/**
 * Login using local credentials (works offline)
 */
export async function loginOffline(
    username: string,
    password: string
): Promise<OfflineLoginResult> {
    try {
        // Get local user
        const localUser = await offlineStore.getLocalUser();

        if (!localUser) {
            return {
                success: false,
                token: null,
                userId: null,
                username: null,
                message: 'No local account found. Please sign up first.',
                isOffline: true
            };
        }

        if (localUser.username !== username.toLowerCase()) {
            return {
                success: false,
                token: null,
                userId: null,
                username: null,
                message: 'Invalid username or password',
                isOffline: true
            };
        }

        // Get password hash from database
        const db = await import('./offlineStore');
        const fullUser = await (await import('expo-sqlite')).openDatabaseAsync('spazasafe.db')
            .then(db => db.getFirstAsync<{ password_hash: string }>(
                'SELECT password_hash FROM user_profile WHERE username = ?',
                [username.toLowerCase()]
            ));

        if (!fullUser) {
            return {
                success: false,
                token: null,
                userId: null,
                username: null,
                message: 'User not found',
                isOffline: true
            };
        }

        // Verify password
        const isValid = await verifyPassword(password, fullUser.password_hash);
        if (!isValid) {
            return {
                success: false,
                token: null,
                userId: null,
                username: null,
                message: 'Invalid username or password',
                isOffline: true
            };
        }

        // Generate local token (simple for offline use)
        const localToken = `offline_${localUser.id}_${Date.now()}`;

        // Update access token locally
        await offlineStore.updateAccessToken(localToken);

        console.log('[OfflineAuth] Local login successful:', username);

        return {
            success: true,
            token: localToken,
            userId: localUser.id,
            username: localUser.username,
            message: 'Logged in offline',
            isOffline: true
        };

    } catch (error: any) {
        console.error('[OfflineAuth] Login failed:', error);
        return {
            success: false,
            token: null,
            userId: null,
            username: null,
            message: error.message || 'Login failed',
            isOffline: true
        };
    }
}

// ============================================================================
// SYNC USER TO CLOUD
// ============================================================================

/**
 * Sync locally created user to cloud (when online)
 */
export async function syncUserToCloud(): Promise<{
    success: boolean;
    message: string;
}> {
    try {
        if (!isOnline()) {
            return { success: false, message: 'No internet connection' };
        }

        const wasCreatedOffline = await offlineStore.getSyncMeta('user_created_offline');
        if (wasCreatedOffline !== 'true') {
            return { success: true, message: 'User already synced' };
        }

        const localUser = await offlineStore.getLocalUser();
        if (!localUser) {
            return { success: false, message: 'No local user to sync' };
        }

        // Get the stored password hash
        const db = await (await import('expo-sqlite')).openDatabaseAsync('spazasafe.db');
        const userWithHash = await db.getFirstAsync<{ password_hash: string; email: string; phone: string }>(
            'SELECT password_hash, email, phone FROM user_profile WHERE id = ?',
            [localUser.id]
        );

        if (!userWithHash) {
            return { success: false, message: 'User data not found' };
        }

        // Try to register on server
        // Note: Server needs to accept pre-hashed passwords OR we need to store original password temporarily
        // For now, we'll create a new registration
        const response = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: localUser.username,
                email: userWithHash.email,
                phone: userWithHash.phone,
                password: 'SYNCED_FROM_OFFLINE', // Placeholder - user should change password
            }),
        });

        if (response.ok) {
            await offlineStore.setSyncMeta('user_sync_status', 'synced');
            await offlineStore.setSyncMeta('user_created_offline', 'false');
            console.log('[OfflineAuth] User synced to cloud');
            return { success: true, message: 'Account synced to cloud!' };
        } else {
            const error = await response.json();
            // If username already exists on server, that's OK
            if (error.detail?.includes('already')) {
                await offlineStore.setSyncMeta('user_sync_status', 'synced');
                return { success: true, message: 'Account already exists on server' };
            }
            throw new Error(error.detail || 'Sync failed');
        }

    } catch (error: any) {
        console.error('[OfflineAuth] Sync failed:', error);
        return { success: false, message: error.message || 'Sync failed' };
    }
}

// ============================================================================
// CHECK IF LOCAL USER EXISTS
// ============================================================================

export async function hasLocalAccount(): Promise<boolean> {
    try {
        const user = await offlineStore.getLocalUser();
        return user !== null;
    } catch {
        return false;
    }
}
