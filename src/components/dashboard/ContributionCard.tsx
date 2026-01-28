// Contribution Split Card
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from '../../utils/MotiView';
import { Card } from '../common/Card';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { formatIDR, formatPercentage } from '../../utils/formatters';
import { UserSummary } from '../../services/firebase/database';

interface ContributionCardProps {
    acil: UserSummary;
    kicil: UserSummary;
    currency?: 'IDR' | 'USD';
}

export const ContributionCard: React.FC<ContributionCardProps> = ({
    acil,
    kicil,
    currency = 'IDR'
}) => {
    const totalValue = acil.currentValue + kicil.currentValue;
    const acilPercent = totalValue > 0 ? (acil.currentValue / totalValue) * 100 : 0;
    const kicilPercent = totalValue > 0 ? (kicil.currentValue / totalValue) * 100 : 0;

    return (
        <Card variant="default" padding="md" style={styles.card}>
            <Text variant="label" color="secondary" style={styles.title}>
                Contribution Split
            </Text>

            {/* Split Bar */}
            <View style={styles.splitBarContainer}>
                <View style={[styles.splitBar, { flex: acilPercent, backgroundColor: '#F472B6' }]} />
                <View style={[styles.splitBar, { flex: kicilPercent, backgroundColor: '#52B788' }]} />
            </View>

            {/* Legend / Stats */}
            <View style={styles.statsContainer}>
                {/* Acil (Female/Pink) */}
                <View style={styles.userStat}>
                    <View style={styles.headerRow}>
                        <View style={[styles.dot, { backgroundColor: '#F472B6' }]} />
                        <Text variant="bodySmall" weight="bold">Acil</Text>
                    </View>
                    <Text variant="h4" color="primary">{formatPercentage(acilPercent)}</Text>
                    <Text variant="caption" color="muted">{formatIDR(acil.currentValue)}</Text>
                </View>

                {/* Kicil (Male/Green) */}
                <View style={[styles.userStat, { alignItems: 'flex-end' }]}>
                    <View style={styles.headerRow}>
                        <Text variant="bodySmall" weight="bold">Kicil</Text>
                        <View style={[styles.dot, { backgroundColor: '#52B788' }]} />
                    </View>
                    <Text variant="h4" color="primary">{formatPercentage(kicilPercent)}</Text>
                    <Text variant="caption" color="muted">{formatIDR(kicil.currentValue)}</Text>
                </View>
            </View>
        </Card>
    );
};

const styles = StyleSheet.create({
    card: {
        marginBottom: spacing.md,
    },
    title: {
        marginBottom: spacing.md,
    },
    splitBarContainer: {
        flexDirection: 'row',
        height: 12,
        borderRadius: radius.full,
        overflow: 'hidden',
        marginBottom: spacing.md,
        backgroundColor: colors.background.tertiary,
    },
    splitBar: {
        height: '100%',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    userStat: {
        gap: 2,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: 2,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
});

export default ContributionCard;
