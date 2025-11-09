// src/screens/ChatScreen.tsx
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { loadChat, sendChatMessage } from '../store/chatSlice';
import type { RootState } from '../store';
import type { ChatMessage } from '../types/models';
import { Colors, Spacing, FontSizes } from '../styles/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export default function ChatScreen() {
  const dispatch = useAppDispatch();
  const messages = useAppSelector((s: RootState) => s.chat.items);
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    dispatch(loadChat());
  }, [dispatch]);

  const onSend = () => {
    if (!text.trim()) return;
    dispatch(sendChatMessage(text));
    setText('');
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: Colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(i: ChatMessage) => i.id}
        renderItem={({ item }) => (
          <View style={{
            marginVertical: Spacing.xs,
            alignSelf: item.from === 'bot' ? 'flex-start' : 'flex-end',
            maxWidth: '80%'
          }}>
            <View style={{
              backgroundColor: item.from === 'bot' ? Colors.card : Colors.success,
              padding: Spacing.sm,
              borderRadius: 12,
              shadowColor: '#000',
              shadowOpacity: 0.05,
              shadowOffset: { width: 0, height: 2 },
              shadowRadius: 4,
              elevation: 1
            }}>
              <Text style={{ color: item.from === 'bot' ? Colors.text : Colors.card }}>{item.text}</Text>
              <Text style={{ fontSize: FontSizes.xs, color: Colors.textLight, marginTop: 4, alignSelf: 'flex-end' }}>
                {item.timestamp.slice(0,16).replace('T',' ')}
              </Text>
            </View>
          </View>
        )}
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', padding: Spacing.sm, backgroundColor: Colors.background }}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Напиши сообщение..."
          style={{
            flex: 1,
            backgroundColor: Colors.card,
            padding: Spacing.sm,
            borderRadius: 20,
            fontSize: FontSizes.md,
            shadowColor: '#000',
            shadowOpacity: 0.03,
            shadowOffset: { width: 0, height: 2 },
            shadowRadius: 4,
            elevation: 1
          }}
        />
        <TouchableOpacity onPress={onSend} style={{ marginLeft: Spacing.sm, backgroundColor: Colors.primary, padding: Spacing.sm, borderRadius: 20 }}>
          <Ionicons name="send" size={24} color={Colors.card} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
