import { StyleSheet } from 'react-native';

export const COLORS = {
    // Backgrounds
    DEEP_MATTE_CHARCOAL: '#121212',
    PITCH_BLACK: '#000000',

    // Core Accents
    BIO_HAZARD_YELLOW: '#FACC15',
    EMERALD_SIGNAL: '#10B981',
    TERMINAL_RED: '#EF4444',
    SURGICAL_WHITE: '#FFFFFF',

    // Vibrant Accents (New)
    CYBER_CYAN: '#06B6D4',
    ELECTRIC_BLUE: '#3B82F6',
    SUNSET_ORANGE: '#F97316',
    NEON_PURPLE: '#A855F7',

    // Glass
    GLASS_BG: 'rgba(255, 255, 255, 0.1)',
    GLASS_BORDER: 'rgba(255, 255, 255, 0.2)',

    // Gradients (as array pairs for LinearGradient)
    GRADIENT_CYAN_BLUE: ['#06B6D4', '#3B82F6'],
    GRADIENT_SUNSET: ['#F97316', '#FACC15'],
    GRADIENT_PURPLE_BLUE: ['#A855F7', '#3B82F6'],
};

export const GLASS_STYLES = StyleSheet.create({
    glassPanel: {
        backgroundColor: COLORS.GLASS_BG,
        borderColor: COLORS.GLASS_BORDER,
        borderWidth: 1,
        // Note: Backdrop blur usually requires BlurView from expo-blur wrapping this view or being inside it.
        // This style object is for the container properties.
    },
});
