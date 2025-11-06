// src/components/admin/screens/ManageIngredientsScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../../Backend/supabaseClient";

type Ingredient = {
  id: string;
  name: string;
  price: number;
  category: string;
  image_url?: string | null;
  available: boolean;
  description?: string | null;
};

export default function ManageIngredientsScreen({ navigation }: any) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Ingredient | null>(null);

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    image_url: "",
    available: true,
    description: "",
  });

  const fetchIngredients = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("ingredients").select("*").order("name", { ascending: true });
    if (error) {
      console.error(error);
      Alert.alert("Error", "No se pudieron cargar los ingredientes");
    } else {
      setIngredients(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchIngredients();
  }, []);

  const saveIngredient = async () => {
    if (!form.name.trim() || !form.price.trim()) {
      Alert.alert("Campos requeridos", "El nombre y el precio son obligatorios");
      return;
    }

    const ingredientData = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: parseFloat(form.price),
      image_url: form.image_url.trim() || null,
      available: form.available,
      description: form.description.trim() || null,
    };

    try {
      if (editing) {
        const { error } = await supabase.from("ingredients").update(ingredientData).eq("id", editing.id);
        if (error) throw error;
        Alert.alert("Actualizado", "Ingrediente modificado correctamente");
      } else {
        const { error } = await supabase.from("ingredients").insert([ingredientData]);
        if (error) throw error;
        Alert.alert("Agregado", "Ingrediente agregado correctamente");
      }

      setModalVisible(false);
      setEditing(null);
      setForm({
        name: "",
        category: "",
        price: "",
        image_url: "",
        available: true,
        description: "",
      });
      fetchIngredients();
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", "No se pudo guardar el ingrediente");
    }
  };

  const deleteIngredient = async (id: string) => {
    Alert.alert("Confirmar", "¿Eliminar este ingrediente?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase.from("ingredients").delete().eq("id", id);
          if (error) {
            Alert.alert("Error", "No se pudo eliminar");
          } else {
            fetchIngredients();
          }
        },
      },
    ]);
  };

  const openModal = (item?: Ingredient) => {
    if (item) {
      setEditing(item);
      setForm({
        name: item.name,
        category: item.category,
        price: String(item.price),
        image_url: item.image_url || "",
        available: item.available,
        description: item.description || "",
      });
    } else {
      setEditing(null);
      setForm({
        name: "",
        category: "",
        price: "",
        image_url: "",
        available: true,
        description: "",
      });
    }
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gestionar Ingredientes</Text>
        <TouchableOpacity onPress={() => openModal()}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#5B0A0A" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={ingredients}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 14 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => openModal(item)} onLongPress={() => deleteIngredient(item.id)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.category}>{item.category}</Text>
                <Text style={styles.price}>${item.price}</Text>
                {item.image_url ? (
                  <Text style={styles.url}>📷 {item.image_url.slice(0, 40)}...</Text>
                ) : (
                  <Text style={styles.urlDisabled}>Sin imagen</Text>
                )}
                <Text style={[styles.available, { color: item.available ? "#27ae60" : "#e74c3c" }]}>
                  {item.available ? "Disponible" : "No disponible"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#999" />
            </TouchableOpacity>
          )}
        />
      )}

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{editing ? "Editar Ingrediente" : "Nuevo Ingrediente"}</Text>

              <TextInput
                placeholder="Nombre"
                value={form.name}
                onChangeText={(t) => setForm((p) => ({ ...p, name: t }))}
                style={styles.input}
              />
              <TextInput
                placeholder="Categoría"
                value={form.category}
                onChangeText={(t) => setForm((p) => ({ ...p, category: t }))}
                style={styles.input}
              />
              <TextInput
                placeholder="Precio"
                value={form.price}
                onChangeText={(t) => setForm((p) => ({ ...p, price: t }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                placeholder="URL de imagen (Supabase bucket)"
                value={form.image_url}
                onChangeText={(t) => setForm((p) => ({ ...p, image_url: t }))}
                style={styles.input}
              />
              <TextInput
                placeholder="Descripción (opcional)"
                value={form.description}
                onChangeText={(t) => setForm((p) => ({ ...p, description: t }))}
                style={styles.input}
              />

              <TouchableOpacity
                onPress={() => setForm((p) => ({ ...p, available: !p.available }))}
                style={styles.availabilityToggle}
              >
                <Text style={{ color: form.available ? "#27ae60" : "#e74c3c", fontWeight: "bold" }}>
                  {form.available ? "✅ Disponible" : "❌ No disponible"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={saveIngredient} style={styles.btnSave}>
                <Text style={{ color: "#fff", fontWeight: "bold" }}>
                  {editing ? "Actualizar" : "Guardar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.btnCancel}>
                <Text style={{ color: "#5B0A0A", fontWeight: "bold" }}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#5B0A0A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  name: { fontWeight: "bold", fontSize: 16, color: "#2c3e50" },
  category: { color: "#7f8c8d", fontSize: 12 },
  price: { color: "#e74c3c", fontWeight: "bold" },
  url: { color: "#5B0A0A", fontSize: 10 },
  urlDisabled: { color: "#aaa", fontSize: 10 },
  available: { fontSize: 12, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
  modalCard: { backgroundColor: "#fff", borderRadius: 15, padding: 20, maxHeight: "90%" },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10, textAlign: "center", color: "#2c3e50" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 10, marginBottom: 10 },
  btnSave: { backgroundColor: "#5B0A0A", padding: 12, borderRadius: 10, alignItems: "center", marginTop: 10 },
  btnCancel: { padding: 10, alignItems: "center", marginTop: 6 },
  availabilityToggle: { alignItems: "center", marginBottom: 10 },
});
