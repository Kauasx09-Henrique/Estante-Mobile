import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FlashMessage from "react-native-flash-message";

import { AuthProvider } from './src/contexts/AuthContext';
import Routes from './src/routes'; 

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AuthProvider>
          <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
          
          <Routes /> 

          <FlashMessage position="top" />
        </AuthProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}