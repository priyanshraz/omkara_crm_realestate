import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isConfigured = supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'your-supabase-url' &&
  supabaseAnonKey !== 'your-anon-key' &&
  supabaseUrl.startsWith('http');

// Create a real client if configured, otherwise create a mock
export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockClient();

export const isSupabaseConfigured = isConfigured;

function createMockClient() {
  const emptyResponse = { data: [], error: null };
  const singleResponse = { data: null, error: null };

  const chainable = () => {
    const chain = {
      select: () => chain,
      insert: () => chain,
      update: () => chain,
      delete: () => chain,
      eq: () => chain,
      neq: () => chain,
      not: () => chain,
      is: () => chain,
      in: () => chain,
      order: () => chain,
      limit: () => chain,
      single: () => Promise.resolve(singleResponse),
      then: (resolve) => resolve(emptyResponse),
    };
    // Make the chain itself thenable
    chain[Symbol.toStringTag] = 'Promise';
    chain.then = (resolve) => Promise.resolve(emptyResponse).then(resolve);
    chain.catch = (fn) => Promise.resolve(emptyResponse).catch(fn);
    return chain;
  };

  return {
    from: () => chainable(),
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  };
}
