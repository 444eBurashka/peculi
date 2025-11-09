// src/screens/OffersScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOffers } from '../store/offersSlice';
import { RootState } from '../store';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, FontSizes } from '../styles/theme';
import { useAppDispatch, useAppSelector } from '../store/hooks';


export default function OffersScreen() {
  const dispatch = useAppDispatch();
  const offers = useAppSelector((s: RootState) => s.offers.items);

  useEffect(() => {
    dispatch(fetchOffers());
  }, [dispatch]);

  const activateOffer = (id: string) => {
    // Тут можно сделать API call или обновление состояния
    alert(`Оффер ${id} активирован!`);
  };

  return (
    <ScrollView style={{ padding: Spacing.lg, backgroundColor: Colors.background }}>
      <Text style={{ fontSize: FontSizes.xl, fontWeight: '700', marginBottom: Spacing.md, color: Colors.text }}>
        Предложения и кешбэки
      </Text>

      {offers.map(offer => (
        <LinearGradient
          key={offer.id}
          colors={offer.active ? ['#36D1DC', '#5B86E5'] : ['#ccc', '#eee']}
          style={{
            borderRadius: 16,
            padding: Spacing.md,
            marginBottom: Spacing.md,
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowOffset: { width: 0, height: 4 },
            shadowRadius: 6,
            elevation: 3,
          }}
        >
          <Text style={{ fontSize: FontSizes.lg, fontWeight: '700', color: Colors.card }}>{offer.title}</Text>
          <Text style={{ fontSize: FontSizes.sm, color: Colors.cardLight, marginVertical: Spacing.xs }}>{offer.description}</Text>
          <Text style={{ fontSize: FontSizes.xs, color: Colors.cardLight }}>Партнёр: {offer.partner}</Text>
          <Text style={{ fontSize: FontSizes.xs, color: Colors.cardLight }}>Кешбэк: {offer.cashbackPercent ?? offer.cashbackFixed ?? 0}{offer.cashbackPercent ? '%' : ' ₽'}</Text>
        
          {offer.active && (
            <TouchableOpacity
              onPress={() => activateOffer(offer.id)}
              style={{
                marginTop: Spacing.sm,
                backgroundColor: Colors.card,
                paddingVertical: Spacing.xs,
                borderRadius: 12,
                alignItems: 'center'
              }}
            >
              <Text style={{ color: Colors.primary, fontWeight: '700' }}>Активировать кешбэк</Text>
            </TouchableOpacity>
          )}
        </LinearGradient>
      ))}
    </ScrollView>
  );
}
