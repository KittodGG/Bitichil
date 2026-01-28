// Animated Card Component (Native Animated Version)
import React, { useEffect, useRef } from 'react';
import { ViewStyle, StyleProp, Pressable, Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';

interface AnimatedCardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    delay?: number;
    index?: number;
    onPress?: () => void;
    enableHaptic?: boolean;
    scaleOnPress?: boolean;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
    children,
    style,
    delay = 0,
    index = 0,
    onPress,
    enableHaptic = true,
    scaleOnPress = true,
}) => {
    // Entrance Animation Values
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(20)).current;

    // Press Animation Value
    const scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const totalDelay = delay + (index * 100);

        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 500,
                delay: totalDelay,
                useNativeDriver: true,
                easing: Easing.out(Easing.ease),
            }),
            Animated.spring(translateY, {
                toValue: 0,
                damping: 15,
                stiffness: 100,
                delay: totalDelay,
                useNativeDriver: true,
            }),
        ]).start();
    }, [delay, index]);

    const handlePressIn = () => {
        if (scaleOnPress) {
            Animated.spring(scale, {
                toValue: 0.98,
                damping: 15,
                useNativeDriver: true,
            }).start();
        }
    };

    const handlePressOut = () => {
        if (scaleOnPress) {
            Animated.spring(scale, {
                toValue: 1,
                damping: 15,
                useNativeDriver: true,
            }).start();
        }
    };

    const handlePress = () => {
        if (enableHaptic) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.();
    };

    const animatedStyle = {
        opacity,
        transform: [
            { translateY },
            { scale }
        ],
    };

    if (onPress) {
        return (
            <Animated.View style={style}>
                <Pressable
                    onPress={handlePress}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                >
                    <Animated.View style={[animatedStyle, style]}>
                        {children}
                    </Animated.View>
                </Pressable>
            </Animated.View>
        );
    }

    return (
        <Animated.View style={[animatedStyle, style]}>
            {children}
        </Animated.View>
    );
};
