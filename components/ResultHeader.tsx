import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/Theme';

interface ResultHeaderProps {
    verdict: string;
    productName: string;
    isAuthentic: boolean;
    isSuspicious: boolean;
}

export default function ResultHeader({ verdict, productName, isAuthentic, isSuspicious }: ResultHeaderProps) {
    return (
        <View style={[
            styles.header,
            { backgroundColor: isAuthentic ? COLORS.EMERALD_SIGNAL : (isSuspicious ? COLORS.TERMINAL_RED : COLORS.DEEP_MATTE_CHARCOAL) }
        ]}>
            <View style={styles.headerContent}>
                <Ionicons
                    name={isAuthentic ? "checkmark-circle" : (isSuspicious ? "alert-circle" : "help-circle")}
                    size={64}
                    color={COLORS.SURGICAL_WHITE}
                />
                <Text style={styles.verdictTitle}>
                    {isAuthentic ? "VERIFIED AUTHENTIC" : (isSuspicious ? "POTENTIAL FAKE" : "UNKNOWN STATUS")}
                </Text>
                <Text style={styles.verdictSubtitle}>{productName}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: '30%',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        paddingTop: 40,
    },
    headerContent: {
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 20,
    },
    verdictTitle: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: 1,
        textAlign: 'center',
    },
    verdictSubtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 1,
        textAlign: 'center',
    },
});
