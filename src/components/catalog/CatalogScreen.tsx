import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, ScrollView, StatusBar, TextInput, Alert, Dimensions, ActivityIndicator
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { getIngredients } from '../../Backend/ingredients/getIngredients';

type CatalogScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Catalog'>;
type Props = { navigation: CatalogScreenNavigationProp };
const { width } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'all', name: 'Todos', icon: '🍕', color: '#e74c3c' },
  { id: 'dough', name: 'Masas', icon: '🥖', color: '#8B4513' },
  { id: 'sauce', name: 'Salsas', icon: '🍅', color: '#c0392b' },
  { id: 'cheese', name: 'Quesos', icon: '🧀', color: '#f39c12' },
  { id: 'meat', name: 'Carnes', icon: '🥓', color: '#e74c3c' },
  { id: 'vegetable', name: 'Verduras', icon: '🥬', color: '#27ae60' },
  { id: 'premium', name: 'Premium', icon: '⭐', color: '#9b59b6' },
];

export default function CatalogScreen({ navigation }: Props) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'popularity'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(true);

  // 🔥 Cargar ingredientes reales
  useEffect(() => {
    const loadIngredients = async () => {
      try {
        setLoading(true);
        const data = await getIngredients();
        setIngredients(data);
      } catch (err: any) {
        Alert.alert('Error', 'No se pudieron cargar los ingredientes: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    loadIngredients();
  }, []);

  // 🔍 Filtrar por búsqueda y categoría
  const filtered = ingredients.filter(ing => {
    const matchesCategory = selectedCategory === 'all' || ing.category === selectedCategory;
    const matchesSearch =
      ing.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ing.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // 🔢 Ordenar
  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'price': return a.price - b.price;
      case 'popularity': return (b.popularity || 0) - (a.popularity || 0);
      default: return a.name.localeCompare(b.name);
    }
  });

  const toggleAvailability = (id: string) => {
    setIngredients(prev =>
      prev.map(ing => ing.id === id ? { ...ing, available: !ing.available } : ing)
    );
  };

  const categoryStats = CATEGORIES.reduce((acc, cat) => {
    if (cat.id !== 'all') {
      acc[cat.id] = ingredients.filter(ing => ing.category === cat.id && ing.available).length;
    }
    return acc;
  }, {} as Record<string, number>);

  const renderGrid = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.ingredientCard, styles.ingredientCardGrid, !item.available && styles.ingredientCardDisabled]}
      onPress={() => toggleAvailability(item.id)}
      onLongPress={() =>
        Alert.alert(
          item.name,
          `${item.description}\n\nPrecio: $${item.price.toFixed(2)}\nPopularidad: ${item.popularity || 0}%`
        )
      }
    >
      <View style={styles.ingredientHeader}>
        <Image source={{ uri: item.image_url }} style={styles.ingredientImageGrid} />
        <TouchableOpacity
          style={[styles.availabilityToggle, { backgroundColor: item.available ? '#2ecc71' : '#e74c3c' }]}
        >
          <Ionicons name={item.available ? 'checkmark' : 'close'} size={16} color="#fff" />
        </TouchableOpacity>
      </View>
      <Text style={styles.ingredientName}>{item.name}</Text>
      <Text style={styles.ingredientDescription} numberOfLines={2}>
        {item.description}
      </Text>
      <View style={styles.ingredientFooter}>
        <Text style={styles.ingredientPrice}>${item.price.toFixed(2)}</Text>
        <View style={styles.popularityBadge}>
          <Ionicons name="flame" size={12} color="#e74c3c" />
          <Text style={styles.popularityText}>{item.popularity || 0}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderList = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.ingredientCard, styles.ingredientCardList, !item.available && styles.ingredientCardDisabled]}
      onPress={() => toggleAvailability(item.id)}
    >
      <View style={styles.ingredientListLeft}>
        <Image source={{ uri: item.image_url }} style={styles.ingredientImageList} />
        <View>
          <Text style={styles.ingredientName}>{item.name}</Text>
          <Text style={styles.ingredientDescription} numberOfLines={1}>
            {item.description}
          </Text>
        </View>
      </View>
      <View style={styles.ingredientListRight}>
        <Text style={styles.ingredientPrice}>${item.price.toFixed(2)}</Text>
        <View style={styles.popularityBadge}>
          <Ionicons name="flame" size={12} color="#e74c3c" />
          <Text style={styles.popularityText}>{item.popularity || 0}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#5B0A0A" />
        <Text style={{ marginTop: 10, color: '#5B0A0A' }}>Cargando ingredientes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Catálogo de Ingredientes</Text>
          <Text style={styles.subtitle}>Personaliza tu experiencia pizza</Text>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* 🔍 Búsqueda y Filtros */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#7f8c8d" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar ingredientes..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* 🔢 Categorías */}
        <Text style={styles.sectionTitle}>Categorías</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryButton, selectedCategory === cat.id && styles.categoryButtonSelected]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <View style={[styles.categoryIcon, { backgroundColor: cat.color }]}>
                <Text style={styles.categoryEmoji}>{cat.icon}</Text>
              </View>
              <Text
                style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextSelected]}
              >
                {cat.name}
              </Text>
              {cat.id !== 'all' && (
                <Text style={styles.categoryCount}>{categoryStats[cat.id] || 0}</Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 🔥 Lista de Ingredientes */}
        <FlatList
          data={sorted}
          renderItem={viewMode === 'grid' ? renderGrid : renderList}
          keyExtractor={item => item.id}
          numColumns={viewMode === 'grid' ? 2 : 1}
          scrollEnabled={false}
          key={viewMode}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      </ScrollView>

      {/* 🧀 Botón flotante */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigation.navigate('PizzaBuilder')}
      >
        <View style={styles.floatingButtonContent}>
          <FontAwesome5 name="pizza-slice" size={20} color="#fff" />
          <Text style={styles.floatingButtonText}>Crear Pizza</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

// 👇 Usa los mismos estilos que ya tienes (no los cambiamos)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    backgroundColor: '#5B0A0A', paddingTop: 50, paddingBottom: 20,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  headerContent: { paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)' },
  body: { flex: 1, padding: 15 },
  searchSection: { marginBottom: 20 },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, paddingHorizontal: 15, paddingVertical: 12,
    shadowColor: '#000', shadowOpacity: 0.1, elevation: 3,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: '#2c3e50' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
  categoriesContainer: { marginBottom: 20 },
  categoryButton: {
    alignItems: 'center', paddingHorizontal: 15, paddingVertical: 10,
    backgroundColor: '#fff', borderRadius: 15, marginRight: 10, borderWidth: 2, borderColor: 'transparent',
  },
  categoryButtonSelected: { borderColor: '#e74c3c', backgroundColor: '#fff5f5' },
  categoryIcon: {
    width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 5,
  },
  categoryEmoji: { fontSize: 18 },
  categoryText: { fontSize: 12, color: '#7f8c8d', fontWeight: '500', textAlign: 'center' },
  categoryTextSelected: { color: '#e74c3c', fontWeight: 'bold' },
  categoryCount: { fontSize: 10, color: '#7f8c8d', marginTop: 2 },
  ingredientCard: {
    backgroundColor: '#fff', borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.1, elevation: 3,
  },
  ingredientCardGrid: {
    flex: 1, margin: 5, padding: 15, maxWidth: (width - 40) / 2,
  },
  ingredientCardList: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, marginBottom: 10,
  },
  ingredientCardDisabled: { opacity: 0.6 },
  ingredientHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10,
  },
  ingredientImageGrid: { width: 60, height: 60, borderRadius: 10 },
  ingredientImageList: { width: 40, height: 40, borderRadius: 8, marginRight: 15 },
  ingredientName: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50', marginBottom: 4 },
  ingredientDescription: { fontSize: 12, color: '#7f8c8d', marginBottom: 10 },
  ingredientFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ingredientPrice: { fontSize: 16, color: '#e74c3c', fontWeight: 'bold' },
  popularityBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff5f5',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
  },
  popularityText: { fontSize: 10, color: '#e74c3c', fontWeight: 'bold', marginLeft: 2 },
  floatingButton: {
    position: 'absolute', bottom: 20, right: 20, backgroundColor: '#e74c3c',
    borderRadius: 25, paddingHorizontal: 20, paddingVertical: 15, elevation: 8,
  },
  floatingButtonContent: { flexDirection: 'row', alignItems: 'center' },
  floatingButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
});
