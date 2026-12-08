import { timingSafeEqual } from 'node:crypto';

// Isolated Vapi tool for a staging assistant. It never accesses real pets or caller data.
function authenticated(header, secret) {
  if (typeof header !== 'string' || typeof secret !== 'string' || secret.length < 32) return false;
  const actual = Buffer.from(header); const expected = Buffer.from(`Bearer ${secret}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed.' }); }
  if (process.env.VERCEL_ENV !== 'preview' || process.env.VAPI_TEST_ENABLED !== 'true' || !process.env.VAPI_TEST_SECRET) return res.status(503).json({ error: 'Test tool unavailable.' });
  if (!authenticated(req.headers.authorization, process.env.VAPI_TEST_SECRET)) return res.status(401).json({ error: 'Unauthorized.' });
  if (!req.headers['content-type']?.toLowerCase().startsWith('application/json') || !req.body || typeof req.body !== 'object' || Array.isArray(req.body) || JSON.stringify(req.body).length > 20000) return res.status(400).json({ error: 'Invalid request.' });
  const msg = req.body.message;
  if (msg?.type !== 'tool-calls' || !Array.isArray(msg.toolCallList) || msg.toolCallList.length < 1 || msg.toolCallList.length > 5) return res.status(400).json({ error: 'Unsupported event.' });
  if (!msg.toolCallList.every(t => typeof t?.id === 'string' && t.id.length > 0 && t.id.length <= 200)) return res.status(400).json({ error: 'Invalid tool calls.' });
  const results = msg.toolCallList.map(t => {
    if (t.function?.name !== 'lookup_demo_pets') return { toolCallId: t.id, error: 'Unknown tool.' };
    return { toolCallId: t.id, result: 'This is a test. Fictional pets: Sunny the dog and Mochi the cat are available in the test data. This does not reflect real availability or reserve a pet.' };
  });
  return res.status(200).json({ results });
}
