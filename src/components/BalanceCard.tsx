// src/components/BalanceCard.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing } from '../styles/theme';

export default function BalanceCard({ total }: { total: number }) {
  return (
    <LinearGradient
      colors={['#4facfe', '#00f2fe']}
      style={{ padding: Spacing.lg, borderRadius: 20, marginBottom: Spacing.md, elevation: 3 }}
    >
      <Text style={{ fontSize: FontSizes.md, color: Colors.card }}>Общий баланс</Text>
      <Text style={{ fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.card, marginTop: Spacing.sm }}>
        {total.toFixed(2)} ₽
      </Text>
    </LinearGradient>
  );
}
