import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/Theme';
import { useAuth } from '../../context/AuthContext';
import { useDisclaimer } from '../../context/DisclaimerContext';
import UpdateChecker from '../../components/UpdateChecker';

export default function SettingsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { logout } = useAuth();
    const { resetDisclaimer } = useDisclaimer();

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                    },
                },
            ]
        );
    };

    const handleViewDisclaimer = async () => {
        await resetDisclaimer();
    };

    const navigateTo = (route: string) => {
        router.push(route as any);
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Settings</Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120 }}
            >
                {/* Update Checker */}
                <UpdateChecker />

                {/* App Info Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>APP INFO</Text>

                    <TouchableOpacity style={styles.menuItem} onPress={() => navigateTo('/(tabs)/about')}>
                        <View style={styles.menuItemLeft}>
                            <View style={[styles.iconBg, { backgroundColor: 'rgba(6, 182, 212, 0.15)' }]}>
                                <Ionicons name="information-circle" size={20} color={COLORS.CYBER_CYAN} />
                            </View>
                            <Text style={styles.menuItemText}>About SpazaSafe</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={() => navigateTo('/(tabs)/privacy')}>
                        <View style={styles.menuItemLeft}>
                            <View style={[styles.iconBg, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                                <Ionicons name="lock-closed" size={20} color={COLORS.ELECTRIC_BLUE} />
                            </View>
                            <Text style={styles.menuItemText}>Privacy Policy</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={handleViewDisclaimer}>
                        <View style={styles.menuItemLeft}>
                            <View style={[styles.iconBg, { backgroundColor: 'rgba(250, 204, 21, 0.15)' }]}>
                                <Ionicons name="shield-checkmark" size={20} color={COLORS.BIO_HAZARD_YELLOW} />
                            </View>
                            <Text style={styles.menuItemText}>View Disclaimer</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" />
                    </TouchableOpacity>
                </View>

                {/* Account Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>ACCOUNT</Text>

                    <TouchableOpacity style={styles.menuItemDanger} onPress={handleLogout}>
                        <View style={styles.menuItemLeft}>
                            <View style={[styles.iconBg, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                                <Ionicons name="log-out" size={20} color={COLORS.TERMINAL_RED} />
                            </View>
                            <Text style={styles.menuItemTextDanger}>Logout</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Version */}
                <View style={styles.versionSection}>
                    <Text style={styles.versionText}>SpazaSafe v1.0</Text>
                    <Text style={styles.copyrightText}>© 2024 V3X Tech</Text>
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
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GLASS_BORDER,
    },
    headerTitle: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 32,
        fontWeight: 'bold',
    },
    scrollView: {
        flex: 1,
        padding: 16,
    },
    section: {
        marginBottom: 28,
    },
    sectionLabel: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 12,
        marginLeft: 4,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderRadius: 16,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
    },
    menuItemDanger: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(239, 68, 68, 0.08)',
        borderRadius: 16,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconBg: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuItemText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        marginLeft: 14,
    },
    menuItemTextDanger: {
        color: COLORS.TERMINAL_RED,
        fontSize: 16,
        marginLeft: 14,
    },
    versionSection: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    versionText: {
        color: 'rgba(255, 255, 255, 0.3)',
        fontSize: 14,
    },
    copyrightText: {
        color: 'rgba(255, 255, 255, 0.2)',
        fontSize: 12,
        marginTop: 4,
    },
});

