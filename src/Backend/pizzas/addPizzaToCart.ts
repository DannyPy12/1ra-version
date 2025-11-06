import { supabase } from '../supabaseClient';

export async function addPizzaToCart({
  userId,
  pizzaName,
  size,
  total,
  ingredients,
}: {
  userId: string;
  pizzaName: string;
  size: string;
  total: number;
  ingredients: { id: string }[];
}) {
  console.log('🟢 addPizzaToCart iniciado');
  console.log('🧾 Datos recibidos:', { userId, pizzaName, size, total, ingredients });

  // Crear el carrito (una pizza)
  const { data: cart, error: cartError } = await supabase
    .from('cart')
    .insert([{ user_id: userId, pizza_name: pizzaName, size, total }])
    .select()
    .single();

  if (cartError) throw new Error(cartError.message);

  console.log('✅ Pizza insertada en cart:', cart);

  // Insertar ingredientes
  // Insertar ingredientes
if (ingredients?.length) {
  const items = ingredients.map((i) => ({
    user_id: userId, // 🔥 agrega esto
    cart_id: cart.id,
    ingredient_id: i.id,
  }));
  console.log('📦 Ingredientes a insertar en cart_items:', items);

  const { error: itemsError } = await supabase.from('cart_items').insert(items);
  if (itemsError) throw new Error(itemsError.message);
  console.log('✅ Ingredientes insertados correctamente');
}
 else {
    console.log('⚠️ No se enviaron ingredientes');
  }

  return cart;
}
