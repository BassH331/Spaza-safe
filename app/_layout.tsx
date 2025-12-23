import { useEffect, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '../constants/Theme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { DisclaimerProvider } from '../context/DisclaimerContext';
import { setLogoutAction } from '../api/client';
import DisclaimerModal from '../components/DisclaimerModal';
import SplashScreen from '../components/SplashScreen';

const ProtectedLayout = () => {
    const { userToken, isLoading: authLoading, logout } = useAuth();
    const [showSplash, setShowSplash] = useState(true);
    const router = useRouter();

    useEffect(() => {
        setLogoutAction(logout);
    }, [logout]);

    // Handle auth state changes - redirect to app when logged in
    useEffect(() => {
        if (authLoading || showSplash) return;

        if (userToken) {
            router.replace('/(tabs)/scan' as any);
        }
    }, [userToken, authLoading, showSplash]);

    // Show V3X splash first
    if (showSplash) {
        return <SplashScreen onFinish={() => setShowSplash(false)} />;
    }

    if (authLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.PITCH_BLACK }}>
                <ActivityIndicator size="large" color={COLORS.CYBER_CYAN} />
            </View>
        );
    }

    // Stack with onboarding as the initial route (first in stack)
    return (
        <Stack
            screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.PITCH_BLACK } }}
            initialRouteName="onboarding"
        >
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="result" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        </Stack>
    );
};

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <DisclaimerProvider>
                    <StatusBar style="light" backgroundColor={COLORS.PITCH_BLACK} />
                    <ProtectedLayout />
                    <DisclaimerModal />
                </DisclaimerProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}


