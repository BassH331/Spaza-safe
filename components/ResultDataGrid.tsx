import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, GLASS_STYLES } from '../constants/Theme';

interface ResultDataGridProps {
    displayScore: string;
    verdict: string;
    isAuthentic: boolean;
    isSuspicious: boolean;
}

export default function ResultDataGrid({ displayScore, verdict, isAuthentic, isSuspicious }: ResultDataGridProps) {
    return (
        <View style={styles.grid}>
            <DataCell label="CONFIDENCE SCORE" value={displayScore} />
            <DataCell
                label="VERDICT"
                value={verdict}
                color={isAuthentic ? COLORS.EMERALD_SIGNAL : (isSuspicious ? COLORS.TERMINAL_RED : COLORS.SURGICAL_WHITE)}
            />
        </View>
    );
}

const DataCell = ({ label, value, color = COLORS.SURGICAL_WHITE }: { label: string, value: string, color?: string }) => (
    <View style={[styles.cell, GLASS_STYLES.glassPanel]}>
        <Text style={styles.cellLabel}>{label}</Text>
        <Text style={[styles.cellValue, { color }]}>{value}</Text>
    </View>
);

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 16,
        marginBottom: 24,
    },
    cell: {
        flex: 1,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    cellLabel: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 11,
        marginBottom: 8,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    cellValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
