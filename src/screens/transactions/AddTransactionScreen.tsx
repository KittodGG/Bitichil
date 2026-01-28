// Add Transaction Screen
import React, { useState, useMemo } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Text, Button, Input, Card } from '../../components/common';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatBTC } from '../../utils/formatters';
import { useBitcoinPrice } from '../../hooks/useBitcoinPrice';
import { useTransactions } from '../../hooks/useTransactions';
import { useAuthContext } from '../../context/AuthContext';

interface AddTransactionScreenProps {
    navigation: any;
    route: any;
}

export const AddTransactionScreen: React.FC<AddTransactionScreenProps> = ({
    navigation,
    route,
}) => {
    const initialType = route.params?.type || 'buy';
    const { profile } = useAuthContext();
    const { price } = useBitcoinPrice();
    // Get jointSummary to validate sell amounts against holdings
    const currentPrice = price?.idr || 0;
    const { addTransaction, jointSummary } = useTransactions(currentPrice);

    const [type, setType] = useState<'buy' | 'sell'>(initialType);
    const [selectedUser, setSelectedUser] = useState<'acil' | 'kicil' | 'bersama'>(
        route.params?.preselectedUser || profile?.id || 'acil'
    );
    const [btcAmount, setBtcAmount] = useState('');
    const [pricePerBtc, setPricePerBtc] = useState(price?.idr.toString() || '');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Animations
    const fadeAnim = React.useRef(new Animated.Value(0)).current;
    const slideAnim = React.useRef(new Animated.Value(20)).current;

    React.useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            })
        ]).start();
    }, []);

    // Calculate total value
    const totalValue = useMemo(() => {
        const amount = parseFloat(btcAmount) || 0;
        const priceValue = parseFloat(pricePerBtc) || 0;
        return amount * priceValue;
    }, [btcAmount, pricePerBtc]);

    // Get user's available BTC holdings for sell validation
    const userHoldings = useMemo(() => {
        if (selectedUser === 'bersama') {
            return jointSummary.total.totalBTC;
        }
        return jointSummary[selectedUser]?.totalBTC || 0;
    }, [selectedUser, jointSummary]);

    // Set current price
    const useCurrentPrice = () => {
        if (price?.idr) {
            setPricePerBtc(price.idr.toString());
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };

    // Max sell - use all available holdings
    const useMaxSell = () => {
        if (type === 'sell' && userHoldings > 0) {
            setBtcAmount(userHoldings.toFixed(8));
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };

    const handleSubmit = async () => {
        setError(null);

        const amount = parseFloat(btcAmount);
        const priceValue = parseFloat(pricePerBtc);

        if (!amount || amount <= 0) {
            setError('Please enter a valid BTC amount');
            return;
        }

        if (!priceValue || priceValue <= 0) {
            setError('Please enter a valid price');
            return;
        }

        // Validate sell amount against holdings
        if (type === 'sell' && amount > userHoldings) {
            setError(`Insufficient balance! You only have ${formatBTC(userHoldings)} BTC available to sell.`);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        try {
            setIsSubmitting(true);

            await addTransaction({
                type,
                amount,
                pricePerBTC: priceValue,
                totalValue,
                notes: notes.trim() || undefined,
            }, selectedUser); // Use selected user from picker

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.goBack();
        } catch (err: any) {
            setError(err.message || 'Failed to add transaction');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const animatedStyle = {
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Text variant="h4" color="primary">←</Text>
                        </TouchableOpacity>
                        <Text variant="h3" color="primary">
                            Add Transaction
                        </Text>
                        <View style={{ width: 24 }} />
                    </View>

                    {/* Type Selector */}
                    <Animated.View style={[styles.typeSelector, animatedStyle]}>
                        <TouchableOpacity
                            style={[
                                styles.typeButton,
                                type === 'buy' && styles.typeButtonActiveBuy,
                            ]}
                            onPress={() => {
                                setType('buy');
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            }}
                        >
                            <Text
                                variant="label"
                                color={type === 'buy' ? colors.accent[8] : 'secondary'}
                            >
                                Buy
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.typeButton,
                                type === 'sell' && styles.typeButtonActiveSell,
                            ]}
                            onPress={() => {
                                setType('sell');
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            }}
                        >
                            <Text
                                variant="label"
                                color={type === 'sell' ? colors.error : 'secondary'}
                            >
                                Sell
                            </Text>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* User Selector */}
                    <Animated.View style={[styles.userSelector, animatedStyle]}>
                        <Text variant="label" color="secondary" style={styles.userSelectorLabel}>
                            Transaction For
                        </Text>
                        <View style={styles.userOptions}>
                            <TouchableOpacity
                                style={[
                                    styles.userButton,
                                    selectedUser === 'acil' && styles.userButtonActive,
                                ]}
                                onPress={() => {
                                    setSelectedUser('acil');
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                }}
                            >
                                <Text style={styles.userEmoji}>👩</Text>
                                <Text
                                    variant="caption"
                                    color={selectedUser === 'acil' ? colors.accent[8] : 'secondary'}
                                >
                                    Acil
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.userButton,
                                    selectedUser === 'kicil' && styles.userButtonActive,
                                ]}
                                onPress={() => {
                                    setSelectedUser('kicil');
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                }}
                            >
                                <Text style={styles.userEmoji}>👨</Text>
                                <Text
                                    variant="caption"
                                    color={selectedUser === 'kicil' ? colors.accent[8] : 'secondary'}
                                >
                                    Kicil
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.userButton,
                                    selectedUser === 'bersama' && styles.userButtonActive,
                                ]}
                                onPress={() => {
                                    setSelectedUser('bersama');
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                }}
                            >
                                <Text style={styles.userEmoji}>🤝</Text>
                                <Text
                                    variant="caption"
                                    color={selectedUser === 'bersama' ? colors.accent[8] : 'secondary'}
                                >
                                    Bersama
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>

                    {/* Form */}
                    <Animated.View style={animatedStyle}>
                        {/* Available Balance for Sell */}
                        {type === 'sell' && (
                            <View style={styles.availableBalance}>
                                <Text variant="caption" color="muted">
                                    Available to sell:
                                </Text>
                                <Text variant="caption" color="accent" weight="bold">
                                    {formatBTC(userHoldings)}
                                </Text>
                            </View>
                        )}

                        <Input
                            label="BTC Amount"
                            placeholder="0.00000000"
                            value={btcAmount}
                            onChangeText={setBtcAmount}
                            keyboardType="decimal-pad"
                            rightIcon={
                                type === 'sell' ? (
                                    <TouchableOpacity onPress={useMaxSell} style={styles.maxButton}>
                                        <Text variant="caption" color="accent" weight="bold">MAX</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <Text variant="label" color="muted">BTC</Text>
                                )
                            }
                        />

                        <Input
                            label="Price per BTC (IDR)"
                            placeholder="Enter price"
                            value={pricePerBtc}
                            onChangeText={setPricePerBtc}
                            keyboardType="number-pad"
                            rightIcon={
                                <TouchableOpacity onPress={useCurrentPrice}>
                                    <Text variant="caption" color={colors.accent[8]}>
                                        Current
                                    </Text>
                                </TouchableOpacity>
                            }
                            onRightIconPress={useCurrentPrice}
                        />

                        <Input
                            label="Notes (optional)"
                            placeholder="Add a note..."
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                        />
                    </Animated.View>

                    {/* Summary Card */}
                    <Animated.View style={animatedStyle}>
                        <Card variant="gradient" padding="lg" style={styles.summaryCard}>
                            <Text variant="label" color="secondary">
                                Total Value
                            </Text>
                            <Text variant="h2" color="primary">
                                {formatIDR(totalValue)}
                            </Text>
                            <View style={styles.summaryRow}>
                                <Text variant="caption" color="muted">
                                    {formatBTC(parseFloat(btcAmount) || 0)} @ {formatIDR(parseFloat(pricePerBtc) || 0, true)}
                                </Text>
                            </View>
                        </Card>
                    </Animated.View>

                    {/* Error */}
                    {error && (
                        <View style={styles.errorContainer}>
                            <Text variant="bodySmall" color={colors.error}>
                                {error}
                            </Text>
                        </View>
                    )}

                    {/* Submit Button */}
                    <Button
                        variant="primary"
                        size="lg"
                        fullWidth
                        onPress={handleSubmit}
                        isLoading={isSubmitting}
                        disabled={!btcAmount || !pricePerBtc}
                        style={styles.submitButton}
                    >
                        {type === 'buy' ? 'Add Purchase' : 'Add Sale'}
                    </Button>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    typeSelector: {
        flexDirection: 'row',
        backgroundColor: colors.background.secondary,
        borderRadius: radius.lg,
        padding: spacing.xs,
        marginBottom: spacing.lg,
    },
    typeButton: {
        flex: 1,
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderRadius: radius.md,
    },
    typeButtonActiveBuy: {
        backgroundColor: colors.accent[1],
    },
    typeButtonActiveSell: {
        backgroundColor: 'rgba(229, 72, 77, 0.15)',
    },
    summaryCard: {
        marginBottom: spacing.lg,
    },
    summaryRow: {
        marginTop: spacing.sm,
    },
    errorContainer: {
        backgroundColor: 'rgba(229, 72, 77, 0.1)',
        padding: spacing.md,
        borderRadius: radius.md,
        marginBottom: spacing.md,
    },
    submitButton: {
        marginTop: spacing.md,
    },
    userSelector: {
        marginBottom: spacing.lg,
    },
    userSelectorLabel: {
        marginBottom: spacing.sm,
    },
    userOptions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    userButton: {
        flex: 1,
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderRadius: radius.md,
        backgroundColor: colors.background.secondary,
        gap: spacing.xs,
    },
    userButtonActive: {
        backgroundColor: colors.accent[1],
        borderWidth: 1,
        borderColor: colors.accent[5],
    },
    userEmoji: {
        fontSize: 20,
    },
    availableBalance: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.accent[1],
        borderRadius: radius.md,
        padding: spacing.sm,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.accent[3],
    },
    maxButton: {
        backgroundColor: colors.accent[2],
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: radius.sm,
    },
});

export default AddTransactionScreen;
