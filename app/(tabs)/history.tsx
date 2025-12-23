import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/Theme';

export default function HistoryScreen() {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Scan History</Text>
                <Text style={styles.headerSubtitle}>Your recent product scans</Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}
                showsVerticalScrollIndicator={false}
            >
                {/* Empty State */}
                <View style={styles.emptyState}>
                    <View style={styles.emptyIconContainer}>
                        <Ionicons name="scan-outline" size={48} color={COLORS.CYBER_CYAN} />
                    </View>
                    <Text style={styles.emptyTitle}>No Scans Yet</Text>
                    <Text style={styles.emptyText}>
                        Start scanning products to build your history.{'\n'}
                        Tap the scan button to begin.
                    </Text>
                </View>

                {/* Placeholder for future scan items */}
                <View style={styles.hintCard}>
                    <Ionicons name="bulb-outline" size={20} color={COLORS.SUNSET_ORANGE} />
                    <Text style={styles.hintText}>
                        Scan results will appear here so you can review past verifications.
                    </Text>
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
    headerSubtitle: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 14,
        marginTop: 4,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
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
    hintCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(249, 115, 22, 0.1)',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(249, 115, 22, 0.2)',
        gap: 12,
    },
    hintText: {
        flex: 1,
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 13,
        lineHeight: 20,
    },
});

