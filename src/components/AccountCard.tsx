import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { Account } from '../types/models';

export default function AccountCard({ account, onPress }: { account: Account; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ padding: 12, borderRadius: 10, backgroundColor: '#fff', marginRight: 10, width: 220 }}>
      <Text style={{ fontSize: 12, color: '#888' }}>{account.providerName}</Text>
      <Text style={{ fontSize: 18, fontWeight: '600', marginTop: 6 }}>{account.balance.toFixed(2)} {account.currency}</Text>
      <Text style={{ fontSize: 11, color: '#aaa', marginTop: 6 }}>Обновлено: {account.lastUpdated.slice(0,10)}</Text>
    </TouchableOpacity>
  );
}
