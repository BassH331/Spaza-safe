import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, ScrollView, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, GLASS_STYLES } from '../constants/Theme';
import EvidenceCard from '../components/EvidenceCard';
import GlassButton from '../components/GlassButton';
import { VerificationResponse, getMasterImageUrl } from '../api/spazaBrain';

export default function ResultScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    // Parse params
    const resultString = params.result as string;
    const userImageUri = params.userImageUri as string;

    let result: VerificationResponse | null = null;
    try {
        if (resultString) {
            result = JSON.parse(resultString);
        }
    } catch (e) {
        console.error("Failed to parse result:", e);
    }

    const verdict = result?.verdict || 'UNKNOWN';
    const isAuthentic = verdict === 'SAFE';
    const isSuspicious = verdict === 'WARNING' || verdict === 'DANGER';

    const displayScore = result?.confidence_score ? `${result.confidence_score.toFixed(1)}%` : 'N/A';
    const displayMessage = result?.message || '';
    const productName = result?.product_details?.product_name || 'Unknown Product';
    const masterImageUrl = getMasterImageUrl(result?.master_image_url);

    const handleScanNext = () => {
        router.back();
    };

    const handleReport = () => {
        Alert.alert("Report Submitted", "Thank you for flagging this item. It has been sent for manual review.");
    };

    return (
        <View style={styles.container}>
            {/* Dynamic Header */}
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

            {/* Content Body */}
            <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 40 }}>

                {/* Visual Evidence Analysis */}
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

                {/* Data Grid */}
                <View style={styles.grid}>
                    <DataCell label="CONFIDENCE SCORE" value={displayScore} />
                    <DataCell label="VERDICT" value={verdict} color={isAuthentic ? COLORS.EMERALD_SIGNAL : (isSuspicious ? COLORS.TERMINAL_RED : COLORS.SURGICAL_WHITE)} />
                </View>

                {displayMessage ? (
                    <View style={[styles.messageBox, GLASS_STYLES.glassPanel]}>
                        <Text style={styles.messageText}>{displayMessage}</Text>
                    </View>
                ) : null}

                {/* Actions */}
                <View style={styles.actionContainer}>
                    <GlassButton
                        label="SCAN NEXT"
                        onPress={handleScanNext}
                        style={{ marginBottom: 16, width: '100%' }}
                        icon="scan"
                    />

                    {isSuspicious && (
                        <GlassButton
                            label="REPORT AS FAKE"
                            onPress={handleReport}
                            style={{ width: '100%', borderColor: COLORS.TERMINAL_RED }}
                            icon="flag"
                        />
                    )}
                </View>
            </ScrollView>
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
    container: {
        flex: 1,
        backgroundColor: COLORS.PITCH_BLACK,
    },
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
    body: {
        flex: 1,
        padding: 24,
        marginTop: -30, // Overlap header
    },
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
    messageBox: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    messageText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    actionContainer: {
        marginTop: 10,
    },
});
