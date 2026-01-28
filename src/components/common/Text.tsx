// Custom Text Component
import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

export interface TextProps extends RNTextProps {
    variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'bodySmall' | 'caption' | 'label';
    color?: keyof typeof colors.text | string;
    weight?: keyof typeof typography.fontFamily;
    align?: 'left' | 'center' | 'right';
}

export const Text: React.FC<TextProps> = ({
    variant = 'body',
    color = 'primary',
    weight,
    align = 'left',
    style,
    children,
    ...props
}) => {
    const variantStyles = {
        h1: { fontSize: typography.sizes['3xl'], fontFamily: typography.fontFamily.bold },
        h2: { fontSize: typography.sizes['2xl'], fontFamily: typography.fontFamily.bold },
        h3: { fontSize: typography.sizes.xl, fontFamily: typography.fontFamily.semibold },
        h4: { fontSize: typography.sizes.lg, fontFamily: typography.fontFamily.semibold },
        body: { fontSize: typography.sizes.md, fontFamily: typography.fontFamily.regular },
        bodySmall: { fontSize: typography.sizes.sm, fontFamily: typography.fontFamily.regular },
        caption: { fontSize: typography.sizes.xs, fontFamily: typography.fontFamily.regular },
        label: { fontSize: typography.sizes.sm, fontFamily: typography.fontFamily.medium },
    };

    const textColor = color in colors.text
        ? colors.text[color as keyof typeof colors.text]
        : color;

    const fontWeight = weight ? typography.fontFamily[weight] : variantStyles[variant].fontFamily;

    return (
        <RNText
            style={[
                variantStyles[variant],
                {
                    color: textColor,
                    fontFamily: fontWeight,
                    textAlign: align,
                },
                style,
            ]}
            {...props}
        >
            {children}
        </RNText>
    );
};

export default Text;
