import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { COLORS } from '../../constants/Theme';
import * as offlineStore from '../../api/offlineStore';

interface VerificationItem {
    id: string;
    barcode: string;
    product_name: string | null;
    confidence: number;
    verdict: string;
    scanned_at: number;
    synced: boolean;
    is_offline: boolean;
}

export default function HistoryScreen() {
    const insets = useSafeAreaInsets();
    const [verifications, setVerifications] = useState<VerificationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadVerifications = async () => {
        try {
            const db = await (await import('expo-sqlite')).openDatabaseAsync('spazasafe.db');
            const results = await db.getAllAsync<VerificationItem>(
                'SELECT * FROM verifications ORDER BY scanned_at DESC LIMIT 50'
            );
            setVerifications(results.map(v => ({
                ...v,
                synced: Boolean(v.synced),
                is_offline: Boolean(v.is_offline)
            })));
        } catch (error) {
            console.error('[History] Failed to load:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Load on focus
    useFocusEffect(
        useCallback(() => {
            loadVerifications();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        loadVerifications();
    };

    const getVerdictColor = (verdict: string) => {
        switch (verdict.toLowerCase()) {
            case 'authentic':
            case 'verified':
                return COLORS.MATRIX_GREEN || '#4ade80';
            case 'suspicious':
                return COLORS.SUNSET_ORANGE || '#f97316';
            case 'counterfeit':
                return '#ef4444';
            default:
                return COLORS.CYBER_CYAN;
        }
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        } else if (date.toDateString() === yesterday.toDateString()) {
            return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        }
        return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={COLORS.CYBER_CYAN} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Scan History</Text>
                <Text style={styles.headerSubtitle}>
                    {verifications.length} scan{verifications.length !== 1 ? 's' : ''} • Stored locally
                </Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.CYBER_CYAN} />
                }
            >
                {verifications.length === 0 ? (
                    <>
                        {/* Empty State */}
                        <View style={styles.emptyState}>
                            <View style={styles.emptyIconContainer}>
                                <Ionicons name="scan-outline" size={48} color={COLORS.CYBER_CYAN} />
                            </View>
                            <Text style={styles.emptyTitle}>No Scans Yet</Text>
                            <Text style={styles.emptyText}>
                                Start scanning products to build your history.{'\n'}
                                Scans are saved locally and sync when online.
                            </Text>
                        </View>
                    </>
                ) : (
                    <>
                        {/* History Items */}
                        {verifications.map((item) => (
                            <View key={item.id} style={styles.historyItem}>
                                <View style={[styles.verdictBadge, { backgroundColor: `${getVerdictColor(item.verdict)}20` }]}>
                                    <Ionicons
                                        name={item.verdict === 'authentic' ? 'checkmark-circle' : 'warning'}
                                        size={24}
                                        color={getVerdictColor(item.verdict)}
                                    />
                                </View>

                                <View style={styles.itemContent}>
                                    <Text style={styles.productName} numberOfLines={1}>
                                        {item.product_name || `Barcode: ${item.barcode}`}
                                    </Text>
                                    <View style={styles.itemMeta}>
                                        <Text style={[styles.verdict, { color: getVerdictColor(item.verdict) }]}>
                                            {item.verdict.charAt(0).toUpperCase() + item.verdict.slice(1)}
                                        </Text>
                                        <Text style={styles.confidence}>
                                            {Math.round(item.confidence * 100)}% confidence
                                        </Text>
                                    </View>
                                    <Text style={styles.timestamp}>{formatDate(item.scanned_at)}</Text>
                                </View>

                                <View style={styles.syncStatus}>
                                    <Ionicons
                                        name={item.synced ? 'cloud-done' : 'cloud-offline'}
                                        size={16}
                                        color={item.synced ? COLORS.CYBER_CYAN : 'rgba(255,255,255,0.3)'}
                                    />
                                </View>
                            </View>
                        ))}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.PITCH_BLACK,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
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
    headerSubtitle: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 14,
        marginTop: 4,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        flexGrow: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(6, 182, 212, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 8,
    },
    emptyText: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 22,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    verdictBadge: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    itemContent: {
        flex: 1,
    },
    productName: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    itemMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 2,
    },
    verdict: {
        fontSize: 13,
        fontWeight: '600',
    },
    confidence: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 12,
    },
    timestamp: {
        color: 'rgba(255, 255, 255, 0.35)',
        fontSize: 12,
    },
    syncStatus: {
        paddingLeft: 8,
    },
});
