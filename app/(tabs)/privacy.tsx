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

export default function PrivacyPolicyScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.replace('/settings' as any)} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color={COLORS.SURGICAL_WHITE} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Privacy Policy</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120 }}
            >
                {/* Title */}
                <View style={styles.titleSection}>
                    <Ionicons name="lock-closed" size={40} color={COLORS.BIO_HAZARD_YELLOW} />
                    <Text style={styles.title}>SPAZASAFE PRIVACY POLICY</Text>
                    <Text style={styles.lastUpdated}>Last updated: December 2024</Text>
                </View>

                {/* What We Collect */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>WHAT WE COLLECT</Text>

                    <View style={styles.bulletItem}>
                        <Ionicons name="barcode-outline" size={18} color={COLORS.SURGICAL_WHITE} />
                        <Text style={styles.bulletText}>Product barcode numbers (during scans)</Text>
                    </View>

                    <View style={styles.bulletItem}>
                        <Ionicons name="camera-outline" size={18} color={COLORS.SURGICAL_WHITE} />
                        <Text style={styles.bulletText}>Product images (during scans)</Text>
                    </View>

                    <View style={styles.bulletItem}>
                        <Ionicons name="phone-portrait-outline" size={18} color={COLORS.SURGICAL_WHITE} />
                        <Text style={styles.bulletText}>Device type and OS version (for troubleshooting)</Text>
                    </View>
                </View>

                {/* How We Use It */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>HOW WE USE IT</Text>

                    <View style={styles.bulletItem}>
                        <Ionicons name="checkmark-circle" size={18} color={COLORS.EMERALD_SIGNAL} />
                        <Text style={styles.bulletText}>Images are processed in real-time for verification</Text>
                    </View>

                    <View style={styles.bulletItem}>
                        <Ionicons name="checkmark-circle" size={18} color={COLORS.EMERALD_SIGNAL} />
                        <Text style={styles.bulletText}>Images are NOT stored permanently on our servers</Text>
                    </View>

                    <View style={styles.bulletItem}>
                        <Ionicons name="checkmark-circle" size={18} color={COLORS.EMERALD_SIGNAL} />
                        <Text style={styles.bulletText}>Barcodes are compared against our product database</Text>
                    </View>

                    <View style={styles.bulletItem}>
                        <Ionicons name="checkmark-circle" size={18} color={COLORS.EMERALD_SIGNAL} />
                        <Text style={styles.bulletText}>No personal data is sold to third parties</Text>
                    </View>
                </View>

                {/* Data Retention */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>DATA RETENTION</Text>

                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Scan images:</Text>
                            <Text style={styles.infoValue}>Processed in memory, then discarded</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Session logs:</Text>
                            <Text style={styles.infoValue}>Retained for 30 days for debugging</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>User accounts:</Text>
                            <Text style={styles.infoValue}>Not required</Text>
                        </View>
                    </View>
                </View>

                {/* Your Rights */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>YOUR RIGHTS</Text>

                    <View style={styles.bulletItem}>
                        <Ionicons name="mail-outline" size={18} color={COLORS.BIO_HAZARD_YELLOW} />
                        <Text style={styles.bulletText}>Request data deletion: support@spazasafe.co.za</Text>
                    </View>

                    <View style={styles.bulletItem}>
                        <Ionicons name="exit-outline" size={18} color={COLORS.BIO_HAZARD_YELLOW} />
                        <Text style={styles.bulletText}>Opt out: Simply uninstall the app</Text>
                    </View>
                </View>

                {/* Contact */}
                <View style={styles.contactSection}>
                    <Text style={styles.sectionTitle}>CONTACT</Text>
                    <Text style={styles.contactText}>V3X Labs</Text>
                    <Text style={styles.contactEmail}>support@spazasafe.co.za</Text>
                    <Text style={styles.contactLocation}>South Africa</Text>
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
    titleSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    title: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 12,
        textAlign: 'center',
    },
    lastUpdated: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 13,
        marginTop: 6,
    },
    section: {
        marginBottom: 28,
    },
    sectionTitle: {
        color: COLORS.BIO_HAZARD_YELLOW,
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 14,
    },
    bulletItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    bulletText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        marginLeft: 12,
        flex: 1,
        lineHeight: 20,
    },
    infoCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.GLASS_BORDER,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    infoLabel: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
    },
    infoValue: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 14,
        flex: 1,
        textAlign: 'right',
        marginLeft: 12,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.GLASS_BORDER,
    },
    contactSection: {
        alignItems: 'center',
        paddingBottom: 40,
    },
    contactText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        fontWeight: '600',
        marginTop: 8,
    },
    contactEmail: {
        color: COLORS.BIO_HAZARD_YELLOW,
        fontSize: 14,
        marginTop: 4,
    },
    contactLocation: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 14,
        marginTop: 4,
    },
});
