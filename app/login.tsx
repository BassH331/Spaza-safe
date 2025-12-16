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
    Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/Theme';

export default function LoginScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading } = useAuth();

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert("Error", "Please enter both username and password.");
            return;
        }

        try {
            await login(username, password);
        } catch (e: any) {
            Alert.alert("Access Denied", e.message || "Invalid credentials.");
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar style="light" />

            <View style={styles.content}>
                {/* Logo / Header */}
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="shield-checkmark" size={64} color={COLORS.BIO_HAZARD_YELLOW} />
                    </View>
                    <Text style={styles.title}>SPAZA<Text style={styles.titleAccent}>SAFE</Text></Text>
                    <Text style={styles.subtitle}>SECURE ACCESS TERMINAL</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Ionicons name="person-outline" size={20} color={COLORS.SURGICAL_WHITE} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="OPERATOR ID"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={20} color={COLORS.SURGICAL_WHITE} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="ACCESS CODE"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleLogin}
                        disabled={isLoading}
                        activeOpacity={0.8}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={COLORS.PITCH_BLACK} />
                        ) : (
                            <Text style={styles.buttonText}>INITIATE SESSION</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.PITCH_BLACK,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 48,
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(250, 204, 21, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(250, 204, 21, 0.3)',
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        color: COLORS.SURGICAL_WHITE,
        letterSpacing: 2,
    },
    titleAccent: {
        color: COLORS.BIO_HAZARD_YELLOW,
    },
    subtitle: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.5)',
        letterSpacing: 3,
        marginTop: 8,
        fontWeight: 'bold',
    },
    form: {
        gap: 16,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        height: 56,
        paddingHorizontal: 16,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 1,
    },
    button: {
        backgroundColor: COLORS.BIO_HAZARD_YELLOW,
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        shadowColor: COLORS.BIO_HAZARD_YELLOW,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    buttonText: {
        color: COLORS.PITCH_BLACK,
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 1,
    },
});
