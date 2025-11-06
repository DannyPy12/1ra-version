// components/superadmin/UsageStatsScreen.tsx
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

type UsageStatsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'UsageStats'
>;

type Props = {
  navigation: UsageStatsScreenNavigationProp;
};

type StatCard = {
  id: string;
  value: string;
  label: string;
  change: number;
  icon: string;
  color: string;
  bgColor: string;
};

const UsageStatsScreen: React.FC<Props> = ({ navigation }) => {
  const { logout } = useAuth();
  const [menuVisible, setMenuVisible] = useState(false);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const [refreshing, setRefreshing] = useState(false);
  const [activeMetric, setActiveMetric] = useState<'users' | 'revenue' | 'engagement'>('users');

  const statCards: StatCard[] = [
    {
      id: '1',
      value: '1,247',
      label: 'Usuarios Activos',
      change: 12.5,
      icon: 'people',
      color: '#5B0A0A',
      bgColor: 'rgba(91,10,10,0.08)',
    },
    {
      id: '2',
      value: '89',
      label: 'Nuevos Registros',
      change: 8.2,
      icon: 'person-add',
      color: '#5B0A0A',
      bgColor: 'rgba(91,10,10,0.08)',
    },
    {
      id: '3',
      value: '234',
      label: 'Pizzas Creadas',
      change: 15.7,
      icon: 'pizza',
      color: '#5B0A0A',
      bgColor: 'rgba(91,10,10,0.08)',
    },
    {
      id: '4',
      value: '$15,420',
      label: 'Ingresos',
      change: 18.3,
      icon: 'cash',
      color: '#5B0A0A',
      bgColor: 'rgba(91,10,10,0.08)',
    },
  ];

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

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
          <Text style={styles.headerTitle}>Estadísticas de Uso</Text>
          <Text style={styles.headerSubtitle}>Métricas y analytics de la plataforma</Text>
        </View>

        {/* Filtros de Tiempo */}
        <View style={styles.timeRangeContainer}>
          {['week', 'month', 'year'].map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.timeRangeButton,
                timeRange === range && styles.timeRangeButtonActive,
              ]}
              onPress={() => setTimeRange(range as any)}
            >
              <Text style={[
                styles.timeRangeText,
                timeRange === range && styles.timeRangeTextActive,
              ]}>
                {range === 'week' ? 'Semana' : range === 'month' ? 'Mes' : 'Año'}
              </Text>
            </TouchableOpacity>
          ))}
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
        {/* Métricas Principales */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Métricas Principales</Text>
          <View style={styles.statsGrid}>
            {statCards.map((stat) => (
              <View key={stat.id} style={[styles.statCard, { backgroundColor: stat.bgColor }]}>
                <View style={styles.statHeader}>
                  <View style={[styles.statIcon, { backgroundColor: stat.color }]}>
                    <Ionicons name={stat.icon as any} size={20} color="#FFFFFF" />
                  </View>
                  <View style={styles.trendBadge}>
                    <Ionicons name="trending-up" size={12} color="#2ecc71" />
                    <Text style={styles.trendText}>{stat.change}%</Text>
                  </View>
                </View>
                <Text style={styles.statNumber}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Gráficos Placeholder */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Visualización de Datos</Text>
          <View style={styles.chartPlaceholder}>
            <Ionicons name="bar-chart" size={48} color="#BDC3C7" />
            <Text style={styles.chartPlaceholderTitle}>
              Gráficos de {activeMetric === 'users' ? 'Usuarios' : 
              activeMetric === 'revenue' ? 'Ingresos' : 'Engagement'}
            </Text>
            <Text style={styles.chartPlaceholderText}>
              Visualización interactiva de tendencias y patrones
            </Text>
          </View>
        </View>

        {/* Métricas de Crecimiento */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Métricas de Crecimiento</Text>
          <View style={styles.growthGrid}>
            {[
              { label: 'Crecimiento Mensual', value: 12.5, trend: 'up' },
              { label: 'Tasa de Retención', value: 68, trend: 'up' },
              { label: 'Conversión', value: 42, trend: 'stable' },
              { label: 'Abandono', value: 8.2, trend: 'down' },
            ].map((metric, index) => (
              <View key={index} style={styles.growthCard}>
                <View style={styles.growthHeader}>
                  <Text style={styles.growthLabel}>{metric.label}</Text>
                  <Ionicons 
                    name={metric.trend === 'up' ? 'trending-up' : metric.trend === 'down' ? 'trending-down' : 'remove'} 
                    size={16} 
                    color={metric.trend === 'up' ? '#2ecc71' : metric.trend === 'down' ? '#e74c3c' : '#f39c12'} 
                  />
                </View>
                <Text style={styles.growthValue}>{metric.value}%</Text>
              </View>
            ))}
          </View>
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
              style={[styles.menuItemSidebar, styles.activeMenuItem]}
              onPress={() => setMenuVisible(false)}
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
    height: height * 0.28,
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
    marginBottom: 16,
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
  timeRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  timeRangeButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  timeRangeButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  timeRangeText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  timeRangeTextActive: {
    color: '#5B0A0A',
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(91,10,10,0.1)',
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#2ecc71',
    marginLeft: 2,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
  },
  chartPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  chartPlaceholderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 16,
    marginBottom: 8,
  },
  chartPlaceholderText: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  growthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  growthCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  growthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  growthLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    fontWeight: '500',
    flex: 1,
  },
  growthValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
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

export default UsageStatsScreen;