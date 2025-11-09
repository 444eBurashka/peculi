// src/screens/DashboardScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import BalanceCard from '../components/BalanceCard';
import StatCard from '../components/StatCard';
import AccountCard from '../components/AccountCard';
import TransactionItem from '../components/TransactionItem';
import QuickActionsBar from '../components/QuickActionsBar';
import { fetchAccounts } from '../store/accountsSlice';
import { fetchTransactions } from '../store/transactionsSlice';
import { RootState } from '../store';
import { Colors, Spacing, FontSizes } from '../styles/theme';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export default function DashboardScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const accounts = useAppSelector((s: RootState) => s.accounts.items);
  const transactions = useAppSelector((s: RootState) => s.transactions.items);

  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchAccounts());
    dispatch(fetchTransactions());
  }, [dispatch]);

  // Общий баланс
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);

  // Считаем доходы и расходы на основе транзакций
  const filteredTransactions = selectedAccountId
    ? transactions.filter(t => t.accountId === selectedAccountId)
    : transactions;

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'credit')
    .reduce((s, t) => s + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'debit')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={{ padding: Spacing.lg }}>

        {/* Верхний блок: баланс + доходы/расходы */}
        <View style={{ flexDirection: 'row', marginBottom: Spacing.md }}>
          <StatCard title="Баланс" value={totalBalance} />
          <StatCard title="Доходы" value={totalIncome} color={Colors.success} />
          <StatCard title="Расходы" value={totalExpense} color={Colors.danger} />
        </View>

        {/* QuickActionsBar */}
        <QuickActionsBar onNavigateTo={(r) => navigation.navigate(r)} />

        {/* Горизонтальный список счетов */}
        <Text style={{ fontSize: FontSizes.lg, fontWeight: '700', marginTop: Spacing.md, marginBottom: Spacing.sm, color: Colors.text }}>
          Счета
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: Spacing.sm }}>
          {accounts.map(a => (
            <AccountCard
              key={a.id}
              account={a}
              onPress={() => setSelectedAccountId(a.id)}
            />
          ))}
        </ScrollView>

        {/* Фильтр транзакций */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.sm }}>
          <TouchableOpacity
            onPress={() => setSelectedAccountId(null)}
            style={{
              paddingVertical: Spacing.xs,
              paddingHorizontal: Spacing.sm,
              backgroundColor: selectedAccountId === null ? Colors.primary : Colors.card,
              borderRadius: 16,
              marginRight: Spacing.sm
            }}
          >
            <Text style={{ color: selectedAccountId === null ? Colors.card : Colors.text }}>Все счета</Text>
          </TouchableOpacity>
          {accounts.map(a => (
            <TouchableOpacity
              key={a.id}
              onPress={() => setSelectedAccountId(a.id)}
              style={{
                paddingVertical: Spacing.xs,
                paddingHorizontal: Spacing.sm,
                backgroundColor: selectedAccountId === a.id ? Colors.primary : Colors.card,
                borderRadius: 16,
                marginRight: Spacing.sm
              }}
            >
              <Text style={{ color: selectedAccountId === a.id ? Colors.card : Colors.text }}>{a.providerName}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Список транзакций */}
        <View style={{
          backgroundColor: Colors.background,
          borderRadius: 16,
          paddingVertical: Spacing.sm,
        }}>
          <FlatList
            data={filteredTransactions}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => <TransactionItem t={item} />}
          />
        </View>
      </View>
    </ScrollView>
  );
}
