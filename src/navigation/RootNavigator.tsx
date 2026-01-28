// Root Navigator
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

import { TabNavigator } from './TabNavigator';
import { LoginScreen } from '../screens/auth/LoginScreen';

import { AddTransactionScreen } from '../screens/transactions/AddTransactionScreen';
import { AssetDetailsScreen } from '../screens/portfolio/AssetDetailsScreen';
import { useAuthContext } from '../context/AuthContext';
import { colors } from '../theme/colors';
import { RootStackParamList, AuthStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator: React.FC = () => {
    return (
        <AuthStack.Navigator
            screenOptions={{
                headerShown: false,
                animation: 'fade',
                contentStyle: { backgroundColor: colors.background.primary },
            }}
        >
            <AuthStack.Screen name="Login" component={LoginScreen} />
        </AuthStack.Navigator>
    );
};

export const RootNavigator: React.FC = () => {
    const { isAuthenticated, isLoading } = useAuthContext();

    // Show loading screen while checking auth state
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.accent[8]} />
                <StatusBar style="light" />
            </View>
        );
    }

    return (
        <NavigationContainer
            theme={{
                dark: true,
                colors: {
                    primary: colors.accent[8],
                    background: colors.background.primary,
                    card: colors.background.secondary,
                    text: colors.text.primary,
                    border: colors.border.default,
                    notification: colors.accent[8],
                },
                fonts: {
                    regular: {
                        fontFamily: 'Inter_400Regular',
                        fontWeight: 'normal',
                    },
                    medium: {
                        fontFamily: 'Inter_500Medium',
                        fontWeight: '500',
                    },
                    bold: {
                        fontFamily: 'Inter_700Bold',
                        fontWeight: 'bold',
                    },
                    heavy: {
                        fontFamily: 'Inter_700Bold',
                        fontWeight: '900',
                    },
                },
            }}
        >
            <StatusBar style="light" />
            <RootStack.Navigator
                screenOptions={{
                    headerShown: false,
                    animation: 'fade',
                    contentStyle: { backgroundColor: colors.background.primary },
                }}
            >
                {isAuthenticated ? (
                    <>
                        <RootStack.Screen name="Main" component={TabNavigator} />
                        <RootStack.Screen
                            name="AddTransaction"
                            component={AddTransactionScreen}
                            options={{
                                animation: 'slide_from_bottom',
                                presentation: 'modal',
                            }}
                        />
                        <RootStack.Screen
                            name="TransactionDetail"
                            getComponent={() => require('../screens/transactions/TransactionDetailScreen').TransactionDetailScreen}
                            options={{
                                headerTitle: 'Transaction Details',
                                headerShown: true,
                                headerTintColor: colors.text.primary,
                                headerStyle: { backgroundColor: colors.background.primary },
                            }}
                        />
                        <RootStack.Screen
                            name="AssetDetails"
                            component={AssetDetailsScreen}
                            options={{ headerShown: false }}
                        />
                    </>
                ) : (
                    <RootStack.Screen name="Auth" component={AuthNavigator} />
                )}
            </RootStack.Navigator>
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.primary,
    },
});

export default RootNavigator;
