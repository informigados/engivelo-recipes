import { readConfig } from '../../../../lib/config.ts';
import { json } from '../../../../lib/http.ts';
import { readBoundedJson } from '../../../../lib/request-body.ts';
import { creditEvent, grantSyntheticCredits } from '../../../../lib/synthetic-billing.ts';

export async function POST(request: Request) {
  if (!readConfig(process.env).syntheticWebhook) return json({ error: 'not_found' }, 404);
  const body = await readBoundedJson(request);
  if (!body.ok) return body.response;
  const event = creditEvent.safeParse(body.value);
  if (!event.success) return json({ error: 'invalid_event' }, 422);

  const status = await grantSyntheticCredits(event.data);
  if (status === 'unknown_tenant') return json({ error: 'not_found' }, 404);
  if (status === 'conflict') return json({ error: 'event_conflict' }, 409);
  return json({ status });
}
