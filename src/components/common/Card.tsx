// Animated Card Component (Native Animated Version)
import React, { useRef, useEffect } from 'react';
import { ViewStyle, StyleSheet, Pressable, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { spacing, radius, shadows } from '../../theme/spacing';

export interface CardProps {
    children: React.ReactNode;
    variant?: 'default' | 'gradient' | 'glass' | 'outlined';
    padding?: keyof typeof spacing;
    borderRadius?: keyof typeof radius;
    onPress?: () => void;
    animated?: boolean;
    style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const Card: React.FC<CardProps> = ({
    children,
    variant = 'default',
    padding = 'md',
    borderRadius = 'lg',
    onPress,
    animated = true,
    style,
}) => {
    const baseStyle: ViewStyle = {
        padding: spacing[padding],
        borderRadius: radius[borderRadius],
    };

    const scale = useRef(new Animated.Value(1)).current;
    const opacity = useRef(new Animated.Value(animated ? 0 : 1)).current;

    useEffect(() => {
        if (animated) {
            Animated.timing(opacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [animated]);

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.95,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
        }).start();
    };

    const animatedStyle = {
        transform: [{ scale }],
        opacity,
    };

    // Glass variant with blur
    if (variant === 'glass') {
        const containerStyle = [styles.card, baseStyle, styles.glass, style];

        if (onPress) {
            return (
                <AnimatedPressable
                    onPress={onPress}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    style={[containerStyle, animatedStyle, { overflow: 'hidden' }]}
                >
                    <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
                    {children}
                </AnimatedPressable>
            );
        }

        return (
            <Animated.View
                style={[containerStyle, animatedStyle, { overflow: 'hidden' }]}
            >
                <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
                {children}
            </Animated.View>
        );
    }

    // Gradient variant
    if (variant === 'gradient') {
        const containerStyle = [styles.card, baseStyle, style];
        const Gradient = (
            <LinearGradient
                colors={colors.gradients.card}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={containerStyle}
            >
                {children}
            </LinearGradient>
        );

        if (onPress) {
            return (
                <AnimatedPressable
                    onPress={onPress}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    style={[animatedStyle, { padding: 0 }]}
                >
                    {Gradient}
                </AnimatedPressable>
            );
        }

        return <Animated.View style={animatedStyle}>{Gradient}</Animated.View>;
    }

    // Outlined & Default variants
    const variantStyle = variant === 'outlined' ? styles.outlined : styles.default;
    const containerStyle = [styles.card, baseStyle, variantStyle, style];

    if (onPress) {
        return (
            <AnimatedPressable
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={[containerStyle, animatedStyle]}
            >
                {children}
            </AnimatedPressable>
        );
    }

    return (
        <Animated.View style={[containerStyle, animatedStyle]}>
            {children}
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    card: {
        overflow: 'hidden',
        ...shadows.md,
    },
    default: {
        backgroundColor: colors.background.secondary,
    },
    glass: {
        backgroundColor: 'rgba(43, 48, 53, 0.7)',
        borderWidth: 1,
        borderColor: 'rgba(82, 183, 136, 0.1)',
    },
    outlined: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border.default,
    },
});

export default Card;
