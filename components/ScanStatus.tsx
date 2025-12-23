import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/Theme';

interface ScanStatusProps {
    scanState: 'BARCODE_MODE' | 'TRANSITIONING' | 'PRODUCT_MODE' | 'ANALYZING';
    onCapture: () => void;
    scannedBarcode?: string | null;
}

export default function ScanStatus({ scanState, onCapture, scannedBarcode }: ScanStatusProps) {
    return (
        <View style={styles.bottomContainer}>
            {/* Scanned Barcode Display */}
            {scannedBarcode && scanState !== 'BARCODE_MODE' && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.barcodeContainer}>
                    <Ionicons name="barcode" size={16} color={COLORS.CYBER_CYAN} />
                    <Text style={styles.barcodeText}>{scannedBarcode}</Text>
                </Animated.View>
            )}

            <Text style={styles.statusText}>
                {scanState === 'BARCODE_MODE' && 'SCAN BARCODE'}
                {scanState === 'TRANSITIONING' && 'ACQUIRING...'}
                {scanState === 'PRODUCT_MODE' && 'CAPTURE FRONT PACKAGING'}
                {scanState === 'ANALYZING' && 'ANALYZING...'}
            </Text>

            {/* Shutter Button (Only in Product Mode) */}
            {scanState === 'PRODUCT_MODE' && (
                <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)}>
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={onCapture}
                        style={styles.shutterButtonOuter}
                    >
                        <View style={styles.shutterButtonInner}>
                            <Ionicons name="camera" size={24} color={COLORS.PITCH_BLACK} />
                        </View>
                    </TouchableOpacity>
                </Animated.View>
            )}

            {/* Loading Spinner */}
            {scanState === 'ANALYZING' && (
                <ActivityIndicator size="large" color={COLORS.CYBER_CYAN} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    bottomContainer: {
        alignItems: 'center',
        paddingBottom: 130, // Increased to sit above tab bar (tab bar at bottom: 90 + height 70)
        height: 230,
        justifyContent: 'flex-end',
    },
    barcodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(6, 182, 212, 0.15)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(6, 182, 212, 0.3)',
    },
    barcodeText: {
        color: COLORS.CYBER_CYAN,
        fontSize: 14,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
        marginLeft: 8,
        fontWeight: '600',
    },
    statusText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 14,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
        marginBottom: 20,
        letterSpacing: 1.5,
        fontWeight: 'bold',
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    shutterButtonOuter: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 4,
        borderColor: COLORS.CYBER_CYAN,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        shadowColor: COLORS.CYBER_CYAN,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
    },
    shutterButtonInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.SURGICAL_WHITE,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
