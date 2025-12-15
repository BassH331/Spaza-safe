import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withRepeat,
    withSequence,
    Easing,
    interpolate
} from 'react-native-reanimated';
import { COLORS } from '../constants/Theme';

const SCREEN_WIDTH = Dimensions.get('window').width;

interface ReticleOverlayProps {
    state: 'SEEK' | 'CAPTURE';
}

const RETICLE_SIZE_A = 250;
const RETICLE_WIDTH_B = SCREEN_WIDTH * 0.85;
const RETICLE_HEIGHT_B = RETICLE_WIDTH_B * (3 / 4);

export default function ReticleOverlay({ state }: ReticleOverlayProps) {
    const width = useSharedValue(RETICLE_SIZE_A);
    const height = useSharedValue(RETICLE_SIZE_A);
    const laserPos = useSharedValue(0);

    useEffect(() => {
        if (state === 'SEEK') {
            width.value = withTiming(RETICLE_SIZE_A, { duration: 500 });
            height.value = withTiming(RETICLE_SIZE_A, { duration: 500 });

            laserPos.value = withRepeat(
                withSequence(
                    withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }),
                    withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.quad) })
                ),
                -1,
                true
            );
        } else {
            width.value = withTiming(RETICLE_WIDTH_B, { duration: 600, easing: Easing.out(Easing.exp) });
            height.value = withTiming(RETICLE_HEIGHT_B, { duration: 600, easing: Easing.out(Easing.exp) });
            laserPos.value = withTiming(0.5);
        }
    }, [state]);

    const rStyle = useAnimatedStyle(() => ({
        width: width.value,
        height: height.value,
    }));

    const rLaserStyle = useAnimatedStyle(() => ({
        top: interpolate(laserPos.value, [0, 1], [10, height.value - 10]),
        opacity: state === 'SEEK' ? 1 : 0,
    }));

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.reticle, rStyle]}>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />

                <Animated.View style={[styles.laser, rLaserStyle]} />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        pointerEvents: 'none', // Allow touches to pass through
    },
    reticle: {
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
        backgroundColor: 'rgba(255, 0, 0, 0.8)',
        shadowColor: '#FF0000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 8,
    },
});
