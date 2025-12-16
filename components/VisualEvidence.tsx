import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/Theme';

interface VisualEvidenceProps {
    userImageUri: string;
    masterImageUrl: string | null;
}

export default function VisualEvidence({ userImageUri, masterImageUrl }: VisualEvidenceProps) {
    return (
        <View>
            <Text style={styles.sectionTitle}>VISUAL EVIDENCE ANALYSIS</Text>
            <View style={styles.comparisonContainer}>
                {/* User Image */}
                <View style={styles.imageWrapper}>
                    <Text style={styles.imageLabel}>YOUR SCAN</Text>
                    <Image source={{ uri: userImageUri }} style={styles.comparisonImage} />
                </View>

                {/* Divider */}
                <View style={styles.divider}>
                    <Ionicons name="swap-horizontal" size={24} color={COLORS.SURGICAL_WHITE} />
                </View>

                {/* Master Image */}
                <View style={styles.imageWrapper}>
                    <Text style={styles.imageLabel}>MASTER REF</Text>
                    {masterImageUrl ? (
                        <Image source={{ uri: masterImageUrl }} style={styles.comparisonImage} />
                    ) : (
                        <View style={[styles.comparisonImage, styles.placeholderImage]}>
                            <Ionicons name="image-outline" size={32} color="rgba(255,255,255,0.3)" />
                            <Text style={styles.placeholderText}>NO REF</Text>
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    sectionTitle: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        marginBottom: 12,
        textAlign: 'center',
    },
    comparisonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    imageWrapper: {
        width: '42%',
        alignItems: 'center',
    },
    imageLabel: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 10,
        fontWeight: 'bold',
        marginBottom: 8,
        letterSpacing: 1,
    },
    comparisonImage: {
        width: '100%',
        aspectRatio: 3 / 4,
        borderRadius: 12,
        backgroundColor: '#222',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: 'rgba(255,255,255,0.3)',
        fontSize: 10,
        marginTop: 4,
        fontWeight: 'bold',
    },
    divider: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
