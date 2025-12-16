import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/Theme';
import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 20,
                    left: 20,
                    right: 20,
                    height: 70,
                    borderRadius: 35,
                    backgroundColor: 'transparent',
                    borderTopWidth: 0,
                    elevation: 0,
                },
                tabBarBackground: () => (
                    <View style={styles.tabBackground}>
                        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
                    </View>
                ),
                tabBarActiveTintColor: COLORS.BIO_HAZARD_YELLOW,
                tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
                tabBarShowLabel: false,
            }}
        >
            <Tabs.Screen
                name="history"
                options={{
                    tabBarIcon: ({ color, size }) => <Ionicons name="time-outline" size={28} color={color} style={{ bottom: -14 }} />,
                }}
            />
            <Tabs.Screen
                name="index"
                options={{
                    href: null, // Hidden, just redirects
                }}
            />
            <Tabs.Screen
                name="scan"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <View style={[styles.scanButton, focused && styles.scanButtonFocused]}>
                            <Ionicons name="scan-outline" size={32} color={COLORS.PITCH_BLACK} />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="map"
                options={{
                    tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" size={28} color={color} style={{ bottom: -14 }} />,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBackground: {
        flex: 1,
        borderRadius: 35,
        overflow: 'hidden',
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    scanButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.SURGICAL_WHITE,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: -10, // Float up
        shadowColor: COLORS.SURGICAL_WHITE,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    scanButtonFocused: {
        backgroundColor: COLORS.BIO_HAZARD_YELLOW,
        shadowColor: COLORS.BIO_HAZARD_YELLOW,
    },
});
