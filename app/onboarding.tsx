import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    FlatList,
    Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/Theme';

const { width, height } = Dimensions.get('window');

interface OnboardingSlide {
    id: string;
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    gradientColors: readonly [string, string, ...string[]];
}

const SLIDES: OnboardingSlide[] = [
    {
        id: '1',
        icon: 'shield-checkmark',
        title: 'Welcome to SpazaSafe',
        description: 'Your AI-powered guardian against counterfeit food products. Protecting South African communities one scan at a time.',
        gradientColors: [COLORS.CYBER_CYAN, COLORS.ELECTRIC_BLUE],
    },
    {
        id: '2',
        icon: 'barcode-outline',
        title: 'Scan the Barcode',
        description: 'Point your camera at the product barcode. Our system will instantly identify the product from our verified database.',
        gradientColors: [COLORS.ELECTRIC_BLUE, COLORS.NEON_PURPLE],
    },
    {
        id: '3',
        icon: 'camera-outline',
        title: 'Capture the Packaging',
        description: 'Take a photo of the product packaging. Our AI compares it against authentic manufacturer references.',
        gradientColors: [COLORS.NEON_PURPLE, COLORS.SUNSET_ORANGE],
    },
    {
        id: '4',
        icon: 'checkmark-circle',
        title: 'Get Instant Results',
        description: 'Receive detailed verification results with confidence scores and visual comparison to help you make informed decisions.',
        gradientColors: [COLORS.SUNSET_ORANGE, COLORS.BIO_HAZARD_YELLOW],
    },
];

export default function OnboardingScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);
    const scrollX = useRef(new Animated.Value(0)).current;

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            Haptics.selectionAsync();
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        }
    };

    const handleGetStarted = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace('/login' as any);
    };

    const handleSkip = () => {
        Haptics.selectionAsync();
        router.replace('/login' as any);
    };

    const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => (
        <View style={styles.slide}>
            <LinearGradient
                colors={item.gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconContainer}
            >
                <Ionicons name={item.icon} size={80} color={COLORS.SURGICAL_WHITE} />
            </LinearGradient>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
        </View>
    );

    const renderDots = () => (
        <View style={styles.dotsContainer}>
            {SLIDES.map((_, index) => {
                const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
                const dotWidth = scrollX.interpolate({
                    inputRange,
                    outputRange: [8, 24, 8],
                    extrapolate: 'clamp',
                });
                const opacity = scrollX.interpolate({
                    inputRange,
                    outputRange: [0.4, 1, 0.4],
                    extrapolate: 'clamp',
                });
                return (
                    <Animated.View
                        key={index}
                        style={[
                            styles.dot,
                            { width: dotWidth, opacity },
                            currentIndex === index && styles.activeDot,
                        ]}
                    />
                );
            })}
        </View>
    );

    const isLastSlide = currentIndex === SLIDES.length - 1;

    return (
        <View style={styles.container}>
            {/* Background Gradient */}
            <LinearGradient
                colors={[COLORS.PITCH_BLACK, COLORS.DEEP_MATTE_CHARCOAL]}
                style={StyleSheet.absoluteFill}
            />

            {/* Skip Button */}
            {!isLastSlide && (
                <TouchableOpacity
                    style={[styles.skipButton, { top: insets.top + 16 }]}
                    onPress={handleSkip}
                >
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>
            )}

            {/* Slides */}
            <FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                )}
                onMomentumScrollEnd={(e) => {
                    const index = Math.round(e.nativeEvent.contentOffset.x / width);
                    setCurrentIndex(index);
                }}
                scrollEventThrottle={16}
            />

            {/* Bottom Section */}
            <View style={[styles.bottomSection, { paddingBottom: insets.bottom + 24 }]}>
                {renderDots()}

                {isLastSlide ? (
                    <TouchableOpacity onPress={handleGetStarted} activeOpacity={0.8}>
                        <LinearGradient
                            colors={[COLORS.CYBER_CYAN, COLORS.ELECTRIC_BLUE]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.getStartedButton}
                        >
                            <Text style={styles.getStartedText}>Get Started</Text>
                            <Ionicons name="arrow-forward" size={20} color={COLORS.SURGICAL_WHITE} />
                        </LinearGradient>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.8}>
                        <Text style={styles.nextText}>Next</Text>
                        <Ionicons name="arrow-forward" size={18} color={COLORS.CYBER_CYAN} />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.PITCH_BLACK,
    },
    skipButton: {
        position: 'absolute',
        right: 24,
        zIndex: 1,
    },
    skipText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 16,
    },
    slide: {
        width,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    iconContainer: {
        width: 160,
        height: 160,
        borderRadius: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 48,
        shadowColor: COLORS.CYBER_CYAN,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 16,
    },
    title: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 16,
    },
    description: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
    bottomSection: {
        paddingHorizontal: 24,
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
    },
    dot: {
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.CYBER_CYAN,
        marginHorizontal: 4,
    },
    activeDot: {
        backgroundColor: COLORS.CYBER_CYAN,
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.CYBER_CYAN,
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
    },
    nextText: {
        color: COLORS.CYBER_CYAN,
        fontSize: 18,
        fontWeight: '600',
        marginRight: 8,
    },
    getStartedButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        borderRadius: 16,
    },
    getStartedText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 18,
        fontWeight: 'bold',
        marginRight: 8,
    },
});
