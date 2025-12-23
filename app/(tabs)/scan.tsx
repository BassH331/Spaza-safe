import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    SafeAreaView,
    Alert,
} from 'react-native';
import { verifyProduct, VerificationResponse } from '../../api/spazaBrain';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRouter, useFocusEffect } from 'expo-router';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    Easing,
    interpolate,
} from 'react-native-reanimated';

// Offline verification imports
import { isOnline } from '../../api/networkMonitor';
import { verifyOffline, getNotCachedResponse } from '../../api/offlineVerification';
import { cacheProduct, saveVerification } from '../../api/offlineStore';

import ScanControls from '../../components/ScanControls';
import ScanStatus from '../../components/ScanStatus';
import SafetyBanner from '../../components/SafetyBanner';

// --- Constants & Config ---
const SCREEN_WIDTH = Dimensions.get('window').width;

const COLORS = {
    SURGICAL_WHITE: '#FFFFFF',
    ALERT_YELLOW: '#FACC15',
    DARKROOM_BLACK: '#000000',
    GLASS_BG: 'rgba(255, 255, 255, 0.15)',
    GLASS_BORDER: 'rgba(255, 255, 255, 0.3)',
};

const RETICLE_SIZE_A = 250; // Square for Barcode
const RETICLE_WIDTH_B = SCREEN_WIDTH * 0.85;
const RETICLE_HEIGHT_B = RETICLE_WIDTH_B * (4 / 3); // Portrait aspect ratio for Product

// --- Types ---
type ScanState = 'BARCODE_MODE' | 'TRANSITIONING' | 'PRODUCT_MODE' | 'ANALYZING';

export default function ScanVerifyScreen() {
    const router = useRouter();
    // --- State ---
    const [permission, requestPermission] = useCameraPermissions();
    const [scanState, setScanState] = useState<ScanState>('BARCODE_MODE');
    const [flashMode, setFlashMode] = useState<'off' | 'on'>('off');
    const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
    const [showSafetyBanner, setShowSafetyBanner] = useState(true);
    const cameraRef = useRef<any>(null);

    // --- Animation Values ---
    const reticleWidth = useSharedValue(RETICLE_SIZE_A);
    const reticleHeight = useSharedValue(RETICLE_SIZE_A);
    const laserPosition = useSharedValue(0);

    // --- Effects ---
    useFocusEffect(
        useCallback(() => {
            // Reset scan state when screen comes into focus (e.g. returning from Result)
            setScanState('BARCODE_MODE');
            setScannedBarcode(null);
            reticleWidth.value = RETICLE_SIZE_A;
            reticleHeight.value = RETICLE_SIZE_A;
        }, [])
    );

    useEffect(() => {
        if (!permission) {
            requestPermission();
        }
    }, [permission]);

    useEffect(() => {
        // Laser Animation (Breathing/Scanning)
        if (scanState === 'BARCODE_MODE') {
            laserPosition.value = withRepeat(
                withSequence(
                    withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }),
                    withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.quad) })
                ),
                -1,
                true
            );
        } else {
            laserPosition.value = withTiming(0.5); // Center or hide
        }
    }, [scanState]);

    // --- Handlers ---
    const handleBarcodeScanned = ({ data }: { data: string }) => {
        if (scanState !== 'BARCODE_MODE') return;

        // Trigger Haptics
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        // Save Barcode & Transition
        setScannedBarcode(data);
        setScanState('TRANSITIONING');

        // Animate Reticle to State B (Product Mode)
        reticleWidth.value = withTiming(RETICLE_WIDTH_B, { duration: 600, easing: Easing.out(Easing.exp) });
        reticleHeight.value = withTiming(RETICLE_HEIGHT_B, { duration: 600, easing: Easing.out(Easing.exp) });

        // Complete Transition
        setTimeout(() => {
            setScanState('PRODUCT_MODE');
        }, 600);
    };

    const handleCapture = async () => {
        if (scanState !== 'PRODUCT_MODE' || !cameraRef.current) return;

        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setScanState('ANALYZING');

            // Capture Photo
            const photo = await cameraRef.current.takePictureAsync({
                skipProcessing: true, // Faster capture
            });

            if (!photo || !scannedBarcode) {
                setScanState('PRODUCT_MODE'); // Reset on error
                Alert.alert("Error", "Capture failed or missing barcode.");
                return;
            }

            console.log('Verifying product...', scannedBarcode);

            let result: VerificationResponse;
            let isOfflineResult = false;

            // Check network status
            if (isOnline()) {
                // ONLINE: Try full API verification
                console.log('[Scan] Online mode - using API verification');
                result = await verifyProduct(scannedBarcode, photo.uri);

                // If API failed (server down, error, etc), fallback to offline
                if (result.status === 'ERROR') {
                    console.log('[Scan] API returned ERROR status, trying offline fallback for:', scannedBarcode);
                    try {
                        const offlineResult = await verifyOffline(scannedBarcode);
                        console.log('[Scan] Offline verification result:', offlineResult ? 'Found!' : 'Not found');
                        if (offlineResult) {
                            result = offlineResult.response;
                            isOfflineResult = true;
                            console.log('[Scan] ✅ Using offline result:', result.ui?.title);
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                        } else {
                            console.log('[Scan] ⚠️ Product not in local cache, showing API error');
                        }
                    } catch (offlineError) {
                        console.error('[Scan] ❌ Offline verification failed:', offlineError);
                    }
                } else if (result.status === 'completed' && result.data) {
                    // Cache product for future offline use
                    try {
                        await cacheProduct({
                            barcode: scannedBarcode,
                            product_name: result.ui?.title?.replace(/[^\w\s]/g, '').trim() || 'Unknown',
                            source: 'cache'
                        });
                        console.log('[Scan] Product cached for offline use');
                    } catch (cacheError) {
                        console.warn('[Scan] Failed to cache product:', cacheError);
                    }
                }
            } else {
                // OFFLINE: Try local verification
                console.log('[Scan] Offline mode - checking local cache');
                const offlineResult = await verifyOffline(scannedBarcode);

                if (offlineResult) {
                    // Product found in cache
                    result = offlineResult.response;
                    isOfflineResult = true;
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                } else {
                    // Product not in cache - tell user to go online
                    result = getNotCachedResponse(scannedBarcode);
                    isOfflineResult = true;
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                }
            }

            // Save verification to local database for history
            try {
                const generateId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
                await saveVerification({
                    id: generateId(),
                    barcode: scannedBarcode,
                    product_name: result.ui?.title?.replace(/[^\w\s]/g, '').trim(),
                    confidence: (result.data?.scores as any)?.overall ?? (result.data?.scores?.structure ?? 0.5),
                    verdict: result.status === 'completed' ? 'verified' : 'unknown',
                    scanned_at: Date.now(),
                    synced: false,
                    is_offline: isOfflineResult,
                });
                console.log('[Scan] Verification saved to local DB');
            } catch (saveError) {
                console.warn('[Scan] Failed to save verification:', saveError);
            }

            // Navigate to Result
            router.push({
                pathname: '/result',
                params: {
                    result: JSON.stringify(result),
                    userImageUri: photo.uri,
                    isOffline: isOfflineResult ? 'true' : 'false'
                }
            });

            // State reset is now handled by useFocusEffect
        } catch (error) {
            console.error("Capture/Verify Error:", error);

            // If online verification failed, try offline as fallback
            if (scannedBarcode) {
                console.log('[Scan] API failed, trying offline fallback');
                const offlineResult = await verifyOffline(scannedBarcode);
                if (offlineResult) {
                    router.push({
                        pathname: '/result',
                        params: {
                            result: JSON.stringify(offlineResult.response),
                            userImageUri: '',
                            isOffline: 'true'
                        }
                    });
                    return;
                }
            }

            Alert.alert("Error", "Verification failed. Please check your connection and try again.");
            setScanState('PRODUCT_MODE');
        }
    };

    const toggleFlash = () => {
        setFlashMode(prev => (prev === 'off' ? 'on' : 'off'));
        Haptics.selectionAsync();
    };

    const resetScan = () => {
        setScanState('BARCODE_MODE');
        setScannedBarcode(null);
        reticleWidth.value = withTiming(RETICLE_SIZE_A);
        reticleHeight.value = withTiming(RETICLE_SIZE_A);
    };

    // --- Animated Styles ---
    const rReticleStyle = useAnimatedStyle(() => ({
        width: reticleWidth.value,
        height: reticleHeight.value,
    }));

    const rLaserStyle = useAnimatedStyle(() => ({
        top: interpolate(laserPosition.value, [0, 1], [10, reticleHeight.value - 10]),
        opacity: scanState === 'BARCODE_MODE' ? 1 : 0,
    }));

    // --- Render ---
    if (!permission) {
        return <View style={styles.container}><Text style={styles.statusText}>Requesting Camera Access...</Text></View>;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.statusText}>No access to camera</Text>
                <TouchableOpacity onPress={requestPermission} style={styles.glassButton}>
                    <Text style={styles.buttonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Camera Layer */}
            <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing="back"
                enableTorch={flashMode === 'on'}
                onBarcodeScanned={scanState === 'BARCODE_MODE' ? handleBarcodeScanned : undefined}
            />

            {/* UI Overlay Layer */}
            <SafeAreaView style={styles.uiLayer}>

                {/* Safety Banner (shown once per session) */}
                {showSafetyBanner && scanState === 'BARCODE_MODE' && (
                    <SafetyBanner onDismiss={() => setShowSafetyBanner(false)} />
                )}

                {/* Top Controls */}
                <ScanControls
                    flashMode={flashMode}
                    onToggleFlash={toggleFlash}
                    scanState={scanState}
                    onResetScan={resetScan}
                />

                {/* Reticle Area */}
                <View style={styles.reticleContainer}>
                    <Animated.View style={[styles.reticle, rReticleStyle]}>
                        {/* Corners */}
                        <View style={[styles.corner, styles.cornerTL]} />
                        <View style={[styles.corner, styles.cornerTR]} />
                        <View style={[styles.corner, styles.cornerBL]} />
                        <View style={[styles.corner, styles.cornerBR]} />

                        {/* Laser (Only in Barcode Mode) */}
                        <Animated.View style={[styles.laser, rLaserStyle]} />
                    </Animated.View>
                </View>

                {/* Bottom Status & Actions */}
                <ScanStatus
                    scanState={scanState}
                    onCapture={handleCapture}
                    scannedBarcode={scannedBarcode}
                />

            </SafeAreaView>
        </View>
    );
}

// --- Styles ---
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.DARKROOM_BLACK,
    },
    uiLayer: {
        flex: 1,
        justifyContent: 'space-between',
    },
    glassButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.GLASS_BG,
        borderWidth: 1,
        borderColor: COLORS.GLASS_BORDER,
    },
    buttonText: {
        color: COLORS.SURGICAL_WHITE,
        fontWeight: '600',
    },
    statusText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        marginBottom: 20,
        fontWeight: 'bold',
    },

    // Reticle
    reticleContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none', // Allow touches to pass through if needed
    },
    reticle: {
        // Dimensions animated
        justifyContent: 'center',
        alignItems: 'center',
    },
    corner: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderColor: COLORS.SURGICAL_WHITE,
        borderWidth: 4,
    },
    cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 12 },
    cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 12 },
    cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 12 },
    cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 12 },

    laser: {
        position: 'absolute',
        left: 10,
        right: 10,
        height: 2,
        backgroundColor: 'rgba(255, 0, 0, 0.8)', // Red laser
        shadowColor: '#FF0000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 8,
    },
});
