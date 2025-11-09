// src/screens/TransferScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { Colors, Spacing, FontSizes } from '../styles/theme';
import type { Account } from '../types/models';

export default function TransferScreen() {
  const accounts = useSelector((s: RootState) => s.accounts.items);
  const [fromAccountId, setFromAccountId] = useState<string | null>(accounts[0]?.id ?? null);
  const [toAccountId, setToAccountId] = useState<string | null>(accounts[1]?.id ?? null);
  const [amount, setAmount] = useState<string>('');

  const handleTransfer = () => {
    if (!fromAccountId || !toAccountId) {
      Alert.alert('Ошибка', 'Выберите оба счета.');
      return;
    }
    if (fromAccountId === toAccountId) {
      Alert.alert('Ошибка', 'Счета не могут совпадать.');
      return;
    }
    const sum = parseFloat(amount);
    if (isNaN(sum) || sum <= 0) {
      Alert.alert('Ошибка', 'Введите корректную сумму.');
      return;
    }

    // здесь можно добавить реальный API вызов или обновление store
    Alert.alert('Успешно', `Перевод ${sum.toFixed(2)} ₽ с одного счета на другой выполнен.`);
    setAmount('');
  };

  const renderAccountSelector = (label: string, selectedId: string | null, setSelected: (id: string) => void) => (
    <View style={{ marginBottom: Spacing.md }}>
      <Text style={{ fontSize: FontSizes.md, fontWeight: '600', marginBottom: Spacing.xs }}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {accounts.map(a => (
          <TouchableOpacity
            key={a.id}
            onPress={() => setSelected(a.id)}
            style={{
              paddingVertical: Spacing.sm,
              paddingHorizontal: Spacing.md,
              backgroundColor: selectedId === a.id ? Colors.primary : Colors.card,
              borderRadius: 16,
              marginRight: Spacing.sm,
            }}
          >
            <Text style={{ color: selectedId === a.id ? Colors.card : Colors.text }}>{a.providerName} ({a.balance.toFixed(2)} {a.currency})</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, padding: Spacing.lg, backgroundColor: Colors.background }}>
      {renderAccountSelector('Счет отправителя', fromAccountId, setFromAccountId)}
      {renderAccountSelector('Счет получателя', toAccountId, setToAccountId)}

      <View style={{ marginBottom: Spacing.md }}>
        <Text style={{ fontSize: FontSizes.md, fontWeight: '600', marginBottom: Spacing.xs }}>Сумма</Text>
        <TextInput
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          keyboardType="numeric"
          style={{
            padding: Spacing.sm,
            borderRadius: 12,
            backgroundColor: Colors.card,
            fontSize: FontSizes.lg,
            color: Colors.text,
          }}
        />
      </View>

      <TouchableOpacity
        onPress={handleTransfer}
        style={{
          padding: Spacing.md,
          borderRadius: 16,
          backgroundColor: Colors.primary,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: Colors.card, fontSize: FontSizes.md, fontWeight: '600' }}>Перевести</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
