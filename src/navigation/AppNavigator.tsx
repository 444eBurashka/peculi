import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import ChatScreen from '../screens/ChatScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import OffersScreen from '../screens/OffersScreen';
import TransferScreen from '../screens/TransferScreen';

export type RootStackParamList = {
  Dashboard: undefined;
  Chat: undefined;
  Analytics: undefined;
  Offers: undefined;
  Transfer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Dashboard" screenOptions={{ headerShown: true }}>
        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Главная' }} />
        <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Чат-бот' }} />
        <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Аналитика' }} />
        <Stack.Screen name="Offers" component={OffersScreen} options={{ title: 'Акции и кешбэк' }} />
        <Stack.Screen name="Transfer" component={TransferScreen} options={{ title: 'Перевод' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
