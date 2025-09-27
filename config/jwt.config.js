import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load RSA keys
const privateKey = fs.readFileSync(path.join(__dirname, '..', 'keys', 'private.pem'), 'utf8');
const publicKey = fs.readFileSync(path.join(__dirname, '..', 'keys', 'public.pem'), 'utf8');
const jwtConfig = {
    privateKey,
    publicKey,
    accessTokenExpiresIn: '15m', // 15 menit
    refreshTokenExpiresIn: '7d'  // 7 hari
};

export default jwtConfig;