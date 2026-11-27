import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Always run from the app folder so .env, data/ and public/uploads resolve correctly
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
try { process.loadEnvFile(); } catch { /* no .env file */ }
