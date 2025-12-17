import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../constants/Theme';
import { VerificationResponse, BASE_URL } from '../api/spazaBrain';

import ResultHeader from '../components/ResultHeader';
import VisualEvidence from '../components/VisualEvidence';
import ResultDataGrid from '../components/ResultDataGrid';
import ResultActions from '../components/ResultActions';
import ActionSteps from '../components/ActionSteps';
import ImageQualityWarning from '../components/ImageQualityWarning';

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

    // Extract UI properties
    const verdict = result?.ui?.title || 'UNKNOWN STATUS';
    const color = result?.ui?.color || COLORS.DEEP_MATTE_CHARCOAL;
    const message = result?.ui?.message || '';
    const steps = result?.ui?.steps || [];

    // Extract data
    const forensicData = result?.data;
    const imageQuality = result?.image_quality;
    const requestId = result?.request_id || 'N/A';

    // Construct full master image URL if available
    const masterImageUrl = result?.master_image_url
        ? `${BASE_URL}${result.master_image_url}`
        : null;

    // Determine icon based on status color
    let icon: keyof typeof Ionicons.glyphMap = 'help-circle';
    if (color === '#34C759') icon = 'checkmark-circle';
    else if (color === '#FF9500') icon = 'alert-circle';
    else if (color === '#FF3B30') icon = 'close-circle';

    // Determine if result is not-ok for report button
    const isSuspicious = color !== '#34C759';

    const handleScanNext = () => {
        router.back();
    };

    const handleReport = () => {
        Alert.alert(
            "Report Submitted",
            "Thank you for flagging this item. Request ID: " + requestId,
            [{ text: "OK" }]
        );
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.body}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Dynamic Header */}
                <ResultHeader
                    verdict={verdict}
                    subtitle={`Request: ${requestId.slice(0, 8)}...`}
                    color={color}
                    icon={icon}
                />

                <View style={styles.content}>
                    {/* Image Quality Warning (if any issues) */}
                    <ImageQualityWarning imageQuality={imageQuality} />

                    {/* Visual Comparison - User's Image vs Master Reference */}
                    <VisualEvidence
                        userImageUri={userImageUri}
                        masterImageUrl={masterImageUrl}
                    />

                    {/* Forensic Analysis Scores */}
                    <ResultDataGrid data={forensicData} color={color} />

                    {/* Main Message */}
                    {message ? (
                        <View style={[styles.messageBox, { borderColor: color }]}>
                            <Ionicons
                                name="information-circle"
                                size={24}
                                color={color}
                                style={{ marginBottom: 8 }}
                            />
                            <Text style={styles.messageText}>{message}</Text>
                        </View>
                    ) : null}

                    {/* Action Steps from Advisory Engine */}
                    <ActionSteps steps={steps} color={color} />

                    {/* Action Buttons */}
                    <ResultActions
                        onScanNext={handleScanNext}
                        onReport={handleReport}
                        isSuspicious={isSuspicious}
                    />
                </View>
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
    },
    scrollContent: {
        paddingBottom: 40,
    },
    content: {
        padding: 24,
    },
    messageBox: {
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        alignItems: 'center',
    },
    messageText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '500',
    },
});
