import { EmailMessage } from 'cloudflare:email';
import { createMimeMessage, Mailbox } from 'mimetext/browser';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

const clean = (v, max = 2000) => String(v ?? '').trim().slice(0, max);

async function handleContact(request, env) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  // Honeypot: bots fill this, humans never see it.
  if (clean(data.website)) return json({ ok: true });

  const name = clean(data.name, 120);
  const email = clean(data.email, 200);
  const phone = clean(data.phone, 40);
  const company = clean(data.company, 160);
  const stage = clean(data.stage, 80);
  const format = clean(data.format, 80);
  const cadence = clean(data.cadence, 80);
  const location = clean(data.location, 80);
  const message = clean(data.message, 5000);
  const estimate = clean(data.estimate, 4000);

  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || (!message && !estimate)) {
    return json({ error: 'Please include your name, a valid email, and a message.' }, 400);
  }

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    ...(company ? [`Show / company: ${company}`] : []),
    ...(stage ? [`Show stage: ${stage}`] : []),
    ...(format ? [`Format: ${format}`] : []),
    ...(cadence ? [`Recording cadence: ${cadence}`] : []),
    ...(location ? [`Recording location: ${location}`] : []),
    '',
    ...(message ? [message] : ['(No message. The estimate below was sent from the cost estimator.)']),
    ...(estimate ? ['', '--- Estimate from the website ---', estimate] : []),
  ];

  const msg = createMimeMessage();
  msg.setSender({ name: 'Spokane Podcast Website', addr: env.FROM_ADDRESS });
  msg.setRecipient(env.TO_ADDRESS);
  msg.setHeader('Reply-To', new Mailbox({ name: name.replace(/[<>"\r\n]/g, ''), addr: email }));
  msg.setSubject(`New podcast ${estimate ? 'estimate' : 'inquiry'} from ${name.replace(/[\r\n]/g, ' ')}${format ? ` — ${format}` : ''}`);
  msg.addMessage({ contentType: 'text/plain', data: lines.join('\n') });

  try {
    await env.EMAIL.send(new EmailMessage(env.FROM_ADDRESS, env.TO_ADDRESS, msg.asRaw()));
  } catch (err) {
    console.error('send_email failed', JSON.stringify({
      name: err?.name,
      code: err?.code,
      message: err?.message,
      cause: err?.cause ? String(err.cause) : undefined,
    }));
    return json({ error: 'Could not send your message. Please email matt@12acrefilms.com directly.' }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
