// @ts-expect-error Deno npm specifier resolved by Supabase Edge runtime
import { createClient } from 'npm:@supabase/supabase-js@2';

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response> | Response): void;
};

const BASE_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json',
};

function respond(ok: boolean, status: number, method: string): Response {
  if (method === 'HEAD') {
    return new Response(null, { status, headers: BASE_HEADERS });
  }
  return new Response(JSON.stringify({ ok }), { status, headers: BASE_HEADERS });
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: BASE_HEADERS });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: BASE_HEADERS,
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!supabaseUrl || !serviceRoleKey) {
    return respond(false, 500, req.method);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await admin.from('user_settings').select('user_id').limit(1);
  if (error) {
    return respond(false, 503, req.method);
  }

  return respond(true, 200, req.method);
});
