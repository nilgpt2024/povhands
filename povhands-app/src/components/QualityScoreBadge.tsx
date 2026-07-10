import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface QualityScoreBadgeProps {
  score: number;
  size?: 'small' | 'large';
}

function getScoreColor(score: number): string {
  if (score >= 90) return '#22c55e';
  if (score >= 80) return '#6366f1';
  if (score >= 70) return '#f59e0b';
  return '#ef4444';
}

function getScoreLabel(score: number): string {
  if (score >= 90) return '优秀';
  if (score >= 80) return '良好';
  if (score >= 70) return '合格';
  return '待改进';
}

export function QualityScoreBadge({ score, size = 'small' }: QualityScoreBadgeProps) {
  const color = getScoreColor(score);
  const isLarge = size === 'large';

  return (
    <View style={[styles.container, { backgroundColor: `${color}20`, borderColor: `${color}40` }]}>
      <Text style={[styles.score, isLarge && styles.scoreLarge, { color }]}>{score}</Text>
      {isLarge && <Text style={[styles.label, { color }]}>{getScoreLabel(score)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  score: { fontSize: 14, fontWeight: '700' },
  scoreLarge: { fontSize: 28 },
  label: { fontSize: 12, fontWeight: '500', opacity: 0.8 },
});
