import React from 'react';
import { View, Text } from 'react-native';
import type { Transaction } from '../types/models';

export default function TransactionItem({ t }: { t: Transaction }) {
  return (
    <View style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
      <Text style={{ fontSize: 14 }}>{t.merchant ?? t.category}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={{ color: '#666', fontSize: 12 }}>{t.date.slice(0,10)}</Text>
        <Text style={{ fontSize: 14, fontWeight: '600' }}>{(t.type === 'debit' ? '-' : '+')}{t.amount.toFixed(2)} {t.currency}</Text>
      </View>
    </View>
  );
}
