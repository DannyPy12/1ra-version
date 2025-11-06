import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Alert,
  Image,
  Dimensions,
  Modal,
  ActivityIndicator
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { getClassicPizzas } from '../../Backend/pizzas/getClassicPizzas';
import { addPizzaToCart } from '../../Backend/pizzas/addPizzaToCart';
import { useAuth } from '../../context/AuthContext';

type PizzaSizeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PizzaSize'>;
type Props = { navigation: PizzaSizeScreenNavigationProp };

const { width } = Dimensions.get('window');

const PizzaSizeScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [classicPizzas, setClassicPizzas] = useState<any[]>([]);
  const [selectedPizza, setSelectedPizza] = useState<any>(null);
  const [selectedSize, setSelectedSize] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [cartItems, setCartItems] = useState(0);
  const [loading, setLoading] = useState(true);

  // 🔥 Animaciones
  const imageScaleAnim = useRef(new Animated.Value(1)).current;
  const modalScaleAnim = useRef(new Animated.Value(0.8)).current;
  const modalFadeAnim = useRef(new Animated.Value(0)).current;
  const cartAnim = useRef(new Animated.Value(1)).current;
  const flyingPizzaAnim = useRef(new Animated.Value(0)).current;

  // 🔥 Tamaños de pizza
  const pizzaSizes = [
    { id: 'small', name: 'Personal', multiplier: 1, description: '1 persona' },
    { id: 'medium', name: 'Mediana', multiplier: 1.5, description: '2 personas' },
    { id: 'large', name: 'Grande', multiplier: 1.8, description: '3-4 personas' },
    { id: 'family', name: 'Familiar', multiplier: 2.2, description: '5-6 personas' },
  ];

  // 🔥 Cargar pizzas desde la BD real
  useEffect(() => {
    const loadPizzas = async () => {
      try {
        setLoading(true);
        const data = await getClassicPizzas();
        setClassicPizzas(data);
      } catch {
        Alert.alert('Error', 'No se pudieron cargar las pizzas desde la base de datos.');
      } finally {
        setLoading(false);
      }
    };
    loadPizzas();
  }, []);

  const totalPrice =
    selectedPizza && selectedSize
      ? (selectedPizza.base_price * selectedSize.multiplier).toFixed(2)
      : '0.00';

  const handleSelectSize = (size: any) => {
    setSelectedSize(size);
    Animated.spring(imageScaleAnim, {
      toValue: 0.6 + size.multiplier * 0.3,
      friction: 6,
      tension: 50,
      useNativeDriver: true,
    }).start();
  };

  const handleSelectPizza = (pizza: any) => {
    setSelectedPizza(pizza);
    setSelectedSize(null);
    imageScaleAnim.setValue(1);
    setModalVisible(true);

    Animated.parallel([
      Animated.spring(modalScaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(modalFadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeModal = () => {
    Animated.parallel([
      Animated.spring(modalScaleAnim, {
        toValue: 0.8,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(modalFadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setModalVisible(false);
      setSelectedPizza(null);
      setSelectedSize(null);
      imageScaleAnim.setValue(1);
    });
  };

  const animateAddToCart = () => {
    Animated.sequence([
      Animated.timing(cartAnim, { toValue: 1.5, duration: 200, useNativeDriver: true }),
      Animated.timing(cartAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    flyingPizzaAnim.setValue(0);
    Animated.timing(flyingPizzaAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  const handleAddToCart = async () => {
    if (!user) return Alert.alert('Error', 'Debes iniciar sesión.');
    if (!selectedPizza || !selectedSize) return Alert.alert('Selecciona pizza y tamaño.');

    try {
      setLoading(true);
      await addPizzaToCart({
        userId: user.id,
        pizzaName: selectedPizza.name,
        size: selectedSize.name,
        total: Number(totalPrice),
        ingredients: [], // Clásicas sin personalización
      });

      animateAddToCart();
      setCartItems(prev => prev + 1);

      Alert.alert('✅ Pizza agregada', `${selectedPizza.name} añadida al carrito`, [
        { text: 'Ver carrito', onPress: () => navigation.navigate('Cart') },
        { text: 'Seguir viendo', style: 'cancel', onPress: closeModal },
      ]);
    } catch (err: any) {
      console.error('Error al agregar pizza:', err.message);
      Alert.alert('Error', 'No se pudo agregar la pizza.');
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#5B0A0A" />
        <Text style={{ marginTop: 10, color: '#5B0A0A' }}>Cargando pizzas...</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>PizzaSO</Text>
          <Text style={styles.tagline}>Sabor Original</Text>
        </View>

        <TouchableOpacity style={styles.cartContainer} onPress={() => navigation.navigate('Cart')}>
          <Animated.View style={{ transform: [{ scale: cartAnim }] }}>
            <Image source={require('../../../assets/cart-icon.png')} style={styles.cartIcon} />
          </Animated.View>
          {cartItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Elige tu Pizza</Text>
          <Text style={styles.sectionSubtitle}>Toca una pizza para personalizarla</Text>

          <View style={styles.pizzasGrid}>
            {classicPizzas.map((pizza) => (
              <TouchableOpacity
                key={pizza.id}
                style={styles.pizzaOptionCard}
                onPress={() => handleSelectPizza(pizza)}
              >
                <Image source={{ uri: pizza.image_url }} style={styles.pizzaOptionImage} />
                <View style={styles.pizzaOptionInfo}>
                  <Text style={styles.pizzaOptionName}>{pizza.name}</Text>
                  <Text style={styles.pizzaOptionPrice}>${pizza.base_price.toFixed(2)}</Text>
                  {pizza.badge && (
                    <View
                      style={[
                        styles.badge,
                        pizza.badge.includes('🔥') && styles.badgeHot,
                        pizza.badge.includes('🌱') && styles.badgeHealthy,
                      ]}
                    >
                      <Text style={styles.badgeText}>{pizza.badge}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>🍕 Pizzas Clásicas</Text>
          <Text style={styles.infoText}>
            Selecciona tu pizza favorita y personaliza el tamaño según tus necesidades.
            Todas nuestras pizzas están hechas con ingredientes frescos y de la más alta calidad.
          </Text>
        </View>
      </ScrollView>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="none" onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalContainer, { opacity: modalFadeAnim, transform: [{ scale: modalScaleAnim }] }]}
          >
            {selectedPizza && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Personalizar Pizza</Text>
                  <TouchableOpacity onPress={closeModal}>
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.pizzaInfoSection}>
                  <Text style={styles.pizzaName}>{selectedPizza.name}</Text>
                  <Animated.Image
                    source={{ uri: selectedPizza.image_url }}
                    style={[styles.pizzaImage, { transform: [{ scale: imageScaleAnim }] }]}
                  />

                  <Text style={styles.sizesTitle}>Selecciona el Tamaño</Text>
                  <View style={styles.sizesGrid}>
                    {pizzaSizes.map((size) => (
                      <TouchableOpacity
                        key={size.id}
                        style={[styles.sizeCard, selectedSize?.id === size.id && styles.sizeCardSelected]}
                        onPress={() => handleSelectSize(size)}
                      >
                        <Text style={styles.sizeText}>{size.name}</Text>
                        <Text style={styles.sizeDesc}>{size.description}</Text>
                        <Text style={styles.sizePrice}>
                          ${(selectedPizza.base_price * size.multiplier).toFixed(2)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={[styles.addToCartButton, !selectedSize && { backgroundColor: '#CCC' }]}
                    disabled={!selectedSize}
                    onPress={handleAddToCart}
                  >
                    <Text style={styles.addToCartText}>🛒 Agregar por ${totalPrice}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={closeModal} style={styles.cancelButton}>
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* Animación de pizza volando */}
      <Animated.View
        style={[
          styles.flyingPizza,
          {
            opacity: flyingPizzaAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0] }),
            transform: [
              { translateY: flyingPizzaAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -100] }) },
              { translateX: flyingPizzaAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 100] }) },
              { scale: flyingPizzaAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }) },
            ],
          },
        ]}
      >
        {selectedPizza && <Image source={{ uri: selectedPizza.image_url }} style={styles.flyingPizzaImage} />}
      </Animated.View>
    </View>
  );
};

// 🎨 Estilos idénticos a tu versión original (no se tocó paleta ni layout)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    backgroundColor: '#5B0A0A',
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: { alignItems: 'flex-start' },
  logo: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', letterSpacing: 1 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  cartContainer: { position: 'relative', padding: 10 },
  cartIcon: { width: 28, height: 28, tintColor: '#FFFFFF' },
  cartBadge: {
    position: 'absolute', top: 5, right: 5, backgroundColor: '#FF6B6B',
    borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center',
  },
  cartBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  scrollContent: { paddingBottom: 30 },
  section: { paddingHorizontal: 20, paddingVertical: 25 },
  sectionTitle: { fontSize: 24, fontWeight: 'bold', color: '#5B0A0A', textAlign: 'center', marginBottom: 8 },
  sectionSubtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 25 },
  pizzasGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  pizzaOptionCard: {
    width: (width - 60) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  pizzaOptionImage: { width: 100, height: 100, marginBottom: 12 },
  pizzaOptionInfo: { alignItems: 'center' },
  pizzaOptionName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  pizzaOptionPrice: { fontSize: 18, fontWeight: 'bold', color: '#5B0A0A', marginBottom: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  badgeHot: { backgroundColor: '#FF6B6B' },
  badgeHealthy: { backgroundColor: '#4ECDC4' },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#FFFFFF' },
  infoSection: {
    backgroundColor: '#F8F9FA', marginHorizontal: 20, padding: 20, borderRadius: 15, marginTop: 10,
  },
  infoTitle: { fontSize: 18, fontWeight: 'bold', color: '#5B0A0A', marginBottom: 8 },
  infoText: { fontSize: 14, color: '#666', lineHeight: 20 },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  modalContainer: {
    width: '100%', maxHeight: '80%', backgroundColor: '#FFFFFF', borderRadius: 25,
    overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3, shadowRadius: 20, elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#5B0A0A', paddingHorizontal: 20, paddingVertical: 15,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  closeButtonText: { fontSize: 20, color: '#FFFFFF', fontWeight: 'bold' },
  pizzaInfoSection: { padding: 20 },
  pizzaName: { fontSize: 22, fontWeight: 'bold', color: '#5B0A0A', marginBottom: 20, textAlign: 'center' },
  pizzaImage: { width: 180, height: 180, alignSelf: 'center', marginBottom: 20 },
  sizesTitle: { fontSize: 18, fontWeight: 'bold', color: '#5B0A0A', textAlign: 'center', marginBottom: 15 },
  sizesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  sizeCard: {
    width: (width - 100) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sizeCardSelected: {
    borderColor: '#5B0A0A', backgroundColor: '#FFF5F5',
    shadowColor: '#5B0A0A', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 6,
  },
  sizeText: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  sizeDesc: { fontSize: 12, color: '#666', marginBottom: 6, textAlign: 'center' },
  sizePrice: { fontSize: 16, fontWeight: 'bold', color: '#5B0A0A' },
  addToCartButton: {
    backgroundColor: '#5B0A0A', borderRadius: 15, paddingVertical: 18,
    alignItems: 'center', marginBottom: 12,
    shadowColor: '#5B0A0A', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  addToCartText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  cancelButton: {
    backgroundColor: 'transparent', borderRadius: 15, paddingVertical: 15,
    alignItems: 'center', borderWidth: 2, borderColor: '#E8E8E8',
  },
  cancelButtonText: { color: '#666', fontSize: 16, fontWeight: '600' },
  flyingPizza: { position: 'absolute', top: '50%', left: '50%', zIndex: 1000 },
  flyingPizzaImage: { width: 60, height: 60 },
});

export default PizzaSizeScreen;
