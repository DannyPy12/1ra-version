import { supabase } from '../supabaseClient';

export async function getIngredients() {
  const { data, error } = await supabase
    .from('ingredients') // 👈 el nombre exacto de tu tabla en Supabase
    .select('*')
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
}
