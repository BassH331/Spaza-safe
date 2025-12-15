import { Platform } from 'react-native';

// Configuration
export const BASE_URL = 'http://192.168.8.195:8000';
const API_URL = `${BASE_URL}/verify`;
const TIMEOUT_MS = 15000;

export interface VerificationResponse {
    status: string; // 'success' or 'unknown_reference' or 'ERROR' (client-side)
    verdict: 'SAFE' | 'WARNING' | 'DANGER' | 'UNKNOWN';
    confidence_score: number;
    product_details?: {
        product_name?: string;
        categories_tags?: string;
        [key: string]: any;
    };
    master_image_url?: string | null;
    message?: string;
    debug_note?: string;
}

export const getMasterImageUrl = (path: string | null | undefined) => {
    if (!path) return null;
    return `${BASE_URL}${path}`;
};

/**
 * Verifies a product by sending its barcode and image to the backend.
 * @param barcode The scanned barcode string.
 * @param imageUri The local URI of the captured image.
 * @returns A promise that resolves to the verification response.
 */
export const verifyProduct = async (barcode: string, imageUri: string): Promise<VerificationResponse> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const formData = new FormData();

        // Append barcode
        formData.append('barcode', barcode);

        // Append file
        // React Native requires a specific object structure for file uploads
        const filename = imageUri.split('/').pop() || 'photo.jpg';
        const fileType = 'image/jpeg'; // Assuming JPEG from expo-camera

        formData.append('file', {
            uri: Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri,
            name: filename,
            type: fileType,
        } as any); // Cast to any because TypeScript DOM lib definitions don't match RN's FormData

        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData,
            headers: {
                // 'Content-Type': 'multipart/form-data', // Let fetch set this automatically with boundary
                'Accept': 'application/json',
            },
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error:', response.status, errorText);
            return {
                status: 'ERROR',
                verdict: 'UNKNOWN',
                confidence_score: 0,
                message: `Server error: ${response.status}`,
            };
        }

        const data = await response.json();
        return data as VerificationResponse;

    } catch (error: any) {
        clearTimeout(timeoutId);
        console.error('Network Error:', error);

        if (error.name === 'AbortError') {
            return {
                status: 'ERROR',
                verdict: 'UNKNOWN',
                confidence_score: 0,
                message: 'Connection timed out. Please check your internet.',
            };
        }

        return {
            status: 'ERROR',
            verdict: 'UNKNOWN',
            confidence_score: 0,
            message: 'Connection failed. Is the server reachable?',
        };
    }
};
