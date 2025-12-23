import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DISCLAIMER_ACCEPTED_KEY = 'spazasafe_disclaimer_accepted';

interface DisclaimerContextType {
    hasAcceptedDisclaimer: boolean;
    isLoading: boolean;
    acceptDisclaimer: () => Promise<void>;
    resetDisclaimer: () => Promise<void>;
}

const DisclaimerContext = createContext<DisclaimerContextType | undefined>(undefined);

export const DisclaimerProvider = ({ children }: { children: ReactNode }) => {
    const [hasAcceptedDisclaimer, setHasAcceptedDisclaimer] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkDisclaimerStatus();
    }, []);

    const checkDisclaimerStatus = async () => {
        try {
            const accepted = await AsyncStorage.getItem(DISCLAIMER_ACCEPTED_KEY);
            setHasAcceptedDisclaimer(accepted === 'true');
        } catch (error) {
            console.error('Error checking disclaimer status:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const acceptDisclaimer = async () => {
        try {
            await AsyncStorage.setItem(DISCLAIMER_ACCEPTED_KEY, 'true');
            setHasAcceptedDisclaimer(true);
        } catch (error) {
            console.error('Error accepting disclaimer:', error);
        }
    };

    const resetDisclaimer = async () => {
        try {
            await AsyncStorage.removeItem(DISCLAIMER_ACCEPTED_KEY);
            setHasAcceptedDisclaimer(false);
        } catch (error) {
            console.error('Error resetting disclaimer:', error);
        }
    };

    return (
        <DisclaimerContext.Provider value={{ hasAcceptedDisclaimer, isLoading, acceptDisclaimer, resetDisclaimer }}>
            {children}
        </DisclaimerContext.Provider>
    );
};

export const useDisclaimer = () => {
    const context = useContext(DisclaimerContext);
    if (context === undefined) {
        throw new Error('useDisclaimer must be used within a DisclaimerProvider');
    }
    return context;
};
