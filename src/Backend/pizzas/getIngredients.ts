import { supabase } from '../supabaseClient';

export async function getIngredients() {
  const { data, error } = await supabase
    .from('ingredients')
    .select('*')
    .eq('available', true)
    .order('category', { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}
