import React from 'react';
import { View, Text, StyleSheet, Image, Dimensions } from 'react-native';
import { COLORS, GLASS_STYLES } from '../constants/Theme';
import { BlurView } from 'expo-blur';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = SCREEN_WIDTH - 32;
const CARD_HEIGHT = CARD_WIDTH * 0.75;

interface EvidenceCardProps {
    userImage: string | null;
    refImage?: string; // Optional for now
}

export default function EvidenceCard({ userImage, refImage }: EvidenceCardProps) {
    // Simplified version: Split view without complex gesture handler for now to ensure stability
    // In a real app, we'd use PanGestureHandler from react-native-gesture-handler

    return (
        <View style={[styles.container, GLASS_STYLES.glassPanel]}>
            <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />

            <View style={styles.header}>
                <Text style={styles.headerText}>EVIDENCE COMPARISON</Text>
            </View>

            <View style={styles.imageContainer}>
                {/* Left: User Scan */}
                <View style={styles.halfImage}>
                    <Image
                        source={userImage ? { uri: userImage } : { uri: 'https://via.placeholder.com/300' }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                    <View style={styles.labelBadge}>
                        <Text style={styles.labelText}>USER SCAN</Text>
                    </View>
                </View>

                {/* Divider */}
                <View style={styles.divider} />

                {/* Right: Master Ref */}
                <View style={styles.halfImage}>
                    <Image
                        source={refImage ? { uri: refImage } : { uri: 'https://via.placeholder.com/300/000000/FFFFFF?text=MASTER+REF' }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                    <View style={styles.labelBadge}>
                        <Text style={styles.labelText}>MASTER REF</Text>
                    </View>
                </View>
            </View>

            <View style={styles.sliderHint}>
                <Text style={styles.hintText}>VISUAL MATCH: 45%</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT + 60,
        borderRadius: 16,
        overflow: 'hidden',
        alignSelf: 'center',
        marginVertical: 20,
    },
    header: {
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GLASS_BORDER,
    },
    headerText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    imageContainer: {
        flex: 1,
        flexDirection: 'row',
    },
    halfImage: {
        flex: 1,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    divider: {
        width: 2,
        backgroundColor: COLORS.BIO_HAZARD_YELLOW,
        zIndex: 10,
    },
    labelBadge: {
        position: 'absolute',
        bottom: 10,
        left: 10,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    labelText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 10,
        fontWeight: 'bold',
    },
    sliderHint: {
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    hintText: {
        color: COLORS.BIO_HAZARD_YELLOW,
        fontSize: 12,
        fontFamily: 'monospace',
    },
});
