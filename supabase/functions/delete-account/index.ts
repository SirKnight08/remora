import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (request) => {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader) return new Response('Unauthorized', { status: 401 });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const requester = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error } = await requester.auth.getUser();
  if (error || !user) return new Response('Unauthorized', { status: 401 });

  const admin = createClient(supabaseUrl, serviceRoleKey);
  const { error: deleteError } = await admin.from('reminders').delete().eq('user_id', user.id);
  if (deleteError) return new Response(deleteError.message, { status: 500 });
  await admin.from('feedback').delete().eq('user_id', user.id);
  await admin.from('user_preferences').delete().eq('user_id', user.id);
  await admin.from('profiles').delete().eq('id', user.id);
  const { error: authDeleteError } = await admin.auth.admin.deleteUser(user.id);
  if (authDeleteError) return new Response(authDeleteError.message, { status: 500 });
  return new Response(JSON.stringify({ deleted: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
