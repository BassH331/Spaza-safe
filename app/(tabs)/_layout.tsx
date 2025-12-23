import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/Theme';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: 'absolute',
                    bottom: Platform.OS === 'ios' ? 24 : 16,
                    left: 16,
                    right: 16,
                    height: 70,
                    borderRadius: 20,
                    backgroundColor: 'transparent',
                    borderTopWidth: 0,
                    elevation: 0,
                    shadowColor: COLORS.CYBER_CYAN,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.2,
                    shadowRadius: 16,
                },
                tabBarBackground: () => (
                    <View style={styles.tabBackground}>
                        <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
                    </View>
                ),
                tabBarActiveTintColor: COLORS.CYBER_CYAN,
                tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
                tabBarShowLabel: true,
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                    marginBottom: Platform.OS === 'ios' ? 0 : 8,
                },
                tabBarItemStyle: {
                    paddingTop: 8,
                },
            }}
        >
            <Tabs.Screen
                name="history"
                options={{
                    title: 'History',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? "time" : "time-outline"} size={22} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="index"
                options={{
                    href: null,
                }}
            />
            <Tabs.Screen
                name="scan"
                options={{
                    title: '',
                    tabBarIcon: ({ focused }) => (
                        <View style={styles.scanButtonWrapper}>
                            <LinearGradient
                                colors={focused ? [COLORS.CYBER_CYAN, COLORS.ELECTRIC_BLUE] : ['#FFFFFF', '#E8E8E8']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.scanButton}
                            >
                                <Ionicons name="scan" size={26} color={focused ? COLORS.SURGICAL_WHITE : COLORS.PITCH_BLACK} />
                            </LinearGradient>
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="map"
                options={{
                    title: 'Map',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? "map" : "map-outline"} size={22} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? "cog" : "cog-outline"} size={22} color={color} />
                    ),
                }}
            />
            {/* Hidden screens */}
            <Tabs.Screen name="about" options={{ href: null }} />
            <Tabs.Screen name="privacy" options={{ href: null }} />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBackground: {
        flex: 1,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        borderWidth: 1,
        borderColor: 'rgba(6, 182, 212, 0.15)',
    },
    scanButtonWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -20,
    },
    scanButton: {
        width: 54,
        height: 54,
        borderRadius: 27,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.CYBER_CYAN,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 8,
    },
});


