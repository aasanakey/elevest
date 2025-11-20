import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

export interface ProgressBarProps {
  /**
   * Progress value between 0 and 100
   */
  value: number;
  /**
   * Height of the progress bar
   * @default 8
   */
  height?: number;
  /**
   * Background color of the progress bar track
   * @default '#e5e7eb'
   */
  trackColor?: string;
  /**
   * Color of the progress bar fill
   * If not provided, will be determined automatically based on value
   */
  color?: string;
  /**
   * Border radius of the progress bar
   * @default 4
   */
  borderRadius?: number;
  /**
   * Show animated transition
   * @default true
   */
  animated?: boolean;
  /**
   * Additional container styles
   */
  style?: ViewStyle;
  /**
   * Additional fill styles
   */
  fillStyle?: ViewStyle;
}

/**
 * Get color based on progress percentage
 */
const getProgressColor = (percentage: number): string => {
  if (percentage >= 100) return '#dc2626'; // red-600
  if (percentage >= 80) return '#f97316'; // orange-500
  return '#16a34a'; // green-600
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  height = 8,
  trackColor = '#e5e7eb',
  color,
  borderRadius = 4,
  style,
  fillStyle,
}) => {
  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value));
  const progressColor = color || getProgressColor(clampedValue);

  return (
    <View
      style={[
        styles.track,
        {
          height,
          backgroundColor: trackColor,
          borderRadius,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clampedValue}%`,
            backgroundColor: progressColor,
            borderRadius,
          },
          fillStyle,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});