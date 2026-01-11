
import { createClient } from '@supabase/supabase-js';
import { Client, Visit, Reminder } from './types';

// These should be set in Vercel Environment Variables
const supabaseUrl = (window as any).process?.env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (window as any).process?.env?.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const storage = {
  // Authentication
  getAuth: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.user || null;
  },
  
  signIn: async (email: string, pass: string) => {
    return await supabase.auth.signInWithPassword({ email, password: pass });
  },

  logout: async () => {
    await supabase.auth.signOut();
  },

  // Clients
  getClients: async () => {
    const { data } = await supabase.from('clients').select('*').order('name');
    return (data as Client[]) || [];
  },
  
  saveClient: async (client: Partial<Client>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (client.id) {
      return await supabase.from('clients').update(client).eq('id', client.id);
    }
    return await supabase.from('clients').insert([{ ...client, user_id: user?.id }]);
  },

  deleteClient: async (id: string) => {
    return await supabase.from('clients').delete().eq('id', id);
  },

  // Visits
  getVisits: async () => {
    const { data } = await supabase.from('visits').select('*').order('date', { ascending: false });
    return (data as Visit[]) || [];
  },

  saveVisit: async (visit: Partial<Visit>) => {
    const { data: { user } } = await supabase.auth.getUser();
    return await supabase.from('visits').insert([{ ...visit, user_id: user?.id }]);
  },

  // Reminders
  getReminders: async () => {
    const { data } = await supabase.from('reminders').select('*').order('date');
    return (data as Reminder[]) || [];
  },

  saveReminder: async (reminder: Partial<Reminder>) => {
    const { data: { user } } = await supabase.auth.getUser();
    return await supabase.from('reminders').insert([{ ...reminder, user_id: user?.id }]);
  },

  updateReminder: async (id: string, updates: Partial<Reminder>) => {
    return await supabase.from('reminders').update(updates).eq('id', id);
  },

  deleteReminder: async (id: string) => {
    return await supabase.from('reminders').delete().eq('id', id);
  }
};
