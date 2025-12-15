import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/Theme';

export default function HistoryScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>SCAN HISTORY</Text>
            <Text style={styles.subtext}>No recent scans found.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.DEEP_MATTE_CHARCOAL,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    subtext: {
        color: 'rgba(255,255,255,0.5)',
        marginTop: 10,
    },
});
