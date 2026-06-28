const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const keyMatch = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)/);

const supabase = createClient(urlMatch[1], keyMatch[1]);

async function run() {
  const { data, error } = await supabase.from('notes').select('*').limit(1);
  console.log("Notes schema/data:", data, error);
  const { data: pData, error: pError } = await supabase.from('profiles').select('*').limit(1);
  console.log("Profiles schema/data:", pData, pError);
  const { data: uData, error: uError } = await supabase.from('users').select('*').limit(1);
  console.log("Users schema/data:", uData, uError);
}
run();
