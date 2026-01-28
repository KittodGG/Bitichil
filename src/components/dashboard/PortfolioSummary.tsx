// Portfolio Summary Component
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from '../../utils/MotiView';
import { Card } from '../common/Card';
import { Text } from '../common/Text';
import { Skeleton } from '../common/LoadingSpinner';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatBTC, formatPercentage } from '../../utils/formatters';
import { PortfolioSummary as PortfolioSummaryType } from '../../utils/calculations';

export interface PortfolioSummaryProps {
    summary: PortfolioSummaryType;
    isLoading?: boolean;
    currency?: 'IDR' | 'USD';
}

export const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({
    summary,
    isLoading = false,
    currency = 'IDR',
}) => {
    const isProfitable = summary.unrealizedPnL >= 0;
    const profitColor = isProfitable ? colors.accent[8] : colors.error;

    if (isLoading) {
        return (
            <Card variant="default" padding="lg">
                <Skeleton width={120} height={16} style={{ marginBottom: spacing.md }} />
                <Skeleton width="70%" height={32} style={{ marginBottom: spacing.sm }} />
                <Skeleton width={100} height={20} />
            </Card>
        );
    }

    return (
        <Card variant="default" padding="lg" style={styles.card}>
            {/* Header */}
            <Text variant="label" color="secondary" style={styles.sectionLabel}>
                Your Portfolio
            </Text>

            {/* Total Value */}
            <MotiView
                from={{ opacity: 0, translateX: -20 }}
                animate={{ opacity: 1, translateX: 0 }}
                transition={{ type: 'timing', duration: 300, delay: 100 }}
            >
                <Text variant="h2" color="primary" style={styles.value}>
                    {formatIDR(summary.currentValue)}
                </Text>
            </MotiView>

            {/* BTC Holdings */}
            <Text variant="bodySmall" color="muted" style={styles.btcHolding}>
                {formatBTC(summary.totalBTC)}
            </Text>

            {/* P&L Section */}
            <View style={styles.pnlContainer}>
                <MotiView
                    from={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', damping: 15, delay: 200 }}
                    style={[
                        styles.pnlBadge,
                        { backgroundColor: isProfitable ? colors.accent[1] : 'rgba(229, 72, 77, 0.15)' },
                    ]}
                >
                    <Text variant="label" color={profitColor}>
                        {isProfitable ? '↑' : '↓'} {formatIDR(Math.abs(summary.unrealizedPnL))}
                    </Text>
                    <Text variant="caption" color={profitColor} style={styles.pnlPercent}>
                        ({formatPercentage(summary.unrealizedPnLPercent)})
                    </Text>
                </MotiView>
            </View>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                    <Text variant="caption" color="muted">
                        Avg. Purchase
                    </Text>
                    <Text variant="label" color="primary">
                        {formatIDR(summary.averagePurchasePrice, true)}
                    </Text>
                </View>
                <View style={styles.statItem}>
                    <Text variant="caption" color="muted">
                        Total Invested
                    </Text>
                    <Text variant="label" color="primary">
                        {formatIDR(summary.totalInvested, true)}
                    </Text>
                </View>
            </View>
        </Card>
    );
};

const styles = StyleSheet.create({
    card: {
        marginBottom: spacing.md,
    },
    sectionLabel: {
        marginBottom: spacing.xs,
    },
    value: {
        letterSpacing: -0.5,
    },
    btcHolding: {
        marginTop: spacing.xs,
    },
    pnlContainer: {
        marginTop: spacing.md,
    },
    pnlBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
        gap: spacing.xs,
    },
    pnlPercent: {
        marginLeft: spacing.xs,
    },
    statsGrid: {
        flexDirection: 'row',
        marginTop: spacing.lg,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border.subtle,
    },
    statItem: {
        flex: 1,
    },
});

export default PortfolioSummary;
