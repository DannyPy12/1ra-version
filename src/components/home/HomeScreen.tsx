import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  StatusBar,
  Modal
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { logout as backendLogout } from '../../Backend/auth/logout';
import { useAuth } from '../../context/AuthContext';


type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

type Props = {
  navigation: HomeScreenNavigationProp;
};

const { width, height } = Dimensions.get('window');

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const pizzaOptions = [
    {
      id: 1,
      title: "Personalizada",
      description: "Crea tu pizza desde cero con ingredientes ilimitados. Selecciona masa, salsa, queso y todos los toppings que desees.",
      price: "Desde $8.99",
      image: require('../../../assets/pizzacustom1.png'),
      onPress: () => navigation.navigate('PizzaBuilder'),
      color: '#5B0A0A',
      badge: "CREATIVO"
    },
    {
      id: 2,
      title: "Pizzas Clásicas",
      description: "Elige entre nuestras recetas clásicas favoritas. Pepperoni, Hawaiana, Margherita y más, en todos los tamaños.",
      price: "Desde $10.00",
      image: require('../../../assets/PIZZAPEPERONI.png'),
      onPress: () => navigation.navigate('PizzaSize'),
      color: '#C41E3A',
      badge: "CLÁSICAS"
    }
  ];

  const navigateToCart = () => {
    navigation.navigate('Cart');
  };

const handleLogout = async () => {
  try {
    setShowUserMenu(false);
    await backendLogout(); // 🔥 Cierra sesión real en Supabase
    await logout(); // 🔥 Limpia el contexto local
    // No navegamos manualmente: AppNavigator cambiará a Login automáticamente
  } catch (err) {
    console.error('Error al cerrar sesión:', err);
  }
};



  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />

      {/* Header Minimalista */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.userInfo}
            onPress={() => setShowUserMenu(true)}
          >
            <View style={styles.userAvatar}>
              <Text style={styles.userInitial}>
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>
            <View style={styles.userTextContainer}>
              <Text style={styles.welcomeText}>Hola, {user?.name}</Text>
              <Text style={styles.subtitle}>Bienvenido de vuelta</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity onPress={navigateToCart} style={styles.cartButton}>
            <Image
              source={require('../../../assets/cart-icon.png')}
              style={styles.cartIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Section Minimalista */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Crea Tu Pizza Perfecta</Text>
          <Text style={styles.heroSubtitle}>Diseña la pizza de tus sueños con ingredientes frescos y de calidad</Text>
        </View>

        {/* Pizza Options - Diseño Mejorado */}
        <View style={styles.pizzaGrid}>
          {pizzaOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={styles.pizzaCard}
              onPress={option.onPress}
              activeOpacity={0.9}
            >
              <View style={styles.pizzaImageContainer}>
                <Image
                  source={option.image}
                  style={styles.pizzaImage}
                  resizeMode="cover"
                />
                <View style={[styles.typeBadge, { backgroundColor: option.color }]}>
                  <Text style={styles.typeBadgeText}>{option.badge}</Text>
                </View>
              </View>

              <View style={styles.pizzaInfo}>
                <View style={styles.pizzaHeader}>
                  <Text style={styles.pizzaName}>{option.title}</Text>
                  <View style={[styles.priceTag, { backgroundColor: option.color }]}>
                    <Text style={styles.priceTagText}>{option.price}</Text>
                  </View>
                </View>

                <Text style={styles.pizzaDescription}>{option.description}</Text>

                <View style={styles.pizzaFooter}>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: option.color }]}
                    onPress={option.onPress}
                  >
                    <Text style={styles.actionButtonText}>
                      {option.id === 1 ? 'Crear Pizza' : 'Ver Opciones'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Catálogo Section */}
        <View style={styles.catalogSection}>
          <View style={styles.catalogInfo}>
            <Text style={styles.catalogTitle}>Explora Nuestro Catálogo</Text>
            <Text style={styles.catalogDescription}>
              Descubre todos nuestros ingredientes premium y crea combinaciones únicas
            </Text>
          </View>
          <TouchableOpacity
            style={styles.catalogButton}
            onPress={() => navigation.navigate('Catalog')}
          >
            <Text style={styles.catalogButtonText}>Ver Catálogo Completo</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal del Menú de Usuario */}
      <Modal
        visible={showUserMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowUserMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowUserMenu(false)}
        >
          <View style={styles.userMenu}>
            <View style={styles.userMenuHeader}>
              <View style={styles.userAvatarLarge}>
                <Text style={styles.userInitialLarge}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.userMenuInfo}>
                <Text style={styles.userMenuName}>{user?.name || 'Usuario'}</Text>
                <Text style={styles.userMenuEmail}>{user?.email || 'usuario@ejemplo.com'}</Text>
              </View>
            </View>

            <View style={styles.menuSeparator} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleLogout}
            >
              <Text style={styles.menuItemText}>Cerrar Sesión</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeMenuButton}
              onPress={() => setShowUserMenu(false)}
            >
              <Text style={styles.closeMenuText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  header: {
    backgroundColor: '#5B0A0A',
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userTextContainer: {
    flex: 1,
  },
  userAvatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  userInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold'
  },
  welcomeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600'
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 2
  },
  cartButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  cartIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    paddingBottom: 30
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 25,
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    lineHeight: 20,
  },
  pizzaGrid: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  pizzaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  pizzaImageContainer: {
    position: 'relative',
    height: 180,
  },
  pizzaImage: {
    width: '100%',
    height: '100%',
  },
  typeBadge: {
    position: 'absolute',
    top: 15,
    left: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  typeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  pizzaInfo: {
    padding: 20,
  },
  pizzaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  pizzaName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50',
    flex: 1,
    marginRight: 10
  },
  priceTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  priceTagText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold'
  },
  pizzaDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    lineHeight: 20,
    marginBottom: 20,
  },
  pizzaFooter: {
    flexDirection: 'row',
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  catalogSection: {
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  catalogInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  catalogTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
    textAlign: 'center',
  },
  catalogDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    lineHeight: 20,
  },
  catalogButton: {
    backgroundColor: '#5B0A0A',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#5B0A0A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    width: '100%',
  },
  catalogButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  // Estilos del Modal de Usuario
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  userMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  userMenuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  userAvatarLarge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#5B0A0A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  userInitialLarge: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  userMenuInfo: {
    flex: 1,
  },
  userMenuName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  userMenuEmail: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  menuSeparator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 15,
  },
  menuItem: {
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#FFF5F5',
    marginBottom: 10,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5B0A0A',
    textAlign: 'center',
  },
  closeMenuButton: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  closeMenuText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
});

export default HomeScreen;