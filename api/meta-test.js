import { createClient } from '@supabase/supabase-js';

// Read-only check of a deliberately configured staging Instagram account. Never publishes.
export function createMetaTestHandler({ makeClient = createClient, request = (...args) => fetch(...args) } = {}) {
 return async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed.' }); }
  const { VERCEL_ENV, META_TEST_ENABLED, TEST_ALLOWED_ORIGIN, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, META_TEST_ACCESS_TOKEN, META_TEST_IG_ACCOUNT_ID, META_TEST_API_VERSION } = process.env;
  if (VERCEL_ENV !== 'preview' || META_TEST_ENABLED !== 'true' || !TEST_ALLOWED_ORIGIN || !VITE_SUPABASE_URL || !VITE_SUPABASE_PUBLISHABLE_KEY || !META_TEST_ACCESS_TOKEN || !/^\d{1,32}$/.test(META_TEST_IG_ACCOUNT_ID || '') || !/^v\d{1,2}\.\d{1,2}$/.test(META_TEST_API_VERSION || '')) return res.status(503).json({ error: 'Meta test is not configured.' });
  if (req.headers.origin !== TEST_ALLOWED_ORIGIN || !req.headers['content-type']?.toLowerCase().startsWith('application/json')) return res.status(403).json({ error: 'Forbidden.' });
  const token = /^Bearer ([^\s]+)$/.exec(req.headers.authorization || '')?.[1];
  if (!token || token.length > 8192) return res.status(401).json({ error: 'Authentication required.' });
  try {
    const db = makeClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: claims, error: claimError } = await db.auth.getClaims(token);
    if (claimError || claims?.claims?.aal !== 'aal2' || !claims.claims.sub) return res.status(403).json({ error: 'Administrator MFA required.' });
    const { data: admin, error: adminError } = await db.from('adopt_me_admins').select('user_id').eq('user_id', claims.claims.sub).maybeSingle();
    if (adminError || !admin) return res.status(403).json({ error: 'Administrator MFA required.' });
    const url = `https://graph.facebook.com/${META_TEST_API_VERSION}/${META_TEST_IG_ACCOUNT_ID}?fields=id,username`;
    const response = await request(url, { headers: { Authorization: `Bearer ${META_TEST_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) return res.status(502).json({ error: 'Meta account check failed; verify test permissions and configuration.' });
    const info = await response.json();
    if (info.id !== META_TEST_IG_ACCOUNT_ID || typeof info.username !== 'string') return res.status(502).json({ error: 'Meta returned an unexpected account.' });
    return res.status(200).json({ message: 'Read-only Instagram test account check succeeded. Nothing was published.', username: info.username });
  } catch { return res.status(503).json({ error: 'Account check unavailable.' }); }
}
}

export default createMetaTestHandler();
