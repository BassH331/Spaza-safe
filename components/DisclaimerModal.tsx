import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../constants/Theme';
import { useDisclaimer } from '../context/DisclaimerContext';
import { Ionicons } from '@expo/vector-icons';

export default function DisclaimerModal() {
    const { hasAcceptedDisclaimer, isLoading, acceptDisclaimer } = useDisclaimer();

    const handleAccept = async () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await acceptDisclaimer();
    };

    if (isLoading || hasAcceptedDisclaimer) {
        return null;
    }

    return (
        <Modal
            visible={true}
            animationType="fade"
            transparent={true}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
                <SafeAreaView style={styles.safeArea}>
                    <View style={styles.container}>
                        {/* Header */}
                        <View style={styles.header}>
                            <Ionicons name="shield-checkmark" size={48} color={COLORS.BIO_HAZARD_YELLOW} />
                            <Text style={styles.title}>Important Disclaimer</Text>
                        </View>

                        {/* Content */}
                        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                            <Text style={styles.bodyText}>
                                SpazaSafe is an informational tool only. It provides visual comparison analysis between product packaging and registered manufacturer references.
                            </Text>

                            <Text style={styles.sectionTitle}>This app does NOT:</Text>

                            <View style={styles.bulletPoint}>
                                <Ionicons name="close-circle" size={16} color={COLORS.TERMINAL_RED} />
                                <Text style={styles.bulletText}>Diagnose, treat, cure, or prevent any disease</Text>
                            </View>

                            <View style={styles.bulletPoint}>
                                <Ionicons name="close-circle" size={16} color={COLORS.TERMINAL_RED} />
                                <Text style={styles.bulletText}>Guarantee product safety or authenticity</Text>
                            </View>

                            <View style={styles.bulletPoint}>
                                <Ionicons name="close-circle" size={16} color={COLORS.TERMINAL_RED} />
                                <Text style={styles.bulletText}>Replace laboratory testing or official inspections</Text>
                            </View>

                            <View style={styles.bulletPoint}>
                                <Ionicons name="close-circle" size={16} color={COLORS.TERMINAL_RED} />
                                <Text style={styles.bulletText}>Constitute medical or health advice</Text>
                            </View>

                            <Text style={[styles.bodyText, styles.warningText]}>
                                Results are based on image analysis and may be affected by lighting, camera quality, and packaging variations. Always verify products through official channels when in doubt.
                            </Text>

                            <Text style={styles.acceptanceText}>
                                By using this app, you acknowledge these limitations.
                            </Text>
                        </ScrollView>

                        {/* Accept Button */}
                        <TouchableOpacity style={styles.acceptButton} onPress={handleAccept} activeOpacity={0.8}>
                            <Text style={styles.acceptButtonText}>I Understand</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
    },
    safeArea: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
    },
    container: {
        backgroundColor: 'rgba(18, 18, 18, 0.95)',
        borderRadius: 24,
        padding: 24,
        maxHeight: '85%',
        borderWidth: 1,
        borderColor: COLORS.GLASS_BORDER,
    },
    header: {
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 12,
        textAlign: 'center',
    },
    scrollView: {
        marginBottom: 20,
    },
    bodyText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 16,
    },
    sectionTitle: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
    },
    bulletPoint: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 10,
        paddingLeft: 4,
    },
    bulletText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        marginLeft: 10,
        flex: 1,
    },
    warningText: {
        marginTop: 16,
        fontStyle: 'italic',
        color: 'rgba(255, 255, 255, 0.6)',
    },
    acceptanceText: {
        color: COLORS.BIO_HAZARD_YELLOW,
        fontSize: 14,
        fontWeight: '500',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 8,
    },
    acceptButton: {
        backgroundColor: COLORS.BIO_HAZARD_YELLOW,
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
    },
    acceptButtonText: {
        color: COLORS.PITCH_BLACK,
        fontSize: 18,
        fontWeight: 'bold',
    },
});
