import { create } from 'zustand';

export type ScanStatus = 'IDLE' | 'SCANNING' | 'ANALYZING' | 'COMPLETE';
export type VerificationResult = 'AUTHENTIC' | 'COUNTERFEIT' | 'UNKNOWN';

interface ScanState {
    status: ScanStatus;
    barcode: string | null;
    capturedImage: string | null; // URI
    result: VerificationResult | null;
    matchScore: number;
    visualMatch: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';

    // Actions
    startScan: () => void;
    setBarcode: (code: string) => void;
    captureImage: (uri: string) => void;
    resetScan: () => void;
    mockVerify: () => Promise<void>;
}

export const useScanStore = create<ScanState>((set) => ({
    status: 'IDLE',
    barcode: null,
    capturedImage: null,
    result: null,
    matchScore: 0,
    visualMatch: 0,
    riskLevel: 'LOW',

    startScan: () => set({ status: 'SCANNING', barcode: null, capturedImage: null, result: null }),

    setBarcode: (code) => set({ barcode: code }),

    captureImage: (uri) => set({ capturedImage: uri, status: 'ANALYZING' }),

    resetScan: () => set({
        status: 'IDLE',
        barcode: null,
        capturedImage: null,
        result: null,
        matchScore: 0,
        visualMatch: 0,
        riskLevel: 'LOW'
    }),

    mockVerify: async () => {
        set({ status: 'ANALYZING' });

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Randomly determine result for demo purposes
        const isAuthentic = Math.random() > 0.3;

        set({
            status: 'COMPLETE',
            result: isAuthentic ? 'AUTHENTIC' : 'COUNTERFEIT',
            matchScore: isAuthentic ? 100 : 0,
            visualMatch: isAuthentic ? 98 : 45,
            riskLevel: isAuthentic ? 'LOW' : 'HIGH',
        });
    },
}));
