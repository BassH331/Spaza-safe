import { useEffect, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '../constants/Theme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { DisclaimerProvider } from '../context/DisclaimerContext';
import { setLogoutAction } from '../api/client';
import DisclaimerModal from '../components/DisclaimerModal';
import SplashScreen from '../components/SplashScreen';
import CloudSyncModal from '../components/CloudSyncModal';

// Offline system imports
import { initDatabase, getSyncMeta } from '../api/offlineStore';
import { initNetworkMonitor } from '../api/networkMonitor';
import { performFullSync } from '../api/syncManager';

const ProtectedLayout = () => {
    const { userToken, isLoading: authLoading, logout } = useAuth();
    const [showSplash, setShowSplash] = useState(true);
    const [showCloudSyncModal, setShowCloudSyncModal] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setLogoutAction(logout);
    }, [logout]);

    // Initialize offline system on app startup
    useEffect(() => {
        let unsubscribeNetwork: (() => void) | null = null;

        const initOfflineSystem = async () => {
            try {
                console.log('[App] Initializing offline system...');
                await initDatabase();
                await initNetworkMonitor();

                // Load bundled products on first launch (offline-first)
                const { loadProductBundle } = await import('../api/bundleLoader');
                const bundleResult = await loadProductBundle();
                if (bundleResult.loaded) {
                    console.log(`[App] ✅ Loaded ${bundleResult.count} bundled products`);
                }

                console.log('[App] Offline system ready');

                // If user is logged in, try to sync for updates
                if (userToken) {
                    console.log('[App] User authenticated, syncing...');
                    performFullSync(userToken).catch(err =>
                        console.warn('[App] Background sync failed:', err)
                    );
                }

                // Listen for network reconnection to auto-sync
                const { addNetworkListener } = await import('../api/networkMonitor');

                unsubscribeNetwork = addNetworkListener(async (isConnected) => {
                    if (isConnected && userToken) {
                        console.log('[App] 📡 Back online!');

                        // Check if user account needs sync (created offline)
                        const wasCreatedOffline = await getSyncMeta('user_created_offline');
                        if (wasCreatedOffline === 'true') {
                            console.log('[App] Showing password confirmation for cloud sync');
                            setShowCloudSyncModal(true);
                        }

                        // Auto-sync verifications and reviews (no password needed)
                        performFullSync(userToken).catch(err =>
                            console.warn('[App] Auto-sync failed:', err)
                        );
                    }
                });

            } catch (error) {
                console.error('[App] Failed to initialize offline system:', error);
            }
        };

        initOfflineSystem();

        // Cleanup on unmount
        return () => {
            if (unsubscribeNetwork) unsubscribeNetwork();
        };
    }, [userToken]);

    // Handle auth state changes - redirect to app when logged in
    useEffect(() => {
        if (authLoading || showSplash) return;

        if (userToken) {
            router.replace('/(tabs)/scan' as any);
        }
    }, [userToken, authLoading, showSplash]);

    // Show V3X splash first
    if (showSplash) {
        return <SplashScreen onFinish={() => setShowSplash(false)} />;
    }

    if (authLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.PITCH_BLACK }}>
                <ActivityIndicator size="large" color={COLORS.CYBER_CYAN} />
            </View>
        );
    }

    // Stack with onboarding as the initial route (first in stack)
    return (
        <>
            <Stack
                screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.PITCH_BLACK } }}
                initialRouteName="onboarding"
            >
                <Stack.Screen name="onboarding" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen name="signup" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="result" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            </Stack>

            {/* Cloud sync modal - shown when offline account user comes back online */}
            <CloudSyncModal
                visible={showCloudSyncModal}
                onClose={() => setShowCloudSyncModal(false)}
                onSyncComplete={() => setShowCloudSyncModal(false)}
            />
        </>
    );
};

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <DisclaimerProvider>
                    <StatusBar style="light" backgroundColor={COLORS.PITCH_BLACK} />
                    <ProtectedLayout />
                    <DisclaimerModal />
                </DisclaimerProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}


