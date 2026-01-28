import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Platform, Animated, Easing } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PortfolioScreen } from '../screens/portfolio/PortfolioScreen';
import { TransactionsScreen } from '../screens/transactions/TransactionsScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { CustomTabBar } from '../components/navigation/CustomTabBar';
import { Text } from '../components/common/Text';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabIconProps {
    focused: boolean;
    icon: string;
    label: string;
}

const TabIcon: React.FC<TabIconProps> = ({ focused, icon, label }) => {
    const scaleAnim = useRef(new Animated.Value(focused ? 1.1 : 1)).current;
    const opacityAnim = useRef(new Animated.Value(focused ? 1 : 0.6)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(scaleAnim, {
                toValue: focused ? 1.1 : 1,
                duration: 200,
                easing: Easing.out(Easing.back(1.5)),
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: focused ? 1 : 0.6,
                duration: 200,
                useNativeDriver: true,
            }),
        ]).start();
    }, [focused]);

    return (
        <Animated.View
            style={[
                styles.tabIconContainer,
                {
                    transform: [{ scale: scaleAnim }],
                }
            ]}
        >
            <Animated.View style={{ opacity: opacityAnim }}>
                {/* We render Text manually here since we want to animate opacity on container */}
                <Text variant="h4">{icon}</Text>
            </Animated.View>
            <Text
                variant="caption"
                color={focused ? colors.accent[8] : 'muted'}
                style={styles.tabLabel}
            >
                {label}
            </Text>
        </Animated.View>
    );
};

export const TabNavigator = () => {
    return (
        <Tab.Navigator
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    // Default style hidden/overridden by custom tab bar
                    position: 'absolute',
                },
            }}
        >
            <Tab.Screen
                name="Portfolio"
                component={PortfolioScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="wallet-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Transactions"
                component={TransactionsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="list-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="settings-outline" size={size} color={color} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 70,
        backgroundColor: 'rgba(23, 23, 23, 0.95)', // Semi-transparent black manually
        borderTopWidth: 1,
        borderTopColor: colors.border.subtle,
        elevation: 10,
        paddingBottom: spacing.sm,
    },
    tabIconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: spacing.sm,
    },
    tabLabel: {
        marginTop: spacing.xs,
        fontSize: 10,
    },
});

export default TabNavigator;
