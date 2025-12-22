import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Updates from 'expo-updates';
import { COLORS, GLASS_STYLES } from '../constants/Theme';

type UpdateStatus = 'idle' | 'checking' | 'downloading' | 'ready' | 'upToDate' | 'error';

export default function UpdateChecker() {
    const [status, setStatus] = useState<UpdateStatus>('idle');
    const [updateInfo, setUpdateInfo] = useState<string>('');

    // Show current update info on mount
    useEffect(() => {
        const checkCurrentState = async () => {
            try {
                const update = await Updates.checkForUpdateAsync();
                if (update.isAvailable) {
                    setUpdateInfo('Update available');
                } else {
                    setUpdateInfo(`Current: ${Updates.updateId?.slice(0, 8) || 'dev'}`);
                }
            } catch (e) {
                // In development, Updates API won't work
                setUpdateInfo('Dev mode');
            }
        };
        checkCurrentState();
    }, []);

    const handleCheckForUpdate = async () => {
        try {
            setStatus('checking');

            // Check if we're in a development build
            if (__DEV__) {
                Alert.alert(
                    '⚠️ Development Mode',
                    'OTA updates only work in production builds. Run "eas build" to create a production APK.',
                    [{ text: 'OK' }]
                );
                setStatus('idle');
                return;
            }

            // Check for updates
            const update = await Updates.checkForUpdateAsync();

            if (!update.isAvailable) {
                setStatus('upToDate');
                setUpdateInfo('You\'re up to date!');
                Alert.alert('✅ Up to Date', 'You have the latest version of the app.');

                setTimeout(() => setStatus('idle'), 3000);
                return;
            }

            // Download the update
            setStatus('downloading');
            setUpdateInfo('Downloading update...');

            await Updates.fetchUpdateAsync();

            setStatus('ready');
            setUpdateInfo('Update ready!');

            // Prompt user to restart
            Alert.alert(
                '🔄 Update Ready',
                'A new update has been downloaded. Restart the app to apply changes?',
                [
                    { text: 'Later', style: 'cancel', onPress: () => setStatus('ready') },
                    {
                        text: 'Restart Now',
                        style: 'destructive',
                        onPress: async () => {
                            await Updates.reloadAsync();
                        }
                    }
                ]
            );

        } catch (error: any) {
            console.error('Update check failed:', error);
            setStatus('error');
            setUpdateInfo('Update check failed');

            Alert.alert(
                '❌ Update Failed',
                error.message || 'Could not check for updates. Please try again.',
                [{ text: 'OK', onPress: () => setStatus('idle') }]
            );
        }
    };

    const getButtonContent = () => {
        switch (status) {
            case 'checking':
                return (
                    <>
                        <ActivityIndicator size="small" color={COLORS.SURGICAL_WHITE} />
                        <Text style={styles.buttonText}>Checking...</Text>
                    </>
                );
            case 'downloading':
                return (
                    <>
                        <ActivityIndicator size="small" color={COLORS.BIO_HAZARD_YELLOW} />
                        <Text style={styles.buttonText}>Downloading...</Text>
                    </>
                );
            case 'ready':
                return (
                    <>
                        <Ionicons name="checkmark-circle" size={20} color="#34C759" />
                        <Text style={styles.buttonText}>Restart to Apply</Text>
                    </>
                );
            case 'upToDate':
                return (
                    <>
                        <Ionicons name="checkmark-done" size={20} color="#34C759" />
                        <Text style={styles.buttonText}>Up to Date</Text>
                    </>
                );
            case 'error':
                return (
                    <>
                        <Ionicons name="warning" size={20} color="#FF3B30" />
                        <Text style={styles.buttonText}>Retry</Text>
                    </>
                );
            default:
                return (
                    <>
                        <Ionicons name="cloud-download-outline" size={20} color={COLORS.SURGICAL_WHITE} />
                        <Text style={styles.buttonText}>Check for Updates</Text>
                    </>
                );
        }
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={[styles.button, GLASS_STYLES.glassPanel]}
                onPress={handleCheckForUpdate}
                disabled={status === 'checking' || status === 'downloading'}
                activeOpacity={0.7}
            >
                {getButtonContent()}
            </TouchableOpacity>

            {updateInfo ? (
                <Text style={styles.infoText}>{updateInfo}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginVertical: 16,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        minWidth: 200,
    },
    buttonText: {
        color: COLORS.SURGICAL_WHITE,
        fontSize: 15,
        fontWeight: '600',
    },
    infoText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 12,
        marginTop: 8,
    },
});
