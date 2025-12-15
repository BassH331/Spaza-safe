import { View, Text, StyleSheet } from 'react-native';
import { COLORS, GLASS_STYLES } from '../../constants/Theme';
import { BlurView } from 'expo-blur';

export default function MapScreen() {
    return (
        <View style={styles.container}>
            {/* Mock Map Background */}
            <View style={styles.mapPlaceholder}>
                <Text style={styles.mapText}>DANGER MAP</Text>
                <View style={styles.heatZone} />
            </View>

            {/* Floating Glass Panel */}
            <View style={[styles.alertPanel, GLASS_STYLES.glassPanel]}>
                <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
                <Text style={styles.alertTitle}>HIGH RISK AREA</Text>
                <Text style={styles.alertBody}>3 Counterfeit reports in your vicinity today.</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a', // Dark blue-ish map bg
    },
    mapPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapText: {
        color: 'rgba(255,255,255,0.1)',
        fontSize: 40,
        fontWeight: '900',
    },
    heatZone: {
        position: 'absolute',
        top: '30%',
        left: '20%',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(239, 68, 68, 0.3)', // Red heat
        shadowColor: '#EF4444',
        shadowOpacity: 0.5,
        shadowRadius: 50,
    },
    alertPanel: {
        position: 'absolute',
        bottom: 110,
        left: 20,
        right: 20,
        padding: 20,
        borderRadius: 16,
        overflow: 'hidden',
    },
    alertTitle: {
        color: COLORS.TERMINAL_RED,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    alertBody: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 14,
    },
});
