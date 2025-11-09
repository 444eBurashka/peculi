// src/api/chatApi.ts
import { api } from './mockApi';

export const chatApi = {
  // Получить историю сообщений
  getChatHistory: async () => {
    try {
      const messages = await api.getChatMessages();
      return messages.map(msg => ({
        id: msg.id,
        text: msg.text,
        isUser: msg.from === 'user',
        timestamp: new Date(msg.timestamp)
      }));
    } catch (error) {
      console.error('❌ Ошибка получения истории чата:', error);
      return [];
    }
  },

  // Отправить сообщение
  sendMessage: async (text: string) => {
    try {
      const response = await api.postChatMessage(text);
      return {
        id: response.id,
        text: response.text,
        isUser: false,
        timestamp: new Date(response.timestamp)
      };
    } catch (error) {
      console.error('❌ Ошибка отправки сообщения:', error);
      throw error;
    }
  }
};