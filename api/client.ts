import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from './spazaBrain';

// We need a way to trigger logout from outside the React tree
let logoutAction: (() => void) | null = null;

export const setLogoutAction = (action: () => void) => {
    logoutAction = action;
};

export const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
    const token = await SecureStore.getItemAsync('userToken');

    const headers = {
        ...options.headers,
        'Authorization': token ? `Bearer ${token}` : '',
    } as HeadersInit;

    const response = await fetch(url, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        // Token expired or invalid
        if (logoutAction) {
            logoutAction();
        }
    }

    return response;
};
