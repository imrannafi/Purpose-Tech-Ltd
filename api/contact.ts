/**
 * POST /api/contact — Vercel serverless function (Node runtime).
 * Emails website enquiries to the company inbox through Resend
 * (https://resend.com). Configure in the hosting dashboard:
 *   RESEND_API_KEY   – Resend API key
 *   CONTACT_TO       – inbox that receives enquiries (default purposetechltd@gmail.com)
 *   CONTACT_FROM     – verified sender, e.g. "Purpose Tech Website <web@yourdomain>"
 * If the function is missing or fails, the site falls back to a mailto: link.
 */
type Req = { method?: string; body?: any };
type Res = { status: (n: number) => Res; json: (b: unknown) => void; setHeader: (k: string, v: string) => void };

const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot

  const name = clean(b.name, 120);
  const email = clean(b.email, 160);
  const phone = clean(b.phone, 40);
  const company = clean(b.company, 160);
  const message = String(b.message ?? '').trim().slice(0, 4000);
  const interests = (Array.isArray(b.interests) ? b.interests : []).map((i: unknown) => clean(i, 60)).slice(0, 6);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || message.length < 10) {
    return res.status(400).json({ ok: false, error: 'Invalid input' });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'Email service not configured' });

  const html = `<h2>New website enquiry</h2>
<p><b>Name:</b> ${escape(name)}<br><b>Email:</b> ${escape(email)}<br><b>Phone:</b> ${escape(phone || '—')}<br>
<b>Company:</b> ${escape(company || '—')}<br><b>Interested in:</b> ${escape(interests.join(', ') || '—')}</p>
<p style="white-space:pre-wrap">${escape(message)}</p>`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Purpose Tech Website <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO || 'purposetechltd@gmail.com'],
      reply_to: email,
      subject: `Website enquiry from ${name}`,
      html,
    }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'Email provider error' });
  return res.status(200).json({ ok: true });
}
