const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const keyMatch = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)/);

const supabase = createClient(urlMatch[1], keyMatch[1]);

async function run() {
  const { data, error } = await supabase.from('profiles').select('*').limit(1);
  console.log("Profiles query result:", { data, error });
  
  // Try to insert a dummy to see the error for missing columns
  const { error: err } = await supabase.from('profiles').insert({ this_column_does_not_exist: 'test' });
  console.log("Profiles insert error (to see schema):", err);
}
run();
