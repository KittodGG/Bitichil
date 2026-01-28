// Settings Screen
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotiView } from '../../utils/MotiView';
import * as Haptics from 'expo-haptics';
import { Text, Card, Button } from '../../components/common';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { useAuthContext } from '../../context/AuthContext';
import { useThemeContext } from '../../context/ThemeContext';
import { APP_VERSION } from '../../utils/constants';

interface SettingsScreenProps {
    navigation: any;
}

// Settings Section Header
const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
    <Text variant="label" color="muted" style={styles.sectionHeader}>
        {title}
    </Text>
);

// Settings Row Component
const SettingsRow: React.FC<{
    icon: string;
    label: string;
    value?: string;
    hasArrow?: boolean;
    onPress?: () => void;
    rightContent?: React.ReactNode;
    danger?: boolean;
}> = ({ icon, label, value, hasArrow = true, onPress, rightContent, danger }) => (
    <TouchableOpacity
        style={styles.settingsRow}
        onPress={onPress}
        disabled={!onPress && !rightContent}
        activeOpacity={0.7}
    >
        <View style={styles.rowLeft}>
            <View style={[styles.iconContainer, danger && styles.iconContainerDanger]}>
                <Text variant="body">{icon}</Text>
            </View>
            <Text variant="body" color={danger ? colors.error : 'primary'}>
                {label}
            </Text>
        </View>
        <View style={styles.rowRight}>
            {value && (
                <Text variant="bodySmall" color="secondary" style={styles.rowValue}>
                    {value}
                </Text>
            )}
            {rightContent}
            {hasArrow && !rightContent && (
                <Text variant="body" color="muted">›</Text>
            )}
        </View>
    </TouchableOpacity>
);

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
    const { profile, logout } = useAuthContext();
    const { currency, toggleCurrency } = useThemeContext();
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [hapticEnabled, setHapticEnabled] = useState(true);

    const handleCurrencyToggle = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        toggleCurrency();
    };

    const handleNotificationToggle = (value: boolean) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setNotificationsEnabled(value);
    };

    const handleHapticToggle = (value: boolean) => {
        if (value) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        setHapticEnabled(value);
    };

    const handleLogout = () => {
        Alert.alert(
            'Switch Profile',
            'Are you sure you want to switch profile?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Switch',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logout();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to switch profile.');
                        }
                    },
                },
            ]
        );
    };

    const handleExportData = () => {
        Alert.alert('Coming Soon', 'Export feature will be available in a future update.');
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            'Clear Data',
            'Are you sure you want to clear all data for this profile?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear Data',
                    style: 'destructive',
                    onPress: () => {
                        // Implementation for clearing data
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <MotiView
                    from={{ opacity: 0, translateY: -20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    style={styles.header}
                >
                    <Text variant="h2" color="primary">
                        Settings
                    </Text>
                </MotiView>

                {/* Profile Card */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ delay: 100 }}
                >
                    <Card variant="gradient" padding="lg" style={styles.profileCard}>
                        <View style={styles.profileHeader}>
                            <View style={[styles.avatarContainer, { backgroundColor: profile?.color }]}>
                                <Text variant="h2">
                                    {profile?.emoji}
                                </Text>
                            </View>
                            <View style={styles.profileInfo}>
                                <Text variant="h4" color="primary">
                                    {profile?.displayName}
                                </Text>
                                <Text variant="bodySmall" color="secondary">
                                    Bitcoin Saver
                                </Text>
                            </View>
                        </View>
                    </Card>
                </MotiView>

                {/* Preferences Section */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ delay: 200 }}
                >
                    <SectionHeader title="PREFERENCES" />
                    <Card variant="default" padding="sm" style={styles.settingsCard}>
                        <SettingsRow
                            icon="💵"
                            label="Display Currency"
                            value={currency}
                            hasArrow={false}
                            rightContent={
                                <TouchableOpacity
                                    style={styles.currencyToggle}
                                    onPress={handleCurrencyToggle}
                                >
                                    <View style={[
                                        styles.currencyOption,
                                        currency === 'IDR' && styles.currencyOptionActive,
                                    ]}>
                                        <Text
                                            variant="caption"
                                            color={currency === 'IDR' ? colors.accent[8] : 'muted'}
                                        >
                                            IDR
                                        </Text>
                                    </View>
                                    <View style={[
                                        styles.currencyOption,
                                        currency === 'USD' && styles.currencyOptionActive,
                                    ]}>
                                        <Text
                                            variant="caption"
                                            color={currency === 'USD' ? colors.accent[8] : 'muted'}
                                        >
                                            USD
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            }
                        />
                        <SettingsRow
                            icon="🔔"
                            label="Notifications"
                            hasArrow={false}
                            rightContent={
                                <Switch
                                    value={notificationsEnabled}
                                    onValueChange={handleNotificationToggle}
                                    trackColor={{ false: colors.background.tertiary, true: colors.accent[6] }}
                                    thumbColor={notificationsEnabled ? colors.accent[8] : colors.text.muted}
                                />
                            }
                        />
                        <SettingsRow
                            icon="📳"
                            label="Haptic Feedback"
                            hasArrow={false}
                            rightContent={
                                <Switch
                                    value={hapticEnabled}
                                    onValueChange={handleHapticToggle}
                                    trackColor={{ false: colors.background.tertiary, true: colors.accent[6] }}
                                    thumbColor={hapticEnabled ? colors.accent[8] : colors.text.muted}
                                />
                            }
                        />
                    </Card>
                </MotiView>

                {/* Data Section */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ delay: 300 }}
                >
                    <SectionHeader title="DATA" />
                    <Card variant="default" padding="sm" style={styles.settingsCard}>
                        <SettingsRow
                            icon="📊"
                            label="Export Portfolio Data"
                            onPress={handleExportData}
                        />
                        <SettingsRow
                            icon="🔄"
                            label="Sync Data"
                            value="Auto"
                            onPress={() => { }}
                        />
                    </Card>
                </MotiView>

                {/* About Section */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ delay: 400 }}
                >
                    <SectionHeader title="ABOUT" />
                    <Card variant="default" padding="sm" style={styles.settingsCard}>
                        <SettingsRow
                            icon="ℹ️"
                            label="App Version"
                            value={APP_VERSION}
                            hasArrow={false}
                        />
                        <SettingsRow
                            icon="📜"
                            label="Terms of Service"
                            onPress={() => { }}
                        />
                        <SettingsRow
                            icon="🔒"
                            label="Privacy Policy"
                            onPress={() => { }}
                        />
                        <SettingsRow
                            icon="💬"
                            label="Contact Support"
                            onPress={() => { }}
                        />
                    </Card>
                </MotiView>

                {/* Account Section */}
                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ delay: 500 }}
                >
                    <SectionHeader title="ACCOUNT" />
                    <Card variant="default" padding="sm" style={styles.settingsCard}>
                        <SettingsRow
                            icon="🚪"
                            label="Switch Profile"
                            onPress={handleLogout}
                            danger
                        />
                        <SettingsRow
                            icon="🗑️"
                            label="Clear Data"
                            onPress={handleDeleteAccount}
                            danger
                        />
                    </Card>
                </MotiView>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text variant="caption" color="muted" align="center">
                        Made with ❤️ for Bitcoin hodlers
                    </Text>
                    <Text variant="caption" color="muted" align="center">
                        Bitichil v{APP_VERSION}
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing['3xl'],
    },
    header: {
        marginBottom: spacing.lg,
    },
    profileCard: {
        marginBottom: spacing.lg,
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.accent[1],
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    profileInfo: {
        flex: 1,
    },
    sectionHeader: {
        marginBottom: spacing.sm,
        marginTop: spacing.md,
        marginLeft: spacing.xs,
    },
    settingsCard: {
        marginBottom: spacing.sm,
    },
    settingsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border.subtle,
    },
    rowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowValue: {
        marginRight: spacing.sm,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: radius.md,
        backgroundColor: colors.background.tertiary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    iconContainerDanger: {
        backgroundColor: 'rgba(229, 72, 77, 0.15)',
    },
    currencyToggle: {
        flexDirection: 'row',
        backgroundColor: colors.background.tertiary,
        borderRadius: radius.md,
        padding: 2,
    },
    currencyOption: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.sm,
    },
    currencyOptionActive: {
        backgroundColor: colors.accent[1],
    },
    footer: {
        marginTop: spacing.xl,
        gap: spacing.xs,
    },
});

export default SettingsScreen;
