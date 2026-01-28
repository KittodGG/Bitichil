// Firebase Authentication Service
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    User,
    UserCredential,
    updateProfile,
} from 'firebase/auth';
import { auth } from './config';

export interface AuthError {
    code: string;
    message: string;
}

// Sign in with email and password
export const signIn = async (
    email: string,
    password: string
): Promise<UserCredential> => {
    try {
        return await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
        throw {
            code: error.code,
            message: getAuthErrorMessage(error.code),
        } as AuthError;
    }
};

// Register new user
export const register = async (
    email: string,
    password: string,
    displayName?: string
): Promise<UserCredential> => {
    try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);

        if (displayName && credential.user) {
            await updateProfile(credential.user, { displayName });
        }

        return credential;
    } catch (error: any) {
        throw {
            code: error.code,
            message: getAuthErrorMessage(error.code),
        } as AuthError;
    }
};

// Sign out
export const logout = async (): Promise<void> => {
    try {
        await signOut(auth);
    } catch (error: any) {
        throw {
            code: error.code,
            message: getAuthErrorMessage(error.code),
        } as AuthError;
    }
};

// Subscribe to auth state changes
export const subscribeToAuthState = (
    callback: (user: User | null) => void
): (() => void) => {
    return onAuthStateChanged(auth, callback);
};

// Get current user
export const getCurrentUser = (): User | null => {
    return auth.currentUser;
};

// Helper function to get user-friendly error messages
const getAuthErrorMessage = (code: string): string => {
    switch (code) {
        case 'auth/email-already-in-use':
            return 'This email is already registered. Please sign in instead.';
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';
        case 'auth/operation-not-allowed':
            return 'Email/password accounts are not enabled.';
        case 'auth/weak-password':
            return 'Please choose a stronger password (at least 6 characters).';
        case 'auth/user-disabled':
            return 'This account has been disabled.';
        case 'auth/user-not-found':
            return 'No account found with this email.';
        case 'auth/wrong-password':
            return 'Incorrect password. Please try again.';
        case 'auth/too-many-requests':
            return 'Too many failed attempts. Please try again later.';
        case 'auth/network-request-failed':
            return 'Network error. Please check your connection.';
        default:
            return 'An error occurred. Please try again.';
    }
};
