import { supabase } from '../supabaseClient';

// Obtiene carrito del usuario con ingredientes
export async function getCart(userId: string) {
  console.log("🛒 getCart() para usuario:", userId);

  // 🧱 1. Obtener pizzas del carrito
  const { data: cartData, error: cartError } = await supabase
    .from('cart')
    .select('id, pizza_name, size, total')
    .eq('user_id', userId);

  if (cartError) {
    console.error("❌ Error cargando cart:", cartError.message);
    throw new Error(cartError.message);
  }

  if (!cartData || !cartData.length) {
    console.log("⚠️ Carrito vacío");
    return [];
  }

  // 🧄 2. Obtener los items de ingredientes asociados
  const cartIds = cartData.map((c) => c.id);
  const { data: itemsData, error: itemsError } = await supabase
    .from('cart_items')
    .select('cart_id, ingredient_id')
    .in('cart_id', cartIds);

  if (itemsError) {
    console.error("❌ Error cargando cart_items:", itemsError.message);
    throw new Error(itemsError.message);
  }

  // 🧀 3. Obtener nombres de ingredientes
  const { data: allIngredients, error: ingError } = await supabase
    .from('ingredients')
    .select('id, name');

  if (ingError) {
    console.error("❌ Error cargando ingredients:", ingError.message);
    throw new Error(ingError.message);
  }

  const ingMap = Object.fromEntries(allIngredients.map((i) => [i.id, i.name]));

  // 🧩 4. Combinar todo
  const fullCart = cartData.map((c) => ({
    ...c,
    ingredients:
      itemsData
        ?.filter((it) => it.cart_id === c.id)
        .map((it) => ingMap[it.ingredient_id] || 'Desconocido') || [],
  }));

  console.log("✅ Carrito completo:", JSON.stringify(fullCart, null, 2));
  return fullCart;
}
