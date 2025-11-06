import { supabase } from '../supabaseClient';

export async function createOrder(userId: string, cart: any[], paymentMethod: 'cash' | 'stripe') {
  try {
    console.log('🟢 Iniciando createOrder()...');
    console.log('🧩 UserID:', userId);
    console.log('🧾 Carrito recibido:', JSON.stringify(cart, null, 2));

    const total = cart.reduce((sum, i) => sum + (i.total || 0), 0);
    const payment_status = paymentMethod === 'cash' ? 'pending' : 'paid';

    // 🧾 Crear orden principal
    console.log('🧱 Insertando en tabla orders...');
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert([
        {
          user_id: userId,
          total,
          status: 'received',
          payment_method: paymentMethod,
          payment_status,
        },
      ])
      .select()
      .single();

    if (orderErr) throw orderErr;
    console.log('✅ Orden creada en "orders":', order);

    // 🍕 Insertar pizzas y sus ingredientes
    for (const pizza of cart) {
      console.log('🟣 Procesando pizza:', pizza.pizza_name);

      const { data: orderPizza, error: pizzaErr } = await supabase
        .from('order_pizzas')
        .insert([
          {
            order_id: order.id,
            name: pizza.pizza_name || 'Pizza personalizada',
            size: pizza.size || 'Mediana',
            price: pizza.total || 0,
          },
        ])
        .select()
        .single();

      if (pizzaErr) throw pizzaErr;
      console.log('✅ Pizza guardada:', orderPizza);

      if (pizza.ingredients?.length) {
        console.log('🧅 Ingredientes detectados:', pizza.ingredients);
        const ingredientsData = pizza.ingredients.map((ing: string) => ({
          order_pizza_id: orderPizza.id,
          ingredient_name: ing,
          price: 0, // puedes actualizar si guardas precio por ingrediente
        }));
        console.log('📦 Insertando en order_pizza_ingredients:', ingredientsData);

        const { data: ingRes, error: ingErr } = await supabase
          .from('order_pizza_ingredients')
          .insert(ingredientsData)
          .select();

        if (ingErr) throw ingErr;
        console.log('✅ Ingredientes insertados:', ingRes);
      } else {
        console.log('⚠️ Esta pizza no tenía ingredientes adicionales.');
      }
    }

    console.log('🎉 Orden completa!');
    return order;
  } catch (err: any) {
    console.error('❌ Error en createOrder:', err.message);
    throw new Error('No se pudo crear la orden. ' + err.message);
  }
}
