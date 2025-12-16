import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants/Theme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { setLogoutAction } from '../api/client';

const ProtectedLayout = () => {
    const { userToken, isLoading, logout } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        // Register logout action for API interceptor
        setLogoutAction(logout);
    }, [logout]);

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(tabs)';

        if (!userToken && inAuthGroup) {
            // Redirect to login if not authenticated
            router.replace('/login' as any);
        } else if (userToken && (segments[0] as string) === 'login') {
            // Redirect to home if authenticated and on login screen
            router.replace('/(tabs)/scan' as any);
        }
    }, [userToken, segments, isLoading]);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.PITCH_BLACK }}>
                <ActivityIndicator size="large" color={COLORS.BIO_HAZARD_YELLOW} />
            </View>
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.PITCH_BLACK } }}>
            <Stack.Screen name="login" options={{ headerShown: false, animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="result" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        </Stack>
    );
};

export default function RootLayout() {
    return (
        <AuthProvider>
            <StatusBar style="light" backgroundColor={COLORS.PITCH_BLACK} />
            <ProtectedLayout />
        </AuthProvider>
    );
}
