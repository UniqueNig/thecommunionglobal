// Sends an email with Cloudflare Email Service. True if it went out.
// On Cloudflare's free plan it only reaches people who confirmed their address on
// Cloudflare (Email > Destination addresses), so the admin never depends on it.

export async function email(env, to, subject, text) {
  if (!env.EMAIL) return false;
  try {
    await env.EMAIL.send({ to, from: { email: 'website@thecommunionglobal.org', name: 'The Communion City of Zion' }, subject, text });
    return true;
  } catch (e) {
    console.error('email not sent:', e.code || e.message); // never the address or the link
    return false;
  }
}
