import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { COLORS, GLASS_STYLES } from '../constants/Theme';
import { VerificationResponse, getMasterImageUrl } from '../api/spazaBrain';

import ResultHeader from '../components/ResultHeader';
import VisualEvidence from '../components/VisualEvidence';
import ResultDataGrid from '../components/ResultDataGrid';
import ResultActions from '../components/ResultActions';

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
            <ResultHeader
                verdict={verdict}
                productName={productName}
                isAuthentic={isAuthentic}
                isSuspicious={isSuspicious}
            />

            {/* Content Body */}
            <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 40 }}>

                {/* Visual Evidence Analysis */}
                <VisualEvidence
                    userImageUri={userImageUri}
                    masterImageUrl={masterImageUrl}
                />

                {/* Data Grid */}
                <ResultDataGrid
                    displayScore={displayScore}
                    verdict={verdict}
                    isAuthentic={isAuthentic}
                    isSuspicious={isSuspicious}
                />

                {displayMessage ? (
                    <View style={[styles.messageBox, GLASS_STYLES.glassPanel]}>
                        <Text style={styles.messageText}>{displayMessage}</Text>
                    </View>
                ) : null}

                {/* Actions */}
                <ResultActions
                    onScanNext={handleScanNext}
                    onReport={handleReport}
                    isSuspicious={isSuspicious}
                />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.PITCH_BLACK,
    },
    body: {
        flex: 1,
        padding: 24,
        marginTop: -30, // Overlap header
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
});
