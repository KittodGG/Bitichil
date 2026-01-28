// Transaction List Component
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Text } from '../common/Text';
import { Skeleton } from '../common/LoadingSpinner';
import TransactionCard from './TransactionCard';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { Transaction } from '../../services/firebase/database';

export interface TransactionListProps {
    transactions?: Transaction[];
    currentPrice?: number;
    isLoading?: boolean;
    onTransactionPress?: (transaction: Transaction) => void;
    limit?: number;
    showHeader?: boolean;
    emptyMessage?: string;
}

export const TransactionList: React.FC<TransactionListProps> = ({
    transactions = [],
    currentPrice,
    isLoading = false,
    onTransactionPress,
    limit,
    showHeader = true,
    emptyMessage = 'No transactions yet',
}) => {

    const displayTransactions = limit ? transactions.slice(0, limit) : transactions;

    // Empty state animation
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (transactions.length === 0 && !isLoading) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                delay: 200,
                useNativeDriver: true,
            }).start();
        } else {
            fadeAnim.setValue(0);
        }
    }, [transactions.length, isLoading, fadeAnim]);


    if (isLoading) {
        return (
            <View style={styles.container}>
                {showHeader && (
                    <Skeleton width={140} height={20} style={styles.headerSkeleton} />
                )}
                {[1, 2, 3].map((i) => (
                    <Skeleton
                        key={i}
                        width="100%"
                        height={72}
                        borderRadius={12}
                        style={{ marginBottom: spacing.sm }}
                    />
                ))}
            </View>
        );
    }

    if (transactions.length === 0) {
        return (
            <View style={styles.container}>
                {showHeader && (
                    <Text variant="label" color="secondary" style={styles.header}>
                        Recent Transactions
                    </Text>
                )}
                <Animated.View
                    style={[styles.emptyContainer, { opacity: fadeAnim }]}
                >
                    <Text
                        style={{ fontSize: 32, marginBottom: spacing.md }}
                    >
                        📭
                    </Text>
                    <Text variant="body" color="muted" align="center">
                        {emptyMessage}
                    </Text>
                    <Text variant="caption" color="muted" align="center" style={styles.emptyHint}>
                        Tap "Buy BTC" to add your first transaction
                    </Text>
                </Animated.View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {showHeader && (
                <View style={styles.headerRow}>
                    <Text variant="label" color="secondary">
                        Recent Transactions
                    </Text>
                    {limit && transactions.length > limit && (
                        <Text variant="caption" color={colors.accent[8]}>
                            View All ({transactions.length})
                        </Text>
                    )}
                </View>
            )}

            {displayTransactions.map((transaction, index) => (
                <TransactionCard
                    key={transaction.id}
                    transaction={transaction}
                    currentPrice={currentPrice}
                    onPress={() => onTransactionPress?.(transaction)}
                    index={index}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.lg,
    },
    headerSkeleton: {
        marginBottom: spacing.md,
    },
    header: {
        marginBottom: spacing.md,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        backgroundColor: colors.background.secondary,
        borderRadius: 16,
    },
    emptyIcon: {
        marginBottom: spacing.md,
    },
    emptyHint: {
        marginTop: spacing.sm,
    },
});

export default TransactionList;
