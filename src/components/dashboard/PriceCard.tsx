// Price Card Component - Enhanced with Animations & Real-time Data
import React, { useMemo, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Card } from '../common/Card';
import { Text } from '../common/Text';
import { Skeleton } from '../common/LoadingSpinner';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatUSD, formatPercentage, formatCompactNumber } from '../../utils/formatters';
import { BitcoinPrice } from '../../services/api/indodax';
import { WebSocketPrice } from '../../hooks/useWebSocketPrice';
import * as Haptics from 'expo-haptics';

export interface PriceCardProps {
    price: BitcoinPrice | WebSocketPrice | null;
    isLoading?: boolean;
    currency?: 'IDR' | 'USD';
    onCurrencyToggle?: () => void;
    priceDirection?: 'up' | 'down' | 'same';
    isConnected?: boolean;
    secondsUntilRefresh?: number;
}

export const PriceCard: React.FC<PriceCardProps> = ({
    price,
    isLoading = false,
    currency = 'IDR',
    onCurrencyToggle,
    priceDirection = 'same',
    isConnected = false,
    secondsUntilRefresh = 30,
}) => {
    const currentPrice = currency === 'IDR' ? price?.idr : price?.usd;
    const change24h = currency === 'IDR' ? price?.idr_24h_change : price?.usd_24h_change;
    const isPositive = (change24h ?? 0) >= 0;

    // Additional WebSocket data
    const hasExtendedData = price && 'high_24h' in price;
    const high24h = hasExtendedData ? (price as WebSocketPrice).high_24h : null;
    const low24h = hasExtendedData ? (price as WebSocketPrice).low_24h : null;
    const volume24h = hasExtendedData ? (price as WebSocketPrice).volume_24h : null;

    // Animated Values
    const flashOpacity = useRef(new Animated.Value(0)).current;
    const priceScale = useRef(new Animated.Value(1)).current;

    // Rotation value for Bitcoin logo
    const rotation = useRef(new Animated.Value(0)).current;

    // Connection status values
    const connectionOpacity = useRef(new Animated.Value(0.4)).current;
    const connectionScale = useRef(new Animated.Value(0.8)).current;

    // Stats row entrance
    const statsOpacity = useRef(new Animated.Value(0)).current;
    const statsTranslateY = useRef(new Animated.Value(10)).current;

    // Trigger flash on price direction change
    useEffect(() => {
        if (priceDirection !== 'same') {
            Animated.sequence([
                Animated.timing(flashOpacity, {
                    toValue: 0.15,
                    duration: 100,
                    useNativeDriver: true,
                }),
                Animated.timing(flashOpacity, {
                    toValue: 0,
                    duration: 500,
                    useNativeDriver: true,
                })
            ]).start();

            Animated.sequence([
                Animated.spring(priceScale, {
                    toValue: 1.02,
                    friction: 10,  // Adapted from damping 15
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.spring(priceScale, {
                    toValue: 1,
                    friction: 10,
                    tension: 40,
                    useNativeDriver: true,
                })
            ]).start();

            // Haptic feedback
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    }, [priceDirection, currentPrice]);

    // Spin animation for logo
    useEffect(() => {
        Animated.loop(
            Animated.timing(rotation, {
                toValue: 1,
                duration: 20000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, []);

    // Pulse animation for connection status
    useEffect(() => {
        if (isConnected) {
            Animated.loop(
                Animated.sequence([
                    Animated.parallel([
                        Animated.timing(connectionOpacity, {
                            toValue: 1,
                            duration: 1500,
                            useNativeDriver: true,
                        }),
                        Animated.timing(connectionScale, {
                            toValue: 1,
                            duration: 1500,
                            useNativeDriver: true,
                        })
                    ]),
                    Animated.parallel([
                        Animated.timing(connectionOpacity, {
                            toValue: 0.4,
                            duration: 1500,
                            useNativeDriver: true,
                        }),
                        Animated.timing(connectionScale, {
                            toValue: 0.8,
                            duration: 1500,
                            useNativeDriver: true,
                        })
                    ])
                ])
            ).start();
        } else {
            // Stop animation and reset
            connectionOpacity.setValue(0.4);
            connectionScale.setValue(0.8);
        }
    }, [isConnected]);

    // Stats row entrance animation
    useEffect(() => {
        if (hasExtendedData) {
            Animated.stagger(200, [
                Animated.timing(statsOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.spring(statsTranslateY, {
                    toValue: 0,
                    useNativeDriver: true,
                })
            ]).start();
        }
    }, [hasExtendedData]);

    const flashStyle = {
        backgroundColor: priceDirection === 'up'
            ? colors.accent[8]
            : priceDirection === 'down'
                ? colors.error
                : 'transparent',
        opacity: flashOpacity,
    };

    const priceContainerStyle = {
        transform: [{ scale: priceScale }],
    };

    // Interpolate rotation 0 -> 1 to 0deg -> 360deg
    const spin = rotation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    const logoStyle = {
        transform: [{ rotate: spin }],
    };

    const connectionDotStyle = {
        opacity: connectionOpacity,
        transform: [{ scale: connectionScale }],
        // backgroundColor is tricky to animate with native driver if using interpolation on color string
        // but we can use simple conditional or a view wrapping it for color, or just static color 
        // since color interpolation often needs native driver false or special handling.
        // We'll keep color static based on state for simplicity or use interpolation if needed.
        // For Native Driver, color interpolation is supported in newer RN but let's stick to opacity/scale.
        backgroundColor: isConnected ? colors.accent[8] : colors.warning,
    };

    const statsStyle = {
        opacity: statsOpacity,
        transform: [{ translateY: statsTranslateY }],
    };

    // Price text color based on direction
    const priceColor = useMemo(() => {
        if (priceDirection === 'same') return colors.text.primary;
        return priceDirection === 'up' ? colors.accent[9] : '#FF6B6B';
    }, [priceDirection]);

    if (isLoading) {
        return (
            <Card variant="gradient" padding="lg" style={styles.card}>
                <View style={styles.header}>
                    <Skeleton width={100} height={16} />
                    <Skeleton width={60} height={24} borderRadius={12} />
                </View>
                <Skeleton width="80%" height={48} style={{ marginVertical: spacing.md }} />
                <Skeleton width={120} height={20} />
                <View style={styles.statsRow}>
                    <Skeleton width={80} height={40} />
                    <Skeleton width={80} height={40} />
                    <Skeleton width={80} height={40} />
                </View>
            </Card>
        );
    }

    return (
        <LinearGradient
            colors={[colors.accent[2], colors.background.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
        >
            {/* Flash overlay */}
            <Animated.View style={[styles.flashOverlay, flashStyle]} />

            <BlurView intensity={15} tint="dark" style={styles.blurContainer}>
                <View style={styles.content}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.bitcoinLabel}>
                            <Animated.View style={logoStyle}>
                                <Text variant="h3" color={colors.accent[11]}>₿</Text>
                            </Animated.View>
                            <View style={styles.labelContent}>
                                <Text variant="label" color="primary" style={styles.labelText}>
                                    Bitcoin
                                </Text>
                                <Text variant="caption" color="muted">BTC/USDT</Text>
                            </View>
                        </View>

                        {/* 24h Change Badge */}
                        <TouchableOpacity
                            onPress={onCurrencyToggle}
                            activeOpacity={0.8}
                        >
                            <View style={[
                                styles.changeContainer,
                                { backgroundColor: isPositive ? colors.accent[1] : 'rgba(229, 72, 77, 0.2)' },
                            ]}>
                                <Text variant="caption" color="muted" style={{ marginRight: 4 }}>
                                    24h
                                </Text>
                                <Text
                                    variant="label"
                                    color={isPositive ? colors.accent[8] : colors.error}
                                >
                                    {isPositive ? '↑' : '↓'} {formatPercentage(Math.abs(change24h ?? 0))}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Main Price Display */}
                    <Animated.View style={[styles.priceContainer, priceContainerStyle]}>
                        <Text
                            variant="h1"
                            style={[styles.price, { color: priceColor }]}
                        >
                            {currency === 'IDR'
                                ? formatIDR(currentPrice ?? 0)
                                : formatUSD(currentPrice ?? 0)}
                        </Text>
                    </Animated.View>

                    {/* Secondary Price */}
                    <Text variant="bodySmall" color="muted" style={styles.secondaryPrice}>
                        {currency === 'IDR'
                            ? `≈ ${formatUSD(price?.usd ?? 0)}`
                            : `≈ ${formatIDR(price?.idr ?? 0)}`}
                    </Text>

                    {/* 24h Stats Row */}
                    {hasExtendedData && (
                        <Animated.View style={[styles.statsRow, statsStyle]}>
                            <View style={styles.statItem}>
                                <Text variant="caption" color="muted">24h High</Text>
                                <Text variant="label" color={colors.accent[8]}>
                                    ${formatCompactNumber(high24h ?? 0)}
                                </Text>
                            </View>
                            <View style={[styles.statItem, styles.statItemCenter]}>
                                <Text variant="caption" color="muted">24h Low</Text>
                                <Text variant="label" color={colors.error}>
                                    ${formatCompactNumber(low24h ?? 0)}
                                </Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text variant="caption" color="muted">Volume</Text>
                                <Text variant="label" color="secondary">
                                    {formatCompactNumber(volume24h ?? 0)} BTC
                                </Text>
                            </View>
                        </Animated.View>
                    )}

                    {/* Connection Status & Countdown */}
                    <View style={styles.statusContainer}>
                        <View style={styles.statusLeft}>
                            <Animated.View
                                style={[
                                    styles.statusDot,
                                    connectionDotStyle
                                ]}
                            />
                            <Text variant="caption" color="muted">
                                {isConnected ? 'Live' : 'Connecting...'}
                            </Text>
                        </View>
                        {!isConnected && (
                            <View style={styles.countdownContainer}>
                                <Text variant="caption" color="muted">
                                    API refresh in {secondsUntilRefresh}s
                                </Text>
                            </View>
                        )}
                    </View>
                </View>
            </BlurView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    card: {
        overflow: 'hidden',
    },
    gradient: {
        borderRadius: radius.xl,
        overflow: 'hidden',
        marginBottom: spacing.md,
    },
    flashOverlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 10,
        pointerEvents: 'none',
    },
    blurContainer: {
        padding: spacing.lg,
    },
    content: {
        // Content styles
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    bitcoinLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    labelContent: {
        marginLeft: spacing.xs,
    },
    labelText: {
        fontWeight: '600',
    },
    changeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.full,
    },
    priceContainer: {
        marginBottom: spacing.xs,
    },
    price: {
        letterSpacing: -2,
        fontWeight: '700',
    },
    secondaryPrice: {
        marginBottom: spacing.md,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: radius.lg,
        padding: spacing.md,
        marginTop: spacing.md,
    },
    statItem: {
        flex: 1,
        alignItems: 'flex-start',
    },
    statItemCenter: {
        alignItems: 'center',
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: colors.border.subtle,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: spacing.md,
        gap: spacing.xs,
    },
    statusLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    countdownContainer: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: radius.sm,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
});

export default PriceCard;
