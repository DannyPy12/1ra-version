import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import { createOrder } from '../Backend/orders/createOrder';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../Backend/supabaseClient';

export default function StripeCheckoutScreen({ route, navigation }: any) {
  const { cart, total } = route.params;
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const { confirmPayment } = useStripe();

  const handlePayment = async () => {
    if (!user) return;
    try {
      setLoading(true);

      // ⚡ Simulamos un pago exitoso con Stripe (luego puedes integrar PaymentIntent real)
      await new Promise((res) => setTimeout(res, 1200));

      await createOrder(user.id, cart, 'stripe', 'paid');
      await supabase.from('cart').delete().eq('user_id', user.id);

      Alert.alert('✅ Pago exitoso', 'Tu pedido fue confirmado correctamente', [
        { text: 'Ver pedidos', onPress: () => navigation.navigate('Orders') },
      ]);
    } catch (err: any) {
      console.error('❌ Error al pagar:', err.message);
      Alert.alert('Error', 'No se pudo procesar el pago.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pagar con Tarjeta 💳</Text>

      <CardField
        postalCodeEnabled={false}
        placeholders={{ number: '4242 4242 4242 4242' }}
        cardStyle={{
          backgroundColor: '#fff',
          textColor: '#000',
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 10,
        }}
        style={styles.cardField}
      />

      <Text style={styles.total}>Total a pagar: ${total.toFixed(2)}</Text>

      <TouchableOpacity
        style={[styles.payButton, loading && { opacity: 0.6 }]}
        disabled={loading}
        onPress={handlePayment}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.payText}>Confirmar pago</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn}>
        <Text style={styles.cancelText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', justifyContent: 'center', padding: 20 },
  title: { fontSize: 22, textAlign: 'center', color: '#5B0A0A', fontWeight: 'bold', marginBottom: 20 },
  cardField: { height: 50, marginVertical: 10 },
  total: { textAlign: 'center', fontSize: 18, marginVertical: 15 },
  payButton: {
    backgroundColor: '#5B0A0A',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  payText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  cancelBtn: { marginTop: 15, alignItems: 'center' },
  cancelText: { color: '#5B0A0A', fontWeight: 'bold' },
});
