import React from 'react';
import { Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import IbgeScreen from './src/screens/IbgeScreen';
import LocalizacaoScreen from './src/screens/LocalizacaoScreen';
import HistoricoScreen from './src/screens/HistoricoScreen';

// Menu de abas na parte de baixo (React Navigation).
const Tab = createBottomTabNavigator();
const icone = (emoji: string) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{ headerStyle: { backgroundColor: '#0b4f8a' }, headerTintColor: '#fff' }}
      >
        <Tab.Screen name="IBGE" component={IbgeScreen} options={{ tabBarIcon: icone('🗺️') }} />
        <Tab.Screen name="Localização" component={LocalizacaoScreen} options={{ tabBarIcon: icone('📍') }} />
        <Tab.Screen name="Histórico" component={HistoricoScreen} options={{ tabBarIcon: icone('📋') }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
