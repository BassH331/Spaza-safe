import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS } from '../constants/Theme';
import { BASE_URL } from '../api/spazaBrain';
import { signupOffline } from '../api/offlineAuth';
import { isOnline } from '../api/networkMonitor';

export default function SignupScreen() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();
    const insets = useSafeAreaInsets();

    const validateForm = (): string | null => {
        if (!username || username.length < 3) {
            return 'Username must be at least 3 characters';
        }
        if (!email || !email.includes('@')) {
            return 'Please enter a valid email address';
        }
        if (!password || password.length < 8) {
            return 'Password must be at least 8 characters';
        }
        if (password !== confirmPassword) {
            return 'Passwords do not match';
        }
        return null;
    };

    const handleSignup = async () => {
        const validationError = validateForm();
        if (validationError) {
            Alert.alert('Validation Error', validationError);
            return;
        }

        setIsLoading(true);
        try {
            // Try online registration first
            if (isOnline()) {
                try {
                    const response = await fetch(`${BASE_URL}/auth/register`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            username: username.toLowerCase(),
                            email,
                            phone: phone || null,
                            password,
                        }),
                    });

                    const responseText = await response.text();
                    let data;
                    try {
                        data = JSON.parse(responseText);
                    } catch {
                        throw new Error('Server unavailable');
                    }

                    if (response.ok) {
                        Alert.alert(
                            'Welcome to SpazaSafe! 🎉',
                            data.message || 'Your account has been created. Please log in.',
                            [{ text: 'Login Now', onPress: () => router.replace('/login') }]
                        );
                        return;
                    }
                    throw new Error(data.detail || 'Registration failed');
                } catch (error: any) {
                    console.log('[Signup] Online failed, trying offline:', error.message);
                    // Fall through to offline registration
                }
            }

            // Offline registration (or fallback)
            const offlineResult = await signupOffline(username, email, password, phone);

            if (offlineResult.success) {
                Alert.alert(
                    '✅ Account Created Locally!',
                    'You can start using SpazaSafe now. Your account will sync to the cloud when you\'re online.',
                    [{ text: 'Continue', onPress: () => router.replace('/login') }]
                );
            } else {
                throw new Error(offlineResult.message);
            }

        } catch (error: any) {
            Alert.alert('Registration Failed', error.message || 'Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar style="light" />

            {/* Background gradient */}
            <LinearGradient
                colors={['rgba(6, 182, 212, 0.1)', 'transparent', 'rgba(168, 85, 247, 0.05)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            <ScrollView
                contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color={COLORS.SURGICAL_WHITE} />
                    </TouchableOpacity>

                    <LinearGradient
                        colors={[COLORS.CYBER_CYAN, COLORS.ELECTRIC_BLUE]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.iconContainer}
                    >
                        <Ionicons name="person-add" size={36} color={COLORS.SURGICAL_WHITE} />
                    </LinearGradient>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join SpazaSafe to protect your community</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Username */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="person-outline" size={20} color={COLORS.CYBER_CYAN} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Username"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    {/* Email */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="mail-outline" size={20} color={COLORS.CYBER_CYAN} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            autoCorrect={false}
                        />
                    </View>

                    {/* Phone (Optional) */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="call-outline" size={20} color={COLORS.CYBER_CYAN} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Phone (Optional - for 2FA)"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
                        />
                    </View>

                    {/* Password */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={20} color={COLORS.CYBER_CYAN} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Password (min 8 characters)"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                            <Ionicons
                                name={showPassword ? "eye-off-outline" : "eye-outline"}
                                size={20}
                                color="rgba(255,255,255,0.5)"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Confirm Password */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.CYBER_CYAN} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm Password"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry={!showPassword}
                        />
                    </View>

                    {/* Privacy Notice */}
                    <View style={styles.privacyNotice}>
                        <Ionicons name="information-circle-outline" size={16} color="rgba(255,255,255,0.5)" />
                        <Text style={styles.privacyText}>
                            Your location will be used for heatmap analysis. Personal info stays anonymous.
                        </Text>
                    </View>

                    {/* Signup Button */}
                    <TouchableOpacity
                        onPress={handleSignup}
                        disabled={isLoading}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={[COLORS.CYBER_CYAN, COLORS.ELECTRIC_BLUE]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.button}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={COLORS.SURGICAL_WHITE} />
                            ) : (
                                <>
                                    <Text style={styles.buttonText}>Create Account</Text>
                                    <Ionicons name="arrow-forward" size={20} color={COLORS.SURGICAL_WHITE} />
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Login Link */}
                    <TouchableOpacity
                        style={styles.loginLink}
                        onPress={() => router.replace('/login')}
                    >
                        <Text style={styles.loginLinkText}>
                            Already have an account? <Text style={styles.loginLinkAccent}>Sign In</Text>
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Powered by V3X Labs</Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.PITCH_BLACK,
    },
    content: {
        padding: 24,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    backButton: {
        position: 'absolute',
        left: 0,
        top: 0,
        padding: 8,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: COLORS.CYBER_CYAN,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.SURGICAL_WHITE,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)',
        marginTop: 8,
        textAlign: 'center',
    },
    form: {
        gap: 14,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(6, 182, 212, 0.2)',
        height: 54,
        paddingHorizontal: 16,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: COLORS.SURGICAL_WHITE,
        fontSize: 15,
    },
    privacyNotice: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 4,
        marginTop: 4,
    },
    privacyText: {
        flex: 1,
        fontSize: 12,
        color: 'rgba(255,255,255,0.5)',
        lineHeight: 16,
    },
    button: {
        height: 54,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 12,
        shadowColor: COLORS.CYBER_CYAN,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    buttonText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 17,
        fontWeight: '700',
    },
    loginLink: {
        alignItems: 'center',
        marginTop: 20,
    },
    loginLinkText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 14,
    },
    loginLinkAccent: {
        color: COLORS.CYBER_CYAN,
        fontWeight: '600',
    },
    footer: {
        alignItems: 'center',
        marginTop: 32,
    },
    footerText: {
        color: 'rgba(255, 255, 255, 0.3)',
        fontSize: 12,
    },
});
