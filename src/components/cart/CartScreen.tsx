import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCart } from '../../Backend/pizzas/getCart';
import { createOrder } from '../../Backend/orders/createOrder';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../Backend/supabaseClient';
import { Ionicons } from '@expo/vector-icons';

export default function CartScreen({ navigation }: any) {
  const { user } = useAuth();
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState(false);

  // 🔄 Cargar carrito
  const loadCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getCart(user.id);
      setCart(data);
    } catch {
      Alert.alert('Error', 'No se pudo cargar tu carrito');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadCart();
  }, [user]);

  // 💳 Manejo de pagos
  const handleCheckout = async (method: 'cash' | 'stripe') => {
    if (cart.length === 0) {
      Alert.alert('Tu carrito está vacío');
      return;
    }

    setPaymentModal(false);

    if (method === 'stripe') {
      // 👇 Te manda a la pantalla StripeCheckout
      navigation.navigate('StripeCheckout', { cart, total });
      return;
    }

    try {
      setLoading(true);

      // 💵 Efectivo: crea la orden directamente
      await createOrder(user.id, cart, 'cash');
      await supabase.from('cart').delete().eq('user_id', user.id);

      Alert.alert('✅ Pedido en efectivo', 'Tu orden fue registrada correctamente.', [
        { text: 'Ver pedidos', onPress: () => navigation.navigate('Orders') },
      ]);
      setCart([]);
    } catch (err: any) {
      console.error('❌ Error creando orden:', err.message);
      Alert.alert('Error', 'No se pudo crear tu orden');
    } finally {
      setLoading(false);
    }
  };

  // 🧹 Eliminar item
  const removeItem = async (cartId: string) => {
    try {
      await supabase.from('cart').delete().eq('id', cartId);
      await supabase.from('cart_items').delete().eq('cart_id', cartId);
      await loadCart();
    } catch {
      Alert.alert('Error', 'No se pudo eliminar el item');
    }
  };

  // 💰 Total
  const total = cart.reduce((sum, i) => sum + (i.total || 0), 0);

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5B0A0A" />
        <Text style={{ color: '#5B0A0A', marginTop: 10 }}>Cargando carrito...</Text>
      </View>
    );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mi Carrito</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Si no hay items */}
      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={70} color="#ccc" />
          <Text style={styles.emptyText}>Tu carrito está vacío</Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('PizzaBuilder')}
          >
            <Text style={styles.shopButtonText}>Construir Pizza 🍕</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* Lista de productos */}
          <FlatList
            data={cart}
            keyExtractor={(i) => i.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 20 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="pizza" size={24} color="#e74c3c" />
                  <Text style={styles.name}>
                    {item.pizza_name} ({item.size})
                  </Text>
                </View>

                <Text style={styles.ingredients}>
                  {item.ingredients?.length
                    ? item.ingredients.join(', ')
                    : 'Sin ingredientes adicionales'}
                </Text>

                <View style={styles.cardFooter}>
                  <Text style={styles.price}>${item.total?.toFixed(2)}</Text>
                  <TouchableOpacity onPress={() => removeItem(item.id)}>
                    <Ionicons name="trash-outline" size={22} color="#e74c3c" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
              style={styles.payButton}
              onPress={() => setPaymentModal(true)}
            >
              <Ionicons name="card-outline" size={22} color="#fff" />
              <Text style={styles.payButtonText}>Proceder al Pago</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* MODAL DE MÉTODO DE PAGO */}
      <Modal visible={paymentModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Selecciona método de pago</Text>

            <TouchableOpacity
              style={[styles.paymentButton, { backgroundColor: '#27ae60' }]}
              onPress={() => handleCheckout('cash')}
            >
              <Ionicons name="cash-outline" size={22} color="#fff" />
              <Text style={styles.paymentText}>Pago en Efectivo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.paymentButton, { backgroundColor: '#2980b9' }]}
              onPress={() => handleCheckout('stripe')}
            >
              <Ionicons name="card-outline" size={22} color="#fff" />
              <Text style={styles.paymentText}>Pagar con Stripe 💳</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPaymentModal(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    backgroundColor: '#5B0A0A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  emptyText: { color: '#777', fontSize: 16, marginTop: 15, textAlign: 'center' },
  shopButton: {
    backgroundColor: '#5B0A0A',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 20,
    elevation: 3,
  },
  shopButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginLeft: 8,
    flex: 1,
  },
  ingredients: { color: '#666', fontSize: 13, marginBottom: 8, marginTop: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: '#5B0A0A', fontSize: 17, fontWeight: 'bold' },
  footer: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 4,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  totalLabel: { fontSize: 18, color: '#333', fontWeight: '600' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#5B0A0A' },
  payButton: {
    flexDirection: 'row',
    backgroundColor: '#e74c3c',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  payButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 17, marginLeft: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
  },
  paymentButton: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  paymentText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  cancelButton: { marginTop: 10 },
  cancelText: { color: '#5B0A0A', fontWeight: 'bold' },
});
