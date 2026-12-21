const loopbackHosts = new Set(['127.0.0.1', '[::1]', 'localhost']);

export class ConfigurationError extends Error {}

export function readConfig(env: Readonly<Record<string, string | undefined>>) {
  const rawOrigin = env.APP_ORIGIN;
  if (!rawOrigin?.trim()) throw new ConfigurationError('Missing configuration: APP_ORIGIN');

  const url = URL.parse(rawOrigin);
  if (!url || url.origin !== rawOrigin
    || (url.protocol !== 'https:' && (url.protocol !== 'http:' || !loopbackHosts.has(url.hostname)))) {
    throw new ConfigurationError('Invalid configuration: APP_ORIGIN must be an HTTPS origin or an HTTP loopback origin');
  }
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl?.trim()) throw new ConfigurationError('Missing configuration: DATABASE_URL');
  const database = URL.parse(databaseUrl);
  if (!database || !['postgres:', 'postgresql:'].includes(database.protocol)
    || !database.hostname || !database.pathname.slice(1) || database.hash) {
    throw new ConfigurationError('Invalid configuration: DATABASE_URL must be a PostgreSQL connection URL');
  }

  const authSecret = env.BETTER_AUTH_SECRET;
  if (!authSecret || authSecret.trim().length < 32) {
    throw new ConfigurationError('Invalid configuration: BETTER_AUTH_SECRET must contain at least 32 characters');
  }
  const syntheticWebhook = env.ENABLE_SYNTHETIC_WEBHOOK === '1'
    && loopbackHosts.has(url.hostname) && loopbackHosts.has(database.hostname) && !database.search;
  return { origin: url.origin, databaseUrl, authSecret, syntheticWebhook };
}
