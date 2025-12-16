import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { COLORS } from '../constants/Theme';

interface ScanStatusProps {
    scanState: 'BARCODE_MODE' | 'TRANSITIONING' | 'PRODUCT_MODE' | 'ANALYZING';
    onCapture: () => void;
}

export default function ScanStatus({ scanState, onCapture }: ScanStatusProps) {
    return (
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
                        onPress={onCapture}
                        style={styles.shutterButtonOuter}
                    >
                        <View style={styles.shutterButtonInner} />
                    </TouchableOpacity>
                </Animated.View>
            )}

            {/* Loading Spinner */}
            {scanState === 'ANALYZING' && (
                <ActivityIndicator size="large" color={COLORS.BIO_HAZARD_YELLOW} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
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
