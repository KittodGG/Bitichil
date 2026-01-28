import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Platform, Animated } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const TAB_WIDTH = width / 3; // Assuming 3 tabs usually

export const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
    // Animation for the active indicator
    const indicatorAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(indicatorAnim, {
            toValue: state.index,
            useNativeDriver: true,
            damping: 15,
            stiffness: 100,
        }).start();
    }, [state.index]);

    return (
        <View style={styles.container}>
            <View style={styles.contentContainer}>
                {/* Background Glass/Gradient */}
                <BlurView intensity={Platform.OS === 'ios' ? 80 : 0} style={StyleSheet.absoluteFill} tint="dark" />
                <LinearGradient
                    colors={['rgba(30, 30, 30, 0.9)', 'rgba(10, 10, 10, 0.95)']}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                />

                {/* Animated Indicator */}
                <Animated.View
                    style={[
                        styles.indicator,
                        {
                            transform: [
                                {
                                    translateX: indicatorAnim.interpolate({
                                        inputRange: state.routes.map((_, i) => i),
                                        outputRange: state.routes.map((_, i) => (width - 40) / state.routes.length * i), // 40 is horizontal margin
                                    }),
                                },
                            ],
                            width: (width - 40) / state.routes.length,
                        },
                    ]}
                >
                    <LinearGradient
                        colors={[colors.accent[6], colors.accent[8]]}
                        style={styles.indicatorGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    />
                </Animated.View>

                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const label =
                        options.tabBarLabel !== undefined
                            ? options.tabBarLabel
                            : options.title !== undefined
                                ? options.title
                                : route.name;

                    const isFocused = state.index === index;
                    const scaleAnim = useRef(new Animated.Value(1)).current;

                    useEffect(() => {
                        Animated.spring(scaleAnim, {
                            toValue: isFocused ? 1 : 0.9,
                            useNativeDriver: true,
                        }).start();
                    }, [isFocused]);

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            navigation.navigate(route.name);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    // Icon mapping based on route name (adjust as needed)
                    let iconName: keyof typeof Ionicons.glyphMap = 'help-circle';
                    if (route.name === 'Portfolio') iconName = 'wallet';
                    if (route.name === 'Transactions') iconName = 'list';
                    if (route.name === 'Settings') iconName = 'settings';

                    return (
                        <TouchableOpacity
                            key={index}
                            accessibilityRole="button"
                            accessibilityState={isFocused ? { selected: true } : {}}
                            accessibilityLabel={options.tabBarAccessibilityLabel}
                            testID={options.tabBarTestID}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            style={styles.tabButton}
                        >
                            <Animated.View style={{ transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
                                <Ionicons
                                    name={isFocused ? iconName : `${iconName}-outline` as any}
                                    size={24}
                                    color={isFocused ? colors.text.inverse : colors.text.secondary}
                                />
                                {isFocused && (
                                    <Animated.Text style={[styles.label, { opacity: scaleAnim }]}>
                                        {label as string}
                                    </Animated.Text>
                                )}
                            </Animated.View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 20 : 16,
        left: 20,
        right: 20,
        height: 70,
        borderRadius: 35,
        overflow: 'hidden',
        // Shadow for premium feel
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    contentContainer: {
        flexDirection: 'row',
        height: '100%',
        alignItems: 'center',
        paddingHorizontal: 0,
        borderRadius: 35,
        // Overflow hidden to clip the gradient
        overflow: 'hidden',
    },
    tabButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        zIndex: 1, // Above background
    },
    label: {
        color: colors.text.inverse,
        fontSize: 10,
        fontWeight: '600',
        marginTop: 4,
    },
    indicator: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        borderRadius: 35,
        padding: 5,
    },
    indicatorGradient: {
        flex: 1,
        borderRadius: 30, // Slightly smaller than container
        opacity: 0.2, // Subtle highlight
    },
});
