/**
 * ============================================================================
 * SpazaSafe Cloud Sync Modal
 * ============================================================================
 * 
 * Prompts user to confirm password when syncing offline account to cloud.
 * Shown when:
 * - User created account offline
 * - Device comes back online
 * - User hasn't synced their account yet
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/Theme';
import { BASE_URL } from '../api/spazaBrain';
import * as offlineStore from '../api/offlineStore';
import { isOnline, addNetworkListener } from '../api/networkMonitor';

interface CloudSyncModalProps {
    visible: boolean;
    onClose: () => void;
    onSyncComplete: () => void;
}

export default function CloudSyncModal({ visible, onClose, onSyncComplete }: CloudSyncModalProps) {
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');

    useEffect(() => {
        // Load user info from local storage
        const loadUserInfo = async () => {
            try {
                const user = await offlineStore.getLocalUser();
                if (user) {
                    setUsername(user.username);
                    setEmail(user.email || '');
                }
            } catch (e) {
                console.error('Failed to load user info:', e);
            }
        };

        if (visible) {
            loadUserInfo();
        }
    }, [visible]);

    const handleSync = async () => {
        if (!password || password.length < 8) {
            Alert.alert('Error', 'Password must be at least 8 characters');
            return;
        }

        if (!isOnline()) {
            Alert.alert('Offline', 'Please connect to the internet to sync your account');
            return;
        }

        setIsLoading(true);
        try {
            // Get full user info from local DB
            const user = await offlineStore.getLocalUser();
            if (!user) {
                throw new Error('No local user found');
            }

            // Register on server with confirmed password
            const response = await fetch(`${BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: user.username,
                    email: user.email,
                    phone: user.phone,
                    password: password,  // User's confirmed password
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
                // Mark as synced
                await offlineStore.setSyncMeta('user_sync_status', 'synced');
                await offlineStore.setSyncMeta('user_created_offline', 'false');

                Alert.alert(
                    '✅ Account Synced!',
                    'Your account is now backed up to the cloud.',
                    [{ text: 'Great!', onPress: onSyncComplete }]
                );
            } else if (data.detail?.includes('already')) {
                // Username or email already exists
                await offlineStore.setSyncMeta('user_sync_status', 'synced');
                Alert.alert(
                    'Account Exists',
                    'This account already exists on the server. Your local data is still safe.',
                    [{ text: 'OK', onPress: onSyncComplete }]
                );
            } else {
                throw new Error(data.detail || 'Sync failed');
            }
        } catch (error: any) {
            Alert.alert('Sync Failed', error.message || 'Please try again later');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSkip = () => {
        Alert.alert(
            'Skip Sync?',
            'Your account will remain local only. You can sync later from Settings.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Skip', onPress: onClose },
            ]
        );
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Header */}
                    <LinearGradient
                        colors={[COLORS.CYBER_CYAN, COLORS.ELECTRIC_BLUE]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.iconContainer}
                    >
                        <Ionicons name="cloud-upload" size={32} color={COLORS.SURGICAL_WHITE} />
                    </LinearGradient>

                    <Text style={styles.title}>Sync to Cloud</Text>
                    <Text style={styles.subtitle}>
                        You're back online! Confirm your password to backup your account to the cloud.
                    </Text>

                    {/* User Info */}
                    <View style={styles.userInfo}>
                        <Text style={styles.infoLabel}>Username: <Text style={styles.infoValue}>{username}</Text></Text>
                        <Text style={styles.infoLabel}>Email: <Text style={styles.infoValue}>{email}</Text></Text>
                    </View>

                    {/* Password Input */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={20} color={COLORS.CYBER_CYAN} />
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm your password"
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

                    {/* Buttons */}
                    <View style={styles.buttons}>
                        <TouchableOpacity
                            style={styles.syncButton}
                            onPress={handleSync}
                            disabled={isLoading}
                        >
                            <LinearGradient
                                colors={[COLORS.CYBER_CYAN, COLORS.ELECTRIC_BLUE]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.syncButtonGradient}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color={COLORS.SURGICAL_WHITE} />
                                ) : (
                                    <>
                                        <Ionicons name="cloud-done" size={20} color={COLORS.SURGICAL_WHITE} />
                                        <Text style={styles.syncButtonText}>Sync Now</Text>
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                            <Text style={styles.skipButtonText}>Skip for now</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    container: {
        width: '100%',
        backgroundColor: COLORS.PITCH_BLACK,
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(6, 182, 212, 0.3)',
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.SURGICAL_WHITE,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 20,
    },
    userInfo: {
        width: '100%',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    infoLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 4,
    },
    infoValue: {
        color: COLORS.SURGICAL_WHITE,
        fontWeight: '600',
    },
    inputContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(6, 182, 212, 0.2)',
        height: 54,
        paddingHorizontal: 16,
        marginBottom: 20,
        gap: 12,
    },
    input: {
        flex: 1,
        color: COLORS.SURGICAL_WHITE,
        fontSize: 15,
    },
    buttons: {
        width: '100%',
        gap: 12,
    },
    syncButton: {
        width: '100%',
    },
    syncButtonGradient: {
        height: 50,
        borderRadius: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    syncButtonText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 16,
        fontWeight: '600',
    },
    skipButton: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    skipButtonText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 14,
    },
});
