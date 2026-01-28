// MotiView Replacement - Simple View Wrapper
// This replaces Moti to avoid Worklets version mismatch with Expo Go
// For now, we use simple View without animations to ensure compatibility
import React from 'react';
import { View, ViewProps, ViewStyle } from 'react-native';

interface AnimatedViewProps extends ViewProps {
    from?: Record<string, any>;
    animate?: Record<string, any>;
    transition?: Record<string, any>;
    style?: ViewStyle | ViewStyle[] | any;
    children?: React.ReactNode;
}

// Simple View wrapper that ignores animation props
// This ensures compatibility with Expo Go while we figure out animations
export const MotiView: React.FC<AnimatedViewProps> = ({
    from,
    animate,
    transition,
    style,
    children,
    ...props
}) => {
    // Apply final animated values directly for static rendering
    const staticStyle: any = {};

    if (animate) {
        if (animate.opacity !== undefined) staticStyle.opacity = animate.opacity;
        if (animate.scale !== undefined) staticStyle.transform = [{ scale: animate.scale }];
        if (animate.translateY !== undefined) {
            staticStyle.transform = [...(staticStyle.transform || []), { translateY: animate.translateY }];
        }
        if (animate.translateX !== undefined) {
            staticStyle.transform = [...(staticStyle.transform || []), { translateX: animate.translateX }];
        }
    }

    return (
        <View style={[style, staticStyle]} {...props}>
            {children}
        </View>
    );
};

// AnimatePresence stub
export const AnimatePresence: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return <>{children}</>;
};

export default MotiView;
