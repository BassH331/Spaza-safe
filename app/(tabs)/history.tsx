import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/Theme';
import UpdateChecker from '../../components/UpdateChecker';

export default function HistoryScreen() {
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                {/* Header */}
                <Text style={styles.title}>SCAN HISTORY</Text>
                <Text style={styles.subtext}>No recent scans found.</Text>

                {/* Spacer */}
                <View style={styles.spacer} />

                {/* App Settings Section */}
                <View style={styles.settingsSection}>
                    <Text style={styles.sectionTitle}>APP SETTINGS</Text>

                    {/* Update Checker Button */}
                    <UpdateChecker />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.DEEP_MATTE_CHARCOAL,
    },
    content: {
        flexGrow: 1,
        padding: 24,
        paddingTop: 60,
    },
    title: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 24,
        fontWeight: 'bold',
        letterSpacing: 2,
        textAlign: 'center',
    },
    subtext: {
        color: 'rgba(255,255,255,0.5)',
        marginTop: 10,
        textAlign: 'center',
    },
    spacer: {
        flex: 1,
        minHeight: 100,
    },
    settingsSection: {
        paddingTop: 24,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    sectionTitle: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        textAlign: 'center',
        marginBottom: 16,
    },
});
