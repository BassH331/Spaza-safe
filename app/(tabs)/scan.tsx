import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Platform,
    StatusBar,
    SafeAreaView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { verifyProduct } from '../../api/spazaBrain';
import { CameraView, useCameraPermissions, CameraViewRef } from 'expo-camera';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    Easing,
    FadeIn,
    FadeOut,
    interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

// --- Constants & Config ---
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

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
    const cameraRef = useRef<CameraViewRef>(null);

    // --- Animation Values ---
    const reticleWidth = useSharedValue(RETICLE_SIZE_A);
    const reticleHeight = useSharedValue(RETICLE_SIZE_A);
    const laserPosition = useSharedValue(0);

    // --- Effects ---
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

            // Call API
            const result = await verifyProduct(scannedBarcode, photo.uri);

            // Navigate to Result
            router.push({
                pathname: '/result',
                params: {
                    result: JSON.stringify(result),
                    userImageUri: photo.uri
                }
            });

            // Reset state after navigation (optional, or rely on unmount/remount)
            setTimeout(() => {
                setScanState('BARCODE_MODE');
                setScannedBarcode(null);
                reticleWidth.value = RETICLE_SIZE_A;
                reticleHeight.value = RETICLE_SIZE_A;
            }, 1000);

        } catch (error) {
            console.error("Capture/Verify Error:", error);
            Alert.alert("Error", "Something went wrong during verification.");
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

                {/* Top Controls */}
                <View style={styles.topControls}>
                    <GlassButton icon="flash" onPress={toggleFlash} active={flashMode === 'on'} />
                    {scanState === 'PRODUCT_MODE' && (
                        <GlassButton icon="refresh" onPress={resetScan} />
                    )}
                </View>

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
                <View style={styles.bottomContainer}>
                    <Text style={styles.statusText}>
                        {scanState === 'BARCODE_MODE' && 'SCAN BARCODE'}
                        {scanState === 'TRANSITIONING' && 'ACQUIRING...'}
                        {scanState === 'PRODUCT_MODE' && 'FLIP TO FRONT & SNAP'}
                        {scanState === 'ANALYZING' && 'ANALYZING...'}
                    </Text>

                    {/* Shutter Button (Only in Product Mode) */}
                    {scanState === 'PRODUCT_MODE' && (
                        <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)}>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleCapture}
                                style={styles.shutterButtonOuter}
                            >
                                <View style={styles.shutterButtonInner} />
                            </TouchableOpacity>
                        </Animated.View>
                    )}

                    {/* Loading Spinner */}
                    {scanState === 'ANALYZING' && (
                        <ActivityIndicator size="large" color={COLORS.ALERT_YELLOW} />
                    )}
                </View>

            </SafeAreaView>
        </View>
    );
}

// --- Sub-components ---

const GlassButton = ({ icon, onPress, active }: { icon: any, onPress: () => void, active?: boolean }) => (
    <TouchableOpacity onPress={onPress} style={[styles.glassButton, active && styles.glassButtonActive]}>
        <BlurView intensity={20} tint="light" style={StyleSheet.absoluteFill} />
        <Ionicons name={icon} size={20} color={active ? COLORS.ALERT_YELLOW : COLORS.SURGICAL_WHITE} />
    </TouchableOpacity>
);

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
    topControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 16,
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
    glassButtonActive: {
        borderColor: COLORS.ALERT_YELLOW,
        backgroundColor: 'rgba(250, 204, 21, 0.2)',
    },
    buttonText: {
        color: COLORS.SURGICAL_WHITE,
        fontWeight: '600',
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

    // Bottom
    bottomContainer: {
        alignItems: 'center',
        paddingBottom: 50,
        height: 150,
        justifyContent: 'flex-end',
    },
    statusText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', // Monospaced for "Hardware" feel
        marginBottom: 20,
        letterSpacing: 1,
        fontWeight: 'bold',
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    shutterButtonOuter: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 4,
        borderColor: COLORS.SURGICAL_WHITE,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    shutterButtonInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.SURGICAL_WHITE,
    },
});
