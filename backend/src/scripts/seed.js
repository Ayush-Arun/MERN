import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('>>> Launching CineVault Database Synchronization & Ingestion <<<');

try {
    // 1. If postgres_dump.json doesn't exist, dump from Postgres first
    const importScript = path.join(__dirname, 'importToMongo.js');
    console.log(`Executing ${importScript}...`);
    execSync(`node "${importScript}"`, { stdio: 'inherit' });
} catch (err) {
    console.error('Seeding execution failed:', err);
    process.exit(1);
}
