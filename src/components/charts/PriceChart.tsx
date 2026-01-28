// Price Chart Component
import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { Text } from '../common/Text';
import { Skeleton } from '../common/LoadingSpinner';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatDate } from '../../utils/formatters';

// Local type definition (was from coingecko)
export interface PriceHistoryPoint {
    timestamp: number;
    price: number;
}
import { TIMEFRAMES } from '../../utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH; // Full width

export interface PriceChartProps {
    priceHistory: PriceHistoryPoint[];
    isLoading?: boolean;
    onTimeframeChange?: (days: number | 'max') => void;
}

export const PriceChart: React.FC<PriceChartProps> = ({
    priceHistory,
    isLoading = false,
    onTimeframeChange,
}) => {
    const [selectedTimeframe, setSelectedTimeframe] = useState(30);
    const [selectedPoint, setSelectedPoint] = useState<PriceHistoryPoint | null>(null);

    // Transform data for chart
    const chartData = useMemo(() => {
        if (!priceHistory.length) return [];
        // Sample data to improve performance (max 60 points)
        const step = Math.max(1, Math.floor(priceHistory.length / 60));
        const sampledData = priceHistory.filter((_, i) => i % step === 0);

        return sampledData.map((point) => ({
            value: point.price,
            dataPointText: '',
            label: '',
            hideDataPoint: true,
            timestamp: point.timestamp,
        }));
    }, [priceHistory]);

    // Calculate price change
    const priceChange = useMemo(() => {
        if (priceHistory.length < 2) return { value: 0, percent: 0 };
        const firstPrice = priceHistory[0].price;
        const lastPrice = priceHistory[priceHistory.length - 1].price;
        const change = lastPrice - firstPrice;
        const percent = (change / firstPrice) * 100;
        return { value: change, percent };
    }, [priceHistory]);

    const isPositive = priceChange.percent >= 0;
    const lineColor = isPositive ? '#00E396' : '#FF4560'; // Brighter green/red
    // Gradient colors
    const gradientStart = isPositive ? 'rgba(0, 227, 150, 0.4)' : 'rgba(255, 69, 96, 0.4)';
    const gradientEnd = isPositive ? 'rgba(0, 227, 150, 0.0)' : 'rgba(255, 69, 96, 0.0)';

    const handleTimeframePress = (days: number | 'max') => {
        setSelectedTimeframe(typeof days === 'number' ? days : 365);
        onTimeframeChange?.(days);
    };

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Skeleton width={120} height={32} style={{ marginBottom: spacing.sm, marginLeft: spacing.lg }} />
                <Skeleton width={80} height={20} style={{ marginBottom: spacing.xl, marginLeft: spacing.lg }} />
                <Skeleton width="100%" height={220} />
            </View>
        );
    }

    const currentPrice = selectedPoint ? selectedPoint.price : (priceHistory[priceHistory.length - 1]?.price || 0);
    const currentTimestamp = selectedPoint ? selectedPoint.timestamp : (priceHistory[priceHistory.length - 1]?.timestamp || Date.now());

    return (
        <View style={styles.container}>
            {/* Header Info */}
            <View style={styles.header}>
                <Text variant="h2" color="primary" style={styles.priceText}>
                    {formatIDR(currentPrice)}
                </Text>
                <View style={styles.changeRow}>
                    <Text variant="body" color={isPositive ? colors.accent[8] : colors.error} weight="bold">
                        {isPositive ? '+' : ''}{priceChange.percent.toFixed(2)}%
                    </Text>
                    <Text variant="caption" color="muted" style={styles.dateText}>
                        • {selectedPoint ? formatDate(currentTimestamp, 'short') : 'Past ' + selectedTimeframe + ' days'}
                    </Text>
                </View>
            </View>

            {/* Chart */}
            <View style={styles.chartWrapper}>
                {chartData.length > 0 ? (
                    // @ts-ignore - Library types might be outdated but prop exists
                    <LineChart
                        data={chartData}
                        width={CHART_WIDTH}
                        height={220}
                        color={lineColor}
                        thickness={2}
                        hideDataPoints
                        curved
                        areaChart
                        startFillColor={lineColor}
                        endFillColor={lineColor}
                        startOpacity={0.2}
                        endOpacity={0.0}
                        initialSpacing={0}
                        endSpacing={0}
                        spacing={(CHART_WIDTH) / (chartData.length - 1)}
                        yAxisColor="transparent"
                        xAxisColor="transparent"
                        hideYAxisText
                        hideAxesAndRules
                        adjustToWidth={false}
                        isAnimated
                        animationDuration={600}
                        // Interaction
                        getPointerProps={(props: any) => {
                            const { pointerIndex } = props;
                            if (pointerIndex !== undefined && pointerIndex >= 0 && pointerIndex < chartData.length) {
                                const item = chartData[pointerIndex];
                                // @ts-ignore - timestamp added to chartData above
                                if (item && item.timestamp) {
                                    // @ts-ignore
                                    setSelectedPoint({ price: item.value, timestamp: item.timestamp });
                                }
                            }
                        }}
                        pointerConfig={{
                            pointerStripHeight: 220,
                            pointerStripColor: lineColor,
                            pointerStripWidth: 2,
                            pointerColor: lineColor,
                            radius: 6,
                            pointerLabelWidth: 120,
                            pointerLabelHeight: 50,
                            activatePointersOnLongPress: false, // Instant touch
                            autoAdjustPointerLabelPosition: true,
                            pointerLabelComponent: (items: any) => {
                                const item = items[0];
                                return (
                                    <View style={{
                                        backgroundColor: colors.background.tertiary,
                                        padding: 8,
                                        borderRadius: 8,
                                        borderWidth: 1,
                                        borderColor: colors.border.subtle,
                                        shadowColor: "#000",
                                        shadowOffset: { width: 0, height: 2 },
                                        shadowOpacity: 0.25,
                                        shadowRadius: 3.84,
                                        elevation: 5,
                                    }}>
                                        <Text variant="body" weight="bold">
                                            {formatIDR(item.value)}
                                        </Text>
                                    </View>
                                );
                            },
                        }}
                    />
                ) : (
                    <View style={styles.noDataContainer}>
                        <Text variant="body" color="muted">Chart Data Unavailable</Text>
                    </View>
                )}
            </View>

            {/* Timeframe Selector */}
            <View style={styles.timeframeContainer}>
                {TIMEFRAMES.map((tf) => {
                    const isSelected = selectedTimeframe === (typeof tf.days === 'number' ? tf.days : 365);
                    return (
                        <TouchableOpacity
                            key={tf.label}
                            onPress={() => handleTimeframePress(tf.days)}
                            style={[
                                styles.timeframeButton,
                                isSelected && styles.timeframeButtonSelected,
                            ]}
                        >
                            <Text
                                variant="caption"
                                color={isSelected ? colors.text.inverse : 'muted'}
                                weight={isSelected ? 'bold' : 'regular'}
                            >
                                {tf.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.lg,
        paddingTop: spacing.md,
    },
    header: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    priceText: {
        fontSize: 32,
        fontWeight: '800',
        marginBottom: spacing.xs,
    },
    changeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateText: {
        marginLeft: spacing.sm,
    },
    chartWrapper: {
        marginBottom: spacing.md,
    },
    noDataContainer: {
        height: 220,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        marginHorizontal: spacing.lg,
        borderRadius: radius.lg,
    },
    timeframeContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
    },
    timeframeButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radius.full,
        backgroundColor: colors.background.secondary,
    },
    timeframeButtonSelected: {
        backgroundColor: colors.text.primary, // Black/White contrast
    },
});

export default PriceChart;
