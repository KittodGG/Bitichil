import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Card, Button } from '../../components/common';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatDate } from '../../utils/formatters';
import { Transaction } from '../../services/firebase/database';
import { Ionicons } from '@expo/vector-icons';
import { useTransactions } from '../../hooks/useTransactions';

interface TransactionDetailScreenProps {
    route: any;
    navigation: any;
}

export const TransactionDetailScreen: React.FC<TransactionDetailScreenProps> = ({ route, navigation }) => {
    const { transaction } = route.params as { transaction: Transaction };
    const { deleteTransaction } = useTransactions();

    if (!transaction) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.center}>
                    <Text variant="h3" color="error">Transaction not found</Text>
                    <Button onPress={() => navigation.goBack()} style={{ marginTop: spacing.md }}>
                        Go Back
                    </Button>
                </View>
            </SafeAreaView>
        );
    }

    const handleDelete = () => {
        Alert.alert(
            "Delete Transaction",
            "Are you sure you want to delete this transaction? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            if (transaction.id) {
                                await deleteTransaction(transaction.id, transaction.userId);
                                navigation.goBack();
                            }
                        } catch (error) {
                            Alert.alert("Error", "Failed to delete transaction");
                        }
                    }
                }
            ]
        );
    };

    const isBuy = transaction.type === 'buy';

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView contentContainerStyle={styles.content}>

                {/* Status Icon */}
                <View style={styles.iconContainer}>
                    <View style={[styles.iconCircle, { backgroundColor: isBuy ? 'rgba(82, 183, 136, 0.1)' : 'rgba(229, 72, 77, 0.1)' }]}>
                        <Ionicons
                            name={isBuy ? "arrow-down" : "arrow-up"}
                            size={48}
                            color={isBuy ? colors.success : colors.error}
                        />
                    </View>
                    <Text variant="h2" style={{ marginTop: spacing.md, textTransform: 'capitalize' }}>
                        {transaction.type} Bitcoin
                    </Text>
                    <Text variant="body" color="secondary">
                        {formatDate(transaction.createdAt)}
                    </Text>
                </View>

                {/* Details Card */}
                <Card variant="default" style={styles.detailsCard}>
                    <View style={styles.row}>
                        <Text variant="body" color="secondary">Amount</Text>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text variant="h3">{transaction.amount} BTC</Text>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.row}>
                        <Text variant="body" color="secondary">Price per BTC</Text>
                        <Text variant="body" weight="bold">{formatIDR(transaction.pricePerBTC)}</Text>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.row}>
                        <Text variant="body" color="secondary">Total Value</Text>
                        <Text variant="h3" color={isBuy ? 'primary' : 'primary'}>
                            {formatIDR(transaction.totalValue)}
                        </Text>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.row}>
                        <Text variant="body" color="secondary">User</Text>
                        <View style={styles.userBadge}>
                            <Text variant="caption" color="inverse" style={{ textTransform: 'capitalize' }}>
                                {transaction.userId}
                            </Text>
                        </View>
                    </View>

                    {transaction.notes && (
                        <>
                            <View style={styles.separator} />
                            <View style={styles.column}>
                                <Text variant="body" color="secondary" style={{ marginBottom: spacing.xs }}>Notes</Text>
                                <Text variant="body" style={styles.notes}>{transaction.notes}</Text>
                            </View>
                        </>
                    )}
                </Card>

                <Button
                    variant="ghost"
                    style={styles.deleteButton}
                    textStyle={{ color: colors.error }}
                    onPress={handleDelete}
                    leftIcon={<Ionicons name="trash-outline" size={20} color={colors.error} />}
                >
                    Delete Transaction
                </Button>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    content: {
        padding: spacing.lg,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: spacing.xl,
        marginTop: spacing.lg,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    detailsCard: {
        backgroundColor: colors.background.secondary,
        borderRadius: radius.xl,
        padding: spacing.lg,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    column: {
        paddingVertical: spacing.sm,
    },
    separator: {
        height: 1,
        backgroundColor: colors.border.subtle,
        marginVertical: spacing.sm,
    },
    userBadge: {
        backgroundColor: colors.accent[8],
        paddingHorizontal: spacing.md,
        paddingVertical: 4,
        borderRadius: radius.full,
    },
    notes: {
        fontStyle: 'italic',
        color: colors.text.secondary,
    },
    deleteButton: {
        marginTop: spacing.xl,
        borderColor: colors.error,
        borderWidth: 1,
    },
});
