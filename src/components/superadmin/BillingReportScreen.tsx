// components/superadmin/BillingReportScreen.tsx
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

type BillingReportScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'BillingReport'
>;

type Props = {
  navigation: BillingReportScreenNavigationProp;
};

type BillingRecord = {
  id: string;
  restaurantName: string;
  period: string;
  totalSales: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'pending' | 'paid' | 'overdue';
  dueDate: string;
  contactEmail: string;
  phone: string;
};

const BillingReportScreen: React.FC<Props> = ({ navigation }) => {
  const { logout } = useAuth();
  const [menuVisible, setMenuVisible] = useState(false);
  const [timeFilter, setTimeFilter] = useState<'current' | 'pending' | 'all'>('current');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null);

  const billingRecords: BillingRecord[] = [
    {
      id: '1',
      restaurantName: 'Pizzas El Italiano',
      period: 'Enero 2024',
      totalSales: 15420,
      commissionRate: 15,
      commissionAmount: 2313,
      status: 'pending',
      dueDate: '2024-02-15',
      contactEmail: 'italiano@pizza.com',
      phone: '+1 234-567-890',
    },
    {
      id: '2',
      restaurantName: 'La Piazza',
      period: 'Enero 2024',
      totalSales: 8920,
      commissionRate: 15,
      commissionAmount: 1338,
      status: 'pending',
      dueDate: '2024-02-15',
      contactEmail: 'piazza@restaurant.com',
      phone: '+1 234-567-891',
    },
    // ... más registros
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f39c12';
      case 'paid': return '#2ecc71';
      case 'overdue': return '#e74c3c';
      default: return '#7F8C8D';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'paid': return 'Pagado';
      case 'overdue': return 'Vencido';
      default: return status;
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Datos actualizados', 'La información ha sido actualizada correctamente.');
    }, 1500);
  };

  const filteredRecords = billingRecords
    .filter(record => {
      if (timeFilter === 'current') return record.status === 'pending';
      if (timeFilter === 'pending') return record.status === 'pending' || record.status === 'overdue';
      return true;
    })
    .filter(record =>
      record.restaurantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.period.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const totalPending = billingRecords
    .filter(record => record.status === 'pending')
    .reduce((sum, record) => sum + record.commissionAmount, 0);

  const totalPaid = billingRecords
    .filter(record => record.status === 'paid')
    .reduce((sum, record) => sum + record.commissionAmount, 0);

  const totalOverdue = billingRecords
    .filter(record => record.status === 'overdue')
    .reduce((sum, record) => sum + record.commissionAmount, 0);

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
          <Text style={styles.headerTitle}>Montos a Cobrar</Text>
          <Text style={styles.headerSubtitle}>Gestión de cobros y facturación</Text>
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
        {/* Resumen Financiero */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumen Financiero</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="time-outline" size={22} color="#f39c12" />
              <Text style={styles.statValue}>${totalPending.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Pendiente</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle-outline" size={22} color="#2ecc71" />
              <Text style={styles.statValue}>${totalPaid.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Pagado</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="alert-circle-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>${totalOverdue.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Vencido</Text>
            </View>
          </View>
        </View>

        {/* Búsqueda y Filtros */}
        <View style={styles.section}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#7F8C8D" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar restaurante o período..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#7F8C8D"
            />
          </View>

          <View style={styles.filterContainer}>
            {['current', 'pending', 'all'].map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterBtn,
                  timeFilter === filter && styles.filterBtnActive,
                ]}
                onPress={() => setTimeFilter(filter as any)}
              >
                <Text style={[
                  styles.filterBtnText,
                  timeFilter === filter && styles.filterBtnTextActive,
                ]}>
                  {filter === 'current' ? 'Actual' : 
                   filter === 'pending' ? 'Pendientes' : 'Todos'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Lista de Cobros */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Registros de Cobro ({filteredRecords.length})
          </Text>
          
          {filteredRecords.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={64} color="#BDC3C7" />
              <Text style={styles.emptyStateTitle}>No hay registros</Text>
              <Text style={styles.emptyStateText}>
                No se encontraron registros con los filtros aplicados
              </Text>
            </View>
          ) : (
            filteredRecords.map((record) => (
              <TouchableOpacity
                key={record.id}
                style={styles.billingCard}
                onPress={() => setSelectedRecord(
                  selectedRecord === record.id ? null : record.id
                )}
                activeOpacity={0.7}
              >
                <View style={styles.billingHeader}>
                  <View style={styles.restaurantInfo}>
                    <Text style={styles.restaurantName}>{record.restaurantName}</Text>
                    <Text style={styles.periodText}>{record.period}</Text>
                  </View>
                  <View style={styles.statusSection}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(record.status) }]}>
                      <Text style={styles.statusText}>{getStatusText(record.status)}</Text>
                    </View>
                    <Text style={styles.amountText}>${record.commissionAmount.toFixed(2)}</Text>
                  </View>
                </View>

                <View style={styles.billingDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Ionicons name="trending-up" size={14} color="#7F8C8D" />
                      <Text style={styles.detailLabel}>Ventas: </Text>
                      <Text style={styles.detailValue}>${record.totalSales.toFixed(2)}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="percent" size={14} color="#7F8C8D" />
                      <Text style={styles.detailLabel}>Comisión: </Text>
                      <Text style={styles.detailValue}>{record.commissionRate}%</Text>
                    </View>
                  </View>
                </View>

                {selectedRecord === record.id && (
                  <View style={styles.expandedDetails}>
                    <View style={styles.contactInfo}>
                      <Text style={styles.contactTitle}>Información de Contacto:</Text>
                      <View style={styles.contactRow}>
                        <Ionicons name="mail" size={14} color="#7F8C8D" />
                        <Text style={styles.contactText}>{record.contactEmail}</Text>
                      </View>
                      <View style={styles.contactRow}>
                        <Ionicons name="call" size={14} color="#7F8C8D" />
                        <Text style={styles.contactText}>{record.phone}</Text>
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
              style={[styles.menuItemSidebar, styles.activeMenuItem]}
              onPress={() => setMenuVisible(false)}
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
  billingCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  billingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  periodText: {
    fontSize: 14,
    color: '#7F8C8D',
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
  amountText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  billingDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  expandedDetails: {
    borderTopWidth: 1,
    borderTopColor: '#ECF0F1',
    paddingTop: 12,
    marginTop: 8,
  },
  contactInfo: {
    marginBottom: 12,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactText: {
    fontSize: 12,
    color: '#7F8C8D',
    marginLeft: 8,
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

export default BillingReportScreen;