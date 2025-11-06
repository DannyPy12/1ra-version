// components/superadmin/CommissionManagementScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  SafeAreaView,
  TextInput,
  Alert,
  Switch,
  RefreshControl,
  Modal,
  Platform,
  Image,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

const { width, height } = Dimensions.get('window');

type CommissionManagementScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'CommissionManagement'
>;

type Props = {
  navigation: CommissionManagementScreenNavigationProp;
};

type Restaurant = {
  id: string;
  name: string;
  owner: string;
  commissionRate: number;
  isActive: boolean;
  totalSales: number;
  commissionPaid: number;
  joinDate: string;
  performance: 'high' | 'medium' | 'low';
};

const CommissionManagementScreen: React.FC<Props> = ({ navigation }) => {
  const { logout } = useAuth();
  const [menuVisible, setMenuVisible] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([
    {
      id: '1',
      name: 'Pizzas El Italiano',
      owner: 'Giovanni Rossi',
      commissionRate: 15,
      isActive: true,
      totalSales: 15420,
      commissionPaid: 2313,
      joinDate: '2023-05-15',
      performance: 'high',
    },
    {
      id: '2',
      name: 'La Piazza',
      owner: 'María González',
      commissionRate: 15,
      isActive: true,
      totalSales: 8920,
      commissionPaid: 1338,
      joinDate: '2023-08-22',
      performance: 'medium',
    },
    // ... más restaurantes
  ]);

  const [defaultCommission, setDefaultCommission] = useState(15);
  const [editingRestaurant, setEditingRestaurant] = useState<string | null>(null);
  const [tempCommission, setTempCommission] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'high': return '#2ecc71';
      case 'medium': return '#f39c12';
      case 'low': return '#e74c3c';
      default: return '#7F8C8D';
    }
  };

  const getPerformanceText = (performance: string) => {
    switch (performance) {
      case 'high': return 'Alto';
      case 'medium': return 'Medio';
      case 'low': return 'Bajo';
      default: return 'N/A';
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('🔄 Actualizado', 'Los datos han sido actualizados');
    }, 1500);
  };

  const filteredRestaurants = restaurants
    .filter(restaurant => {
      const matchesSearch = 
        restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.owner.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = 
        activeFilter === 'all' || 
        (activeFilter === 'active' && restaurant.isActive) ||
        (activeFilter === 'inactive' && !restaurant.isActive);
      
      return matchesSearch && matchesStatus;
    });

  const totalCommission = restaurants.reduce((sum, rest) => sum + rest.commissionPaid, 0);
  const activeRestaurants = restaurants.filter(rest => rest.isActive).length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity 
            onPress={() => setMenuVisible(true)} 
            style={styles.headerIconBtn}
          >
            <Ionicons name="menu" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity onPress={logout} style={styles.headerIconBtn}>
            <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.headerTitle}>Gestión de Comisiones</Text>
          <Text style={styles.headerSubtitle}>Configuración de porcentajes</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.body}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#5B0A0A']}
            tintColor="#5B0A0A"
          />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Configuración Global */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configuración Global</Text>
          <View style={styles.settingCard}>
            <View style={styles.settingHeader}>
              <Ionicons name="settings" size={20} color="#5B0A0A" />
              <Text style={styles.settingLabel}>Comisión por Defecto</Text>
            </View>
            <Text style={styles.settingDescription}>
              Porcentaje aplicado automáticamente a nuevos restaurantes
            </Text>
            
            <View style={styles.commissionControl}>
              <View style={styles.commissionInputWrapper}>
                <TextInput
                  style={styles.commissionInput}
                  value={defaultCommission.toString()}
                  onChangeText={(text) => {
                    const value = parseInt(text) || 0;
                    if (value >= 0 && value <= 100) {
                      setDefaultCommission(value);
                    }
                  }}
                  keyboardType="numeric"
                  maxLength={3}
                />
                <Text style={styles.percentSymbol}>%</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Resumen */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumen General</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="business-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{restaurants.length}</Text>
              <Text style={styles.statLabel}>Total Restaurantes</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{activeRestaurants}</Text>
              <Text style={styles.statLabel}>Activos</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cash-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>${totalCommission.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Comisiones</Text>
            </View>
          </View>
        </View>

        {/* Búsqueda y Filtros */}
        <View style={styles.section}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#7F8C8D" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar restaurante o propietario..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#7F8C8D"
            />
          </View>

          <View style={styles.filterContainer}>
            {['all', 'active', 'inactive'].map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterBtn,
                  activeFilter === filter && styles.filterBtnActive,
                ]}
                onPress={() => setActiveFilter(filter as any)}
              >
                <Text style={[
                  styles.filterBtnText,
                  activeFilter === filter && styles.filterBtnTextActive,
                ]}>
                  {filter === 'all' ? 'Todos' : filter === 'active' ? 'Activos' : 'Inactivos'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Lista de Restaurantes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Restaurantes ({filteredRestaurants.length})</Text>
          
          {filteredRestaurants.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="restaurant-outline" size={64} color="#BDC3C7" />
              <Text style={styles.emptyStateTitle}>No hay restaurantes</Text>
              <Text style={styles.emptyStateText}>
                No se encontraron restaurantes con los filtros aplicados
              </Text>
            </View>
          ) : (
            filteredRestaurants.map((restaurant) => (
              <View key={restaurant.id} style={[
                styles.restaurantCard,
                !restaurant.isActive && styles.inactiveCard
              ]}>
                <View style={styles.restaurantHeader}>
                  <View style={styles.restaurantInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.restaurantName}>{restaurant.name}</Text>
                      <View style={[
                        styles.performanceBadge,
                        { backgroundColor: getPerformanceColor(restaurant.performance) }
                      ]}>
                        <Text style={styles.performanceBadgeText}>
                          {getPerformanceText(restaurant.performance)}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.ownerName}>
                      <Ionicons name="person" size={12} color="#7F8C8D" /> {restaurant.owner}
                    </Text>
                  </View>
                  <View style={styles.statusContainer}>
                    <Switch
                      value={restaurant.isActive}
                      onValueChange={() => {}}
                      trackColor={{ false: '#767577', true: '#81b0ff' }}
                      thumbColor={restaurant.isActive ? '#5B0A0A' : '#f4f3f4'}
                    />
                    <Text style={[
                      styles.statusText,
                      restaurant.isActive ? styles.statusActive : styles.statusInactive
                    ]}>
                      {restaurant.isActive ? 'Activo' : 'Inactivo'}
                    </Text>
                  </View>
                </View>

                {/* Estadísticas */}
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Ventas Totales</Text>
                    <Text style={styles.statValue}>${restaurant.totalSales.toFixed(2)}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Comisión Pagada</Text>
                    <Text style={styles.statValue}>${restaurant.commissionPaid.toFixed(2)}</Text>
                  </View>
                </View>

                {/* Comisión */}
                <View style={styles.commissionSection}>
                  <Text style={styles.commissionLabel}>Tasa de Comisión</Text>
                  <View style={styles.commissionDisplay}>
                    <Text style={styles.commissionValue}>{restaurant.commissionRate}%</Text>
                    <TouchableOpacity style={styles.editButton}>
                      <Ionicons name="create" size={18} color="#5B0A0A" />
                      <Text style={styles.editButtonText}>Editar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Menú Hamburguesa Lateral */}
      <Modal visible={menuVisible} transparent animationType="fade">
        <View style={styles.menuOverlay}>
          <TouchableOpacity 
            style={styles.menuBackdrop} 
            activeOpacity={1} 
            onPress={() => setMenuVisible(false)} 
          />
          <View style={styles.menu}>
            <TouchableOpacity
              style={styles.menuCloseFab}
              onPress={() => setMenuVisible(false)}
            >
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.menuTitle}>Navegación</Text>

            <TouchableOpacity
              style={styles.menuItemSidebar}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('SuperAdminDashboard');
              }}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="home-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Dashboard</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemSidebar}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('UsageStats');
              }}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="stats-chart-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Estadísticas</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemSidebar}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('PizzaReport');
              }}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="pizza-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Reporte Pizzas</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemSidebar}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('BillingReport');
              }}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="cash-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Montos a Cobrar</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItemSidebar, styles.activeMenuItem]}
              onPress={() => setMenuVisible(false)}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="business-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Comisiones</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.logoutRow} onPress={logout}>
              <Ionicons name="log-out-outline" size={20} color="#e74c3c" />
              <Text style={styles.logoutText}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#5B0A0A',
    height: height * 0.25,
    justifyContent: 'flex-end',
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    paddingHorizontal: 20,
  },
  headerTopRow: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 54 : 44,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  logo: {
    width: 35,
    height: 35,
    tintColor: '#FFFFFF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 14,
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 22,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 12,
  },
  settingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginLeft: 8,
  },
  settingDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 16,
    lineHeight: 20,
  },
  commissionControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  commissionInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#E9ECEF',
  },
  commissionInput: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    minWidth: 50,
  },
  percentSymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginLeft: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#2C3E50',
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#E6E6E6',
  },
  filterBtnActive: {
    backgroundColor: '#5B0A0A',
  },
  filterBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
  },
  filterBtnTextActive: {
    color: '#fff',
  },
  restaurantCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  inactiveCard: {
    opacity: 0.7,
    backgroundColor: '#F8F9FA',
  },
  restaurantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  restaurantInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginRight: 8,
  },
  performanceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  performanceBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  ownerName: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  statusContainer: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  statusActive: {
    color: '#2ecc71',
  },
  statusInactive: {
    color: '#e74c3c',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ECF0F1',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#7F8C8D',
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
  },
  commissionSection: {
    marginBottom: 16,
  },
  commissionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  commissionDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  commissionValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(91,10,10,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5B0A0A',
    marginLeft: 6,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    lineHeight: 20,
  },
  menuOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  menuBackdrop: {
    flex: 1,
  },
  menu: {
    width: width * 0.82,
    backgroundColor: '#FFFFFF',
    height: '100%',
    paddingTop: 54,
    paddingHorizontal: 16,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 14,
  },
  menuCloseFab: {
    position: 'absolute',
    top: 20,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#5B0A0A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  menuTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 14,
    marginTop: 10,
    paddingLeft: 4,
  },
  menuItemSidebar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#F1F1F1',
    backgroundColor: '#FFFFFF',
  },
  activeMenuItem: {
    backgroundColor: 'rgba(91,10,10,0.05)',
    borderColor: '#5B0A0A',
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(91,10,10,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#ECECEC',
    marginVertical: 12,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  logoutText: {
    marginLeft: 10,
    color: '#e74c3c',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default CommissionManagementScreen;