// components/superadmin/PizzaReportScreen.tsx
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

type PizzaReportScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'PizzaReport'
>;

type Props = {
  navigation: PizzaReportScreenNavigationProp;
};

type PizzaReport = {
  id: string;
  userName: string;
  userEmail: string;
  pizzaName: string;
  ingredients: string[];
  size: string;
  price: number;
  date: string;
  status: 'completed' | 'pending' | 'cancelled';
  preparationTime: number;
  rating?: number;
};

const PizzaReportScreen: React.FC<Props> = ({ navigation }) => {
  const { logout } = useAuth();
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending' | 'cancelled'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);

  const pizzaReports: PizzaReport[] = [
    {
      id: '1',
      userName: 'Juan Pérez',
      userEmail: 'juan@email.com',
      pizzaName: 'Pizza Personalizada',
      ingredients: ['Pepperoni', 'Queso Extra', 'Champiñones', 'Aceitunas'],
      size: 'Mediana',
      price: 18.99,
      date: '2024-01-15 14:30',
      status: 'completed',
      preparationTime: 25,
      rating: 5,
    },
    {
      id: '2',
      userName: 'María García',
      userEmail: 'maria@email.com',
      pizzaName: 'Pizza Vegetariana Premium',
      ingredients: ['Pimientos', 'Cebolla', 'Aceitunas', 'Espinacas', 'Tomates'],
      size: 'Grande',
      price: 22.50,
      date: '2024-01-15 13:15',
      status: 'completed',
      preparationTime: 20,
      rating: 4,
    },
    // ... más reportes
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#2ecc71';
      case 'pending': return '#f39c12';
      case 'cancelled': return '#e74c3c';
      default: return '#7F8C8D';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completada';
      case 'pending': return 'Pendiente';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('🔄 Actualizado', 'Los datos de pizzas han sido actualizados');
    }, 1500);
  };

  const filteredReports = pizzaReports
    .filter(report => {
      const matchesSearch = 
        report.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.pizzaName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

  const totalRevenue = pizzaReports.reduce((sum, report) => sum + report.price, 0);
  const totalPizzas = pizzaReports.length;
  const completedPizzas = pizzaReports.filter(r => r.status === 'completed').length;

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
          <Text style={styles.headerTitle}>Reporte de Pizzas</Text>
          <Text style={styles.headerSubtitle}>Pizzas generadas por usuarios</Text>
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
        {/* Estadísticas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumen General</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="pizza-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{totalPizzas}</Text>
              <Text style={styles.statLabel}>Total Pizzas</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cash-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>${totalRevenue.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Ingresos</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{completedPizzas}</Text>
              <Text style={styles.statLabel}>Completadas</Text>
            </View>
          </View>
        </View>

        {/* Búsqueda y Filtros */}
        <View style={styles.section}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#7F8C8D" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar usuario o pizza..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#7F8C8D"
            />
          </View>

          <View style={styles.filterContainer}>
            {['all', 'completed', 'pending', 'cancelled'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterBtn,
                  statusFilter === status && styles.filterBtnActive,
                ]}
                onPress={() => setStatusFilter(status as any)}
              >
                <Text style={[
                  styles.filterBtnText,
                  statusFilter === status && styles.filterBtnTextActive,
                ]}>
                  {status === 'all' ? 'Todos' : getStatusText(status)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Lista de Pizzas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Pizzas Generadas ({filteredReports.length})
          </Text>
          
          {filteredReports.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="pizza-outline" size={64} color="#BDC3C7" />
              <Text style={styles.emptyStateTitle}>No hay pizzas</Text>
              <Text style={styles.emptyStateText}>
                No se encontraron pizzas con los filtros aplicados
              </Text>
            </View>
          ) : (
            filteredReports.map((report) => (
              <TouchableOpacity
                key={report.id}
                style={styles.reportCard}
                onPress={() => setSelectedReport(
                  selectedReport === report.id ? null : report.id
                )}
                activeOpacity={0.7}
              >
                <View style={styles.reportHeader}>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{report.userName}</Text>
                    <Text style={styles.userEmail}>{report.userEmail}</Text>
                    <Text style={styles.pizzaName}>{report.pizzaName}</Text>
                  </View>
                  <View style={styles.statusSection}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(report.status) }]}>
                      <Text style={styles.statusText}>{getStatusText(report.status)}</Text>
                    </View>
                    <Text style={styles.priceText}>${report.price.toFixed(2)}</Text>
                  </View>
                </View>

                <View style={styles.pizzaDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Ionicons name="resize" size={14} color="#7F8C8D" />
                      <Text style={styles.detailLabel}>Tamaño: </Text>
                      <Text style={styles.detailValue}>{report.size}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="time" size={14} color="#7F8C8D" />
                      <Text style={styles.detailLabel}>Preparación: </Text>
                      <Text style={styles.detailValue}>{report.preparationTime}min</Text>
                    </View>
                  </View>
                  
                  <View style={styles.ingredientsSection}>
                    <Text style={styles.ingredientsLabel}>Ingredientes:</Text>
                    <View style={styles.ingredientsGrid}>
                      {report.ingredients.slice(0, 3).map((ingredient, index) => (
                        <View key={index} style={styles.ingredientTag}>
                          <Text style={styles.ingredientText}>{ingredient}</Text>
                        </View>
                      ))}
                      {report.ingredients.length > 3 && (
                        <View style={styles.moreIngredientsTag}>
                          <Text style={styles.moreIngredientsText}>
                            +{report.ingredients.length - 3}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>

                {selectedReport === report.id && (
                  <View style={styles.expandedDetails}>
                    <View style={styles.fullIngredients}>
                      <Text style={styles.fullIngredientsLabel}>Todos los Ingredientes:</Text>
                      <View style={styles.fullIngredientsGrid}>
                        {report.ingredients.map((ingredient, index) => (
                          <View key={index} style={styles.fullIngredientTag}>
                            <Ionicons name="checkmark" size={12} color="#2ecc71" />
                            <Text style={styles.fullIngredientText}>{ingredient}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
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
              style={[styles.menuItemSidebar, styles.activeMenuItem]}
              onPress={() => setMenuVisible(false)}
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
              style={styles.menuItemSidebar}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('CommissionManagement');
              }}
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

// Los estilos son muy similares a los anteriores, manteniendo la misma estructura
// Solo cambiarían algunos colores específicos y ajustes menores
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
  reportCard: {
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
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  pizzaName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5B0A0A',
  },
  statusSection: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  priceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  pizzaDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    marginLeft: 4,
    marginRight: 2,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2C3E50',
  },
  ingredientsSection: {
    marginBottom: 12,
  },
  ingredientsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  ingredientsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  ingredientTag: {
    backgroundColor: 'rgba(91,10,10,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  ingredientText: {
    fontSize: 11,
    color: '#5B0A0A',
    fontWeight: '500',
  },
  moreIngredientsTag: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moreIngredientsText: {
    fontSize: 11,
    color: '#7F8C8D',
    fontWeight: '500',
  },
  expandedDetails: {
    borderTopWidth: 1,
    borderTopColor: '#ECF0F1',
    paddingTop: 12,
    marginTop: 8,
  },
  fullIngredients: {
    marginBottom: 12,
  },
  fullIngredientsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  fullIngredientsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fullIngredientTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  fullIngredientText: {
    fontSize: 11,
    color: '#2ecc71',
    fontWeight: '500',
    marginLeft: 4,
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

export default PizzaReportScreen;