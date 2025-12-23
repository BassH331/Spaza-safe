import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/Theme';

export default function AboutScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.replace('/settings' as any)} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color={COLORS.SURGICAL_WHITE} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>About</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120 }}
            >
                {/* App Info */}
                <View style={styles.logoSection}>
                    <View style={styles.logoContainer}>
                        <Ionicons name="shield-checkmark" size={64} color={COLORS.BIO_HAZARD_YELLOW} />
                    </View>
                    <Text style={styles.appName}>SpazaSafe</Text>
                    <Text style={styles.version}>v1.0</Text>
                </View>

                <Text style={styles.description}>
                    Protecting South African communities from counterfeit food products through AI-powered visual verification.
                </Text>

                {/* How It Works */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>HOW IT WORKS</Text>

                    <View style={styles.step}>
                        <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>1</Text>
                        </View>
                        <Text style={styles.stepText}>Scan the product barcode</Text>
                    </View>

                    <View style={styles.step}>
                        <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>2</Text>
                        </View>
                        <Text style={styles.stepText}>Take a photo of the packaging</Text>
                    </View>

                    <View style={styles.step}>
                        <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>3</Text>
                        </View>
                        <Text style={styles.stepText}>Our AI compares it against verified manufacturer references</Text>
                    </View>

                    <View style={styles.step}>
                        <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>4</Text>
                        </View>
                        <Text style={styles.stepText}>Get instant feedback on visual authenticity</Text>
                    </View>
                </View>

                {/* Limitations */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>LIMITATIONS</Text>

                    <View style={styles.limitation}>
                        <Ionicons name="alert-circle" size={18} color={COLORS.TERMINAL_RED} />
                        <Text style={styles.limitationText}>Cannot detect chemical contamination</Text>
                    </View>

                    <View style={styles.limitation}>
                        <Ionicons name="alert-circle" size={18} color={COLORS.TERMINAL_RED} />
                        <Text style={styles.limitationText}>Cannot verify contents inside packaging</Text>
                    </View>

                    <View style={styles.limitation}>
                        <Ionicons name="alert-circle" size={18} color={COLORS.TERMINAL_RED} />
                        <Text style={styles.limitationText}>Accuracy depends on image quality</Text>
                    </View>

                    <View style={styles.limitation}>
                        <Ionicons name="alert-circle" size={18} color={COLORS.TERMINAL_RED} />
                        <Text style={styles.limitationText}>Not all products are in our database</Text>
                    </View>
                </View>

                {/* Disclaimer Notice */}
                <View style={styles.disclaimerBox}>
                    <Ionicons name="medical" size={20} color={COLORS.BIO_HAZARD_YELLOW} />
                    <Text style={styles.disclaimerText}>This app is NOT a medical device.</Text>
                </View>

                {/* Credits */}
                <View style={styles.credits}>
                    <Text style={styles.creditsText}>Built with ❤️ in South Africa</Text>
                    <Text style={styles.copyright}>© 2024 V3X Labs</Text>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GLASS_BORDER,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 18,
        fontWeight: '600',
    },
    placeholder: {
        width: 36,
    },
    scrollView: {
        flex: 1,
        padding: 20,
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: 24,
        backgroundColor: 'rgba(250, 204, 21, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    appName: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 28,
        fontWeight: 'bold',
    },
    version: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 14,
        marginTop: 4,
    },
    description: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 16,
        lineHeight: 24,
        textAlign: 'center',
        marginBottom: 32,
    },
    section: {
        marginBottom: 28,
    },
    sectionTitle: {
        color: COLORS.BIO_HAZARD_YELLOW,
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 16,
    },
    step: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.BIO_HAZARD_YELLOW,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    stepNumberText: {
        color: COLORS.PITCH_BLACK,
        fontSize: 14,
        fontWeight: 'bold',
    },
    stepText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 15,
        flex: 1,
    },
    limitation: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    limitationText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 14,
        marginLeft: 10,
    },
    disclaimerBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(250, 204, 21, 0.15)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 32,
        borderWidth: 1,
        borderColor: 'rgba(250, 204, 21, 0.3)',
    },
    disclaimerText: {
        color: COLORS.BIO_HAZARD_YELLOW,
        fontSize: 15,
        fontWeight: '600',
        marginLeft: 10,
    },
    credits: {
        alignItems: 'center',
        paddingBottom: 40,
    },
    creditsText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
    },
    copyright: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 12,
        marginTop: 4,
    },
});
