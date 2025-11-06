import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList,
  Alert, Image, Animated, Dimensions, StatusBar
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { getIngredients } from '../../Backend/pizzas/getIngredients';
import { addPizzaToCart } from '../../Backend/pizzas/addPizzaToCart';
import { Ingredient } from '../../types';

const { width } = Dimensions.get('window');
const GAP = 8;
const COLUMNS = 3;
const ITEM_WIDTH = Math.floor((width - 40 - (GAP * (COLUMNS + 1))) / COLUMNS);

const PizzaBuilderScreen: React.FC<{ navigation: StackNavigationProp<RootStackParamList, 'PizzaBuilder'> }> = ({ navigation }) => {
  const { user } = useAuth();
  const [selectedIngredients, setSelectedIngredients] = useState<Ingredient[]>([]);
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [selectedSize, setSelectedSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(false);

  const buttonScaleAnims = useRef<Map<string, Animated.Value>>(new Map()).current;
  const sizeMultipliers = { small: 0.8, medium: 1.0, large: 1.3 };
  const sizePrices = { small: 0, medium: 2, large: 4 };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getIngredients();
        setAllIngredients(data);
      } catch {
        Alert.alert('Error', 'No se pudieron cargar los ingredientes desde la base de datos.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredIngredients = activeCategory === 'all'
    ? allIngredients
    : allIngredients.filter(ing => ing.category === activeCategory);

  const addIngredient = (ingredient: Ingredient) => {
    const btnAnim = buttonScaleAnims.get(ingredient.id) || new Animated.Value(1);
    buttonScaleAnims.set(ingredient.id, btnAnim);
    Animated.sequence([
      Animated.timing(btnAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.timing(btnAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
    setSelectedIngredients(prev => [...prev, ingredient]);
  };

  const removeIngredient = (id: string) =>
    setSelectedIngredients(prev => prev.filter(ing => ing.id !== id));

  const clearPizza = () => {
    setSelectedIngredients([]);
    setSelectedSize('medium');
  };

  const getBasePrice = () => 8.00;
  const getPizzaPrice = () => {
    const base = getBasePrice();
    const ing = selectedIngredients.reduce((sum, ing) => sum + ing.price, 0);
    const sizeExtra = sizePrices[selectedSize];
    return (base + ing + sizeExtra) * sizeMultipliers[selectedSize];
  };

  const getPizzaName = () => {
    const count = selectedIngredients.length;
    if (count === 0) return 'Pizza Personalizada';
    if (count <= 3) return 'Pizza Simple';
    if (count <= 6) return 'Pizza Especial';
    return 'Pizza Supreme';
  };

  const handleAddToCart = async () => {
    if (!user) return Alert.alert('Error', 'Debes iniciar sesión.');
    if (selectedIngredients.length === 0)
      return Alert.alert('Pizza incompleta', 'Agrega al menos un ingrediente.');

    try {
      setLoading(true);
      await addPizzaToCart({
        userId: user.id,
        pizzaName: getPizzaName(),
        size: selectedSize,
        total: getPizzaPrice(),
        ingredients: selectedIngredients,
      });

      Alert.alert('✅ Pizza agregada', 'Se guardó correctamente en tu carrito.', [
        { text: 'Ver carrito', onPress: () => navigation.navigate('Cart') },
        { text: 'Seguir creando', style: 'cancel' },
      ]);
      clearPizza();
    } catch (err: any) {
      console.error('Error al guardar pizza:', err.message);
      Alert.alert('Error', 'No se pudo guardar la pizza.');
    } finally {
      setLoading(false);
    }
  };

  const IngredientButton: React.FC<{ item: Ingredient }> = ({ item }) => {
    const isSelected = selectedIngredients.some(ing => ing.id === item.id);
    const scaleAnim = buttonScaleAnims.get(item.id) || new Animated.Value(1);
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }], width: ITEM_WIDTH }}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.ingredientButton, isSelected && styles.ingredientSelected]}
          onPress={() => isSelected ? removeIngredient(item.id) : addIngredient(item)}
        >
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={styles.ingredientImage} />
          ) : (
            <View style={styles.placeholder}><Text>{item.name[0]}</Text></View>
          )}
          <Text style={[styles.ingredientName, isSelected && styles.textWhite]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.price, isSelected && styles.textWhite]}>
            +${item.price.toFixed(2)}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Creador de Pizza</Text>
        <Text style={styles.subtitle}>Diseña tu pizza perfecta 🍕</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tamaño</Text>
          <View style={styles.sizeRow}>
            {(['small', 'medium', 'large'] as const).map(sz => (
              <TouchableOpacity
                key={sz}
                style={[styles.sizeButton, selectedSize === sz && styles.sizeButtonSelected]}
                onPress={() => setSelectedSize(sz)}
              >
                <Ionicons name="pizza" size={22} color={selectedSize === sz ? '#fff' : '#e74c3c'} />
                <Text style={[styles.sizeText, selectedSize === sz && styles.textWhite]}>
                  {sz === 'small' ? 'Chica' : sz === 'medium' ? 'Mediana' : 'Grande'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredientes</Text>
          <FlatList
            data={filteredIngredients}
            renderItem={({ item }) => <IngredientButton item={item} />}
            keyExtractor={(i) => i.id}
            numColumns={COLUMNS}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.total}>Total: ${getPizzaPrice().toFixed(2)}</Text>
        <TouchableOpacity
          style={[styles.addButton, selectedIngredients.length === 0 && { backgroundColor: '#bbb' }]}
          onPress={handleAddToCart}
          disabled={selectedIngredients.length === 0 || loading}
        >
          <Ionicons name="cart" size={20} color="#fff" />
          <Text style={styles.addText}>Agregar al carrito</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { backgroundColor: '#5B0A0A', paddingTop: 40, paddingBottom: 16, alignItems: 'center' },
  title: { fontSize: 26, color: '#fff', fontWeight: 'bold' },
  subtitle: { fontSize: 14, color: '#f5f5f5' },
  scrollContent: { padding: 16, paddingBottom: 150 },
  section: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 8 },
  sizeRow: { flexDirection: 'row', justifyContent: 'space-around' },
  sizeButton: { backgroundColor: '#f8f9fa', padding: 14, borderRadius: 10, alignItems: 'center', width: 90 },
  sizeButtonSelected: { backgroundColor: '#e74c3c' },
  sizeText: { fontSize: 13, fontWeight: '700', color: '#2c3e50', marginTop: 4 },
  textWhite: { color: '#fff' },
  ingredientButton: { alignItems: 'center', backgroundColor: '#fff', padding: 10, borderRadius: 12, margin: GAP, borderWidth: 1, borderColor: '#eee', minHeight: 130, justifyContent: 'space-between' },
  ingredientSelected: { backgroundColor: '#e74c3c' },
  ingredientImage: { width: 70, height: 70, borderRadius: 50 },
  placeholder: { width: 70, height: 70, borderRadius: 50, backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  ingredientName: { fontSize: 13, fontWeight: '700', color: '#2c3e50' },
  price: { fontSize: 12, color: '#e74c3c' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 16, borderTopWidth: 1, borderTopColor: '#ddd', alignItems: 'center' },
  total: { fontSize: 20, fontWeight: '800', color: '#e74c3c', marginBottom: 10 },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#e74c3c', paddingVertical: 12, borderRadius: 25, width: '90%' },
  addText: { color: '#fff', fontWeight: '700', marginLeft: 8, fontSize: 15 },
});

export default PizzaBuilderScreen;
