const crypto = require('crypto');

/**
 * AES CBC Encryption and Decryption
 * @param {Object} options - Opsi untuk AES CBC
 * @param {string} options.key - Kunci untuk enkripsi/dekripsi (hex string)
 * @param {string} options.algorithm - Algoritma AES (misalnya 'aes-256-cbc')
 */
/**
 * @class
 * @param {Object} options - Opsi untuk AES CBC
 * @param {string} options.key - Kunci untuk enkripsi/dekripsi (hex string)
 * @param {string} options.algorithm - Algoritma AES (misalnya 'aes-256-cbc')
 * @throws {Error} Jika key atau algorithm tidak disediakan
 * @throws {Error} Jika panjang IV tidak sesuai
 * @throws {Error} Jika IV tidak disediakan saat dekripsi
 * @throws {Error} Jika panjang IV tidak sesuai saat dekripsi
 */
/**
 * @method encrypt - Enkripsi plaintext menggunakan AES CBC
 * @param {string} plaintext - Teks yang akan dienkripsi
 * @param {string} [ivHex] - IV dalam format hex (opsional)
 * @returns {Object} Hasil enkripsi yang berisi ciphertext dan IV
 * @throws {Error} Jika panjang IV tidak sesuai
 */
/**
 * @method decrypt - Dekripsi ciphertext menggunakan AES CBC
 * @param {string} ciphertext - Teks yang akan didekripsi
 * @param {string} ivHex - IV dalam format hex
 * @returns {string} Teks hasil dekripsi
 * @throws {Error} Jika IV tidak disediakan atau panjang IV tidak sesuai
 */


class AesCbc {
    constructor(options) {
        if (!options || !options.key || !options.algorithm) {
            throw new Error('Opsi key dan algorithm harus disediakan.');
        }

        this.key = Buffer.from(options.key, 'hex');
        this.algorithm = options.algorithm;
        this.ivLength = 16; // Panjang IV untuk AES selalu 16 byte
    }

    encrypt(plaintext, ivHex) {
        let iv;
        if (ivHex) {
            iv = Buffer.from(ivHex, 'hex');
            if (iv.length !== this.ivLength) {
                throw new Error(`Panjang IV harus ${this.ivLength} byte.`);
            }
        } else {
            iv = crypto.randomBytes(this.ivLength);
        }

        const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
        let ciphertext = cipher.update(plaintext, 'utf8', 'hex');
        ciphertext += cipher.final('hex');
        return { ciphertext, iv: iv.toString('hex') };
    }

    decrypt(ciphertext, ivHex) {
        if (!ivHex) {
            throw new Error('IV harus disediakan untuk dekripsi.');
        }
        const iv = Buffer.from(ivHex, 'hex');
        if (iv.length !== this.ivLength) {
            throw new Error(`Panjang IV harus ${this.ivLength} byte.`);
        }

        const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
        let plaintext = decipher.update(ciphertext, 'hex', 'utf8');
        plaintext += decipher.final('utf8');
        return plaintext;
    }
}

/**
 * AES CBC Encryption and Decryption
 */
module.exports = AesCbc;