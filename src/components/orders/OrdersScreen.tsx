import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { getUserOrders } from "../../Backend/orders/getUserOrders";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/AppNavigator";

type OrdersScreenNavigationProp = StackNavigationProp<RootStackParamList, "Orders">;
type Props = { navigation: OrdersScreenNavigationProp };

const getStatusColor = (status: string) => {
  switch (status) {
    case "received": return "#3498db";
    case "preparing": return "#f39c12";
    case "ready": return "#2ecc71";
    case "delivered": return "#27ae60";
    default: return "#7f8c8d";
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case "received": return "Recibido";
    case "preparing": return "En preparación";
    case "ready": return "Listo";
    case "delivered": return "Entregado";
    default: return status;
  }
};

export default function OrdersScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await getUserOrders(user.id);
      setOrders(data);
    } catch (error: any) {
      console.error("❌ Error cargando pedidos:", error.message);
      Alert.alert("Error", "No se pudieron cargar tus pedidos.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const renderOrder = ({ item }: { item: any }) => {
    // 🔹 Ajuste de zona horaria (por defecto América/Hermosillo)
    const fechaFuente = item.created_at || item.createdAt;
    const fechaFormateada = fechaFuente
      ? new Date(fechaFuente).toLocaleString("es-MX", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "America/Hermosillo",
        })
      : "Fecha no disponible";

    return (
      <TouchableOpacity style={styles.orderCard} activeOpacity={0.9}>
        {/* Header */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>Orden #{item.id.slice(0, 6).toUpperCase()}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

        <Text style={styles.orderDate}>{fechaFormateada}</Text>

        {/* Pago */}
        <View style={styles.paymentRow}>
          <Ionicons
            name={item.paymentMethod === "cash" ? "cash-outline" : "card-outline"}
            size={18}
            color={item.paymentMethod === "cash" ? "#2ecc71" : "#e74c3c"}
          />
          <Text style={styles.paymentText}>
            {item.paymentMethod === "cash" ? "Pago en efectivo" : "Pago con tarjeta (Stripe)"}
          </Text>
          <Text style={styles.paymentStatus}>
            {item.paymentStatus === "paid" ? "✅ Pagado" : "⏳ Pendiente"}
          </Text>
        </View>

        {/* Pizzas */}
        {(item.pizzas || []).length > 0 ? (
          item.pizzas.map((pizza: any, idx: number) => (
            <View key={idx} style={styles.pizzaItem}>
              <Text style={styles.pizzaName}>
                {pizza.name} ({pizza.size})
              </Text>
              <Text style={styles.pizzaIngredients}>
                {pizza.ingredients.length > 0
                  ? pizza.ingredients.join(", ")
                  : "Sin ingredientes adicionales"}
              </Text>
              <Text style={styles.pizzaPrice}>${pizza.price.toFixed(2)}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyPizzaBox}>
            <Text style={styles.emptyPizzaText}>🍕 Sin pizzas registradas</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.orderFooter}>
          <Text style={styles.totalText}>Total: ${item.total.toFixed(2)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#e74c3c" />
        <Text style={{ color: "#5B0A0A", marginTop: 10 }}>Cargando tus pedidos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis Pedidos</Text>

      {orders.length === 0 ? (
        <View style={{ alignItems: "center", marginTop: 40 }}>
          <Ionicons name="pizza-outline" size={64} color="#ccc" />
          <Text style={{ color: "#7f8c8d", fontSize: 16, marginTop: 10 }}>
            No tienes pedidos aún 🍕
          </Text>
          <TouchableOpacity
            style={styles.newOrderButton}
            onPress={() => navigation.navigate("PizzaBuilder")}
          >
            <Text style={styles.newOrderButtonText}>Hacer mi primer pedido</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#e74c3c"]} />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.ordersList}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa", padding: 15 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 20,
    textAlign: "center",
  },
  ordersList: { paddingBottom: 80 },
  orderCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderId: { fontSize: 16, fontWeight: "bold", color: "#2c3e50" },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  orderDate: { fontSize: 12, color: "#7f8c8d", marginBottom: 8 },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 6,
  },
  paymentText: { color: "#2c3e50", fontSize: 13, fontWeight: "500" },
  paymentStatus: { marginLeft: "auto", color: "#7f8c8d", fontSize: 12 },
  pizzaItem: { borderBottomWidth: 1, borderBottomColor: "#ecf0f1", paddingVertical: 6 },
  pizzaName: { fontSize: 14, fontWeight: "bold", color: "#2c3e50" },
  pizzaIngredients: { fontSize: 12, color: "#7f8c8d", marginVertical: 2 },
  pizzaPrice: { fontSize: 14, fontWeight: "bold", color: "#e74c3c" },
  orderFooter: { flexDirection: "row", justifyContent: "flex-end", marginTop: 5 },
  totalText: { fontSize: 16, fontWeight: "bold", color: "#2c3e50" },
  newOrderButton: {
    backgroundColor: "#e74c3c",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
  },
  newOrderButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  emptyPizzaBox: {
    backgroundColor: "#fff7f7",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  emptyPizzaText: { color: "#e74c3c", fontStyle: "italic", fontSize: 13 },
});
