import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GLASS_STYLES } from '../constants/Theme';
import { ForensicData } from '../api/spazaBrain';

interface ResultDataGridProps {
    data?: ForensicData | null;
    color: string;
}

export default function ResultDataGrid({ data, color }: ResultDataGridProps) {
    if (!data) return null;

    // Format percentage with graceful fallback
    const formatScore = (score: number | undefined) =>
        score !== undefined ? `${(score * 100).toFixed(0)}%` : 'N/A';

    return (
        <View style={styles.container}>
            <Text style={styles.title}>FORENSIC ANALYSIS</Text>

            {/* Overall Confidence */}
            <View style={[styles.confidenceCard, GLASS_STYLES.glassPanel, { borderColor: color }]}>
                <Ionicons name="shield-checkmark" size={28} color={color} />
                <View style={styles.confidenceTextContainer}>
                    <Text style={styles.confidenceLabel}>OVERALL CONFIDENCE</Text>
                    <Text style={[styles.confidenceValue, { color }]}>
                        {formatScore(data.confidence)}
                    </Text>
                </View>
            </View>

            {/* Individual Scores */}
            <View style={styles.grid}>
                <DataCell
                    icon="layers-outline"
                    label="STRUCTURE"
                    value={formatScore(data.structure)}
                    color={color}
                />
                <DataCell
                    icon="shapes-outline"
                    label="GEOMETRY"
                    value={formatScore(data.geometry)}
                    color={color}
                />
                <DataCell
                    icon="color-palette-outline"
                    label="COLOR"
                    value={formatScore(data.color)}
                    color={color}
                />
            </View>
        </View>
    );
}

const DataCell = ({ icon, label, value, color }: {
    icon: keyof typeof Ionicons.glyphMap,
    label: string,
    value: string,
    color: string
}) => (
    <View style={[styles.cell, GLASS_STYLES.glassPanel]}>
        <Ionicons name={icon} size={20} color="rgba(255,255,255,0.6)" style={{ marginBottom: 6 }} />
        <Text style={styles.cellLabel}>{label}</Text>
        <Text style={[styles.cellValue, { color }]}>{value}</Text>
    </View>
);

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
    confidenceCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginBottom: 16,
        borderWidth: 1,
        gap: 16,
    },
    confidenceTextContainer: {
        flex: 1,
    },
    confidenceLabel: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 4,
    },
    confidenceValue: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    grid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    cell: {
        flex: 1,
        padding: 14,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    cellLabel: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 9,
        marginBottom: 6,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    cellValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
