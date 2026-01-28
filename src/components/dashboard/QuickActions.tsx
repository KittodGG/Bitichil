// Quick Actions Component
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MotiView } from '../../utils/MotiView';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, radius, shadows } from '../../theme/spacing';

export interface QuickAction {
    id: string;
    label: string;
    icon: string;
    color?: string;
    onPress: () => void;
}

export interface QuickActionsProps {
    actions: QuickAction[];
}

export const QuickActions: React.FC<QuickActionsProps> = ({ actions }) => {
    const handlePress = (action: QuickAction) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        action.onPress();
    };

    return (
        <View style={styles.container}>
            <Text variant="label" color="secondary" style={styles.title}>
                Quick Actions
            </Text>
            <View style={styles.grid}>
                {actions.map((action, index) => (
                    <MotiView
                        key={action.id}
                        from={{ opacity: 0, translateY: 20 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{
                            type: 'timing',
                            duration: 300,
                            delay: index * 100,
                        }}
                        style={styles.actionWrapper}
                    >
                        <TouchableOpacity
                            onPress={() => handlePress(action)}
                            activeOpacity={0.8}
                            style={styles.touchable}
                        >
                            <LinearGradient
                                colors={[colors.background.tertiary, colors.background.secondary]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.actionCard}
                            >
                                <View
                                    style={[
                                        styles.iconContainer,
                                        { backgroundColor: action.color || colors.accent[2] },
                                    ]}
                                >
                                    <Text variant="h3" align="center">
                                        {action.icon}
                                    </Text>
                                </View>
                                <Text variant="label" color="primary" style={styles.actionLabel}>
                                    {action.label}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </MotiView>
                ))}
            </View>
        </View>
    );
};

// Default quick actions
export const defaultQuickActions: QuickAction[] = [
    {
        id: 'buy',
        label: 'Buy BTC',
        icon: '📈',
        color: colors.accent[2],
        onPress: () => { },
    },
    {
        id: 'sell',
        label: 'Sell BTC',
        icon: '📉',
        color: 'rgba(229, 72, 77, 0.2)',
        onPress: () => { },
    },
    {
        id: 'history',
        label: 'History',
        icon: '📋',
        color: colors.background.tertiary,
        onPress: () => { },
    },
    {
        id: 'alerts',
        label: 'Alerts',
        icon: '🔔',
        color: 'rgba(255, 178, 36, 0.2)',
        onPress: () => { },
    },
];

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.lg,
    },
    title: {
        marginBottom: spacing.md,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -spacing.xs,
    },
    actionWrapper: {
        width: '25%',
        paddingHorizontal: spacing.xs,
    },
    touchable: {
        flex: 1,
    },
    actionCard: {
        alignItems: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.lg,
        ...shadows.sm,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.sm,
    },
    actionLabel: {
        fontSize: 12,
        textAlign: 'center',
    },
});

export default QuickActions;
