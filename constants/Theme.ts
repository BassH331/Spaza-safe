import { StyleSheet } from 'react-native';

export const COLORS = {
    // Backgrounds
    DEEP_MATTE_CHARCOAL: '#121212',
    PITCH_BLACK: '#000000',

    // Accents
    BIO_HAZARD_YELLOW: '#FACC15',
    EMERALD_SIGNAL: '#10B981',
    TERMINAL_RED: '#EF4444',
    SURGICAL_WHITE: '#FFFFFF',

    // Glass
    GLASS_BG: 'rgba(255, 255, 255, 0.1)',
    GLASS_BORDER: 'rgba(255, 255, 255, 0.2)',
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
