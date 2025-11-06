import { supabase } from '../supabaseClient';

export async function getClassicPizzas() {
  const { data, error } = await supabase.from('classic_pizzas').select('*');
  if (error) throw new Error(error.message);
  return data || [];
}
