// Portfolio Screen
import React, { useMemo, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Animated, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/common/Text';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { AnimatedCard } from '../../components/common/AnimatedCard'; // Check if default export or named
import AnimatedNumber from '../../components/common/AnimatedNumber'; // Check based on file name it might be default
import Button from '../../components/common/Button';
import TransactionList from '../../components/transactions/TransactionList';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { Typography, typography } from '../../theme/typography';
import { formatIDR, formatUSD, formatBTC, formatPercentage, formatDate } from '../../utils/formatters'; // Removed formatCurrency, added formatUSD
import { useBitcoinPrice } from '../../hooks/useBitcoinPrice';
import { useTransactions } from '../../hooks/useTransactions';
import { useAuthContext } from '../../context/AuthContext';
import { useThemeContext } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

interface PortfolioScreenProps {
    navigation: any;
}

type TransactionFilter = 'all' | 'buy' | 'sell';
type TransactionSort = 'newest' | 'oldest' | 'highest' | 'lowest';

export const PortfolioScreen: React.FC<PortfolioScreenProps> = ({ navigation }) => {
    const { profile } = useAuthContext();
    const { currency } = useThemeContext();
    const { price, isLoading: priceLoading, refetch: refetchPrice, isRefreshing, secondsUntilRefresh } = useBitcoinPrice();

    // View State: 'total', 'acil', 'kicil'
    const [selectedView, setSelectedView] = useState<'total' | 'acil' | 'kicil'>('total');

    // Filter & Sort states for transactions
    const [txFilter, setTxFilter] = useState<TransactionFilter>('all');
    const [txSort, setTxSort] = useState<TransactionSort>('newest');

    const currencyKey = currency === 'IDR' ? 'idr' : 'usd';
    const currentPrice = price?.[currencyKey] || 0;
    const percentageChange = currency === 'IDR' ? (price?.idr_24h_change || 0) : (price?.usd_24h_change || 0);
    const isPositive = percentageChange >= 0;

    const { transactions, jointSummary, isLoading: transactionsLoading } = useTransactions(currentPrice);

    // Filter data based on selection
    const summary = useMemo(() => {
        return jointSummary[selectedView];
    }, [jointSummary, selectedView]);

    const filteredTransactions = useMemo(() => {
        let filtered = selectedView === 'total'
            ? transactions
            : transactions.filter(t => t.userId === selectedView);

        // Apply type filter
        if (txFilter !== 'all') {
            filtered = filtered.filter(t => t.type === txFilter);
        }

        // Apply sort
        return [...filtered].sort((a, b) => {
            switch (txSort) {
                case 'newest':
                    return b.createdAt - a.createdAt;
                case 'oldest':
                    return a.createdAt - b.createdAt;
                case 'highest':
                    return b.totalValue - a.totalValue;
                case 'lowest':
                    return a.totalValue - b.totalValue;
                default:
                    return 0;
            }
        });
    }, [transactions, selectedView, txFilter, txSort]);

    const onRefresh = React.useCallback(async () => {
        await refetchPrice();
    }, [refetchPrice]);

    const isLoading = priceLoading && !price;

    const portfolioValue = summary.currentValue;

    // Derived assets (Mocking Bitcoin as the only asset for now as app seems BTC focussed)
    // In a real multi-asset app, we'd filter assets by ownership here too.
    const assets = useMemo(() => {
        if (!price) return [];

        // Ensure asset value shown corresponds to the selected view's holdings
        // Since we only have one asset (BTC) and summary has 'totalBTC' (btc amount)
        const btcAmount = summary.totalBTC;

        if (btcAmount <= 0 && selectedView !== 'total') return []; // Don't show if no assets

        return [{
            id: 'bitcoin',
            symbol: 'btc',
            name: 'Bitcoin',
            amount: btcAmount,
            current_price: currentPrice,
            value: btcAmount * currentPrice,
            price_change_percentage_24h: percentageChange,
            sparkline_in_7d: [] as any[]
        }];
    }, [price, currentPrice, percentageChange, summary]);

    // Animations
    const fadeAssets = useRef(new Animated.Value(0)).current;
    const fadeTransactions = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!isLoading) {
            Animated.stagger(100, [
                Animated.timing(fadeAssets, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeTransactions, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [isLoading, fadeAssets, fadeTransactions]);


    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <LoadingSpinner text="Loading portfolio..." />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={onRefresh}
                        colors={[colors.accent[8]]}
                        tintColor={colors.accent[8]}
                    />
                }
            >
                {/* View Switcher - Premium Segmented Control */}
                <View style={styles.viewSwitcherContainer}>
                    {['total', 'acil', 'kicil'].map((view) => (
                        <Button
                            key={view}
                            variant={selectedView === view ? 'primary' : 'ghost'}
                            size="sm"
                            onPress={() => setSelectedView(view as any)}
                            style={[
                                styles.viewSwitchButton,
                                selectedView === view && styles.viewSwitchActive
                            ]}
                            textStyle={{
                                color: selectedView === view ? colors.text.inverse : colors.text.secondary,
                                textTransform: 'capitalize',
                                fontWeight: selectedView === view ? '600' : '400',
                            }}
                        >
                            {view}
                        </Button>
                    ))}
                </View>

                {/* Header Section - Premium Glassmorphic Card */}
                <View style={styles.balanceCard}>
                    {/* Background Decoration */}
                    <View style={styles.balanceCardGlow} />

                    {/* Header Row */}
                    <View style={styles.balanceCardHeader}>
                        <View style={styles.balanceUserBadge}>
                            <Text variant="caption" style={styles.balanceUserText}>
                                {selectedView === 'total' ? '🧑‍🤝‍🧑 Bersama' : selectedView === 'acil' ? '👩 Acil' : '👨 Kicil'}
                            </Text>
                        </View>


                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background.tertiary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 8 }}>
                                <Ionicons name="time-outline" size={12} color={colors.text.secondary} style={{ marginRight: 4 }} />
                                <Text variant="caption" style={{ fontSize: 10, fontWeight: '600', color: colors.text.secondary }}>
                                    {secondsUntilRefresh}s
                                </Text>
                            </View>

                            <TouchableOpacity
                                style={styles.currencyToggle}
                                onPress={() => {/* Could toggle currency here */ }}
                            >
                                <Text variant="caption" color="muted">{currency}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Main Balance */}
                    <View style={styles.balanceMain}>
                        <Text variant="caption" color="secondary" style={{ marginBottom: 4 }}>
                            Total Portfolio Value
                        </Text>
                        <View style={styles.balanceRow}>
                            <Text style={styles.currencyPrefix}>{currency === 'IDR' ? 'Rp' : '$'}</Text>
                            <AnimatedNumber
                                value={portfolioValue}
                                prefix=""
                                style={styles.balanceAmount}
                                duration={800}
                            />
                        </View>

                        {/* Change Indicator */}
                        <View style={[
                            styles.changeIndicator,
                            { backgroundColor: isPositive ? 'rgba(82, 183, 136, 0.15)' : 'rgba(229, 72, 77, 0.15)' }
                        ]}>
                            <Ionicons
                                name={isPositive ? "trending-up" : "trending-down"}
                                size={14}
                                color={isPositive ? colors.success : colors.error}
                            />
                            <Text variant="caption" style={{
                                color: isPositive ? colors.success : colors.error,
                                fontWeight: '600',
                                marginLeft: 4,
                            }}>
                                {isPositive ? '+' : ''}{percentageChange.toFixed(2)}%
                            </Text>
                            <Text variant="caption" color="muted" style={{ marginLeft: 4 }}>24h</Text>
                        </View>
                    </View>

                    {/* Holdings Stats Row */}
                    <View style={styles.holdingsRow}>
                        <View style={styles.holdingStat}>
                            <Text variant="caption" color="muted">BTC Holdings</Text>
                            <Text variant="body" weight="bold" color="accent">
                                ₿ {formatBTC(summary.totalBTC)}
                            </Text>
                        </View>
                        <View style={styles.holdingDivider} />
                        <View style={styles.holdingStat}>
                            <Text variant="caption" color="muted">Avg. Purchase</Text>
                            <Text variant="body" weight="bold" color="primary">
                                {currency === 'IDR' ? formatIDR(summary.averagePurchasePrice) : formatUSD(summary.averagePurchasePrice)}
                            </Text>
                        </View>
                        <View style={styles.holdingDivider} />
                        <View style={styles.holdingStat}>
                            <Text variant="caption" color="muted">P&L</Text>
                            <Text variant="body" weight="bold" style={{
                                color: summary.unrealizedPnL >= 0 ? colors.success : colors.error
                            }}>
                                {summary.unrealizedPnL >= 0 ? '+' : ''}{summary.unrealizedPnLPercent.toFixed(1)}%
                            </Text>
                        </View>
                    </View>
                </View>



                {/* Quick Actions */}
                <View style={styles.actions}>
                    <Button
                        leftIcon={<Ionicons name="add" size={20} color="white" />}
                        style={{ flex: 1, height: 50, borderRadius: radius.lg }}
                        onPress={() => navigation.navigate('AddTransaction', { type: 'buy', preselectedUser: selectedView !== 'total' ? selectedView : undefined })}
                    >
                        Add Transaction
                    </Button>
                </View>

                {/* Assets List */}
                <Animated.View style={[styles.section, {
                    opacity: fadeAssets,
                    transform: [{
                        translateY: fadeAssets.interpolate({ inputRange: [0, 1], outputRange: [20, 0] })
                    }]
                }]}>
                    <View style={styles.sectionHeader}>
                        <Text variant="h3">Assets</Text>
                    </View>

                    {assets.length > 0 ? (
                        assets.slice(0, 3).map((asset) => (
                            <Card
                                key={asset.id}
                                variant="default"
                                style={styles.assetCard}
                                onPress={() => navigation.navigate('AssetDetails', { assetId: asset.id })}
                                animated={true} // Enable animation
                            >
                                <View style={styles.assetRow}>
                                    <View style={styles.assetInfo}>
                                        <View style={styles.iconPlaceholder}>
                                            <Ionicons name="logo-bitcoin" size={24} color="#F7931A" />
                                        </View>
                                        <View>
                                            <Text variant="body" weight="bold">{asset.name}</Text>
                                            <Text variant="caption" color="secondary">
                                                {formatBTC(asset.amount)}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.assetValues}>
                                        <Text variant="body" weight="bold">
                                            {currency === 'IDR' ? formatIDR(asset.value || asset.current_price) : formatUSD(asset.value || asset.current_price)}
                                        </Text>
                                        <Text
                                            variant="caption"
                                            style={{
                                                color: asset.price_change_percentage_24h >= 0
                                                    ? colors.success
                                                    : colors.error
                                            }}
                                        >
                                            {asset.price_change_percentage_24h >= 0 ? '+' : ''}
                                            {asset.price_change_percentage_24h.toFixed(2)}%
                                        </Text>
                                    </View>
                                </View>
                            </Card>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Ionicons name="wallet-outline" size={48} color={colors.text.muted} style={{ marginBottom: spacing.sm }} />
                            <Text variant="body" color="muted">No assets found</Text>
                        </View>
                    )}
                </Animated.View>

                {/* Recent Transactions */}
                <Animated.View style={[styles.section, {
                    opacity: fadeTransactions,
                    transform: [{
                        translateY: fadeTransactions.interpolate({ inputRange: [0, 1], outputRange: [20, 0] })
                    }]
                }]}>
                    <View style={styles.sectionHeader}>
                        <Text variant="h3">Recent Activity</Text>
                        <Button variant="ghost" size="sm" onPress={() => navigation.navigate('Transactions')}>See All</Button>
                    </View>

                    {/* Filter & Sort Controls */}
                    <View style={styles.filterSortContainer}>
                        {/* Type Filter Pills */}
                        <View style={styles.filterRow}>
                            {(['all', 'buy', 'sell'] as TransactionFilter[]).map((filter) => (
                                <TouchableOpacity
                                    key={filter}
                                    style={[
                                        styles.filterPill,
                                        txFilter === filter && styles.filterPillActive,
                                        filter === 'buy' && txFilter === filter && styles.filterPillBuy,
                                        filter === 'sell' && txFilter === filter && styles.filterPillSell,
                                    ]}
                                    onPress={() => setTxFilter(filter)}
                                >
                                    <Text
                                        variant="caption"
                                        style={{
                                            color: txFilter === filter ? colors.text.inverse : colors.text.secondary,
                                            textTransform: 'capitalize',
                                            fontWeight: txFilter === filter ? '600' : '400',
                                        }}
                                    >
                                        {filter === 'all' ? '📊 All' : filter === 'buy' ? '📈 Buy' : '📉 Sell'}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Sort Options */}
                        <View style={styles.sortRow}>
                            <Ionicons name="swap-vertical" size={14} color={colors.text.muted} />
                            {(['newest', 'oldest', 'highest', 'lowest'] as TransactionSort[]).map((sort) => (
                                <TouchableOpacity
                                    key={sort}
                                    style={[
                                        styles.sortPill,
                                        txSort === sort && styles.sortPillActive,
                                    ]}
                                    onPress={() => setTxSort(sort)}
                                >
                                    <Text
                                        variant="caption"
                                        style={{
                                            color: txSort === sort ? colors.accent[11] : colors.text.muted,
                                            fontSize: 11,
                                            textTransform: 'capitalize',
                                        }}
                                    >
                                        {sort}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <TransactionList limit={5} transactions={filteredTransactions} currentPrice={currentPrice} />
                </Animated.View>

            </ScrollView>
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: colors.background.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    viewSwitcherContainer: {
        flexDirection: 'row',
        backgroundColor: colors.background.secondary, // Use surface color for better contrast
        borderRadius: radius.full, // Pill shape
        padding: 4,
        marginBottom: spacing.lg,
        marginHorizontal: spacing.md,
        borderWidth: 1,
        borderColor: colors.border.subtle,
    },
    viewSwitchButton: {
        flex: 1,
        borderRadius: radius.full,
        backgroundColor: 'transparent',
    },
    viewSwitchActive: {
        backgroundColor: colors.accent[8],
        shadowColor: colors.accent[8],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    scrollContent: {
        paddingTop: spacing.md,
        paddingHorizontal: spacing.md,
        paddingBottom: 100, // Extra padding for bottom tab bar
    },
    header: {
        marginBottom: spacing.xl,
        alignItems: 'center',
        paddingVertical: spacing.md,
    },
    balanceText: {
        fontSize: 48, // Larger font
        fontWeight: '700',
        marginBottom: spacing.sm,
        color: colors.text.primary,
        letterSpacing: -1,
    },
    changeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
        borderRadius: radius.full,
    },
    chartCard: {
        height: 240, // Taller chart
        borderRadius: radius.xl,
        padding: spacing.lg,
    },
    chartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.lg,
    },
    periodSelector: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radius.full,
    },
    actions: {
        flexDirection: 'row',
        marginBottom: spacing.xl,
        paddingHorizontal: spacing.xs,
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
        paddingHorizontal: spacing.xs,
    },
    assetCard: {
        marginBottom: spacing.md,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border.subtle,
        // Removed shadow to keep it clean, relying on border
    },
    assetRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.xs,
    },
    assetInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: radius.full,
        backgroundColor: 'rgba(247, 147, 26, 0.1)', // Orange tint for BTC
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    assetValues: {
        alignItems: 'flex-end',
    },
    emptyState: {
        padding: spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background.secondary,
        borderRadius: radius.lg,
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: colors.border.subtle,
    },
    // Filter & Sort Styles
    filterSortContainer: {
        marginBottom: spacing.md,
        gap: spacing.sm,
    },
    filterRow: {
        flexDirection: 'row',
        gap: spacing.xs,
    },
    filterPill: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.full,
        backgroundColor: colors.background.secondary,
        borderWidth: 1,
        borderColor: colors.border.subtle,
    },
    filterPillActive: {
        backgroundColor: colors.accent[9],
        borderColor: colors.accent[9],
    },
    filterPillBuy: {
        backgroundColor: colors.success,
        borderColor: colors.success,
    },
    filterPillSell: {
        backgroundColor: colors.error,
        borderColor: colors.error,
    },
    sortRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    sortPill: {
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: radius.sm,
    },
    sortPillActive: {
        backgroundColor: colors.accent[2],
    },
    // Premium Balance Card Styles
    balanceCard: {
        backgroundColor: colors.background.secondary,
        borderRadius: radius.xl,
        padding: spacing.lg,
        marginBottom: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border.subtle,
        overflow: 'hidden',
        position: 'relative',
    },
    balanceCardGlow: {
        position: 'absolute',
        top: -50,
        right: -50,
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: colors.accent[8],
        opacity: 0.1,
    },
    balanceCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    balanceUserBadge: {
        backgroundColor: colors.accent[1],
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: radius.full,
    },
    balanceUserText: {
        color: colors.accent[11],
        fontSize: 11,
        fontWeight: '600',
    },
    currencyToggle: {
        backgroundColor: colors.background.tertiary,
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: radius.sm,
    },
    balanceMain: {
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: '700',
        color: colors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    changeIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: radius.full,
        marginTop: spacing.xs,
    },
    holdingsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.background.tertiary,
        borderRadius: radius.lg,
        padding: spacing.md,
    },
    holdingStat: {
        flex: 1,
        alignItems: 'center',
    },
    holdingDivider: {
        width: 1,
        height: 30,
        backgroundColor: colors.border.default,
    },
    // Bitcoin Performance Card Styles
    performanceCard: {
        backgroundColor: colors.background.secondary,
        borderRadius: radius.xl,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border.subtle,
    },
    performanceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    btcIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F7931A20',
        alignItems: 'center',
        justifyContent: 'center',
    },
    priceColumn: {
        alignItems: 'flex-end',
    },
    priceChangeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.xs,
        paddingVertical: 2,
        borderRadius: radius.sm,
        marginTop: 2,
    },
    chartWrapper: {
        marginVertical: spacing.sm,
        marginHorizontal: -spacing.sm,
    },
    timeRangeSelector: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        backgroundColor: colors.background.tertiary,
        borderRadius: radius.lg,
        padding: spacing.xs,
        marginTop: spacing.sm,
    },
    timeRangeButtonActive: {
        backgroundColor: colors.accent[1],
    },
    balanceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'center',
    },
    currencyPrefix: {
        fontSize: 24,
        fontWeight: '600',
        color: colors.text.secondary,
        marginRight: 4,
        fontFamily: typography.fontFamily.semibold,
    },
});

export default PortfolioScreen;
