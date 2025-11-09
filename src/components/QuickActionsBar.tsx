// src/components/QuickActionsBar.tsx
import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes } from '../styles/theme';

type QuickActionProps = {
  onNavigateTo: (route: string) => void;
};

export default function QuickActionsBar({ onNavigateTo }: QuickActionProps) {
  const items = [
    { key: 'transfer', label: 'Перевод', icon: 'swap-horizontal' },
    { key: 'pay', label: 'Оплатить', icon: 'card' },
    { key: 'add', label: 'Расход', icon: 'add-circle' },
    { key: 'analytics', label: 'Аналитика', icon: 'bar-chart' },
    { key: 'chat', label: 'Чат', icon: 'chatbubble-ellipses' },
    { key: 'offers', label: 'Офферы', icon: 'gift' },
  ];

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: Spacing.md }}>
      {items.map((i) => (
        <TouchableOpacity
          key={i.key}
          activeOpacity={0.7}
          onPress={() =>
            onNavigateTo(
              i.key === 'chat' ? 'Chat' :
              i.key === 'offers' ? 'Offers' :
              i.key === 'analytics' ? 'Analytics' :
              i.key === 'transfer' ? 'Transfer' :
              'Dashboard'
            )
          }
          style={{ alignItems: 'center', width: 60 }}
        >
          <View style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: Colors.card,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: Spacing.xs,
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowOffset: { width: 0, height: 2 },
            shadowRadius: 4,
            elevation: 3,
          }}>
            <Ionicons name={i.icon as any} size={24} color={Colors.primary} />
          </View>
          <Text style={{ fontSize: FontSizes.xs, textAlign: 'center', color: Colors.text }}>{i.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
