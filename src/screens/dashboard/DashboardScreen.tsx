// Dashboard Screen - Enhanced with Real-time WebSocket Data
import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotiView } from '../../utils/MotiView'; // Keep for now if used elsewhere or remove? Actually replace with AnimatedCard
import { Text, LoadingSpinner, AnimatedCard } from '../../components/common';
import { PriceCard, PortfolioSummary, QuickActions, defaultQuickActions } from '../../components/dashboard';
import { TradingViewChart } from '../../components/charts/TradingViewChart';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { useBitcoinPrice } from '../../hooks/useBitcoinPrice';
import { useWebSocketPrice } from '../../hooks/useWebSocketPrice';
import { useTransactions } from '../../hooks/useTransactions';
import { ContributionCard } from '../../components/dashboard/ContributionCard';
import { useAuthContext } from '../../context/AuthContext';
import { useThemeContext } from '../../context/ThemeContext';
import { formatRelativeTime } from '../../utils/formatters';

interface DashboardScreenProps {
    navigation: any;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
    const { profile } = useAuthContext();
    const { currency } = useThemeContext();

    // WebSocket for real-time price (primary)
    const {
        price: wsPrice,
        priceDirection,
        isConnected,
        isConnecting,
        reconnect
    } = useWebSocketPrice();

    // Fallback to polling API for additional data
    const {
        price: apiPrice,
        isLoading: isApiLoading,
        refetch: refetchPrice,
        isRefreshing,
        secondsUntilRefresh,
    } = useBitcoinPrice();

    // Use WebSocket price when available, fallback to API price
    const price = useMemo(() => {
        if (wsPrice) {
            return {
                ...wsPrice,
                // Keep API data for non-real-time fields if available
                idr_24h_change: wsPrice.idr_24h_change ?? apiPrice?.idr_24h_change ?? 0,
                usd_24h_change: wsPrice.usd_24h_change ?? apiPrice?.usd_24h_change ?? 0,
            };
        }
        return apiPrice;
    }, [wsPrice, apiPrice]);

    const currentPrice = currency === 'IDR' ? (price?.idr || 0) : (price?.usd || 0);

    // Pass currentPrice to hook so calculations are ready immediately
    const { jointSummary, isLoading: isPortfolioLoading, refetch: refetchPortfolio } = useTransactions(currentPrice);

    const onRefresh = useCallback(async () => {
        await Promise.all([refetchPrice(), refetchPortfolio()]);
        // Also try to reconnect WebSocket if disconnected
        if (!isConnected) {
            reconnect();
        }
    }, [refetchPrice, refetchPortfolio, isConnected, reconnect]);

    const onActionPress = (actionId: string) => {
        if (actionId === 'buy') {
            navigation.navigate('AddTransaction', { type: 'buy', price: price?.idr });
        } else if (actionId === 'sell') {
            navigation.navigate('AddTransaction', { type: 'sell', price: price?.idr });
        } else if (actionId === 'history') {
            navigation.navigate('Transactions');
        }
    };

    // Use JOINT summary for the main display
    const summary = jointSummary.total;

    const isLoading = !price && isApiLoading && isConnecting;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.accent[8]}
                        colors={[colors.accent[8]]}
                    />
                }
            >
                {/* User Greeting Header */}
                <AnimatedCard
                    delay={0}
                    style={styles.header}
                    scaleOnPress={false}
                    enableHaptic={false}
                >
                    <View>
                        <Text variant="bodySmall" color="secondary" style={styles.greeting}>
                            Total Joint Balance
                        </Text>
                        <Text variant="h2" color="primary">
                            Saving Together 🤝
                        </Text>
                    </View>
                    {/* Last Updated Time */}
                    {price?.last_updated_at && (
                        <View style={styles.lastUpdated}>
                            <Text variant="caption" color="muted">
                                Updated {formatRelativeTime(price.last_updated_at)}
                            </Text>
                        </View>
                    )}
                </AnimatedCard>

                {/* Price Card - Now with real-time updates */}
                <AnimatedCard delay={100} style={{ marginBottom: spacing.md }}>
                    <PriceCard
                        price={price}
                        isLoading={isLoading}
                        currency={currency}
                        onCurrencyToggle={() => { }}
                        priceDirection={priceDirection}
                        isConnected={isConnected}
                        secondsUntilRefresh={secondsUntilRefresh}
                    />
                </AnimatedCard>

                {/* Portfolio Summary (JOINT) */}
                <AnimatedCard delay={200} style={{ marginBottom: spacing.md }}>
                    <PortfolioSummary
                        summary={summary}
                        isLoading={isPortfolioLoading}
                        currency={currency}
                    />
                </AnimatedCard>

                {/* Contribution Split */}
                {!isPortfolioLoading && (
                    <AnimatedCard delay={300} style={{ marginBottom: spacing.md }}>
                        <ContributionCard
                            acil={jointSummary.acil}
                            kicil={jointSummary.kicil}
                            currency={currency}
                        />
                    </AnimatedCard>
                )}

                {/* Quick Actions */}
                <AnimatedCard delay={400} style={{ marginBottom: spacing.md }}>
                    <QuickActions
                        actions={defaultQuickActions.map(action => ({
                            ...action,
                            onPress: () => onActionPress(action.id),
                        }))}
                    />
                </AnimatedCard>

                {/* TradingView Chart - Memoized to prevent flicker */}
                <AnimatedCard delay={500} style={{ marginBottom: spacing.md }}>
                    <TradingViewChart interval="D" />
                </AnimatedCard>

            </ScrollView>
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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 100, // Space for tab bar
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.lg,
    },
    greeting: {
        marginBottom: 4,
    },
    lastUpdated: {
        backgroundColor: colors.background.secondary,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: 8,
    },
});

export default DashboardScreen;
