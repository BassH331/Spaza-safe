import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/Theme';

interface VisualEvidenceProps {
    userImageUri: string;
    masterImageUrl?: string | null;  // Full URL to reference image
}

export default function VisualEvidence({ userImageUri, masterImageUrl }: VisualEvidenceProps) {
    const hasMasterImage = !!masterImageUrl;

    return (
        <View style={styles.container}>
            {hasMasterImage ? (
                // Side-by-side comparison view
                <View>
                    <Text style={styles.sectionTitle}>VISUAL COMPARISON</Text>
                    <View style={styles.comparisonContainer}>
                        {/* User's Scanned Image */}
                        <View style={styles.imageWrapper}>
                            <Text style={styles.imageLabel}>YOUR SCAN</Text>
                            {userImageUri ? (
                                <Image source={{ uri: userImageUri }} style={styles.comparisonImage} />
                            ) : (
                                <View style={[styles.comparisonImage, styles.placeholderImage]}>
                                    <Ionicons name="camera-outline" size={24} color="rgba(255,255,255,0.3)" />
                                </View>
                            )}
                        </View>

                        {/* VS Divider */}
                        <View style={styles.vsDivider}>
                            <Text style={styles.vsText}>VS</Text>
                        </View>

                        {/* Master Reference Image */}
                        <View style={styles.imageWrapper}>
                            <Text style={styles.imageLabel}>REFERENCE</Text>
                            <Image
                                source={{ uri: masterImageUrl }}
                                style={styles.comparisonImage}
                            />
                        </View>
                    </View>
                </View>
            ) : (
                // Single image view (fallback)
                <View>
                    <Text style={styles.sectionTitle}>YOUR SCANNED IMAGE</Text>
                    <View style={styles.singleImageContainer}>
                        {userImageUri ? (
                            <Image source={{ uri: userImageUri }} style={styles.singleImage} />
                        ) : (
                            <View style={[styles.singleImage, styles.placeholderImage]}>
                                <Ionicons name="image-outline" size={40} color="rgba(255,255,255,0.3)" />
                                <Text style={styles.placeholderText}>No image captured</Text>
                            </View>
                        )}
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    sectionTitle: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        marginBottom: 12,
        textAlign: 'center',
    },
    // Side-by-side comparison styles
    comparisonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    imageWrapper: {
        flex: 1,
        alignItems: 'center',
    },
    imageLabel: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 8,
    },
    comparisonImage: {
        width: '90%',
        aspectRatio: 3 / 4,
        borderRadius: 12,
        backgroundColor: '#222',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    vsDivider: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 4,
    },
    vsText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 10,
        fontWeight: 'bold',
    },
    // Single image styles (fallback)
    singleImageContainer: {
        alignItems: 'center',
    },
    singleImage: {
        width: '80%',
        aspectRatio: 3 / 4,
        borderRadius: 16,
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
        fontSize: 12,
        marginTop: 8,
        fontWeight: 'bold',
    },
});
