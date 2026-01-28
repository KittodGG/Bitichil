// Asset Details Screen
import React, { useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../../components/common/Text';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import TransactionList from '../../components/transactions/TransactionList';
import { TradingViewChart } from '../../components/charts/TradingViewChart';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatUSD, formatBTC } from '../../utils/formatters';
import { useBitcoinPrice } from '../../hooks/useBitcoinPrice';
import { useTransactions } from '../../hooks/useTransactions';
import { useThemeContext } from '../../context/ThemeContext';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AssetDetails'>;

export const AssetDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
    const { assetId } = route.params; // Assume bitcoin
    const { currency } = useThemeContext();
    const { price, isLoading: priceLoading, refetch: refetchPrice, isRefreshing, secondsUntilRefresh } = useBitcoinPrice();

    const currencyKey = currency === 'IDR' ? 'idr' : 'usd';
    const currentPrice = price?.[currencyKey] || 0;

    const { transactions, jointSummary } = useTransactions(currentPrice);

    // Get Total Summary (Joint)
    const summary = jointSummary.total;

    // Filter transactions for this asset
    const assetTransactions = transactions;

    const onRefresh = React.useCallback(async () => {
        await refetchPrice();
    }, [refetchPrice]);

    const percentageChange = currency === 'IDR' ? (price?.idr_24h_change || 0) : (price?.usd_24h_change || 0);
    const isPositive = percentageChange >= 0;

    const isLoading = priceLoading && !price;

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <LoadingSpinner text="Loading asset details..." />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <Text variant="h3" weight="bold" style={styles.headerTitle}>Bitcoin</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background.tertiary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                    <Ionicons name="time-outline" size={12} color={colors.text.secondary} style={{ marginRight: 4 }} />
                    <Text variant="caption" style={{ fontSize: 10, color: colors.text.secondary }}>
                        {secondsUntilRefresh}s
                    </Text>
                </View>
            </View>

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
                {/* Price Header */}
                <View style={styles.priceHeader}>
                    <View>
                        <Text variant="caption" color="muted">Current Price</Text>
                        <Text variant="h1" weight="bold" style={styles.priceText}>
                            {currency === 'IDR' ? formatIDR(currentPrice) : formatUSD(currentPrice)}
                        </Text>
                    </View>
                    <View style={[
                        styles.changePill,
                        { backgroundColor: isPositive ? 'rgba(82, 183, 136, 0.15)' : 'rgba(229, 72, 77, 0.15)' }
                    ]}>
                        <Ionicons
                            name={isPositive ? "trending-up" : "trending-down"}
                            size={16}
                            color={isPositive ? colors.success : colors.error}
                        />
                        <Text variant="body" weight="bold" style={{
                            color: isPositive ? colors.success : colors.error,
                            marginLeft: 4,
                        }}>
                            {Math.abs(percentageChange).toFixed(2)}%
                        </Text>
                    </View>
                </View>

                {/* TradingView Chart - Realtime */}
                <View style={styles.chartContainer}>
                    <TradingViewChart />
                </View>

                {/* My Holdings Card */}
                <View style={styles.section}>
                    <Text variant="h3" style={styles.sectionTitle}>Your Holdings</Text>
                    <Card variant="gradient" style={styles.holdingsCard}>
                        {/* Upper Row */}
                        <View style={styles.holdingsRow}>
                            <View>
                                <Text variant="caption" style={{ color: 'rgba(255,255,255,0.7)' }}>Total Balance</Text>
                                <Text variant="h2" style={{ color: 'white' }}>
                                    {formatBTC(summary.totalBTC)}
                                </Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text variant="caption" style={{ color: 'rgba(255,255,255,0.7)' }}>Value</Text>
                                <Text variant="h3" style={{ color: 'white' }}>
                                    {currency === 'IDR' ? formatIDR(summary.currentValue) : formatUSD(summary.currentValue)}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        {/* Lower Row */}
                        <View style={styles.pnlRow}>
                            <View>
                                <Text variant="caption" style={{ color: 'rgba(255,255,255,0.7)' }}>Avg. Buy Price</Text>
                                <Text variant="body" weight="bold" style={{ color: 'white' }}>
                                    {currency === 'IDR' ? formatIDR(summary.averagePurchasePrice) : formatUSD(summary.averagePurchasePrice)}
                                </Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text variant="caption" style={{ color: 'rgba(255,255,255,0.7)' }}>Unrealized P&L</Text>
                                <Text variant="body" weight="bold" style={{ color: summary.unrealizedPnL >= 0 ? '#4ADE80' : '#F87171' }}>
                                    {summary.unrealizedPnL >= 0 ? '+' : ''}{currency === 'IDR' ? formatIDR(summary.unrealizedPnL, true) : formatUSD(summary.unrealizedPnL)} ({summary.unrealizedPnLPercent.toFixed(2)}%)
                                </Text>
                            </View>
                        </View>
                    </Card>
                </View>

                {/* History */}
                <View style={styles.section}>
                    <Text variant="h3" style={styles.sectionTitle}>History</Text>
                    <TransactionList limit={20} transactions={assetTransactions} currentPrice={currentPrice} />
                </View>

            </ScrollView>

            {/* Bottom Actions */}
            <View style={styles.footer}>
                <Button
                    style={[styles.actionButton, { backgroundColor: colors.success, flex: 1, marginRight: 8 }]}
                    onPress={() => navigation.navigate('AddTransaction', { type: 'buy' })}
                >
                    Buy
                </Button>
                <Button
                    style={[styles.actionButton, { backgroundColor: colors.error, flex: 1, marginLeft: 8 }]}
                    onPress={() => navigation.navigate('AddTransaction', { type: 'sell' })}
                >
                    Sell
                </Button>
            </View>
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
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background.primary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        justifyContent: 'space-between',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    priceHeader: {
        paddingHorizontal: spacing.xl,
        marginTop: spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    priceText: {
        fontSize: 32,
        color: colors.text.primary,
        letterSpacing: -1,
    },
    changePill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radius.full,
    },
    chartContainer: {
        marginVertical: spacing.lg,
    },
    section: {
        paddingHorizontal: spacing.md,
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        marginBottom: spacing.sm,
        paddingHorizontal: spacing.xs,
    },
    holdingsCard: {
        padding: spacing.lg,
        borderRadius: radius.xl,
    },
    holdingsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.lg,
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginBottom: spacing.lg,
    },
    pnlRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.background.primary, // Clean look
        padding: spacing.md,
        paddingBottom: spacing.xl, // safe area
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: colors.border.subtle,
    },
    actionButton: {
        height: 50,
        borderRadius: radius.full,
    }
});

export default AssetDetailsScreen;
