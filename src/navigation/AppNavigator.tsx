import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';

// Pantallas principales
import LoginScreen from '../components/auth/LoginScreen';
import RegisterScreen from '../components/auth/RegisterScreen';
import HomeScreen from '../components/home/HomeScreen';
import CatalogScreen from '../components/catalog/CatalogScreen';
import PizzaBuilderScreen from '../components/builder/PizzaBuilderScreen';
import PizzaSizeScreen from '../components/builder/PizzaSizeScreen';
import CartScreen from '../components/cart/CartScreen';
import OrdersScreen from '../components/orders/OrdersScreen';
import AdminDashboardScreen from '../components/admin/AdminDashboardScreen';

// Pantallas Admin (nuevas)
import ManageIngredientsScreen from '../components/admin/screens/ManageIngredientsScreen';
import SalesHistoryScreen from '../components/admin/screens/SalesHistoryScreen';
import ReportsScreen from '../components/admin/screens/ReportsScreen';

// Pantallas Super Admin
import SuperAdminDashboardScreen from '../components/superadmin/SuperAdminDashboardScreen';
import UsageStatsScreen from '../components/superadmin/UsageStatsScreen';
import PizzaReportScreen from '../components/superadmin/PizzaReportScreen';
import BillingReportScreen from '../components/superadmin/BillingReportScreen';
import CommissionManagementScreen from '../components/superadmin/CommissionManagementScreen';

import StripeCheckoutScreen from '../screens/StripeCheckoutScreen';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Catalog: undefined;
  PizzaBuilder: undefined;
  PizzaSize: undefined;
  Cart: undefined;
  Orders: undefined;
  StripeCheckout: { total: number; cart: any[] }; // 💳 nueva ruta
  AdminDashboard: undefined;
  ManageIngredients: undefined;
  SalesHistory: undefined;
  Reports: undefined;
  SuperAdminDashboard: undefined;
  UsageStats: undefined;
  PizzaReport: undefined;
  BillingReport: undefined;
  CommissionManagement: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { user } = useAuth();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#ffffff' },
      }}
    >
      {/* 🔐 Usuario no autenticado */}
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : user.role === 'super_admin' ? (
        <>
          <Stack.Screen
            name="SuperAdminDashboard"
            component={SuperAdminDashboardScreen}
          />
          <Stack.Screen name="UsageStats" component={UsageStatsScreen} />
          <Stack.Screen name="PizzaReport" component={PizzaReportScreen} />
          <Stack.Screen name="BillingReport" component={BillingReportScreen} />
          <Stack.Screen
            name="CommissionManagement"
            component={CommissionManagementScreen}
          />
        </>
      ) : user.role === 'admin' ? (
        <>
          <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
          <Stack.Screen
            name="ManageIngredients"
            component={ManageIngredientsScreen}
          />
          <Stack.Screen name="SalesHistory" component={SalesHistoryScreen} />
          <Stack.Screen name="Reports" component={ReportsScreen} />
        </>
      ) : (
        <>
          {/* 👤 Usuario normal */}
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Catalog" component={CatalogScreen} />
          <Stack.Screen name="PizzaBuilder" component={PizzaBuilderScreen} />
          <Stack.Screen name="PizzaSize" component={PizzaSizeScreen} />
          <Stack.Screen name="Cart" component={CartScreen} />
          <Stack.Screen name="Orders" component={OrdersScreen} />
          <Stack.Screen
            name="StripeCheckout"
            component={StripeCheckoutScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
