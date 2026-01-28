// TradingView Chart Component - Memoized to prevent re-renders
import React, { useState, memo, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { Text } from '../common';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';

interface TradingViewChartProps {
    interval?: string;
    showFullscreen?: boolean;
}

// Memoized WebView to prevent re-renders
const MemoizedWebView = memo(({ chartHtml, onLoadEnd, onError }: {
    chartHtml: string;
    onLoadEnd: () => void;
    onError: () => void;
}) => (
    <WebView
        source={{ html: chartHtml }}
        style={styles.webview}
        scrollEnabled={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={['*']}
        mixedContentMode="always"
        onLoadEnd={onLoadEnd}
        onError={onError}
        cacheEnabled={true}
        cacheMode="LOAD_CACHE_ELSE_NETWORK"
    />
));

const TradingViewChartInner: React.FC<TradingViewChartProps> = ({
    interval = 'D',
    showFullscreen = true,
}) => {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    // Use BTCUSD from COINBASE
    const symbol = 'COINBASE:BTCUSD';

    // Memoized HTML to prevent re-creation
    const chartHtml = useMemo(() => `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #1a1a1a; }
        .tradingview-widget-container { width: 100%; height: 100vh; }
    </style>
</head>
<body>
    <div class="tradingview-widget-container">
        <div class="tradingview-widget-container__widget"></div>
        <script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js" async>
        {
            "symbol": "${symbol}",
            "width": "100%",
            "height": "100%",
            "locale": "en",
            "dateRange": "12M",
            "colorTheme": "dark",
            "isTransparent": true,
            "autosize": true,
            "largeChartUrl": ""
        }
        </script>
    </div>
</body>
</html>`, [symbol]);

    const handleLoadEnd = React.useCallback(() => setIsLoading(false), []);
    const handleError = React.useCallback(() => {
        setIsLoading(false);
        setHasError(true);
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text variant="label" color="secondary">
                    📈 BTC/USD Chart
                </Text>
                {showFullscreen && (
                    <TouchableOpacity
                        onPress={() => setIsFullscreen(true)}
                        style={styles.fullscreenBtn}
                    >
                        <Text variant="caption" color={colors.accent[8]}>
                            ⛶ Expand
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.chartContainer}>
                {isLoading && (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator color={colors.accent[8]} size="small" />
                        <Text variant="caption" color="muted" style={{ marginTop: 8 }}>
                            Loading chart...
                        </Text>
                    </View>
                )}
                {hasError ? (
                    <View style={styles.errorContainer}>
                        <Text variant="caption" color="muted">Chart unavailable</Text>
                    </View>
                ) : (
                    <MemoizedWebView
                        chartHtml={chartHtml}
                        onLoadEnd={handleLoadEnd}
                        onError={handleError}
                    />
                )}
            </View>

            <Modal
                visible={isFullscreen}
                animationType="slide"
                presentationStyle="fullScreen"
                onRequestClose={() => setIsFullscreen(false)}
            >
                <View style={styles.fullscreenContainer}>
                    <View style={styles.fullscreenHeader}>
                        <Text variant="h4" color="primary">BTC/USD</Text>
                        <TouchableOpacity onPress={() => setIsFullscreen(false)} style={styles.closeBtn}>
                            <Text variant="h4" color={colors.accent[8]}>✕</Text>
                        </TouchableOpacity>
                    </View>
                    <WebView
                        source={{ html: chartHtml }}
                        style={styles.fullscreenChart}
                        scrollEnabled={false}
                        javaScriptEnabled={true}
                        domStorageEnabled={true}
                        originWhitelist={['*']}
                        mixedContentMode="always"
                    />
                </View>
            </Modal>
        </View>
    );
};

// MEMOIZED EXPORT - This is the key fix!
export const TradingViewChart = memo(TradingViewChartInner);

const styles = StyleSheet.create({
    container: {
        marginHorizontal: spacing.md,
        marginBottom: spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    fullscreenBtn: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        backgroundColor: colors.accent[1],
        borderRadius: radius.sm,
    },
    chartContainer: {
        height: 220,
        borderRadius: radius.lg,
        overflow: 'hidden',
        backgroundColor: '#1a1a1a',
    },
    webview: {
        flex: 1,
        backgroundColor: '#1a1a1a',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
    },
    fullscreenContainer: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    fullscreenHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.lg,
        paddingTop: spacing['2xl'],
        backgroundColor: colors.background.secondary,
    },
    closeBtn: {
        padding: spacing.sm,
    },
    fullscreenChart: {
        flex: 1,
    },
});

export default TradingViewChart;
