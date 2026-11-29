import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PostgrestClient } from '@supabase/postgrest-js';
import App from './App.jsx';
import { createSupabaseStore } from './store.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import './index.css';

const store = createSupabaseStore(
  new PostgrestClient(`${SUPABASE_URL}/rest/v1`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  }),
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App store={store} />
  </StrictMode>,
);
