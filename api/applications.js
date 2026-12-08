import { createClient } from '@supabase/supabase-js';
import { configured, validateApplication } from '../lib/application.mjs';

// This endpoint remains closed until an owner explicitly configures and enables it.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'GET') return res.status(200).json({ enabled: configured(process.env) });
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed.' }); }
  if (!configured(process.env)) return res.status(503).json({ error: 'Applications are not open yet.' });
  if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) return res.status(415).json({ error: 'JSON required.' });
  if (Number(req.headers['content-length'] || 0) > 10000) return res.status(413).json({ error: 'Request is too large.' });
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) || JSON.stringify(body).length > 10000) return res.status(400).json({ error: 'Invalid request.' });
  const checked = validateApplication(body);
  if (checked.error) return res.status(400).json({ error: checked.error });
  if (typeof body.turnstile_token !== 'string' || body.turnstile_token.length < 1 || body.turnstile_token.length > 2048) return res.status(400).json({ error: 'Complete the verification challenge.' });
  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: body.turnstile_token }), signal: AbortSignal.timeout(8000) });
    if (!verification.ok) return res.status(503).json({ error: 'Verification unavailable. Please try again.' });
    const result = await verification.json();
    if (!result.success || result.hostname !== process.env.APPLICATION_ALLOWED_HOSTNAME || result.action !== 'adoption_inquiry') return res.status(400).json({ error: 'Verification failed. Please try again.' });
    const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await db.rpc('adopt_me_submit_application', { p_pet_id: checked.value.pet_id, p_name: checked.value.name, p_email: checked.value.email, p_phone: checked.value.phone || null, p_city: checked.value.city, p_state: checked.value.state, p_message: checked.value.message, p_privacy_url: process.env.VITE_PRIVACY_POLICY_URL });
    if (error) return res.status(409).json({ error: 'Unable to submit. The pet may no longer be available; please try again later.' });
    return res.status(201).json({ message: 'Your inquiry has been received. An application does not reserve a pet.' });
  } catch {
    return res.status(503).json({ error: 'Applications are temporarily unavailable. Please try again later.' });
  }
}
