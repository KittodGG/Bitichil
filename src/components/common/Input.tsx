// Input Component (Native Animated Version)
import React, { useState, useRef } from 'react';
import {
    TextInput,
    TextInputProps,
    View,
    StyleSheet,
    TouchableOpacity,
    Animated,
} from 'react-native';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    hint?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    onRightIconPress?: () => void;
}

const InputComponent: React.FC<InputProps> = ({
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    onRightIconPress,
    style,
    ...props
}) => {
    const focusProgress = useRef(new Animated.Value(0)).current;

    const handleFocus = (e: any) => {
        Animated.timing(focusProgress, {
            toValue: 1,
            duration: 200,
            useNativeDriver: false, // Border color interpolation doesn't support native driver
        }).start();
        props.onFocus?.(e);
    };

    const handleBlur = (e: any) => {
        Animated.timing(focusProgress, {
            toValue: 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
        props.onBlur?.(e);
    };

    const borderColor = focusProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.border.default, error ? colors.error : colors.accent[8]]
    });

    const scale = focusProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.01]
    });

    return (
        <View style={styles.container}>
            {label && (
                <Text variant="label" color="secondary" style={styles.label}>
                    {label}
                </Text>
            )}

            <Animated.View
                style={[
                    styles.inputContainer,
                    error ? styles.errorBorder : undefined,
                    {
                        borderColor: error ? colors.error : borderColor,
                        transform: [{ scale }],
                    }
                ]}
            >
                {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

                <TextInput
                    style={[
                        styles.input,
                        leftIcon ? styles.inputWithLeftIcon : undefined,
                        rightIcon ? styles.inputWithRightIcon : undefined,
                        style,
                    ]}
                    placeholderTextColor={colors.text.muted}
                    {...props}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                />

                {rightIcon && (
                    <TouchableOpacity
                        onPress={onRightIconPress}
                        style={styles.rightIcon}
                        disabled={!onRightIconPress}
                    >
                        {rightIcon}
                    </TouchableOpacity>
                )}
            </Animated.View>

            {(error || hint) && (
                <Text
                    variant="caption"
                    color={error ? colors.error : 'muted'}
                    style={styles.helperText}
                >
                    {error || hint}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.md,
    },
    label: {
        marginBottom: spacing.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.tertiary,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: colors.border.default,
    },
    input: {
        flex: 1,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.md,
        fontSize: typography.sizes.md,
        fontFamily: typography.fontFamily.regular,
        color: colors.text.primary,
    },
    inputWithLeftIcon: {
        paddingLeft: spacing.xs,
    },
    inputWithRightIcon: {
        paddingRight: spacing.xs,
    },
    leftIcon: {
        paddingLeft: spacing.md,
    },
    rightIcon: {
        paddingRight: spacing.md,
    },
    errorBorder: {
        borderColor: colors.error,
    },
    helperText: {
        marginTop: spacing.xs,
        marginLeft: spacing.xs,
    },
});

export const Input = InputComponent;
