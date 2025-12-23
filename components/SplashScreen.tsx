import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    Dimensions,
} from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSequence,
    withDelay,
    Easing,
    runOnJS,
} from 'react-native-reanimated';
import { COLORS } from '../constants/Theme';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
    onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
    const logoOpacity = useSharedValue(0);
    const logoScale = useSharedValue(0.8);
    const textOpacity = useSharedValue(0);
    const subtitleOpacity = useSharedValue(0);
    const glowOpacity = useSharedValue(0);

    useEffect(() => {
        // Animate logo in
        logoOpacity.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.exp) });
        logoScale.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.exp) });

        // Glow pulse
        glowOpacity.value = withDelay(400, withSequence(
            withTiming(0.6, { duration: 600 }),
            withTiming(0.3, { duration: 600 })
        ));

        // Text fade in
        textOpacity.value = withDelay(600, withTiming(1, { duration: 600 }));
        subtitleOpacity.value = withDelay(900, withTiming(1, { duration: 600 }));

        // Finish after animation
        const timer = setTimeout(() => {
            logoOpacity.value = withTiming(0, { duration: 400 });
            textOpacity.value = withTiming(0, { duration: 400 });
            subtitleOpacity.value = withTiming(0, { duration: 400 });

            setTimeout(onFinish, 500);
        }, 2500);

        return () => clearTimeout(timer);
    }, []);

    const logoAnimatedStyle = useAnimatedStyle(() => ({
        opacity: logoOpacity.value,
        transform: [{ scale: logoScale.value }],
    }));

    const glowAnimatedStyle = useAnimatedStyle(() => ({
        opacity: glowOpacity.value,
    }));

    const textAnimatedStyle = useAnimatedStyle(() => ({
        opacity: textOpacity.value,
    }));

    const subtitleAnimatedStyle = useAnimatedStyle(() => ({
        opacity: subtitleOpacity.value,
    }));

    return (
        <View style={styles.container}>
            {/* Glow effect */}
            <Animated.View style={[styles.glow, glowAnimatedStyle]} />

            {/* V3X Logo */}
            <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
                <Image
                    source={require('../assets/v3x-logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </Animated.View>

            {/* Text */}
            <Animated.Text style={[styles.poweredBy, textAnimatedStyle]}>
                POWERED BY
            </Animated.Text>

            <Animated.Text style={[styles.v3xText, subtitleAnimatedStyle]}>
                V3X TECHNOLOGY
            </Animated.Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.PITCH_BLACK,
        justifyContent: 'center',
        alignItems: 'center',
    },
    glow: {
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: COLORS.NEON_PURPLE,
        shadowColor: COLORS.NEON_PURPLE,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 100,
    },
    logoContainer: {
        width: 200,
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        width: 180,
        height: 180,
    },
    poweredBy: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 12,
        letterSpacing: 4,
        marginTop: 32,
    },
    v3xText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 6,
        marginTop: 8,
    },
});
