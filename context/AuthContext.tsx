import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../api/spazaBrain';
import { loginOffline } from '../api/offlineAuth';
import { isOnline } from '../api/networkMonitor';

interface AuthContextType {
    isLoading: boolean;
    userToken: string | null;
    isOfflineSession: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [userToken, setUserToken] = useState<string | null>(null);
    const [isOfflineSession, setIsOfflineSession] = useState(false);

    const login = async (username: string, password: string) => {
        setIsLoading(true);
        try {
            // Try online login first
            if (isOnline()) {
                try {
                    const response = await fetch(`${BASE_URL}/auth/user-login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ username, password }),
                    });

                    const responseText = await response.text();
                    let data;
                    try {
                        data = JSON.parse(responseText);
                    } catch {
                        throw new Error('Server unavailable');
                    }

                    if (response.ok && data.access_token) {
                        setUserToken(data.access_token);
                        setIsOfflineSession(false);
                        await SecureStore.setItemAsync('userToken', data.access_token);
                        console.log('[Auth] Online login successful');
                        return;
                    }
                    throw new Error(data.detail || 'Login failed');
                } catch (error: any) {
                    console.log('[Auth] Online login failed, trying offline:', error.message);
                    // Fall through to offline login
                }
            }

            // Offline login (or fallback)
            const offlineResult = await loginOffline(username, password);

            if (offlineResult.success && offlineResult.token) {
                setUserToken(offlineResult.token);
                setIsOfflineSession(true);
                await SecureStore.setItemAsync('userToken', offlineResult.token);
                console.log('[Auth] Offline login successful');
            } else {
                throw new Error(offlineResult.message || 'Login failed');
            }
        } catch (e) {
            console.error("Login error:", e);
            throw e;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        try {
            setUserToken(null);
            await SecureStore.deleteItemAsync('userToken');
        } catch (e) {
            console.error("Logout error:", e);
        } finally {
            setIsLoading(false);
        }
    };

    const isLoggedIn = async () => {
        try {
            setIsLoading(true);
            let token = await SecureStore.getItemAsync('userToken');
            setUserToken(token);
        } catch (e) {
            console.error("Restoring token failed", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // isLoggedIn(); // Disabled to force login on app entry
        setIsLoading(false); // Stop loading immediately
    }, []);

    return (
        <AuthContext.Provider value={{ isLoading, userToken, isOfflineSession, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
