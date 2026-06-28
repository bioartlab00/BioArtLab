const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const keyMatch = env.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/);

const supabase = createClient(urlMatch[1], keyMatch[1]);

async function run() {
  const { data: notes } = await supabase.from('notes').select('*').limit(1);
  if (notes && notes.length > 0) {
    const userId = notes[0].user_id;
    console.log("User ID from note:", userId);
    const { data: user, error } = await supabase.auth.admin.getUserById(userId);
    console.log("User fetched via admin API:", user?.user?.user_metadata, error);
  } else {
    console.log("No notes found.");
  }
}
run();
