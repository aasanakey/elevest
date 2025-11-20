import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { G, Path, Text as SvgText } from "react-native-svg";

export interface PieData {
    name: string;
    value: number;
}

interface PieChartProps {
    data: PieData[];
    title?: string;
    colors?: string[];
    size?: number;
    showLabels?: boolean;
    showLegend?: boolean;
    emptyStateText?: string;
}

// Default color palette for the pie chart segments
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

const PieChart = ({
    data,
    title,
    colors = DEFAULT_COLORS,
    size = 200,
    showLabels = true,
    showLegend = true,
    emptyStateText = "No data available",
}: PieChartProps) => {
    const chartSize = size;
    const radius = chartSize / 2 - 10;
    const center = chartSize / 2;

    // Process and validate data
    const processedData = useMemo(() => {
        if (!data || data.length === 0) return [];
        
        const total = data.reduce((sum, item) => sum + item.value, 0);
        if (total === 0) return [];
        
        return data
            .filter(item => item.value > 0) // Filter out zero values
            .map((item) => ({
                ...item,
                percentage: (item.value / total) * 100,
            }));
    }, [data]);

    // Calculate pie segments
    const segments = useMemo(() => {
        if (processedData.length === 0) return [];
        
        const total = processedData.reduce((sum, item) => sum + item.value, 0);
        let currentAngle = -90; // Start from top

        return processedData.map((item, index) => {
            const angle = (item.value / total) * 360;
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;

            // Calculate path for pie segment
            const startAngleRad = (startAngle * Math.PI) / 180;
            const endAngleRad = (endAngle * Math.PI) / 180;

            const x1 = center + radius * Math.cos(startAngleRad);
            const y1 = center + radius * Math.sin(startAngleRad);
            const x2 = center + radius * Math.cos(endAngleRad);
            const y2 = center + radius * Math.sin(endAngleRad);

            const largeArcFlag = angle > 180 ? 1 : 0;

            const pathData = [
                `M ${center} ${center}`,
                `L ${x1} ${y1}`,
                `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z',
            ].join(' ');

            // Calculate label position (middle of arc)
            const labelAngle = (startAngle + angle / 2) * (Math.PI / 180);
            const labelRadius = radius * 0.7;
            const labelX = center + labelRadius * Math.cos(labelAngle);
            const labelY = center + labelRadius * Math.sin(labelAngle);

            currentAngle = endAngle;

            return {
                path: pathData,
                color: colors[index % colors.length],
                labelX,
                labelY,
                percentage: item.percentage,
                name: item.name,
                value: item.value,
            };
        });
    }, [processedData, center, radius, colors]);

    if (processedData.length === 0) {
        return (
            <View style={styles.container}>
                {title && (
                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                    </View>
                )}
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>{emptyStateText}</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {title && (
                <View style={styles.header}>
                    <Text style={styles.title}>{title}</Text>
                </View>
            )}
            <View style={styles.chartContainer}>
                <Svg width={chartSize} height={chartSize} viewBox={`0 0 ${chartSize} ${chartSize}`}>
                    <G>
                        {segments.map((segment, index) => (
                            <Path
                                key={index}
                                d={segment.path}
                                fill={segment.color}
                                stroke="#FFFFFF"
                                strokeWidth="2"
                            />
                        ))}
                        {showLabels && segments.map((segment, index) => {
                            // Only show label if segment is large enough (>5%)
                            if (segment.percentage < 5) return null;
                            return (
                                <SvgText
                                    key={`label-${index}`}
                                    x={segment.labelX}
                                    y={segment.labelY}
                                    fontSize="12"
                                    fontWeight="600"
                                    fill="#FFFFFF"
                                    textAnchor="middle"
                                    alignmentBaseline="middle"
                                >
                                    {segment.percentage.toFixed(0)}%
                                </SvgText>
                            );
                        })}
                    </G>
                </Svg>
                
                {/* Legend */}
                {showLegend && (
                    <View style={styles.legend}>
                        {segments.map((segment, index) => (
                            <View key={index} style={styles.legendItem}>
                                <View style={[styles.legendColor, { backgroundColor: segment.color }]} />
                                <View style={styles.legendText}>
                                    <Text style={styles.legendName}>{segment.name}</Text>
                                    <Text style={styles.legendValue}>
                                        ${segment.value.toFixed(2)} ({segment.percentage.toFixed(1)}%)
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}
            </View>
        </View>
    );
};

export default PieChart;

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
        paddingVertical: 20,
    },
    legend: {
        marginTop: 24,
        width: '100%',
        gap: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    legendColor: {
        width: 16,
        height: 16,
        borderRadius: 4,
    },
    legendText: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    legendName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#11181C',
    },
    legendValue: {
        fontSize: 14,
        color: '#687076',
        fontWeight: '400',
    },
    emptyState: {
        height: 300,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyStateText: {
        fontSize: 16,
        color: '#9BA1A6',
    },
});