import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/Theme';

interface ResultHeaderProps {
    verdict: string;
    subtitle?: string;
    color: string;
    icon: keyof typeof Ionicons.glyphMap;
}

export default function ResultHeader({ verdict, subtitle, color, icon }: ResultHeaderProps) {
    return (
        <View style={[styles.header, { backgroundColor: color }]}>
            <View style={styles.headerContent}>
                <View style={styles.iconContainer}>
                    <Ionicons name={icon} size={56} color={COLORS.SURGICAL_WHITE} />
                </View>
                <Text style={styles.verdictTitle}>{verdict}</Text>
                {subtitle ? (
                    <Text style={styles.verdictSubtitle}>{subtitle}</Text>
                ) : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingVertical: 50,
        paddingHorizontal: 24,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    headerContent: {
        alignItems: 'center',
        gap: 12,
    },
    iconContainer: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    verdictTitle: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 0.5,
        textAlign: 'center',
        maxWidth: '90%',
    },
    verdictSubtitle: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 14,
        fontWeight: '500',
        textAlign: 'center',
        maxWidth: '80%',
    },
});
