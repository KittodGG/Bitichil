// Auth Context - Simplified for Acil & Kicil
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserType = 'acil' | 'kicil' | null;

export interface UserProfile {
    id: UserType;
    displayName: string;
    emoji: string;
    color: string;
}

export const USERS: Record<string, UserProfile> = {
    acil: {
        id: 'acil',
        displayName: 'Acil',
        emoji: '👩',
        color: '#F472B6',
    },
    kicil: {
        id: 'kicil',
        displayName: 'Kicil',
        emoji: '👨',
        color: '#52B788',
    },
};

interface AuthContextType {
    currentUser: UserType;
    profile: UserProfile | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (userId: UserType) => Promise<void>;
    logout: () => Promise<void>;
    switchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = '@bitichil_current_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<UserType>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load saved user on mount
    useEffect(() => {
        const loadUser = async () => {
            try {
                const savedUser = await AsyncStorage.getItem(STORAGE_KEY);
                if (savedUser && (savedUser === 'acil' || savedUser === 'kicil')) {
                    setCurrentUser(savedUser as UserType);
                }
            } catch (error) {
                console.error('Failed to load user:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadUser();
    }, []);

    const login = async (userId: UserType) => {
        if (!userId) return;
        try {
            await AsyncStorage.setItem(STORAGE_KEY, userId);
            setCurrentUser(userId);
        } catch (error) {
            console.error('Failed to save user:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem(STORAGE_KEY);
            setCurrentUser(null);
        } catch (error) {
            console.error('Failed to logout:', error);
            throw error;
        }
    };

    const switchUser = async () => {
        const newUser = currentUser === 'acil' ? 'kicil' : 'acil';
        await login(newUser);
    };

    const profile = currentUser ? USERS[currentUser] : null;

    return (
        <AuthContext.Provider
            value={{
                currentUser,
                profile,
                isLoading,
                isAuthenticated: currentUser !== null,
                login,
                logout,
                switchUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuthContext must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
