// src/screens/AnalyticsScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, ScrollView, Dimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalytics } from '../store/analyticsSlice';
import { RootState } from '../store';
import { Colors, Spacing, FontSizes } from '../styles/theme';
import { PieChart } from 'react-native-chart-kit';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export default function AnalyticsScreen() {
  const dispatch = useAppDispatch();
  const analytics = useAppSelector((s: RootState) => s.analytics.data);

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  if (!analytics) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Загрузка...</Text>
    </View>
  );

  const screenWidth = Dimensions.get('window').width - Spacing.lg * 2;

  const pieData = analytics.categories.map((c, i) => ({
    name: c.category,
    amount: c.amount,
    color: COLORS[i % COLORS.length],
    legendFontColor: Colors.text,
    legendFontSize: 14,
  }));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background, padding: Spacing.lg }}>
      <Text style={{ fontSize: FontSizes.xxl, fontWeight: '700', marginBottom: Spacing.md }}>
        Аналитика ({analytics.periodStart.slice(0,10)} — {analytics.periodEnd.slice(0,10)})
      </Text>

      {/* Доходы/Расходы */}
      <View style={{ backgroundColor: Colors.card, padding: Spacing.md, borderRadius: 16, marginBottom: Spacing.md }}>
        <Text style={{ fontSize: FontSizes.lg }}>Доходы: {analytics.totalIncome} ₽</Text>
        <Text style={{ fontSize: FontSizes.lg }}>Расходы: {analytics.totalExpense} ₽</Text>
      </View>

      {/* Круговая диаграмма */}
      <View style={{ backgroundColor: Colors.card, padding: Spacing.md, borderRadius: 16, marginBottom: Spacing.md }}>
        <Text style={{ fontSize: FontSizes.lg, fontWeight: '600', marginBottom: Spacing.sm }}>Расходы по категориям</Text>
        <PieChart
          data={pieData}
          width={screenWidth}
          height={220}
          chartConfig={{
            backgroundColor: Colors.card,
            backgroundGradientFrom: Colors.card,
            backgroundGradientTo: Colors.card,
            color: (opacity = 1) => `rgba(10, 132, 255, ${opacity})`,
            labelColor: (opacity = 1) => Colors.text,
          }}
          accessor="amount"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
      </View>

      {/* Рекомендации */}
      <View style={{ backgroundColor: Colors.card, padding: Spacing.md, borderRadius: 16, marginBottom: Spacing.md }}>
        <Text style={{ fontSize: FontSizes.lg, fontWeight: '600', marginBottom: Spacing.sm }}>Рекомендации</Text>
        <Text>— Проверь подписки: у вас есть платные сервисы в категории Подписки.</Text>
        <Text>— Попробуй применить офферы в разделе Акции — это может сразу снизить расходы.</Text>
      </View>
    </ScrollView>
  );
}

// Цвета для диаграммы
const COLORS = ['#36D1DC', '#5B86E5', '#FF6B6B', '#FFD93D', '#6BCB77', '#FF6F91', '#845EC2'];
