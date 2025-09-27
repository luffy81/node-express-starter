import { useMultiFileAuthState } from '@whiskeysockets/baileys';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Handle __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class AuthRepository {
    constructor() {
        this.baseAuthPath = path.join(__dirname, '../../auth');
    }

    /**
     * Get or Create Authentication State
     * @param {string} deviceId - Unique identifier for the device
     * @returns {Promise<{ state: object, saveCreds: function }>}
     */
    async getAuthState(deviceId) {
        const authPath = path.join(this.baseAuthPath, deviceId);
        try {
            await fs.ensureDir(authPath);
            console.log(`🔑 Loading auth state for device: ${deviceId}`);
            return await useMultiFileAuthState(authPath);
        } catch (error) {
            console.error(`❌ Failed to load auth state for device ${deviceId}:`, error);
            throw error;
        }
    }

    /**
     * Remove Authentication State
     * @param {string} deviceId - Unique identifier for the device
     */
    async removeAuthState(deviceId) {
        const authPath = path.join(this.baseAuthPath, deviceId);
        try {
            if (await fs.pathExists(authPath)) {
                await fs.remove(authPath);
                console.log(`🗑️ Auth state for device ${deviceId} removed successfully.`);
            } else {
                console.warn(`⚠️ Auth state for device ${deviceId} does not exist.`);
            }
        } catch (error) {
            console.error(`❌ Failed to remove auth state for device ${deviceId}:`, error);
        }
    }

    /**
     * Validate Authentication State
     * @param {string} deviceId - Unique identifier for the device
     * @returns {boolean}
     */
    isAuthStateValid(deviceId) {
        const credsPath = path.join(this.baseAuthPath, deviceId, 'creds.json');
        try {
            if (fs.existsSync(credsPath)) {
                const creds = fs.readJsonSync(credsPath);
                return Boolean(creds?.me && creds?.keys);
            }
            return false;
        } catch (error) {
            console.warn(`⚠️ Invalid auth state for device ${deviceId}:`, error.message);
            return false;
        }
    }

    /**
     * List All Active Devices
     * @returns {Promise<string[]>} - List of device IDs with valid auth states
     */
    async listActiveDevices() {
        try {
            const devices = await fs.readdir(this.baseAuthPath);
            const activeDevices = devices.filter(deviceId => this.isAuthStateValid(deviceId));
            console.log(`📋 Active devices: ${activeDevices.join(', ')}`);
            return activeDevices;
        } catch (error) {
            console.error('❌ Failed to list active devices:', error);
            return [];
        }
    }
}

export default new AuthRepository();
