import { Platform } from 'react-native';
import { authenticatedFetch } from './client';

// Configuration
export const BASE_URL = 'https://liftable-milly-actinally.ngrok-free.dev';
const API_URL = `${BASE_URL}/verify`;
const TIMEOUT_MS = 15000;

// ============================================================================
// TYPES - Matching Backend API v2.1
// ============================================================================

export interface UIAdvice {
    title: string;
    message: string;
    color: string;
    steps: string[];
}

export interface Scores {
    structure: number;
    geometry: number;
    color: number;
}

export type AssessmentLevel = 'strong' | 'moderate' | 'weak';

export interface Analysis {
    structure_assessment: AssessmentLevel;
    geometry_assessment: AssessmentLevel;
    color_assessment: AssessmentLevel;
    flags: string[];
}

export interface ForensicData {
    confidence: number;
    // New nested format
    scores?: Scores;
    analysis?: Analysis;
    // Old flat format (fallback)
    structure?: number;
    geometry?: number;
    color?: number;
}

export interface ImageQualityInfo {
    width: number;
    height: number;
    blur_score: number;
    is_acceptable: boolean;
    issues: string[];
}

export interface VerificationResponse {
    request_id: string;
    status: 'completed' | 'not_found' | 'index_missing' | 'ERROR';
    ui: UIAdvice;
    data?: ForensicData | null;
    image_quality?: ImageQualityInfo | null;
    master_image_url?: string | null;  // NEW: Path to reference image (prepend BASE_URL)
    timestamp: string;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Verifies a product by sending its barcode and image to the backend.
 * Updated for API v2.1 - barcode sent as JSON in form field.
 */
export const verifyProduct = async (barcode: string, imageUri: string): Promise<VerificationResponse> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const formData = new FormData();

        // API v2.1: Send barcode as JSON object in 'barcode_req' field
        // to match VerificationRequest Pydantic model
        formData.append('barcode', barcode);

        // Append image file
        const filename = imageUri.split('/').pop() || 'photo.jpg';
        const fileType = 'image/jpeg';

        formData.append('image', {
            uri: Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri,
            name: filename,
            type: fileType,
        } as any);

        const response = await authenticatedFetch(API_URL, {
            method: 'POST',
            body: formData,
            headers: {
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
                request_id: 'unknown',
                ui: {
                    title: '⚠️ SERVER ERROR',
                    message: `Server returned status ${response.status}. Please try again.`,
                    color: '#FF3B30',
                    steps: ['Check your connection', 'Try scanning again', 'Contact support if issue persists']
                },
                timestamp: new Date().toISOString()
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
                request_id: 'unknown',
                ui: {
                    title: '⏱️ CONNECTION TIMEOUT',
                    message: 'The request took too long. Please check your internet connection.',
                    color: '#FF9500',
                    steps: ['Check Wi-Fi or mobile data', 'Move to an area with better signal', 'Retry the scan']
                },
                timestamp: new Date().toISOString()
            };
        }

        return {
            status: 'ERROR',
            request_id: 'unknown',
            ui: {
                title: '📡 CONNECTION FAILED',
                message: 'Could not reach the verification server.',
                color: '#FF3B30',
                steps: ['Check your internet connection', 'Ensure the server is running', 'Try again in a few moments']
            },
            timestamp: new Date().toISOString()
        };
    }
};
