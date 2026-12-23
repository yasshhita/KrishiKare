// Settings come from environment variables, never from the code itself, so
// secrets such as the database password are not published on GitHub.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) {
  for (const name of ['MONGODB_URI', 'JWT_SECRET']) {
    if (!process.env[name]) throw new Error(`Missing environment variable: ${name}`);
  }
}

export const config = {
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'local-development-only',
};
