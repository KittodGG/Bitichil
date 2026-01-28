// Animated Button Component (Native Animated Version)
import React, { useRef, useEffect } from 'react';
import {
    TouchableOpacity,
    TouchableOpacityProps,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    Animated,
    StyleProp,
    TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';

export interface ButtonProps extends TouchableOpacityProps {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
    hapticFeedback?: boolean;
    textStyle?: StyleProp<TextStyle>;
}

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

export const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    hapticFeedback = true,
    disabled,
    onPress,
    children,
    style,
    textStyle,
    ...props
}) => {
    const scale = useRef(new Animated.Value(1)).current;
    const opacity = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.timing(opacity, {
            toValue: disabled || isLoading ? 0.7 : 1,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [disabled, isLoading]);

    const handlePressIn = () => {
        if (!disabled && !isLoading) {
            Animated.spring(scale, {
                toValue: 0.96,
                damping: 15,
                useNativeDriver: true,
            }).start();
        }
    };

    const handlePressOut = () => {
        if (!disabled && !isLoading) {
            Animated.spring(scale, {
                toValue: 1,
                damping: 15,
                useNativeDriver: true,
            }).start();
        }
    };

    const handlePress = (event: any) => {
        if (hapticFeedback) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.(event);
    };

    const sizeStyles = {
        sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, fontSize: 14 },
        md: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, fontSize: 16 },
        lg: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl, fontSize: 18 },
    };

    const getTextColor = () => {
        if (disabled) return colors.text.muted;
        switch (variant) {
            case 'primary':
                return colors.text.inverse;
            case 'secondary':
                return colors.accent[8];
            case 'outline':
            case 'ghost':
                return colors.accent[8];
            default:
                return colors.text.primary;
        }
    };

    const renderContent = () => (
        <Animated.View
            style={[
                styles.content,
                { paddingVertical: sizeStyles[size].paddingVertical },
            ]}
        >
            {isLoading ? (
                <ActivityIndicator color={getTextColor()} size="small" />
            ) : (
                <>
                    {leftIcon && <Animated.View style={styles.iconLeft}>{leftIcon}</Animated.View>}
                    <Text
                        variant="label"
                        color={getTextColor()}
                        style={[{ fontSize: sizeStyles[size].fontSize }, textStyle]}
                    >
                        {children}
                    </Text>
                    {rightIcon && <Animated.View style={styles.iconRight}>{rightIcon}</Animated.View>}
                </>
            )}
        </Animated.View>
    );

    const buttonStyle = [
        styles.button,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
        {
            transform: [{ scale }],
            opacity,
        }
    ];

    if (variant === 'primary') {
        return (
            <AnimatedTouchableOpacity
                onPress={handlePress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={disabled || isLoading}
                activeOpacity={0.9}
                style={buttonStyle}
                {...props}
            >
                <LinearGradient
                    colors={disabled ? ['#343A40', '#343A40'] : [colors.accent[6], colors.accent[8]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.gradient,
                        { paddingHorizontal: sizeStyles[size].paddingHorizontal },
                    ]}
                >
                    {renderContent()}
                </LinearGradient>
            </AnimatedTouchableOpacity>
        );
    }

    return (
        <AnimatedTouchableOpacity
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled || isLoading}
            activeOpacity={0.7}
            style={[
                buttonStyle,
                { paddingHorizontal: sizeStyles[size].paddingHorizontal },
                variant === 'secondary' && styles.secondary,
                variant === 'outline' && styles.outline,
                variant === 'ghost' && styles.ghost,
            ]}
            {...props}
        >
            {renderContent()}
        </AnimatedTouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradient: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.md,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullWidth: {
        width: '100%',
    },
    disabled: {
        // Opacity handled by Animated
    },
    secondary: {
        backgroundColor: colors.accent[1],
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: colors.accent[8],
    },
    ghost: {
        backgroundColor: 'transparent',
    },
    iconLeft: {
        marginRight: spacing.sm,
    },
    iconRight: {
        marginLeft: spacing.sm,
    },
});

export default Button;
