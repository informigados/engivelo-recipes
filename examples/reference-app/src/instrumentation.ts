export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ConfigurationError, readConfig } = await import('./lib/config.ts');
    try {
      readConfig(process.env);
    } catch (error) {
      console.error(error instanceof ConfigurationError ? error.message : 'Configuration validation failed.');
      process.exit(1);
    }
  }
}
