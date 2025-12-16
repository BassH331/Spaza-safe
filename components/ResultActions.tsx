import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../constants/Theme';
import GlassButton from './GlassButton';

interface ResultActionsProps {
    onScanNext: () => void;
    onReport: () => void;
    isSuspicious: boolean;
}

export default function ResultActions({ onScanNext, onReport, isSuspicious }: ResultActionsProps) {
    return (
        <View style={styles.actionContainer}>
            <GlassButton
                label="SCAN NEXT"
                onPress={onScanNext}
                style={{ marginBottom: 16, width: '100%' }}
                icon="scan"
            />

            {isSuspicious && (
                <GlassButton
                    label="REPORT AS FAKE"
                    onPress={onReport}
                    style={{ width: '100%', borderColor: COLORS.TERMINAL_RED }}
                    icon="flag"
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    actionContainer: {
        marginTop: 10,
    },
});
