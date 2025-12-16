import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../api/spazaBrain';

interface AuthContextType {
    isLoading: boolean;
    userToken: string | null;
    login: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [userToken, setUserToken] = useState<string | null>(null);

    const login = async (username: string, password: string) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    password,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Login failed');
            }

            const data = await response.json();
            const token = data.access_token;

            if (token) {
                setUserToken(token);
                await SecureStore.setItemAsync('userToken', token);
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
        <AuthContext.Provider value={{ isLoading, userToken, login, logout }}>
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
