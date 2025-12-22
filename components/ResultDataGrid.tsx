import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GLASS_STYLES } from '../constants/Theme';
import { ForensicData, AssessmentLevel } from '../api/spazaBrain';

interface ResultDataGridProps {
    data?: ForensicData | null;
    color: string;
}

// Assessment badge colors
const ASSESSMENT_COLORS: Record<AssessmentLevel, string> = {
    strong: '#34C759',
    moderate: '#FF9500',
    weak: '#FF3B30',
};

// Format percentage with graceful fallback
const formatScore = (score: number | undefined) =>
    score !== undefined ? `${(score * 100).toFixed(0)}%` : 'N/A';

// Get assessment display text
const formatAssessment = (level: AssessmentLevel) =>
    level.charAt(0).toUpperCase() + level.slice(1);

// Helper to derive assessment from score if not provided
const deriveAssessment = (score: number | undefined): AssessmentLevel | undefined => {
    if (score === undefined) return undefined;
    if (score >= 0.7) return 'strong';
    if (score >= 0.5) return 'moderate';
    return 'weak';
};

export default function ResultDataGrid({ data, color }: ResultDataGridProps) {
    if (!data) return null;

    const { confidence, scores, analysis } = data;

    // Backward compatibility: support both nested (new) and flat (old) formats
    const structureScore = scores?.structure ?? data.structure;
    const geometryScore = scores?.geometry ?? data.geometry;
    const colorScore = scores?.color ?? data.color;

    // Use provided assessments or derive from scores
    const structureAssessment = analysis?.structure_assessment ?? deriveAssessment(structureScore);
    const geometryAssessment = analysis?.geometry_assessment ?? deriveAssessment(geometryScore);
    const colorAssessment = analysis?.color_assessment ?? deriveAssessment(colorScore);

    const hasFlags = analysis?.flags && analysis.flags.length > 0;

    // Check if we have any scores to display
    const hasScores = structureScore !== undefined || geometryScore !== undefined || colorScore !== undefined;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>FORENSIC ANALYSIS</Text>

            {/* Overall Confidence */}
            <View style={[styles.confidenceCard, GLASS_STYLES.glassPanel, { borderColor: color }]}>
                <View style={styles.confidenceRing}>
                    <View style={[styles.confidenceRingOuter, { borderColor: color }]}>
                        <Text style={[styles.confidenceValue, { color }]}>
                            {formatScore(confidence)}
                        </Text>
                    </View>
                </View>
                <View style={styles.confidenceTextContainer}>
                    <Text style={styles.confidenceLabel}>OVERALL CONFIDENCE</Text>
                    <Text style={styles.confidenceSubtext}>Composite forensic match score</Text>
                </View>
            </View>

            {/* Individual Scores with Progress Bars - only show if we have scores */}
            {hasScores && (
                <View style={styles.scoresContainer}>
                    <ScoreRow
                        icon="layers-outline"
                        label="STRUCTURE"
                        score={structureScore}
                        assessment={structureAssessment}
                    />
                    <ScoreRow
                        icon="shapes-outline"
                        label="GEOMETRY"
                        score={geometryScore}
                        assessment={geometryAssessment}
                    />
                    <ScoreRow
                        icon="color-palette-outline"
                        label="COLOR"
                        score={colorScore}
                        assessment={colorAssessment}
                    />
                </View>
            )}

            {/* Risk Flags Warning Box */}
            {hasFlags && (
                <View style={styles.flagsContainer}>
                    <View style={styles.flagsHeader}>
                        <Ionicons name="warning" size={18} color="#FF9500" />
                        <Text style={styles.flagsTitle}>RISK FLAGS</Text>
                    </View>
                    {analysis.flags.map((flag, index) => (
                        <View key={index} style={styles.flagItem}>
                            <View style={styles.flagBullet} />
                            <Text style={styles.flagText}>{flag}</Text>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
}

// Individual score row with progress bar and assessment tag
const ScoreRow = ({ icon, label, score, assessment }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    score: number | undefined;
    assessment: AssessmentLevel | undefined;
}) => {
    const percentage = score !== undefined ? score * 100 : 0;
    const assessmentColor = assessment ? ASSESSMENT_COLORS[assessment] : '#888';

    return (
        <View style={[styles.scoreRow, GLASS_STYLES.glassPanel]}>
            <View style={styles.scoreHeader}>
                <View style={styles.scoreLabelContainer}>
                    <Ionicons name={icon} size={16} color="rgba(255,255,255,0.6)" />
                    <Text style={styles.scoreLabel}>{label}</Text>
                </View>
                {assessment && (
                    <View style={[styles.assessmentBadge, { backgroundColor: assessmentColor + '25', borderColor: assessmentColor }]}>
                        <Text style={[styles.assessmentText, { color: assessmentColor }]}>
                            {formatAssessment(assessment)}
                        </Text>
                    </View>
                )}
            </View>
            <View style={styles.progressContainer}>
                <View style={styles.progressTrack}>
                    <View
                        style={[
                            styles.progressFill,
                            { width: `${percentage}%`, backgroundColor: assessmentColor }
                        ]}
                    />
                </View>
                <Text style={[styles.scoreValue, { color: assessmentColor }]}>
                    {formatScore(score)}
                </Text>
            </View>
        </View>
    );
};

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
    // Confidence Card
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
    confidenceRing: {
        width: 72,
        height: 72,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confidenceRingOuter: {
        width: 72,
        height: 72,
        borderRadius: 36,
        borderWidth: 3,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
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
    confidenceSubtext: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 12,
    },
    confidenceValue: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    // Scores Container
    scoresContainer: {
        gap: 10,
        marginBottom: 16,
    },
    // Score Row
    scoreRow: {
        padding: 14,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    scoreHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    scoreLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    scoreLabel: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    // Assessment Badge
    assessmentBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
    },
    assessmentText: {
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    // Progress Bar
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    progressTrack: {
        flex: 1,
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    scoreValue: {
        fontSize: 14,
        fontWeight: 'bold',
        width: 42,
        textAlign: 'right',
    },
    // Risk Flags
    flagsContainer: {
        padding: 16,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 149, 0, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 149, 0, 0.3)',
    },
    flagsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    flagsTitle: {
        color: '#FF9500',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    flagItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        marginBottom: 8,
    },
    flagBullet: {
        width: 5,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#FF9500',
        marginTop: 6,
    },
    flagText: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 13,
        lineHeight: 18,
        flex: 1,
    },
});
