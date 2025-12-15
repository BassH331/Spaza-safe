import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { COLORS, GLASS_STYLES } from '../constants/Theme';
import { Ionicons } from '@expo/vector-icons';

interface GlassButtonProps {
    onPress: () => void;
    icon?: keyof typeof Ionicons.glyphMap;
    label?: string;
    style?: ViewStyle;
    textStyle?: TextStyle;
    active?: boolean;
    size?: 'small' | 'medium' | 'large';
}

export default function GlassButton({
    onPress,
    icon,
    label,
    style,
    textStyle,
    active = false,
    size = 'medium'
}: GlassButtonProps) {

    const handlePress = () => {
        Haptics.selectionAsync();
        onPress();
    };

    const getDimensions = () => {
        switch (size) {
            case 'small': return { width: 40, height: 40, borderRadius: 20 };
            case 'large': return { width: 72, height: 72, borderRadius: 36 };
            default: return { width: 56, height: 56, borderRadius: 28 };
        }
    };

    const dims = getDimensions();

    return (
        <TouchableOpacity
            onPress={handlePress}
            style={[
                styles.container,
                GLASS_STYLES.glassPanel,
                dims,
                active && styles.active,
                style
            ]}
            activeOpacity={0.7}
        >
            <BlurView intensity={20} tint="light" style={StyleSheet.absoluteFill} />
            {icon && (
                <Ionicons
                    name={icon}
                    size={size === 'small' ? 20 : 24}
                    color={active ? COLORS.BIO_HAZARD_YELLOW : COLORS.SURGICAL_WHITE}
                />
            )}
            {label && (
                <Text style={[styles.label, textStyle, active && { color: COLORS.BIO_HAZARD_YELLOW }]}>
                    {label}
                </Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    active: {
        borderColor: COLORS.BIO_HAZARD_YELLOW,
        backgroundColor: 'rgba(250, 204, 21, 0.2)',
    },
    label: {
        color: COLORS.SURGICAL_WHITE,
        fontWeight: '600',
        marginLeft: 8,
    },
});
