/**
 * ============================================================================
 * SpazaSafe Network Monitor
 * ============================================================================
 * 
 * Monitors network connectivity status for the app.
 * Used to determine when to:
 * - Use online verification vs offline cache
 * - Trigger background sync
 * - Show offline mode indicators
 * 
 * ============================================================================
 */

import NetInfo, { NetInfoState, NetInfoSubscription } from '@react-native-community/netinfo';

// ============================================================================
// STATE
// ============================================================================

let currentState: NetInfoState | null = null;
let subscription: NetInfoSubscription | null = null;
let listeners: ((isConnected: boolean) => void)[] = [];

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize network monitoring.
 * Call this once on app startup.
 */
export async function initNetworkMonitor(): Promise<boolean> {
    try {
        // Get initial state
        currentState = await NetInfo.fetch();

        // Subscribe to changes
        subscription = NetInfo.addEventListener((state) => {
            const wasConnected = currentState?.isConnected ?? false;
            const isNowConnected = state.isConnected ?? false;

            currentState = state;

            // Notify listeners if connectivity changed
            if (wasConnected !== isNowConnected) {
                console.log(`[NetworkMonitor] Connection changed: ${isNowConnected ? 'ONLINE' : 'OFFLINE'}`);
                listeners.forEach(listener => listener(isNowConnected));
            }
        });

        console.log(`[NetworkMonitor] Initialized. Connected: ${currentState?.isConnected}`);
        return currentState?.isConnected ?? false;
    } catch (error) {
        console.error('[NetworkMonitor] Failed to initialize:', error);
        return false;
    }
}

/**
 * Stop network monitoring.
 * Call this on app shutdown.
 */
export function stopNetworkMonitor(): void {
    if (subscription) {
        subscription();
        subscription = null;
    }
    listeners = [];
}

// ============================================================================
// ACCESSORS
// ============================================================================

/**
 * Get current network state
 */
export function getNetworkState(): {
    isConnected: boolean;
    isInternetReachable: boolean | null;
    type: string;
} {
    return {
        isConnected: currentState?.isConnected ?? false,
        isInternetReachable: currentState?.isInternetReachable ?? null,
        type: currentState?.type ?? 'unknown'
    };
}

/**
 * Check if device is connected to the internet
 */
export function isOnline(): boolean {
    return currentState?.isConnected ?? false;
}

/**
 * Check if WiFi is connected
 */
export function isOnWifi(): boolean {
    return currentState?.type === 'wifi';
}

/**
 * Check if mobile data is connected
 */
export function isOnMobileData(): boolean {
    return currentState?.type === 'cellular';
}

// ============================================================================
// LISTENERS
// ============================================================================

/**
 * Add listener for network change events
 */
export function addNetworkListener(callback: (isConnected: boolean) => void): () => void {
    listeners.push(callback);

    // Return unsubscribe function
    return () => {
        listeners = listeners.filter(l => l !== callback);
    };
}

/**
 * Wait for network connection
 * Useful when user triggers an action that requires network
 */
export async function waitForConnection(timeoutMs: number = 10000): Promise<boolean> {
    if (isOnline()) return true;

    return new Promise((resolve) => {
        const timeout = setTimeout(() => {
            unsubscribe();
            resolve(false);
        }, timeoutMs);

        const unsubscribe = addNetworkListener((isConnected) => {
            if (isConnected) {
                clearTimeout(timeout);
                unsubscribe();
                resolve(true);
            }
        });
    });
}
