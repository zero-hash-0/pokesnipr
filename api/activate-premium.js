// Validates a premium access code.
// Add valid codes to Vercel env: PREMIUM_CODES=CODE1,CODE2,...
// Or use the master key: PREMIUM_MASTER_KEY

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false });
  }

  const { code } = req.body || {};
  if (!code) return res.status(400).json({ ok: false, error: 'Missing code' });

  const master = process.env.PREMIUM_MASTER_KEY || '';
  const codes = (process.env.PREMIUM_CODES || '').split(',').map(c => c.trim()).filter(Boolean);
  const valid = [...codes, master].includes(code.toUpperCase().trim());

  if (valid) {
    return res.status(200).json({ ok: true, plan: 'premium' });
  }
  return res.status(403).json({ ok: false, error: 'Invalid code' });
}
