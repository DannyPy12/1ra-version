import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { StripeProvider } from '@stripe/stripe-react-native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { STRIPE_PUBLISHABLE_KEY } from './src/config/stripeConfig';

export default function App() {
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <NavigationContainer>
        <AuthProvider>
          <StatusBar barStyle="light-content" backgroundColor="#5B0A0A" />
          <AppNavigator />
        </AuthProvider>
      </NavigationContainer>
    </StripeProvider>
  );
}
