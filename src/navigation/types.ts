// Navigation Types
import { NavigatorScreenParams } from '@react-navigation/native';
import { Transaction } from '../services/firebase/database';

// Auth Stack
export type AuthStackParamList = {
    Login: undefined;
    ForgotPassword: undefined;
};

// Main Tab Navigator
export type MainTabParamList = {
    Dashboard: undefined;
    Portfolio: undefined;
    Transactions: undefined;
    Settings: undefined;
};

// Root Stack
export type RootStackParamList = {
    Auth: NavigatorScreenParams<AuthStackParamList>;
    Main: NavigatorScreenParams<MainTabParamList>;
    AddTransaction: { type?: 'buy' | 'sell' };
    TransactionDetail: { transaction: Transaction };
    AssetDetails: { assetId: string };
    PriceAlerts: undefined;
};

declare global {
    namespace ReactNavigation {
        interface RootParamList extends RootStackParamList { }
    }
}
