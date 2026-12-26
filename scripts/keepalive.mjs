// Leitura leve na API do Supabase para o projeto gratuito não ser pausado por inatividade.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../src/config.js';

const url = `${SUPABASE_URL}/rest/v1/click_counters?select=button_name&limit=1`;

let response;
try {
  response = await fetch(url, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    signal: AbortSignal.timeout(30_000),
  });
} catch (error) {
  console.error(`Supabase inacessível: ${error.message}`);
  process.exit(1);
}

if (!response.ok) {
  console.error(`Supabase respondeu ${response.status}: ${await response.text()}`);
  console.error('Se o projeto estiver pausado, restaure em https://supabase.com/dashboard.');
  process.exit(1);
}

console.log(`Supabase ativo (HTTP ${response.status}) em ${new Date().toISOString()}`);
