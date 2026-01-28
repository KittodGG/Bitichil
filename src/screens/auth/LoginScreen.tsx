// User Selection Login Screen
import React from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Text, Card } from '../../components/common';
import { MotiView } from '../../utils/MotiView';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { useAuthContext, USERS, UserType } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

interface UserAvatarProps {
    userId: UserType;
    onPress: () => void;
    index: number;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ userId, onPress, index }) => {
    if (!userId) return null;
    const user = USERS[userId];

    return (
        <MotiView
            from={{ opacity: 0, translateY: 30 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'spring', delay: index * 150 }}
        >
            <TouchableOpacity
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    onPress();
                }}
                activeOpacity={0.8}
                style={styles.avatarTouchable}
            >
                <LinearGradient
                    colors={[user.color + '30', user.color + '10']}
                    style={styles.avatarGradient}
                >
                    <View style={[styles.avatarCircle, { borderColor: user.color }]}>
                        <Text style={styles.avatarEmoji}>{user.emoji}</Text>
                    </View>
                    <Text variant="h3" color="primary" style={styles.userName}>
                        {user.displayName}
                    </Text>
                    <Text variant="caption" color="muted" style={styles.tapHint}>
                        Tap to login
                    </Text>
                </LinearGradient>
            </TouchableOpacity>
        </MotiView>
    );
};

export const LoginScreen: React.FC = () => {
    const { login } = useAuthContext();

    const handleUserSelect = async (userId: UserType) => {
        try {
            await login(userId);
        } catch (error) {
            console.error('Login failed:', error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={[colors.background.primary, colors.background.secondary]}
                style={styles.gradient}
            >
                {/* Header */}
                <MotiView
                    from={{ opacity: 0, translateY: -20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    style={styles.header}
                >
                    <Text style={styles.logo}>₿</Text>
                    <Text variant="h1" color="primary" style={styles.title}>
                        Bitichil
                    </Text>
                    <Text variant="body" color="secondary" style={styles.subtitle}>
                        Bitcoin Savings Tracker
                    </Text>
                </MotiView>

                {/* User Selection */}
                <View style={styles.usersContainer}>
                    <MotiView
                        from={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 300 }}
                    >
                        <Text variant="label" color="muted" style={styles.selectText}>
                            Select your profile
                        </Text>
                    </MotiView>

                    <View style={styles.avatarsRow}>
                        <UserAvatar
                            userId="acil"
                            onPress={() => handleUserSelect('acil')}
                            index={0}
                        />
                        <UserAvatar
                            userId="kicil"
                            onPress={() => handleUserSelect('kicil')}
                            index={1}
                        />
                    </View>
                </View>

                {/* Footer */}
                <MotiView
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 600 }}
                    style={styles.footer}
                >
                    <Text variant="caption" color="muted" align="center">
                        Track your Bitcoin savings together 🤝
                    </Text>
                </MotiView>
            </LinearGradient>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    gradient: {
        flex: 1,
        paddingHorizontal: spacing.lg,
    },
    header: {
        alignItems: 'center',
        marginTop: spacing['3xl'],
    },
    logo: {
        fontSize: 64,
        color: colors.accent[8],
        marginBottom: spacing.md,
    },
    title: {
        letterSpacing: 2,
        fontWeight: '700',
    },
    subtitle: {
        marginTop: spacing.xs,
    },
    usersContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectText: {
        marginBottom: spacing.xl,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    avatarsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.xl,
    },
    avatarTouchable: {
        borderRadius: radius.xl,
        overflow: 'hidden',
    },
    avatarGradient: {
        width: (width - spacing.lg * 3) / 2,
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        alignItems: 'center',
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border.subtle,
    },
    avatarCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.background.tertiary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        marginBottom: spacing.md,
    },
    avatarEmoji: {
        fontSize: 36,
    },
    userName: {
        marginBottom: spacing.xs,
    },
    tapHint: {
        opacity: 0.6,
    },
    footer: {
        marginBottom: spacing.xl,
    },
});

export default LoginScreen;
