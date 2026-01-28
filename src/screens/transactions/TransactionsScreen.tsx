// Transactions Screen (Full History)
import React, { useState, useMemo } from 'react';
import { View, StyleSheet, SectionList, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotiView } from '../../utils/MotiView';
import { Text, Card, LoadingSpinner } from '../../components/common';
import { TransactionCard } from '../../components/transactions';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR } from '../../utils/formatters';
import { useBitcoinPrice } from '../../hooks/useBitcoinPrice';
import { useTransactions } from '../../hooks/useTransactions';
import { Transaction } from '../../services/firebase/database';
// Using emoji as icons to keep it simple and aligned with current style
// or rely on Text first.

interface TransactionsScreenProps {
    navigation: any;
}

type FilterType = 'all' | 'buy' | 'sell';
type SortType = 'date' | 'amount';
type SortDirection = 'desc' | 'asc';

export const TransactionsScreen: React.FC<TransactionsScreenProps> = ({ navigation }) => {
    const { price } = useBitcoinPrice();
    const { transactions, isLoading } = useTransactions(price?.idr || 0);
    const [filter, setFilter] = useState<FilterType>('all');
    const [sortBy, setSortBy] = useState<SortType>('date');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const currentPrice = price?.idr || 0;

    // Filter & Sort
    const processedTransactions = useMemo(() => {
        let result = [...transactions];

        // Filter
        if (filter !== 'all') {
            result = result.filter((tx) => tx.type === filter);
        }

        // Sort
        result.sort((a, b) => {
            let valA, valB;
            if (sortBy === 'date') {
                valA = a.createdAt;
                valB = b.createdAt;
            } else {
                valA = a.totalValue;
                valB = b.totalValue;
            }

            if (sortDirection === 'asc') return valA - valB;
            return valB - valA;
        });

        return result;
    }, [transactions, filter, sortBy, sortDirection]);

    const stats = useMemo(() => {
        const buys = transactions.filter((t) => t.type === 'buy');
        const sells = transactions.filter((t) => t.type === 'sell');
        const totalBuyValue = buys.reduce((sum, t) => sum + t.totalValue, 0);
        const totalSellValue = sells.reduce((sum, t) => sum + t.totalValue, 0);

        return {
            buyCount: buys.length,
            sellCount: sells.length,
            totalBuyValue,
            totalSellValue,
        };
    }, [transactions]);

    // Grouping (only if sorted by Date)
    const sections = useMemo(() => {
        if (sortBy !== 'date') return [];

        const groups: Record<string, Transaction[]> = {};
        processedTransactions.forEach(tx => {
            const date = new Date(tx.createdAt);
            const key = date.toISOString().split('T')[0];
            if (!groups[key]) groups[key] = [];
            groups[key].push(tx);
        });

        // Keys are already sorted implicitly by processedTransactions order if date sort
        // But to be sure:
        const sortedKeys = Object.keys(groups).sort((a, b) => {
            return sortDirection === 'desc' ? b.localeCompare(a) : a.localeCompare(b);
        });

        return sortedKeys.map(key => {
            const date = new Date(key);
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            let title = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            if (date.toDateString() === today.toDateString()) title = 'Today';
            else if (date.toDateString() === yesterday.toDateString()) title = 'Yesterday';

            return { title, data: groups[key] };
        });
    }, [processedTransactions, sortBy, sortDirection]);

    const toggleSort = (type: SortType) => {
        if (sortBy === type) {
            setSortDirection(prev => prev === 'desc' ? 'asc' : 'desc');
        } else {
            setSortBy(type);
            setSortDirection('desc');
        }
    };

    const renderFilterButton = (type: FilterType, label: string, count: number) => {
        const isActive = filter === type;
        return (
            <TouchableOpacity
                onPress={() => setFilter(type)}
                style={[styles.filterButton, isActive && styles.filterButtonActive]}
            >
                <Text
                    variant="caption"
                    color={isActive ? colors.text.inverse : 'secondary'}
                    weight={isActive ? 'bold' : 'regular'}
                >
                    {label}
                </Text>
                <View style={[styles.filterBadge, isActive && styles.filterBadgeActive]}>
                    <Text variant="caption" style={{ fontSize: 10 }} color={isActive ? colors.accent[8] : 'muted'}>
                        {count}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    const renderSortButton = (type: SortType, label: string) => {
        const isActive = sortBy === type;
        return (
            <TouchableOpacity
                onPress={() => toggleSort(type)}
                style={[styles.sortButton, isActive && styles.sortButtonActive]}
            >
                <Text variant="caption" color={isActive ? colors.accent[8] : 'muted'} weight="semibold">
                    {label} {isActive && (sortDirection === 'desc' ? '↓' : '↑')}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderTransaction = ({ item, index }: { item: Transaction; index: number }) => (
        <TransactionCard
            transaction={item}
            currentPrice={currentPrice}
            onPress={() => navigation.navigate('TransactionDetail', { transaction: item })}
            index={index}
        />
    );

    const renderSectionHeader = ({ section: { title } }: { section: { title: string } }) => (
        <View style={styles.sectionHeader}>
            <Text variant="caption" weight="bold" color="muted" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                {title}
            </Text>
        </View>
    );

    const renderEmpty = () => (
        <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={styles.emptyContainer}
        >
            <Text variant="h3" style={styles.emptyIcon}>
                {filter === 'buy' ? '📈' : filter === 'sell' ? '📉' : '📋'}
            </Text>
            <Text variant="body" color="muted" align="center">
                {filter === 'all' ? 'No transactions yet' : `No ${filter} transactions`}
            </Text>
        </MotiView>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <LoadingSpinner text="Loading transactions..." />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text variant="h2" color="primary">Transactions</Text>
                <View style={styles.sortContainer}>
                    {renderSortButton('date', 'Date')}
                    {!sortBy && <View style={{ width: spacing.md }} />}
                    {renderSortButton('amount', 'Amount')}
                </View>
            </View>

            {/* Stats Summary */}
            <View style={styles.statsRow}>
                <Card variant="gradient" padding="sm" style={styles.statCard}>
                    <Text variant="caption" color="muted">Total Bought</Text>
                    <Text variant="body" weight="bold" color={colors.accent[8]}>
                        {formatIDR(stats.totalBuyValue, true)}
                    </Text>
                </Card>
                <Card variant="gradient" padding="sm" style={styles.statCard}>
                    <Text variant="caption" color="muted">Total Sold</Text>
                    <Text variant="body" weight="bold" color={colors.error}>
                        {formatIDR(stats.totalSellValue, true)}
                    </Text>
                </Card>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                    {renderFilterButton('all', 'All Transactions', transactions.length)}
                    {renderFilterButton('buy', 'Buys', stats.buyCount)}
                    {renderFilterButton('sell', 'Sells', stats.sellCount)}
                </ScrollView>
            </View>

            {/* List */}
            {sortBy === 'date' ? (
                <SectionList
                    sections={sections}
                    renderItem={renderTransaction}
                    renderSectionHeader={renderSectionHeader}
                    keyExtractor={(item) => item.id || item.createdAt.toString()}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={renderEmpty}
                    stickySectionHeadersEnabled={false}
                />
            ) : (
                <FlatList
                    data={processedTransactions}
                    renderItem={renderTransaction}
                    keyExtractor={(item) => item.id || item.createdAt.toString()}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={renderEmpty}
                />
            )}

            {/* FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddTransaction')}
                activeOpacity={0.8}
            >
                <Text variant="h3" color={colors.text.inverse}>+</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.primary,
    },
    header: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sortContainer: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    sortButton: {
        opacity: 0.6,
    },
    sortButtonActive: {
        opacity: 1,
    },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    statCard: {
        flex: 1,
        alignItems: 'center',
    },
    filterContainer: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: colors.background.secondary,
        borderRadius: radius.full,
        gap: spacing.xs,
        borderWidth: 1,
        borderColor: colors.border.subtle,
    },
    filterButtonActive: {
        backgroundColor: colors.text.primary,
        borderColor: colors.text.primary,
    },
    filterBadge: {
        backgroundColor: colors.background.tertiary,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: radius.full,
    },
    filterBadgeActive: {
        backgroundColor: colors.background.primary,
    },
    listContent: {
        paddingHorizontal: spacing.lg,
        paddingBottom: 100,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: spacing['2xl'],
    },
    emptyIcon: {
        marginBottom: spacing.md,
        fontSize: 48,
    },
    sectionHeader: {
        marginTop: spacing.md,
        marginBottom: spacing.sm,
    },
    fab: {
        position: 'absolute',
        right: spacing.lg,
        bottom: 30,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.accent[8],
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.accent[8],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
});

export default TransactionsScreen;
