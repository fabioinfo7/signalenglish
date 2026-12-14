import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
export type Profile = Tables<'profiles'>;
export function profileOptions(userId: string) {
  return queryOptions({ queryKey: ['profile', userId], queryFn: async () => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error) throw new Error('Não conseguimos carregar seu perfil. Tente novamente.');
    return data;
  }});
}
export function validPreferences(rate: number, goal: number) { return Number.isFinite(rate) && rate >= 0.5 && rate <= 1.1 && Number.isInteger(goal) && goal >= 5 && goal <= 120; }
