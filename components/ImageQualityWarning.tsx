import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GLASS_STYLES } from '../constants/Theme';
import { ImageQualityInfo } from '../api/spazaBrain';

interface ImageQualityWarningProps {
    imageQuality?: ImageQualityInfo | null;
}

export default function ImageQualityWarning({ imageQuality }: ImageQualityWarningProps) {
    if (!imageQuality || imageQuality.is_acceptable) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Ionicons name="warning" size={20} color="#FF9500" />
                <Text style={styles.title}>IMAGE QUALITY ISSUES</Text>
            </View>
            <View style={styles.issuesList}>
                {imageQuality.issues.map((issue, index) => (
                    <View key={index} style={styles.issueRow}>
                        <Ionicons name="alert-circle" size={14} color="#FF9500" />
                        <Text style={styles.issueText}>{issue}</Text>
                    </View>
                ))}
            </View>
            <Text style={styles.hint}>
                Retake the photo with better lighting and focus for more accurate results.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        backgroundColor: 'rgba(255, 149, 0, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 149, 0, 0.3)',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    title: {
        color: '#FF9500',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    issuesList: {
        marginBottom: 12,
    },
    issueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 6,
    },
    issueText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 13,
        flex: 1,
    },
    hint: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        fontStyle: 'italic',
    },
});
