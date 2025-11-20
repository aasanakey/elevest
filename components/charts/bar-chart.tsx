import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { G, Line, Rect, Text as SvgText } from "react-native-svg";

export interface BarData {
    label: string;
    value: number;
    color?: string;
}

export interface BarChartData {
    label: string;
    values: number[];
    colors?: string[];
}

export type BarChartType = 'vertical' | 'horizontal' | 'grouped' | 'stacked';

interface BarChartProps {
    data: BarData[] | BarChartData[];
    type?: BarChartType;
    title?: string;
    colors?: string[];
    width?: number;
    height?: number;
    showGrid?: boolean;
    showValues?: boolean;
    showLabels?: boolean;
    barSpacing?: number;
    barWidth?: number;
    formatValue?: (value: number) => string;
    emptyStateText?: string;
    yAxisLabel?: string;
    xAxisLabel?: string;
}

// Default color palette
const DEFAULT_COLORS = [
    '#0a7ea4', // Primary blue
    '#10B981', // Green
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#84CC16', // Lime
];

const BarChart = ({
    data,
    type = 'vertical',
    title,
    colors = DEFAULT_COLORS,
    width = 350,
    height = 250,
    showGrid = true,
    showValues = true,
    showLabels = true,
    barSpacing = 12,
    barWidth,
    formatValue = (value) => value.toFixed(0),
    emptyStateText = "No data available",
    yAxisLabel,
    xAxisLabel,
}: BarChartProps) => {
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Process data based on type
    const processedData = useMemo(() => {
        if (!data || data.length === 0) return [];

        // Check if data is BarData[] or BarChartData[]
        const isMultiSeries = data.length > 0 && 'values' in data[0];
        
        if (isMultiSeries) {
            const multiData = data as BarChartData[];
            // For grouped/stacked charts
            return multiData.map((item, index) => ({
                label: item.label,
                values: item.values,
                colors: item.colors || colors.slice(0, item.values.length),
            }));
        } else {
            // For simple bar charts
            const simpleData = data as BarData[];
            return simpleData.map((item, index) => ({
                label: item.label,
                values: [item.value],
                colors: [item.color || colors[index % colors.length]],
            }));
        }
    }, [data, colors]);

    // Calculate max value for scaling
    const maxValue = useMemo(() => {
        if (processedData.length === 0) return 1;
        
        if (type === 'stacked') {
            // For stacked, sum values in each group
            return Math.max(
                ...processedData.map(item => 
                    item.values.reduce((sum, val) => sum + val, 0)
                )
            );
        } else {
            // For others, find max individual value
            return Math.max(
                ...processedData.flatMap(item => item.values)
            );
        }
    }, [processedData, type]);

    // Calculate rounded max for nice Y-axis
    const roundedMax = useMemo(() => {
        const magnitude = Math.pow(10, Math.floor(Math.log10(maxValue || 1)));
        return Math.ceil(maxValue / magnitude) * magnitude || 1;
    }, [maxValue]);

    // Calculate bar dimensions
    const calculatedBarWidth = useMemo(() => {
        if (barWidth) return barWidth;
        
        if (type === 'vertical') {
            const totalSpacing = barSpacing * (processedData.length - 1);
            return (chartWidth - totalSpacing) / processedData.length;
        } else {
            const totalSpacing = barSpacing * (processedData.length - 1);
            return (chartHeight - totalSpacing) / processedData.length;
        }
    }, [barWidth, barSpacing, processedData.length, chartWidth, chartHeight, type]);

    // Generate grid lines
    const gridLines = useMemo(() => {
        if (!showGrid) return [];
        const lines = 5;
        return Array.from({ length: lines }, (_, i) => {
            const value = (roundedMax / lines) * (lines - i);
            const y = padding.top + (value / roundedMax) * chartHeight;
            return { y, value };
        });
    }, [showGrid, roundedMax, chartHeight, padding.top]);

    if (processedData.length === 0) {
        return (
            <View style={styles.container}>
                {title && (
                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                    </View>
                )}
                <View style={[styles.emptyState, { height }]}>
                    <Text style={styles.emptyStateText}>{emptyStateText}</Text>
                </View>
            </View>
        );
    }

    const renderVerticalBars = () => {
        const bars : React.ReactNode[] = [];
        const seriesCount = processedData[0]?.values.length || 1;
        const groupBarWidth = type === 'grouped' 
            ? calculatedBarWidth / seriesCount 
            : calculatedBarWidth;

        processedData.forEach((item, groupIndex) => {
            const x = padding.left + groupIndex * (calculatedBarWidth + barSpacing);
            let currentY = padding.top + chartHeight;

            item.values.forEach((value, seriesIndex) => {
                const barHeight = (value / roundedMax) * chartHeight;
                const barX = type === 'grouped' 
                    ? x + seriesIndex * groupBarWidth 
                    : x;
                const barY = type === 'stacked' 
                    ? currentY - barHeight 
                    : padding.top + chartHeight - barHeight;

                bars.push(
                    <Rect
                        key={`bar-${groupIndex}-${seriesIndex}`}
                        x={barX}
                        y={barY}
                        width={groupBarWidth - 2}
                        height={barHeight}
                        fill={item.colors[seriesIndex]}
                        rx={4}
                    />
                );

                // Value label on top of bar
                if (showValues && value > 0) {
                    const labelY = type === 'stacked' 
                        ? barY - 5 
                        : barY - 5;
                    bars.push(
                        <SvgText
                            key={`value-${groupIndex}-${seriesIndex}`}
                            x={barX + groupBarWidth / 2}
                            y={labelY}
                            fontSize="10"
                            fontWeight="600"
                            fill="#11181C"
                            textAnchor="middle"
                        >
                            {formatValue(value)}
                        </SvgText>
                    );
                }

                if (type === 'stacked') {
                    currentY -= barHeight;
                }
            });

            // X-axis label
            if (showLabels) {
                bars.push(
                    <SvgText
                        key={`label-${groupIndex}`}
                        x={x + calculatedBarWidth / 2}
                        y={height - padding.bottom + 20}
                        fontSize="11"
                        fill="#687076"
                        textAnchor="middle"
                    >
                        {item.label}
                    </SvgText>
                );
            }
        });

        return bars;
    };

    const renderHorizontalBars = () => {
        const bars : React.ReactNode[] = [];
        const seriesCount = processedData[0]?.values.length || 1;
        const groupBarHeight = type === 'grouped' 
            ? calculatedBarWidth / seriesCount 
            : calculatedBarWidth;

        processedData.forEach((item, groupIndex) => {
            const y = padding.top + groupIndex * (calculatedBarWidth + barSpacing);
            let currentX = padding.left;

            item.values.forEach((value, seriesIndex) => {
                const barWidth = (value / roundedMax) * chartWidth;
                const barY = type === 'grouped' 
                    ? y + seriesIndex * groupBarHeight 
                    : y;
                const barX = type === 'stacked' 
                    ? currentX 
                    : padding.left;

                bars.push(
                    <Rect
                        key={`bar-${groupIndex}-${seriesIndex}`}
                        x={barX}
                        y={barY}
                        width={barWidth}
                        height={groupBarHeight - 2}
                        fill={item.colors[seriesIndex]}
                        rx={4}
                    />
                );

                // Value label
                if (showValues && value > 0) {
                    const labelX = type === 'stacked' 
                        ? currentX + barWidth + 5 
                        : barX + barWidth + 5;
                    bars.push(
                        <SvgText
                            key={`value-${groupIndex}-${seriesIndex}`}
                            x={labelX}
                            y={barY + groupBarHeight / 2 + 4}
                            fontSize="10"
                            fontWeight="600"
                            fill="#11181C"
                        >
                            {formatValue(value)}
                        </SvgText>
                    );
                }

                if (type === 'stacked') {
                    currentX += barWidth;
                }
            });

            // Y-axis label
            if (showLabels) {
                bars.push(
                    <SvgText
                        key={`label-${groupIndex}`}
                        x={padding.left - 10}
                        y={y + calculatedBarWidth / 2 + 4}
                        fontSize="11"
                        fill="#687076"
                        textAnchor="end"
                    >
                        {item.label}
                    </SvgText>
                );
            }
        });

        return bars;
    };

    return (
        <View style={styles.container}>
            {title && (
                <View style={styles.header}>
                    <Text style={styles.title}>{title}</Text>
                </View>
            )}
            <View style={styles.chartContainer}>
                <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
                    <G>
                        {/* Grid lines */}
                        {gridLines.map((line, index) => (
                            <Line
                                key={`grid-${index}`}
                                x1={padding.left}
                                y1={line.y}
                                x2={width - padding.right}
                                y2={line.y}
                                stroke="#E5E5E5"
                                strokeWidth="1"
                                strokeDasharray="4,4"
                            />
                        ))}

                        {/* Y-axis labels */}
                        {type === 'vertical' && gridLines.map((line, index) => (
                            <SvgText
                                key={`y-label-${index}`}
                                x={padding.left - 10}
                                y={line.y + 4}
                                fontSize="10"
                                fill="#687076"
                                textAnchor="end"
                            >
                                {formatValue(line.value)}
                            </SvgText>
                        ))}

                        {/* X-axis labels */}
                        {type === 'horizontal' && gridLines.map((line, index) => (
                            <SvgText
                                key={`x-label-${index}`}
                                x={padding.left + (line.value / roundedMax) * chartWidth}
                                y={height - padding.bottom + 15}
                                fontSize="10"
                                fill="#687076"
                                textAnchor="middle"
                            >
                                {formatValue(line.value)}
                            </SvgText>
                        ))}

                        {/* Bars */}
                        {type === 'vertical' ? renderVerticalBars() : renderHorizontalBars()}

                        {/* Axis labels */}
                        {yAxisLabel && type === 'vertical' && (
                            <SvgText
                                x={15}
                                y={height / 2}
                                fontSize="12"
                                fill="#687076"
                                textAnchor="middle"
                                transform={`rotate(-90, 15, ${height / 2})`}
                            >
                                {yAxisLabel}
                            </SvgText>
                        )}
                        {xAxisLabel && type === 'vertical' && (
                            <SvgText
                                x={width / 2}
                                y={height - 5}
                                fontSize="12"
                                fill="#687076"
                                textAnchor="middle"
                            >
                                {xAxisLabel}
                            </SvgText>
                        )}
                    </G>
                </Svg>
            </View>
        </View>
    );
};

export default BarChart;

const styles = StyleSheet.create({
    container: {
        width: '100%',
        padding: 16,
    },
    header: {
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        color: '#11181C',
    },
    chartContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyState: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyStateText: {
        fontSize: 16,
        color: '#9BA1A6',
    },
});
