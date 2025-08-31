import axios from 'axios';
import crypto from 'crypto';

export async function deliverWebhook(url: string, payload: object, secret: string) {
  const signature = crypto.createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
  try {
    await axios.post(url, payload, { headers: { 'x-signature': signature } });
    return true;
  } catch (e) {
    console.error('webhook delivery failed', e);
    return false;
  }
}
