import { json } from './http.ts';

const maxBytes = 4096;

function failure(error: string, status: number) {
  return { ok: false as const, response: json({ error }, status) };
}

export async function readBoundedJson(request: Request) {
  const mediaType = request.headers.get('Content-Type')?.split(';', 1)[0]?.trim().toLowerCase();
  if (mediaType !== 'application/json') return failure('expected_application_json', 415);
  if (Number(request.headers.get('Content-Length')) > maxBytes) return failure('request_too_large', 413);
  if (!request.body) return failure('invalid_json', 400);

  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > maxBytes) {
        await reader.cancel();
        return failure('request_too_large', 413);
      }
      bytes.set(value, size);
      size += value.length;
    }
    const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size)));
    return { ok: true as const, value };
  } catch {
    return failure('invalid_json', 400);
  } finally {
    reader.releaseLock();
  }
}
