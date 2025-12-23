import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/Theme';

interface SafetyBannerProps {
    onDismiss?: () => void;
}

export default function SafetyBanner({ onDismiss }: SafetyBannerProps) {
    const [visible, setVisible] = useState(true);
    const insets = useSafeAreaInsets();

    const handleDismiss = () => {
        setVisible(false);
        onDismiss?.();
    };

    if (!visible) {
        return null;
    }

    return (
        <View style={[styles.container, { marginTop: insets.top + 8 }]}>
            <View style={styles.iconContainer}>
                <Ionicons name="information-circle" size={24} color={COLORS.PITCH_BLACK} />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.title}>Important Notice</Text>
                <Text style={styles.message}>
                    SpazaSafe helps identify visual differences in product packaging. It cannot guarantee product safety. When in doubt, don't consume.
                </Text>
            </View>
            <TouchableOpacity onPress={handleDismiss} style={styles.closeButton}>
                <Ionicons name="close" size={20} color={COLORS.PITCH_BLACK} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.BIO_HAZARD_YELLOW,
        borderRadius: 12,
        padding: 12,
        marginHorizontal: 16,
        marginTop: 8,
        marginBottom: 8,
        flexDirection: 'row',
        alignItems: 'flex-start',
        shadowColor: COLORS.BIO_HAZARD_YELLOW,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    iconContainer: {
        marginRight: 10,
        marginTop: 2,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        color: COLORS.PITCH_BLACK,
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    message: {
        color: 'rgba(0, 0, 0, 0.8)',
        fontSize: 13,
        lineHeight: 18,
    },
    closeButton: {
        padding: 4,
        marginLeft: 8,
    },
});
