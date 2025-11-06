// src/components/admin/screens/SalesHistoryScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { supabase } from "../../../Backend/supabaseClient";

const { height } = Dimensions.get("window");

export default function SalesHistoryScreen() {
  const navigation = useNavigation();
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [year, setYear] = useState<string | null>(null);
  const [month, setMonth] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);

  const months = [
    "Enero","Febrero","Marzo","Abril","Mayo","Junio",
    "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
  ];

  const fetchSales = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id,
        total,
        created_at,
        profiles (name, email)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setSales(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const filteredSales = sales.filter((s) => {
    const date = new Date(s.created_at);
    const yr = date.getFullYear().toString();
    const mn = months[date.getMonth()];
    const dy = date.getDate().toString();

    if (year && yr !== year) return false;
    if (month && mn !== month) return false;
    if (day && dy !== day) return false;
    return true;
  });

  const yearsAvailable = [...new Set(sales.map((s) => new Date(s.created_at).getFullYear().toString()))];
  const monthsAvailable = month ? months : months;
  const daysAvailable = () => {
    if (!year || !month) return [];
    const mIndex = months.indexOf(month);
    const list = sales
      .filter((s) => {
        const d = new Date(s.created_at);
        return d.getFullYear().toString() === year && d.getMonth() === mIndex;
      })
      .map((s) => new Date(s.created_at).getDate().toString());
    return [...new Set(list)];
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
            <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.logoContainer}>
          <Text style={styles.headerTitle}>Historial de Ventas</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#5B0A0A" style={{ marginTop: 50 }} />
      ) : (
        <ScrollView style={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {/* FILTROS */}
          <Text style={styles.filterLabel}>Año</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
            {yearsAvailable.map((y) => (
              <TouchableOpacity key={y} onPress={() => setYear(y)} style={[styles.filterBtn, year === y && styles.filterActive]}>
                <Text style={[styles.filterText, year === y && styles.filterTextActive]}>{y}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.filterLabel}>Mes</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
            {months.map((m) => (
              <TouchableOpacity key={m} onPress={() => setMonth(m)} style={[styles.filterBtn, month === m && styles.filterActive]}>
                <Text style={[styles.filterText, month === m && styles.filterTextActive]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.filterLabel}>Día</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
            {daysAvailable().map((d) => (
              <TouchableOpacity key={d} onPress={() => setDay(d)} style={[styles.filterBtn, day === d && styles.filterActive]}>
                <Text style={[styles.filterText, day === d && styles.filterTextActive]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* RESULTADOS */}
          {filteredSales.length === 0 ? (
            <Text style={{ textAlign: "center", color: "#7F8C8D" }}>
              No hay resultados para el filtro seleccionado.
            </Text>
          ) : (
            filteredSales.map((s) => (
              <View key={s.id} style={styles.saleRow}>
                <Ionicons name="receipt-outline" size={20} color="#5B0A0A" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.saleCliente}>{s.profiles?.name || "Cliente"}</Text>
                  <Text style={styles.saleFecha}>
                    {new Date(s.created_at).toLocaleDateString()} - {s.profiles?.email}
                  </Text>
                </View>
                <Text style={styles.saleTotal}>${s.total?.toFixed(2)}</Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#5B0A0A",
    height: height * 0.22,
    justifyContent: "flex-end",
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingHorizontal: 20,
  },
  headerTopRow: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 38,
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
  headerTitle: { color: "#FFFFFF", fontSize: 24, fontWeight: "bold" },
  filterLabel: { fontSize: 16, fontWeight: "bold", color: "#2C3E50", marginBottom: 6 },
  filterBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, backgroundColor: "#E6E6E6", marginRight: 8 },
  filterActive: { backgroundColor: "#5B0A0A" },
  filterText: { fontSize: 13, fontWeight: "600", color: "#2C3E50" },
  filterTextActive: { color: "#fff" },
  saleRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", padding: 14, borderRadius: 14, marginBottom: 8, borderWidth: 1, borderColor: "#F0F0F0" },
  saleCliente: { fontSize: 15, fontWeight: "600", color: "#2C3E50" },
  saleFecha: { fontSize: 12, color: "#7F8C8D" },
  saleTotal: { fontWeight: "bold", color: "#e74c3c", fontSize: 15 },
});
