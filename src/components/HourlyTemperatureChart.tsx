import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { HourlyTemperaturePoint } from '../types/weather';
import { formatTemperature } from '../utils/formatters';

type HourlyTemperatureChartProps = {
  points: HourlyTemperaturePoint[];
  title?: string;
  emptyMessage?: string;
};

function formatHour(time: string): string {
  return new Date(time).toLocaleTimeString('bg-BG', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getChartPoints(points: HourlyTemperaturePoint[]) {
  const temperatures = points.map((point) => point.temperature);
  const minTemperature = Math.floor(Math.min(...temperatures));
  const maxTemperature = Math.ceil(Math.max(...temperatures));
  const span = Math.max(maxTemperature - minTemperature, 1);
  const width = 300;
  const height = 154;
  const paddingX = 18;
  const paddingTop = 18;
  const paddingBottom = 36;
  const stepX = points.length > 1 ? (width - paddingX * 2) / (points.length - 1) : 0;

  const coordinates = points.map((point, index) => {
    const x = paddingX + index * stepX;
    const y =
      height -
      paddingBottom -
      ((point.temperature - minTemperature) / span) * (height - paddingTop - paddingBottom);
    return { x, y, point };
  });

  return {
    coordinates,
    minTemperature,
    maxTemperature,
    width,
    height,
  };
}

function getVisiblePoints(points: HourlyTemperaturePoint[]): HourlyTemperaturePoint[] {
  if (points.length <= 24) {
    return points;
  }

  return points.slice(0, 24);
}

function getLabelIndexes(length: number): number[] {
  if (length <= 2) {
    return [0, length - 1];
  }

  const indexes = [0, Math.round((length - 1) * 0.25), Math.round((length - 1) * 0.5), Math.round((length - 1) * 0.75), length - 1];
  return Array.from(new Set(indexes));
}

export function HourlyTemperatureChart({
  points,
  title = 'Температура по часове',
  emptyMessage = 'Няма почасови данни за този ден.',
}: HourlyTemperatureChartProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const visiblePoints = getVisiblePoints(points);

  if (visiblePoints.length < 2) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      </View>
    );
  }

  const { coordinates, minTemperature, maxTemperature, width, height } =
    getChartPoints(visiblePoints);
  const polylinePoints = coordinates.map(({ x, y }) => `${x},${y}`).join(' ');
  const firstPoint = visiblePoints[0];
  const lastPoint = visiblePoints[visiblePoints.length - 1];
  const labelIndexes = getLabelIndexes(coordinates.length);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {formatHour(firstPoint.time)} - {formatHour(lastPoint.time)}
        </Text>
      </View>

      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <SvgText x={8} y={18} fill={colors.mutedText} fontSize="11">
          {formatTemperature(maxTemperature)}
        </SvgText>
        <SvgText x={8} y={height - 42} fill={colors.mutedText} fontSize="11">
          {formatTemperature(minTemperature)}
        </SvgText>
        <Line
          x1="18"
          y1={height - 32}
          x2={width - 18}
          y2={height - 32}
          stroke={colors.border}
          strokeWidth="1"
        />
        <Polyline
          points={polylinePoints}
          fill="none"
          stroke={colors.primary}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coordinates.map(({ x, y, point }) => (
          <Circle key={point.time} cx={x} cy={y} r="4" fill={colors.primary} />
        ))}
        {labelIndexes.map((index) => {
          const coordinate = coordinates[index];
          return (
            <SvgText
              key={coordinate.point.time}
              x={coordinate.x}
              y={height - 10}
              fill={colors.mutedText}
              fontSize="10"
              textAnchor="middle"
            >
              {formatHour(coordinate.point.time)}
            </SvgText>
          );
        })}
      </Svg>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>{formatTemperature(minTemperature)}</Text>
        <Text style={styles.footerText}>{formatTemperature(maxTemperature)}</Text>
      </View>
    </View>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    card: {
      borderRadius: 28,
      padding: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.12,
      shadowRadius: 18,
      elevation: 5,
      gap: 12,
    },
    header: {
      gap: 4,
    },
    title: {
      fontSize: 21,
      fontWeight: '800',
      color: colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: colors.mutedText,
    },
    emptyText: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.mutedText,
    },
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    footerText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.mutedText,
    },
  });
}
