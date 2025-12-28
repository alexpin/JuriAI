import { supabase } from '../supabaseClient';
import { Case } from '../types';

export const fetchCases = async (): Promise<Case[]> => {
  const { data, error } = await supabase
    .from('cases')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching cases:', error);
    return [];
  }

  return data.map((item: any) => ({
    id: item.id,
    title: item.title,
    client: item.client,
    area: item.area,
    status: item.status,
    lastUpdate: new Date(item.last_update).toLocaleDateString(), // Format date
    deadline: item.deadline || '-'
  }));
};

export const createCase = async (newCase: Omit<Case, 'id' | 'lastUpdate'>): Promise<Case | null> => {

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    console.error("No user logged in");
    return null;
  }

  const { data, error } = await supabase
    .from('cases')
    .insert([
      {
        title: newCase.title,
        client: newCase.client,
        area: newCase.area,
        status: newCase.status,
        deadline: newCase.deadline,
        user_id: user.id
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating case:', error);
    return null;
  }

  return {
    id: data.id,
    title: data.title,
    client: data.client,
    area: data.area,
    status: data.status,
    lastUpdate: new Date(data.last_update).toLocaleDateString(),
    deadline: data.deadline
  };
};
