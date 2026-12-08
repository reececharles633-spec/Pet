export const STATES = 'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split(' ');
const trim = value => typeof value === 'string' ? value.trim() : '';
export function validateApplication(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Invalid application.' };
  const clean = { pet_id: trim(input.pet_id), name: trim(input.name), email: trim(input.email).toLowerCase(), phone: trim(input.phone), city: trim(input.city), state: trim(input.state).toUpperCase(), message: trim(input.message), consent: input.consent === true };
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean.pet_id)) return { error: 'Please choose an available pet.' };
  if (clean.name.length < 2 || clean.name.length > 100) return { error: 'Enter a name between 2 and 100 characters.' };
  if (clean.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) return { error: 'Enter a valid email address.' };
  if (clean.phone.length > 30 || (clean.phone && !/^[\d+().\-\s]{7,30}$/.test(clean.phone))) return { error: 'Enter a valid phone number or leave it blank.' };
  if (clean.city.length < 1 || clean.city.length > 100 || !STATES.includes(clean.state)) return { error: 'Enter a US city and eligible state; New York is not supported.' };
  if (clean.message.length > 2000) return { error: 'The message must be 2,000 characters or fewer.' };
  if (!clean.consent) return { error: 'Consent is required to process your inquiry.' };
  return { value: clean };
}
export function configured(env) {
  try { return env.APPLICATIONS_ENABLED === 'true' && Boolean(env.TURNSTILE_SECRET_KEY && env.VITE_TURNSTILE_SITE_KEY && env.SUPABASE_SERVICE_ROLE_KEY && env.SUPABASE_URL && env.APPLICATION_ALLOWED_HOSTNAME && env.VITE_PRIVACY_POLICY_URL) && new URL(env.VITE_PRIVACY_POLICY_URL).protocol === 'https:'; }
  catch { return false; }
}
