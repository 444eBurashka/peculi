// src/components/StatCard.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { Colors, Spacing, FontSizes } from '../styles/theme';

type StatCardProps = {
  title: string;
  value: number;
  color?: string;
};

export default function StatCard({ title, value, color }: StatCardProps) {
  return (
    <View style={{
      flex: 1,
      backgroundColor: Colors.card,
      borderRadius: 16,
      padding: Spacing.md,
      marginRight: Spacing.sm,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 4,
      elevation: 3,
    }}>
      <Text style={{ fontSize: FontSizes.sm, color: Colors.textLight }}>{title}</Text>
      <Text style={{ fontSize: FontSizes.xl, fontWeight: '700', color: color ?? Colors.text, marginTop: Spacing.xs }}>
        {value.toFixed(2)} ₽
      </Text>
    </View>
  );
}
