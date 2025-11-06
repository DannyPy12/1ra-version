// src/components/admin/screens/ReportsScreen.tsx
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Platform, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PieChart, BarChart, LineChart } from "react-native-chart-kit";
import { supabase } from "../../../Backend/supabaseClient";

const { width, height } = Dimensions.get("window");

export default function ReportsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [ingredientsData, setIngredientsData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ labels: string[]; datasets: any[] }>({
    labels: [],
    datasets: [{ data: [] }],
  });

  const fetchReports = async () => {
    setLoading(true);

    try {
      // 🍕 Top ingredientes más usados
      const { data: usage, error: err1 } = await supabase
        .from("order_pizza_ingredients")
        .select("ingredient_id, ingredients(name)")
        .neq("ingredient_id", null);

      if (err1) throw err1;

      const counts: Record<string, number> = {};
      usage?.forEach((u) => {
        const name = u.ingredients?.name || "Desconocido";
        counts[name] = (counts[name] || 0) + 1;
      });
      const ingredientChart = Object.keys(counts).map((k) => ({
        name: k,
        population: counts[k],
        color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
        legendFontColor: "#2c3e50",
        legendFontSize: 12,
      }));

      // 🧂 Por categoría (ingredients)
      const { data: cat, error: err2 } = await supabase
        .from("ingredients")
        .select("category");

      if (err2) throw err2;

      const catCounts: Record<string, number> = {};
      cat?.forEach((i) => {
        catCounts[i.category] = (catCounts[i.category] || 0) + 1;
      });

      const categoryChart = Object.keys(catCounts).map((c, i) => ({
        name: c,
        count: catCounts[c],
        color: ["#e74c3c", "#27ae60", "#9b59b6", "#f1c40f", "#3498db", "#e67e22"][i % 6],
      }));

      // 💰 Ventas mensuales
      const { data: orders, error: err3 } = await supabase
        .from("orders")
        .select("total, created_at")
        .order("created_at", { ascending: true });

      if (err3) throw err3;

      const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
      const monthlySales: Record<string, number> = {};
      orders?.forEach((o) => {
        const d = new Date(o.created_at);
        const key = months[d.getMonth()];
        monthlySales[key] = (monthlySales[key] || 0) + (o.total || 0);
      });

      const lineChart = {
        labels: Object.keys(monthlySales),
        datasets: [{ data: Object.values(monthlySales) }],
      };

      setIngredientsData(ingredientChart);
      setCategoryData(categoryChart);
      setMonthlyData(lineChart);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
            <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.logoContainer}>
          <Text style={styles.headerTitle}>Reportes</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#5B0A0A" style={{ marginTop: 50 }} />
      ) : (
        <ScrollView style={{ padding: 20 }}>
          {/* Popularidad de ingredientes */}
          <Text style={styles.sectionTitle}>Popularidad de Ingredientes</Text>
          {ingredientsData.length === 0 ? (
            <Text style={styles.emptyText}>No hay datos de ingredientes.</Text>
          ) : (
            <PieChart
              data={ingredientsData}
              width={width}
              height={220}
              accessor={"population"}
              backgroundColor={"transparent"}
              chartConfig={chartConfig}
              absolute
            />
          )}

          {/* Categorías */}
          <Text style={styles.sectionTitle}>Ingredientes por Categoría</Text>
          {categoryData.length === 0 ? (
            <Text style={styles.emptyText}>No hay categorías disponibles.</Text>
          ) : (
            <BarChart
              data={{
                labels: categoryData.map((c) => c.name),
                datasets: [{ data: categoryData.map((c) => c.count) }],
              }}
              width={width - 20}
              height={240}
              chartConfig={chartConfig}
              showValuesOnTopOfBars
              style={{ borderRadius: 14 }}
            />
          )}

          {/* Ventas mensuales */}
          <Text style={styles.sectionTitle}>Ventas Mensuales</Text>
          {monthlyData.labels.length === 0 ? (
            <Text style={styles.emptyText}>No hay datos de ventas.</Text>
          ) : (
            <LineChart
              data={monthlyData}
              width={width - 20}
              height={240}
              chartConfig={chartConfig}
              bezier
            />
          )}

          <View style={{ height: 60 }} />
        </ScrollView>
      )}
    </View>
  );
}

const chartConfig = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(91,10,10,${opacity})`,
  labelColor: (opacity = 1) => `rgba(44,62,80,${opacity})`,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },
  header: {
    backgroundColor: "#5B0A0A",
    height: height * 0.22,
    justifyContent: "flex-end",
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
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
  headerTitle: { color: "#FFFFFF", fontSize: 24, fontWeight: "bold", letterSpacing: 0.5 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginTop: 18, marginBottom: 8, color: "#2C3E50" },
  emptyText: { color: "#7f8c8d", textAlign: "center", marginBottom: 12 },
});
