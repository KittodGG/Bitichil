// Transaction Card Component - Premium Redesign
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatBTC, formatRelativeTime } from '../../utils/formatters';
import { Transaction } from '../../services/firebase/database';

export interface TransactionCardProps {
    transaction: Transaction;
    currentPrice?: number;
    onPress?: () => void;
    index?: number;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
    transaction,
    onPress,
    index = 0,
}) => {
    const isBuy = transaction.type === 'buy';

    // Animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 400,
                delay: index * 50,
                useNativeDriver: true,
            }),
            Animated.spring(translateY, {
                toValue: 0,
                damping: 18,
                delay: index * 50,
                useNativeDriver: true,
            }),
        ]).start();
    }, [index, fadeAnim, translateY]);

    // User Info
    // User Info
    const isAcil = transaction.userId === 'acil';
    const isBersama = transaction.userId === 'bersama';
    const userName = isBersama ? 'Bersama' : (isAcil ? 'Acil' : 'Kicil');
    const avatarEmoji = isBersama ? '👥' : (isAcil ? '👩' : '👨');

    // Format date nicely
    const formatDate = (date: Date | string) => {
        const d = typeof date === 'string' ? new Date(date) : date;
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    };

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY }],
                },
            ]}
        >
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.7}
                style={styles.card}
            >
                {/* Left: Type Icon */}
                <View style={[
                    styles.typeIcon,
                    { backgroundColor: isBuy ? 'rgba(82, 183, 136, 0.12)' : 'rgba(229, 72, 77, 0.12)' }
                ]}>
                    <Ionicons
                        name={isBuy ? "arrow-down" : "arrow-up"}
                        size={18}
                        color={isBuy ? colors.success : colors.error}
                    />
                </View>

                {/* Middle: Transaction Info */}
                <View style={styles.infoSection}>
                    <View style={styles.topRow}>
                        <Text variant="body" weight="semibold" color="primary">
                            {isBuy ? 'Buy' : 'Sell'} BTC
                        </Text>
                        <Text variant="body" weight="bold" style={{
                            color: isBuy ? colors.success : colors.error
                        }}>
                            {isBuy ? '+' : '-'}{formatBTC(transaction.amount)}
                        </Text>
                    </View>

                    <View style={styles.bottomRow}>
                        <View style={styles.metaInfo}>
                            {/* User Badge */}
                            <View style={styles.userBadge}>
                                <Text style={{ fontSize: 10 }}>{avatarEmoji}</Text>
                                <Text variant="caption" color="muted" style={{ fontSize: 10 }}>
                                    {userName}
                                </Text>
                            </View>

                            {/* Separator */}
                            <Text variant="caption" color="muted" style={{ opacity: 0.5 }}>•</Text>

                            {/* Time */}
                            <Text variant="caption" color="muted">
                                {formatRelativeTime(transaction.createdAt)}
                            </Text>
                        </View>

                        <Text variant="caption" color="muted">
                            {formatIDR(transaction.totalValue)}
                        </Text>
                    </View>
                </View>

                {/* Right: Chevron */}
                <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.text.muted}
                    style={{ opacity: 0.5 }}
                />
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.xs,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        paddingVertical: spacing.sm + 4,
        borderRadius: radius.lg,
        backgroundColor: colors.background.secondary,
        gap: spacing.md,
    },
    typeIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoSection: {
        flex: 1,
        gap: 4,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    metaInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    userBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        backgroundColor: colors.background.tertiary,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: radius.full,
    },
});

export default TransactionCard;
