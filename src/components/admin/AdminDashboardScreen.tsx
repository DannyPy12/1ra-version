// src/components/admin/AdminDashboardScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Image,
  Modal,
  StatusBar,
  Dimensions,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import { supabase } from "../../Backend/supabaseClient";

const { width, height } = Dimensions.get("window");

export default function AdminDashboardScreen() {
  const navigation = useNavigation();
  const { logout } = useAuth();

  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({
    todaySales: 0,
    pendingOrders: 0,
    completedOrders: 0,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "received": return "#3498db";
      case "preparing": return "#f39c12";
      case "ready": return "#2ecc71";
      case "delivered": return "#27ae60";
      default: return "#7f8c8d";
    }
  };

  const fetchOrders = async () => {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await supabase
      .from("orders")
      .select(`*, profiles(name, email)`)
      .gte("created_at", `${today}T00:00:00`)
      .lte("created_at", `${today}T23:59:59`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      Alert.alert("Error", "No se pudieron cargar los pedidos");
      return;
    }

    setOrders(data || []);

    const total = data?.reduce((acc, o) => acc + (o.total || 0), 0) || 0;
    const pending = data?.filter(o => o.status !== "delivered").length || 0;
    const completed = data?.filter(o => o.status === "delivered").length || 0;

    setStats({
      todaySales: total,
      pendingOrders: pending,
      completedOrders: completed,
    });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = selectedFilter === "all"
    ? orders
    : orders.filter(item => item.status === selectedFilter);

  const renderOrder = ({ item }: { item: any }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Pedido #{item.id.slice(0, 8)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.customerName}>
        Cliente: {item.profiles?.name || "Usuario"} ({item.profiles?.email})
      </Text>
      <Text style={styles.orderTotal}>Total: ${item.total?.toFixed(2)}</Text>
      <Text style={styles.orderTime}>
        {new Date(item.created_at).toLocaleTimeString()}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.headerIconBtn}>
            <Ionicons name="menu" size={26} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={logout} style={styles.headerIconBtn}>
            <Ionicons name="log-out-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Image
              source={require("../../../assets/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.headerTitle}>PizzaSO</Text>
          <Text style={styles.headerSubtitle}>Panel Administrador</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        {/* Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estadísticas del Día</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="cash-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>${stats.todaySales.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Ventas Hoy</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="timer-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{stats.pendingOrders}</Text>
              <Text style={styles.statLabel}>Pendientes</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-done-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{stats.completedOrders}</Text>
              <Text style={styles.statLabel}>Completados</Text>
            </View>
          </View>
        </View>

        {/* Filtros */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pedidos del Día</Text>
          <View style={styles.filterContainer}>
            {["all", "received", "preparing", "ready", "delivered"].map((st) => (
              <TouchableOpacity
                key={st}
                onPress={() => setSelectedFilter(st)}
                style={[
                  styles.filterBtn,
                  selectedFilter === st && styles.filterBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterBtnText,
                    selectedFilter === st && styles.filterBtnTextActive,
                  ]}
                >
                  {st === "all" ? "Todos" : st}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList
            data={filteredOrders}
            renderItem={renderOrder}
            keyExtractor={(it) => it.id}
            scrollEnabled={false}
            style={{ marginTop: 10 }}
          />
        </View>
      </ScrollView>

      {/* Menú lateral */}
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
              <Ionicons name="close" size={20} color="#FFF" />
            </TouchableOpacity>

            <Text style={styles.menuTitle}>Menú Administrador</Text>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate("ManageIngredients" as never)}
            >
              <Ionicons name="fast-food-outline" size={20} color="#5B0A0A" />
              <Text style={styles.menuItemText}>Gestionar Ingredientes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate("SalesHistory" as never)}
            >
              <Ionicons name="receipt-outline" size={20} color="#5B0A0A" />
              <Text style={styles.menuItemText}>Historial de Ventas</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate("Reports" as never)}
            >
              <Ionicons name="bar-chart-outline" size={20} color="#5B0A0A" />
              <Text style={styles.menuItemText}>Reportes</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.logoutRow} onPress={logout}>
              <Ionicons name="log-out-outline" size={20} color="#e74c3c" />
              <Text style={styles.logoutText}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// 🧱 estilos idénticos (igual que tenías)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#5B0A0A",
    height: height * 0.3,
    justifyContent: "flex-end",
    paddingBottom: 26,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingHorizontal: 20,
  },
  headerTopRow: {
    position: "absolute",
    top: Platform.OS === "ios" ? 54 : 44,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerIconBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
  },
  logoContainer: { alignItems: "center" },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  logo: { width: 50, height: 50, tintColor: "#fff" },
  headerTitle: { color: "#fff", fontSize: 30, fontWeight: "bold" },
  headerSubtitle: { color: "rgba(255,255,255,0.85)", fontSize: 15, marginTop: 4 },
  section: { paddingHorizontal: 22, paddingTop: 20 },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: "#2C3E50", marginBottom: 12 },
  statsContainer: { flexDirection: "row", justifyContent: "space-between" },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    elevation: 3,
  },
  statValue: { fontSize: 18, fontWeight: "bold", color: "#e74c3c", marginTop: 6 },
  statLabel: { fontSize: 12, color: "#7F8C8D" },
  orderCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    elevation: 2,
  },
  orderHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  orderId: { fontSize: 16, fontWeight: "bold", color: "#2C3E50" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  customerName: { fontSize: 14, color: "#7F8C8D" },
  orderTotal: { fontSize: 14, fontWeight: "bold", color: "#e74c3c" },
  orderTime: { fontSize: 12, color: "#7F8C8D" },
  menuOverlay: { flex: 1, flexDirection: "row", backgroundColor: "rgba(0,0,0,0.35)" },
  menuBackdrop: { flex: 1 },
  menu: {
    width: width * 0.82,
    backgroundColor: "#fff",
    height: "100%",
    paddingTop: 54,
    paddingHorizontal: 16,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  menuCloseFab: {
    position: "absolute",
    top: 20,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#5B0A0A",
    alignItems: "center",
    justifyContent: "center",
  },
  menuTitle: { fontSize: 22, fontWeight: "bold", color: "#2C3E50", marginBottom: 14 },
  menuItem: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  menuItemText: { flex: 1, fontSize: 16, color: "#2C3E50", fontWeight: "600", marginLeft: 10 },
  menuDivider: { height: 1, backgroundColor: "#ECECEC", marginVertical: 12 },
  logoutRow: { flexDirection: "row", alignItems: "center" },
  logoutText: { marginLeft: 10, color: "#e74c3c", fontSize: 16, fontWeight: "700" },
  filterContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  filterBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, backgroundColor: "#E6E6E6" },
  filterBtnActive: { backgroundColor: "#5B0A0A" },
  filterBtnText: { fontSize: 13, fontWeight: "600", color: "#2C3E50" },
  filterBtnTextActive: { color: "#fff" },
});
