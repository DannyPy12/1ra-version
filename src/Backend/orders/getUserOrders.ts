import { supabase } from '../supabaseClient';

/**
 * Obtiene todas las órdenes del usuario con sus pizzas e ingredientes.
 */
export async function getUserOrders(userId: string) {
  console.log('📦 getUserOrders() → buscando órdenes del usuario:', userId);

  try {
    // 1️⃣ Obtener órdenes base
    const { data: orders, error: orderErr } = await supabase
      .from('orders')
      .select('id, total, payment_method, payment_status, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (orderErr) throw orderErr;
    if (!orders?.length) {
      console.log('⚠️ No se encontraron órdenes para este usuario.');
      return [];
    }

    // 2️⃣ Obtener todas las pizzas de esas órdenes
    const orderIds = orders.map((o) => o.id);
    const { data: pizzas, error: pizzaErr } = await supabase
      .from('order_pizzas')
      .select('id, order_id, name, size, price')
      .in('order_id', orderIds);

    if (pizzaErr) throw pizzaErr;

    // 3️⃣ Obtener todos los ingredientes relacionados
    const pizzaIds = pizzas.map((p) => p.id);
    const { data: ingredients, error: ingErr } = await supabase
      .from('order_pizza_ingredients')
      .select('order_pizza_id, ingredient_name')
      .in('order_pizza_id', pizzaIds);

    if (ingErr) throw ingErr;

    // 4️⃣ Agrupar ingredientes por pizza
    const ingMap: Record<string, string[]> = {};
    ingredients?.forEach((i) => {
      if (!ingMap[i.order_pizza_id]) ingMap[i.order_pizza_id] = [];
      ingMap[i.order_pizza_id].push(i.ingredient_name);
    });

    // 5️⃣ Combinar pizzas con sus ingredientes
    const pizzasConIngredientes = pizzas.map((p) => ({
      ...p,
      ingredients: ingMap[p.id] || [],
    }));

    // 6️⃣ Agrupar por orden
    const result = orders.map((o) => {
      const pizzasDeEstaOrden = pizzasConIngredientes.filter((p) => p.order_id === o.id);
      return {
        id: o.id,
        total: o.total,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        status: o.status,
        created_at: o.created_at, // siempre en formato snake_case
        pizzas: pizzasDeEstaOrden,
      };
    });

    console.log('✅ Órdenes procesadas correctamente:', JSON.stringify(result, null, 2));
    return result;
  } catch (err: any) {
    console.error('❌ Error en getUserOrders:', err.message);
    throw new Error(err.message);
  }
}
