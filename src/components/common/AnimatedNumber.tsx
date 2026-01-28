// Animated Number Component - Smooth number transitions (Native Animated Version)
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextStyle, Animated, View } from 'react-native';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface AnimatedNumberProps {
    value: number;
    prefix?: string;
    suffix?: string;
    duration?: number;
    style?: TextStyle;
    formatFn?: (value: number) => string;
    showChange?: boolean;
    changeDirection?: 'up' | 'down' | 'same';
}

// Default formatter for large numbers
const defaultFormat = (value: number): string => {
    return value.toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });
};

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
    value,
    prefix = '',
    suffix = '',
    duration = 300,
    style,
    formatFn = defaultFormat,
    showChange = true,
    changeDirection = 'same',
}) => {
    // For number interpolation, we can use a value listener or just display the target value
    // with a "flash" effect. For simplicity and reliability in native Animated,
    // we'll animate the container (flash/scale) but update the number directly.
    // Truly animating the number string frame-by-frame in JS can be CPU intensive.

    const [displayValue, setDisplayValue] = useState(value);
    const fadeAnim = useRef(new Animated.Value(0)).current; // Flash bg opacity
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (value !== displayValue) {
            // Trigger animation
            if (showChange && changeDirection !== 'same') {
                Animated.parallel([
                    Animated.sequence([
                        Animated.timing(fadeAnim, {
                            toValue: 0.3,
                            duration: 100,
                            useNativeDriver: true,
                        }),
                        Animated.timing(fadeAnim, {
                            toValue: 0,
                            duration: 400,
                            useNativeDriver: true,
                        }),
                    ]),
                    Animated.sequence([
                        Animated.spring(scaleAnim, {
                            toValue: 1.02,
                            damping: 15,
                            useNativeDriver: true,
                        }),
                        Animated.spring(scaleAnim, {
                            toValue: 1,
                            damping: 15,
                            useNativeDriver: true,
                        }),
                    ])
                ]).start();
            }
            setDisplayValue(value);
        }
    }, [value, showChange, changeDirection]);

    const getFlashColor = () => {
        if (changeDirection === 'up') return colors.accent[8];
        if (changeDirection === 'down') return colors.error;
        return 'transparent';
    };

    const getTextColor = () => {
        if (showChange && changeDirection !== 'same') {
            if (changeDirection === 'up') return colors.accent[8];
            if (changeDirection === 'down') return colors.error;
        }
        return colors.text.primary;
    };

    return (
        <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
            <Animated.View
                style={[
                    styles.flash,
                    {
                        backgroundColor: getFlashColor(),
                        opacity: fadeAnim
                    }
                ]}
            />
            <Text
                style={[
                    styles.text,
                    style,
                    { color: getTextColor() }
                ]}
            >
                {prefix}{formatFn(value)}{suffix}
            </Text>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        overflow: 'hidden',
        alignSelf: 'flex-start', // Ensure it doesn't take full width unnecessarily
        borderRadius: 8,
    },
    flash: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 8,
    },
    text: {
        fontFamily: typography.fontFamily.bold,
        fontSize: typography.sizes['3xl'],
        color: colors.text.primary,
    },
});

export default AnimatedNumber;
