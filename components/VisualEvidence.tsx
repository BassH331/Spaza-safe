import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/Theme';

interface VisualEvidenceProps {
    userImageUri: string;
}

export default function VisualEvidence({ userImageUri }: VisualEvidenceProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>YOUR SCANNED IMAGE</Text>
            <View style={styles.imageContainer}>
                {userImageUri ? (
                    <Image source={{ uri: userImageUri }} style={styles.image} />
                ) : (
                    <View style={[styles.image, styles.placeholderImage]}>
                        <Ionicons name="image-outline" size={40} color="rgba(255,255,255,0.3)" />
                        <Text style={styles.placeholderText}>No image captured</Text>
                    </View>
                )}
            </View>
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
    imageContainer: {
        alignItems: 'center',
    },
    image: {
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
