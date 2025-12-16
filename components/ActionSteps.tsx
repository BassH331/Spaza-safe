import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GLASS_STYLES } from '../constants/Theme';

interface ActionStepsProps {
    steps: string[];
    color: string;
}

export default function ActionSteps({ steps, color }: ActionStepsProps) {
    if (!steps || steps.length === 0) return null;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>RECOMMENDED ACTIONS</Text>
            <View style={[styles.card, GLASS_STYLES.glassPanel]}>
                {steps.map((step, index) => (
                    <View key={index} style={styles.stepRow}>
                        <Ionicons name="arrow-forward-circle" size={20} color={color} />
                        <Text style={styles.stepText}>{step}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    title: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        marginBottom: 12,
        textAlign: 'center',
    },
    card: {
        padding: 20,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 12,
    },
    stepText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 14,
        flex: 1,
        lineHeight: 20,
    },
});
