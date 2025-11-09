import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { Offer } from '../types/models';

export default function OfferCard({ offer, onPress }: { offer: Offer; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ padding: 12, borderRadius: 10, backgroundColor: '#fff', marginBottom: 10 }}>
      <Text style={{ fontSize: 16, fontWeight: '700' }}>{offer.title}</Text>
      <Text style={{ fontSize: 13, color: '#444', marginTop: 6 }}>{offer.description}</Text>
      <Text style={{ marginTop: 8, fontSize: 12, color: '#888' }}>Партнёр: {offer.partner}</Text>
      <Text style={{ fontSize: 12, color: '#888' }}>Кешбэк: {offer.cashbackPercent ?? offer.cashbackFixed ?? 0}{offer.cashbackPercent ? '%' : ' ₽'}</Text>
    </TouchableOpacity>
  );
}
