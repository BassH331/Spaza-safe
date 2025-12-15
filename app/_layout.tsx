import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/Theme';

export default function RootLayout() {
    return (
        <>
            <StatusBar style="light" backgroundColor={COLORS.PITCH_BLACK} />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.PITCH_BLACK } }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="result" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            </Stack>
        </>
    );
}
