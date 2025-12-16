import React from 'react';
import { View, StyleSheet } from 'react-native';
import GlassButton from './GlassButton';

interface ScanControlsProps {
    flashMode: 'off' | 'on';
    onToggleFlash: () => void;
    scanState: string;
    onResetScan: () => void;
}

export default function ScanControls({ flashMode, onToggleFlash, scanState, onResetScan }: ScanControlsProps) {
    return (
        <View style={styles.topControls}>
            <GlassButton icon="flash" onPress={onToggleFlash} active={flashMode === 'on'} />
            {scanState === 'PRODUCT_MODE' && (
                <GlassButton icon="refresh" onPress={onResetScan} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    topControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 16,
    },
});
