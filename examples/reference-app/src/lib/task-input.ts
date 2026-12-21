import { z } from 'zod';
import { readBoundedJson } from './request-body.ts';
import { json } from './http.ts';

const task = z.strictObject({
  title: z.string().trim().min(1).max(120).refine((title) => !/[\p{Cc}\p{Cs}]/u.test(title)),
});

export async function readTask(request: Request) {
  const body = await readBoundedJson(request);
  if (!body.ok) return body.response;
  const result = task.safeParse(body.value);
  if (result.success) return result.data;
  return json({
    error: 'invalid_task',
    fields: { title: 'Send only a title of 1–120 characters in a single line.' },
  }, 422);
}
