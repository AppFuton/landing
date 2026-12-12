// The form sends one string: "<message>\n---\n<email>".
const MESSAGE_SEPARATOR = '\n---\n';

// Keep the Discord message under its 2000 character limit.
const MAX_MESSAGE_LENGTH = 1500;

export async function onRequestPost(context: { request: Request; env: { DISCORD_WEBHOOK_URL: string } }) {
  try {
    const body = await context.request.json();

    let message = '';
    let email = '';

    if (typeof body.payload === 'string') {
      const separatorIndex = body.payload.indexOf(MESSAGE_SEPARATOR);

      if (separatorIndex === -1) {
        email = body.payload.trim();
      } else {
        message = body.payload.slice(0, separatorIndex).trim();
        email = body.payload.slice(separatorIndex + MESSAGE_SEPARATOR.length).trim();
      }
    } else if (typeof body.email === 'string') {
      // Backwards compatible with callers that only send { email }.
      email = body.email.trim();
    }

    if (!email || !email.includes('@')) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), { status: 400 });
    }

    const content = message
      ? `${message.slice(0, MAX_MESSAGE_LENGTH)}\n\n---\n${email}`
      : email;

    const response = await fetch(context.env.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content
      })
    });

    if (!response.ok) {
      throw new Error('Discord webhook failed');
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to send message' }), { status: 500 });
  }
}
